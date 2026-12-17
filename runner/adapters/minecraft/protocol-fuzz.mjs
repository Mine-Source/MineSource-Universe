import net from "node:net";
import crypto from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";

const CORPUS = [
  { id: "empty-frame", bytes: Buffer.from([0x00]) },
  { id: "truncated-handshake", bytes: Buffer.from([0x02, 0x00]) },
  { id: "truncated-protocol-varint", bytes: Buffer.from([0x03, 0x00, 0x80, 0x80]) },
  { id: "overlong-frame-length", bytes: Buffer.from([0xff, 0xff, 0xff, 0xff, 0x7f]) },
  { id: "truncated-next-state", bytes: Buffer.from([0x05, 0x00, 0x01, 0x00, 0x01, 0x00]) },
  { id: "truncated-host-length", bytes: Buffer.from([0x06, 0x00, 0x01, 0x00, 0x7f, 0xff, 0x00]) }
];

function abortIfNeeded(signal) {
  if (signal?.aborted) throw signal.reason || new Error("Protocol fuzz was cancelled.");
}

function processAlive(server) {
  return Boolean(server.process && server.process.exitCode === null && server.process.signalCode === null);
}

async function sendLocalPayload(port, payload, timeoutMs, signal) {
  abortIfNeeded(signal);
  return await new Promise((resolve, reject) => {
    const socket = net.createConnection({ host: "127.0.0.1", port });
    let settled = false;
    let connected = false;
    const finish = (error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      signal?.removeEventListener("abort", abort);
      socket.destroy();
      error ? reject(error) : resolve({ connected, closed: socket.destroyed });
    };
    const timer = setTimeout(() => finish(new Error("Local protocol fuzz socket timed out.")), timeoutMs);
    const abort = () => finish(signal.reason || new Error("Protocol fuzz was cancelled."));
    signal?.addEventListener("abort", abort, { once: true });
    socket.once("connect", () => {
      connected = true;
      socket.write(payload);
      socket.end();
    });
    socket.once("close", () => finish());
    socket.once("error", error => {
      if (!connected && ["ECONNRESET", "EPIPE"].includes(error.code)) finish();
      else finish(error);
    });
  });
}

export async function runLocalProtocolFuzz(server, options = {}, context = {}) {
  if (server?.options?.host && server.options.host !== "127.0.0.1")
    throw new Error("Protocol fuzz is restricted to the ephemeral loopback server.");
  const port = Number(server?.options?.port);
  if (!Number.isInteger(port) || port < 1 || port > 65535)
    throw new Error("Protocol fuzz requires the ephemeral server's assigned local port.");
  if (!processAlive(server)) throw new Error("Protocol fuzz requires a running ephemeral Minecraft process.");

  const maxCases = Number(options.maxCases ?? CORPUS.length);
  const timeoutMs = Number(options.timeoutMs ?? 1500);
  const intervalMs = Number(options.intervalMs ?? 100);
  if (!Number.isInteger(maxCases) || maxCases < 1 || maxCases > 64)
    throw new Error("Protocol fuzz maxCases must be between 1 and 64.");
  if (!Number.isInteger(timeoutMs) || timeoutMs < 100 || timeoutMs > 5000)
    throw new Error("Protocol fuzz timeoutMs must be between 100 and 5000.");
  if (!Number.isInteger(intervalMs) || intervalMs < 50 || intervalMs > 1000)
    throw new Error("Protocol fuzz intervalMs must be between 50 and 1000.");

  const signal = context.signal;
  const selected = Array.from({ length: maxCases }, (_, index) => CORPUS[index % CORPUS.length]);
  const beforeLog = String(server.logText || "");
  const cases = [];
  const errors = [];
  for (const entry of selected) {
    abortIfNeeded(signal);
    if (!processAlive(server)) {
      errors.push({ id: entry.id, error: "Ephemeral server exited before completing protocol corpus." });
      break;
    }
    try {
      const outcome = await sendLocalPayload(port, entry.bytes, timeoutMs, signal);
      cases.push({ id: entry.id, bytes: entry.bytes.length, connected: outcome.connected, closed: outcome.closed });
    } catch (error) {
      errors.push({ id: entry.id, error: String(error?.message || error) });
      break;
    }
    await delay(intervalMs, undefined, signal ? { signal } : undefined);
  }

  const freshLog = String(server.logText || "").slice(beforeLog.length);
  const fatal = freshLog.split(/\r?\n/).find(line =>
    /Exception in server tick loop|NoClassDefFoundError|OutOfMemoryError|StackOverflowError|Unhandled exception|Watchdog.*(crash|timeout)/i.test(line)
  );
  if (fatal) errors.push({
    id: "server-health",
    error: "Server emitted a fatal error while parsing local malformed packets.",
    errorSha256: crypto.createHash("sha256").update(fatal).digest("hex")
  });
  if (!processAlive(server)) errors.push({ id: "server-health", error: "Ephemeral Minecraft server exited during protocol fuzz." });

  const corpusDigest = crypto.createHash("sha256")
    .update(JSON.stringify(selected.map(entry => ({ id: entry.id, hex: entry.bytes.toString("hex") }))))
    .digest("hex");
  return {
    cases: cases.length,
    attempted: selected.length,
    errors,
    corpusSha256: corpusDigest,
    loopbackOnly: true,
    bounded: true,
    passed: cases.length === selected.length && errors.length === 0
  };
}

import test from "node:test";
import assert from "node:assert/strict";
import net from "node:net";
import { runLocalProtocolFuzz } from "../adapters/minecraft/protocol-fuzz.mjs";

async function fixture() {
  const server = net.createServer(socket => {
    socket.on("data", () => socket.end());
  });
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const port = server.address().port;
  return {
    listener: server,
    runtime: {
      options: { host: "127.0.0.1", port },
      process: { exitCode: null, signalCode: null },
      logText: ""
    }
  };
}

test("protocol fuzzer sends only bounded malformed frames to loopback", async () => {
  const { listener, runtime } = await fixture();
  try {
    const result = await runLocalProtocolFuzz(runtime, { maxCases: 6, timeoutMs: 500, intervalMs: 50 });
    assert.equal(result.passed, true);
    assert.equal(result.cases, 6);
    assert.equal(result.loopbackOnly, true);
    assert.match(result.corpusSha256, /^[a-f0-9]{64}$/);
  } finally {
    await new Promise(resolve => listener.close(resolve));
  }
});

test("protocol fuzzer refuses non-loopback targets and unbounded limits", async () => {
  const { listener, runtime } = await fixture();
  try {
    await assert.rejects(
      () => runLocalProtocolFuzz({ ...runtime, options: { ...runtime.options, host: "example.com" } }),
      /loopback/
    );
    await assert.rejects(
      () => runLocalProtocolFuzz(runtime, { maxCases: 10000 }),
      /unique corpus cases/
    );
  } finally {
    await new Promise(resolve => listener.close(resolve));
  }
});

test("protocol fuzzer stops when the sandbox process has exited", async () => {
  const { listener, runtime } = await fixture();
  try {
    runtime.process.exitCode = 1;
    await assert.rejects(() => runLocalProtocolFuzz(runtime), /running ephemeral Minecraft process/);
  } finally {
    await new Promise(resolve => listener.close(resolve));
  }
});

test("protocol fuzzer rejects requests larger than the unique corpus", async () => {
  const { listener, runtime } = await fixture();
  try {
    await assert.rejects(() => runLocalProtocolFuzz(runtime, { maxCases: 7 }), /unique corpus cases/);
  } finally {
    await new Promise(resolve => listener.close(resolve));
  }
});

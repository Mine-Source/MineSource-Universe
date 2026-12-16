import { setTimeout as delay } from "node:timers/promises";
function withTimeout(promise, seconds, label) {
  const timeout = Math.max(1, Number(seconds || 30));
  const controller = new AbortController();
  const timeoutPromise = delay(timeout * 1000, undefined, { signal: controller.signal })
    .then(() => { throw new Error(label + " timed out after " + timeout + "s"); });
  return Promise.race([Promise.resolve(promise), timeoutPromise])
    .finally(() => controller.abort());
}

/**
 * Adapter contract: prepare(scenario, context), execute(step, context),
 * assert(assertion, scenario, context), cleanup(action, scenario, context).
 */
export async function executeScenario(scenario, adapter, context, policy = {}) {
  const result = { id: scenario.id, domain: scenario.domain, status: "passed", steps: [], assertions: [], cleanup: [], errors: [] };
  const fail = error => { result.status = "failed"; result.errors.push(String(error?.stack || error)); };
  if (!Array.isArray(scenario.assertions) || scenario.assertions.length === 0)
    return { ...result, status: "failed", errors: ["Scenario has no meaningful assertions."] };
  if (scenario.stateChanges === true && (!Array.isArray(scenario.cleanup) || scenario.cleanup.length === 0))
    return { ...result, status: "failed", errors: ["State-changing scenario has no cleanup plan."] };
  try {
    if (typeof adapter.prepare === "function")
      await withTimeout(adapter.prepare(scenario, context), policy.stepTimeoutSeconds || 30, "prepare " + scenario.id);
    for (const step of scenario.steps || []) {
      try {
        const value = await withTimeout(adapter.execute(step, context), step.timeoutSeconds || policy.stepTimeoutSeconds || 30, "step " + step.id);
        result.steps.push({ id: step.id, status: "passed", observation: value ?? null });
      } catch (error) {
        result.steps.push({ id: step.id, status: "failed", error: String(error?.message || error) });
        fail(error); break;
      }
    }
    if (result.status === "passed") {
      for (const assertion of scenario.assertions) {
        try {
          const outcome = await withTimeout(adapter.assert(assertion, scenario, context), policy.stepTimeoutSeconds || 30, "assertion " + assertion);
          const passed = outcome === true || outcome?.passed === true;
          result.assertions.push({ id: assertion, status: passed ? "passed" : "failed" });
          if (!passed) fail("Assertion failed: " + assertion);
        } catch (error) {
          result.assertions.push({ id: assertion, status: "failed", error: String(error?.message || error) });
          fail(error);
        }
      }
    }
  } catch (error) { fail(error); }
  finally {
    for (const action of scenario.cleanup || []) {
      try {
        await withTimeout(adapter.cleanup(action, scenario, context), policy.cleanupTimeoutSeconds || 20, "cleanup " + scenario.id);
        result.cleanup.push({ action, status: "passed" });
      } catch (error) {
        result.cleanup.push({ action, status: "failed", error: String(error?.message || error) });
        fail(new Error("Cleanup failed for " + scenario.id + ": " + (error?.message || error)));
      }
    }
  }
  if (result.status !== "passed" && policy.failOnScenarioFailure !== false) result.blocking = true;
  return result;
}
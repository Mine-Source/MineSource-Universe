import fs from "node:fs";
import path from "node:path";

export function inspectManifest(manifest) {
  const errors = [];
  const need = (condition, message) => { if (!condition) errors.push(message); };
  need(manifest.runnerContract === 3, "runnerContract must be 3");
  need(manifest.schemaVersion === 1, "schemaVersion must be 1");
  need(Boolean(manifest.plugin?.id && manifest.plugin?.repository), "plugin identity/repository is required");
  const requiredPlatforms = new Set((manifest.platforms || []).filter(p => p.required).map(p => p.name));
  for (const name of ["Paper","Spigot"]) need(requiredPlatforms.has(name), "Required runtime platform missing: " + name);
  const inventory = manifest.inventory || {};
  const kinds = ["commands","permissions","features","gui","integrations","events","publicApis","configuration","messageSources"];
  for (const kind of kinds) {
    need(Array.isArray(inventory[kind]), "inventory." + kind + " must be an array");
    for (const item of inventory[kind] || []) {
      need(Boolean(item.id && item.description && item.risk), kind + " entry requires id, description and risk");
      need(Array.isArray(item.tests) && item.tests.length > 0, kind + "/" + item.id + " has no linked tests");
    }
  }
  const messageIds = new Set();
  const policies = manifest.messagePolicies || [];
  for (const policy of policies) {
    need(Boolean(policy.id && policy.trigger && policy.visibility), "message policy requires id, trigger and visibility");
    need(!messageIds.has(policy.id), "duplicate message policy: " + policy.id);
    messageIds.add(policy.id);
    const allow = new Set(policy.allowedRecipients || []);
    for (const role of policy.forbiddenRecipients || []) need(!allow.has(role), policy.id + " both allows and forbids " + role);
    for (const role of policy.requiredRecipients || []) need(allow.has(role), policy.id + " requires but does not allow " + role);
    if (policy.visibility === "console-only") need(allow.has("console"), policy.id + " console-only must allow console");
    if (policy.visibility === "private-player") need((policy.forbiddenRecipients || []).includes("target"), policy.id + " private-player must explicitly forbid target");
    if (policy.visibility === "private-target") need((policy.forbiddenRecipients || []).includes("issuer"), policy.id + " private-target must explicitly forbid issuer");
    if (["private-player","private-target","actionbar-private","title-private","bossbar-private"].includes(policy.visibility)) {
      need((policy.forbiddenRecipients || []).some(role => ["bystander","same-world","other-world","permission-holder","online-player"].includes(role)),
        policy.id + " private policy must explicitly forbid unrelated audiences");
    }
    if (policy.visibility === "public-global") need(allow.has("online-player") && (policy.requiredRecipients || []).includes("online-player"),
      policy.id + " public-global must require online-player delivery");
    if (policy.visibility === "public-world") need(allow.has("same-world") && (policy.forbiddenRecipients || []).includes("other-world"),
      policy.id + " public-world must allow same-world and forbid other-world");
    if (policy.visibility === "public-permission") need(allow.has("permission-holder") && (policy.forbiddenRecipients || []).includes("bystander"),
      policy.id + " public-permission must require explicit permission audience and forbid bystanders");
    if (policy.sensitive === true) need(policy.consoleMayReceiveRedactedAudit !== undefined,
      policy.id + " sensitive policy must explicitly decide redacted console audit");
  }
  const sourceIds = new Set((inventory.messageSources || []).map(x => x.id));
  for (const id of sourceIds) need(policies.some(p => p.trigger === id), "message source has no delivery policy: " + id);
  for (const policy of policies) need(sourceIds.has(policy.trigger), "message policy references unknown source: " + policy.trigger);

  const scenarioIds = new Set();
  for (const scenario of manifest.scenarios || []) {
    need(Boolean(scenario.id), "scenario id is required");
    need(!scenarioIds.has(scenario.id), "duplicate scenario: " + scenario.id);
    scenarioIds.add(scenario.id);
    need(Array.isArray(scenario.steps) && scenario.steps.length > 0, scenario.id + " has no steps");
    need(Array.isArray(scenario.assertions) && scenario.assertions.length > 0, scenario.id + " has no assertions");
    if (scenario.required !== false && scenario.stateChanges === true)
      need(Array.isArray(scenario.cleanup) && scenario.cleanup.length > 0, scenario.id + " changes state but has no cleanup");
  }
  need(scenarioIds.size > 0 && (manifest.scenarios || []).some(s => s.required !== false), "at least one required executable scenario is needed");
  for (const kind of kinds) for (const item of inventory[kind] || []) {
    for (const id of item.tests || []) need(scenarioIds.has(id), kind + "/" + item.id + " references unknown test scenario: " + id);
  }
  const controls = new Set(manifest.pokaYoke?.requiredDimensions || []);
  for (const c of ["invalid-input","missing-input","boundaries","permission-denial","duplicate","replay","concurrency","stale-state","disconnect","persistence-failure","rollback","privacy-leak"])
    need(controls.has(c), "Poka-Yoke dimension missing: " + c);
  need(manifest.pokaYoke?.negativeCasePolicy === "fail-closed", "Poka-Yoke policy must fail closed");
  need(manifest.security?.sandboxOnly === true, "adversarial tests must be sandbox-only");
  need(manifest.security?.secretScan === true, "secret scanning is mandatory");
  need(manifest.performance?.baselineRequired === true, "performance baseline is mandatory");
  for (const key of ["json","junit","serverLogs","metrics","sha256","runnerVersion"])
    need(manifest.evidence?.[key] === true, "required evidence missing/disabled: " + key);
  return { valid: errors.length === 0, errors };
}

function makePlan(manifest) {
  const entries = Object.entries(manifest.inventory || {}).flatMap(([kind, items]) =>
    (items || []).map(item => ({ id:item.id, kind, risk:item.risk, tests:item.tests })));
  return { format:"minesource-assurance-plan-v1", runnerContract:3, plugin:manifest.plugin,
    inventory:{surfaces:entries.length,entries}, platforms:manifest.platforms,
    scenarioCount:(manifest.scenarios || []).length, messagePolicyCount:(manifest.messagePolicies || []).length,
    generatedAt:new Date().toISOString() };
}

const [command,file]=process.argv.slice(2);
try {
  if (!["validate","plan"].includes(command) || !file) {
    console.error("Usage: node runner/cli.mjs <validate|plan> <manifest.json>"); process.exitCode=2;
  } else {
    const absolute=path.resolve(process.cwd(),file);
    if (!fs.existsSync(absolute)) throw new Error("Manifest not found: " + absolute);
    const manifest=JSON.parse(fs.readFileSync(absolute,"utf8"));
    const result=inspectManifest(manifest);
    if (!result.valid) {
      console.error("Runner v3 manifest rejected (fail-closed):");
      for (const error of result.errors) console.error(" - " + error);
      process.exitCode=1;
    } else if (command==="validate") {
      console.log("Manifest valid: " + manifest.plugin.id + "; " + manifest.platforms.length + " platform entries; " +
        (manifest.scenarios || []).length + " scenarios; " + (manifest.messagePolicies || []).length + " message policies.");
    } else {
      const output=path.resolve(process.cwd(),"production-assurance-plan.json");
      fs.writeFileSync(output,JSON.stringify(makePlan(manifest),null,2)+"\n");
      console.log("Coverage plan written: " + output);
    }
  }
} catch(error) { console.error(error?.stack || String(error)); process.exitCode=1; }
const ROLES = new Set(["console","issuer","target","bystander","same-world","other-world","permission-holder","online-player"]);
function compile(pattern, id) {
  try { return new RegExp(pattern, "i"); }
  catch (error) { throw new Error("Message policy " + id + " has invalid contentPattern: " + error.message); }
}

/**
 * Checks observed delivery events against a declared routing/privacy contract.
 * The adapter supplies events; this module never sends messages.
 * Event: { recipientRole, channel, text, redacted? }.
 */
export function evaluateMessageDelivery(policy, events) {
  const failures = [];
  const allowed = new Set(policy.allowedRecipients || []);
  const required = new Set(policy.requiredRecipients || []);
  const forbidden = new Set(policy.forbiddenRecipients || []);
  const matcher = compile(policy.contentPattern, policy.id);
  const observed = new Set();
  for (const role of [...allowed, ...required, ...forbidden]) {
    if (!ROLES.has(role)) failures.push("Unknown recipient role: " + role);
  }
  for (const event of events || []) {
    const role = String(event.recipientRole || "");
    if (!ROLES.has(role)) { failures.push("Observed event has unknown recipient role: " + role); continue; }
    if (!matcher.test(String(event.text || ""))) continue;
    observed.add(role);
    if (forbidden.has(role)) failures.push("Message leaked to forbidden recipient role: " + role);
    if (!allowed.has(role)) failures.push("Message reached undeclared recipient role: " + role);
    if (policy.sensitive === true && role === "console" &&
        !(policy.consoleMayReceiveRedactedAudit === true && event.redacted === true)) {
      failures.push("Sensitive message appeared in console without explicitly redacted audit.");
    }
  }
  for (const role of required) if (!observed.has(role)) failures.push("Expected message not observed by required recipient role: " + role);
  if (policy.visibility === "console-only" && [...observed].some(role => role !== "console")) failures.push("console-only message reached a player.");
  if (["private-player","private-target","actionbar-private","title-private","bossbar-private"].includes(policy.visibility) &&
      [...observed].some(role => ["bystander","same-world","other-world","permission-holder","online-player"].includes(role))) {
    failures.push("Private message was exposed to an unrelated player.");
  }
  if (policy.visibility === "silent" && observed.size > 0) failures.push("Silent operation emitted a matching message.");
  return { passed: failures.length === 0, policyId: policy.id, observedRecipients: [...observed].sort(), failures };
}
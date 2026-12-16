import crypto from "node:crypto";
import fs from "node:fs";

export function createReport(subject, runner) {
  return {
    schemaVersion:1,
    subject,
    runner,
    startedAt:new Date().toISOString(),
    checks:[],
    evidence:[],
    summary:{planned:0,executed:0,passed:0,failed:0,skipped:0,blocked:0},
    status:"IN_PROGRESS"
  };
}

export function addCheck(report, check) {
  if (!check?.id || !["passed","failed","skipped","blocked"].includes(check.status)) {
    throw new Error("A check requires a stable id and a valid status.");
  }
  if (report.checks.some(item => item.id === check.id)) throw new Error("Duplicate check id: " + check.id);
  if (check.status === "passed" && !check.evidence) throw new Error("A passed check requires evidence: " + check.id);
  report.checks.push({id:check.id,status:check.status,required:check.required !== false,evidence:check.evidence || null,details:check.details || ""});
}

export function finalizeReport(report, requiredEvidence = []) {
  report.summary.planned = report.checks.length;
  report.summary.executed = report.checks.filter(c => c.status === "passed" || c.status === "failed").length;
  report.summary.passed = report.checks.filter(c => c.status === "passed").length;
  report.summary.failed = report.checks.filter(c => c.status === "failed").length;
  report.summary.skipped = report.checks.filter(c => c.status === "skipped").length;
  report.summary.blocked = report.checks.filter(c => c.status === "blocked").length;
  const missingEvidence = requiredEvidence.filter(name => !report.evidence.some(e => e.name === name && e.sha256));
  const requiredFailures = report.checks.filter(c => c.required && c.status !== "passed");
  report.missingEvidence = missingEvidence;
  report.status = requiredFailures.length === 0 && missingEvidence.length === 0 ? "PASSED" : "BLOCKED";
  report.finishedAt = new Date().toISOString();
  return report;
}

export function recordFileEvidence(report, name, filePath) {
  if (!fs.existsSync(filePath)) throw new Error("Evidence file missing: " + filePath);
  const digest = crypto.createHash("sha256").update(fs.readFileSync(filePath)).digest("hex");
  const evidence = {name,sha256:digest,bytes:fs.statSync(filePath).size};
  report.evidence.push(evidence);
  return evidence;
}
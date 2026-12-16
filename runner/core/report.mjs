import crypto from "node:crypto";
import fs from "node:fs";

export function createReport(subject, runner) {
  return {schemaVersion:1,subject,runner,startedAt:new Date().toISOString(),checks:[],evidence:[],
    summary:{planned:0,executed:0,passed:0,failed:0,skipped:0,blocked:0},status:"IN_PROGRESS"};
}

export function addCheck(report, check) {
  if (!check?.id || !["passed","failed","skipped","blocked"].includes(check.status))
    throw new Error("A check requires a stable id and a valid status.");
  if (report.checks.some(item => item.id === check.id)) throw new Error("Duplicate check id: " + check.id);
  if (check.status === "passed" && !check.evidence) throw new Error("A passed check requires an evidence id: " + check.id);
  report.checks.push({id:check.id,status:check.status,required:check.required !== false,
    evidence:check.evidence || null,details:check.details || ""});
}

export function finalizeReport(report, requiredEvidence = []) {
  report.summary.planned=report.checks.length;
  report.summary.executed=report.checks.filter(c=>c.status==="passed"||c.status==="failed").length;
  report.summary.passed=report.checks.filter(c=>c.status==="passed").length;
  report.summary.failed=report.checks.filter(c=>c.status==="failed").length;
  report.summary.skipped=report.checks.filter(c=>c.status==="skipped").length;
  report.summary.blocked=report.checks.filter(c=>c.status==="blocked").length;
  const validHashes=report.evidence.filter(e=>/^[a-f0-9]{64}$/i.test(String(e.sha256||"")));
  const evidenceIds=new Set(validHashes.map(e=>e.id));
  const missingEvidence=requiredEvidence.filter(name=>!validHashes.some(e=>e.name===name));
  const orphanedPassedChecks=report.checks.filter(c=>c.status==="passed"&&!evidenceIds.has(c.evidence)).map(c=>c.id);
  const requiredFailures=report.checks.filter(c=>c.required&&c.status!=="passed");
  const hasRequiredChecks=report.checks.some(c=>c.required);
  report.missingEvidence=missingEvidence;
  report.orphanedPassedChecks=orphanedPassedChecks;
  report.status=hasRequiredChecks&&requiredFailures.length===0&&missingEvidence.length===0&&orphanedPassedChecks.length===0?"PASSED":"BLOCKED";
  report.finishedAt=new Date().toISOString();
  return report;
}

export function recordFileEvidence(report, id, name, filePath) {
  if (!fs.existsSync(filePath)) throw new Error("Evidence file missing: " + filePath);
  if (report.evidence.some(e=>e.id===id)) throw new Error("Duplicate evidence id: " + id);
  const evidence={id,name,sha256:crypto.createHash("sha256").update(fs.readFileSync(filePath)).digest("hex"),
    bytes:fs.statSync(filePath).size};
  report.evidence.push(evidence);
  return evidence;
}
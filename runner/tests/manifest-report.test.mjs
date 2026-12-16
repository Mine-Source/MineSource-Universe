import test from "node:test";
import assert from "node:assert/strict";
import { inspectManifest } from "../core/manifest-validator.mjs";
import { createReport, addCheck, finalizeReport } from "../core/report.mjs";

test("manifest inspection blocks missing Spigot target",()=>{
  const result=inspectManifest({runnerContract:3,schemaVersion:1,plugin:{id:"x",repository:"Mine-Source/x"},
    platforms:[{name:"Paper",required:true}]});
  assert.equal(result.valid,false); assert.ok(result.errors.some(e=>e.includes("Spigot")));
});
test("empty report cannot be marked as passed",()=>{
  assert.equal(finalizeReport(createReport({commit:"abc"},{version:"test"})).status,"BLOCKED");
});
test("report cannot pass when a required test is skipped",()=>{
  const report=createReport({commit:"abc"},{version:"test"});
  report.evidence.push({id:"paper-log",name:"serverLogs",sha256:"a".repeat(64)});
  addCheck(report,{id:"runtime.paper",status:"passed",evidence:"paper-log"});
  addCheck(report,{id:"runtime.spigot",status:"skipped"});
  assert.equal(finalizeReport(report,["serverLogs"]).status,"BLOCKED");
});
test("passed status requires an evidence id",()=>{
  const report=createReport({commit:"abc"},{version:"test"});
  assert.throws(()=>addCheck(report,{id:"gui.private-message",status:"passed"}),/requires an evidence id/);
});
test("passed check with no matching hashed evidence is blocked",()=>{
  const report=createReport({commit:"abc"},{version:"test"});
  addCheck(report,{id:"gui.private-message",status:"passed",evidence:"missing-log"});
  assert.equal(finalizeReport(report).status,"BLOCKED");
  assert.deepEqual(report.orphanedPassedChecks,["gui.private-message"]);
});
test("duplicate check ids are rejected",()=>{
  const report=createReport({commit:"abc"},{version:"test"});
  addCheck(report,{id:"one",status:"failed"});
  assert.throws(()=>addCheck(report,{id:"one",status:"failed"}),/Duplicate check id/);
});
test("runner passes only with hashed evidence and every required check green",()=>{
  const report=createReport({commit:"abc"},{version:"test"});
  report.evidence.push({id:"paper-log",name:"serverLogs",sha256:"a".repeat(64)});
  report.evidence.push({id:"spigot-log",name:"serverLogs",sha256:"b".repeat(64)});
  addCheck(report,{id:"paper",status:"passed",evidence:"paper-log"});
  addCheck(report,{id:"spigot",status:"passed",evidence:"spigot-log"});
  assert.equal(finalizeReport(report,["serverLogs"]).status,"PASSED");
});
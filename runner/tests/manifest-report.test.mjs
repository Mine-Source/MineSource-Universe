import test from "node:test";
import assert from "node:assert/strict";
import { inspectManifest } from "../core/manifest-validator.mjs";
import { createReport, addCheck, finalizeReport } from "../core/report.mjs";

test("manifest inspection blocks missing Spigot target",()=>{
  const result=inspectManifest({runnerContract:3,schemaVersion:1,plugin:{id:"x",repository:"Mine-Source/x"},
    platforms:[{name:"Paper",required:true}]});
  assert.equal(result.valid,false);
  assert.ok(result.errors.some(e=>e.includes("Spigot")));
});
test("report cannot pass when required test is skipped",()=>{
  const report=createReport({commit:"abc"},{version:"test"});
  addCheck(report,{id:"runtime.paper",status:"passed",evidence:"log:paper"});
  addCheck(report,{id:"runtime.spigot",status:"skipped"});
  assert.equal(finalizeReport(report).status,"BLOCKED");
});
test("passed status requires referenced evidence",()=>{
  const report=createReport({commit:"abc"},{version:"test"});
  assert.throws(()=>addCheck(report,{id:"gui.private-message",status:"passed"}),/requires evidence/);
});
test("duplicate check ids are rejected",()=>{
  const report=createReport({commit:"abc"},{version:"test"});
  addCheck(report,{id:"one",status:"failed"});
  assert.throws(()=>addCheck(report,{id:"one",status:"failed"}),/Duplicate check id/);
});
test("runner only passes after required checks and requested artifacts exist",()=>{
  const report=createReport({commit:"abc"},{version:"test"});
  addCheck(report,{id:"paper",status:"passed",evidence:"paper.log"});
  addCheck(report,{id:"spigot",status:"passed",evidence:"spigot.log"});
  report.evidence.push({name:"serverLogs",sha256:"abc123"});
  assert.equal(finalizeReport(report,["serverLogs"]).status,"PASSED");
});
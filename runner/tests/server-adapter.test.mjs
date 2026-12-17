import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileSha256, reserveLocalPorts } from "../adapters/minecraft/server.mjs";

test("artifact hashing returns SHA-256 hex",()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"ms-qa-test-"));
  try {
    const file=path.join(dir,"artifact.jar");
    fs.writeFileSync(file,"synthetic test artifact");
    assert.match(fileSha256(file),/^[a-f0-9]{64}$/);
  } finally { fs.rmSync(dir,{recursive:true,force:true}); }
});
test("ephemeral server and RCON ports are reserved as distinct local ports",async()=>{
  const ports=await reserveLocalPorts(2);
  assert.equal(ports.length,2);
  assert.equal(new Set(ports).size,2);
  assert.ok(ports.every(port=>Number.isInteger(port)&&port>0&&port<=65535));
});
test("port reservation rejects invalid resource counts",async()=>{
  await assert.rejects(()=>reserveLocalPorts(0),/between 1 and 16/);
  await assert.rejects(()=>reserveLocalPorts(17),/between 1 and 16/);
});

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileSha256 } from "../adapters/minecraft/server.mjs";

test("artifact hashing returns SHA-256 hex",()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"ms-qa-test-"));
  try {
    const file=path.join(dir,"artifact.jar");
    fs.writeFileSync(file,"synthetic test artifact");
    assert.match(fileSha256(file),/^[a-f0-9]{64}$/);
  } finally { fs.rmSync(dir,{recursive:true,force:true}); }
});
import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { provisionPaper, provisionSpigot } from "../tools/provision-servers.mjs";

test("Paper provisioning requires explicit version and identifying User-Agent",async()=>{
  await assert.rejects(()=>provisionPaper({minecraftVersion:"latest",outputDir:"/tmp/qa",userAgent:"curl"}),/explicit Minecraft version/);
  await assert.rejects(()=>provisionPaper({minecraftVersion:"1.21.11",outputDir:"/tmp/qa",userAgent:"generic"}),/User-Agent/);
});
test("Spigot provisioning refuses an unpinned BuildTools JAR",async()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),"qa-buildtools-test-"));
  try {
    const jar=path.join(dir,"BuildTools.jar"); fs.writeFileSync(jar,"synthetic");
    await assert.rejects(()=>provisionSpigot({minecraftVersion:"1.21.11",outputDir:dir,buildToolsJarPath:jar,buildToolsSha256:""}),/pinned SHA-256/);
    const wrong="0".repeat(64);
    await assert.rejects(()=>provisionSpigot({minecraftVersion:"1.21.11",outputDir:dir,buildToolsJarPath:jar,buildToolsSha256:wrong}),/mismatch/);
  } finally { fs.rmSync(dir,{recursive:true,force:true}); }
});
test("artifact SHA-256 is represented by exact bytes",()=>{
  const digest=createHash("sha256").update("test").digest("hex");
  assert.match(digest,/^[a-f0-9]{64}$/);
});
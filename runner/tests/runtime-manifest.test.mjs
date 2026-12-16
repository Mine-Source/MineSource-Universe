import test from "node:test";
import assert from "node:assert/strict";
import { validateRuntimeManifest } from "../adapters/minecraft/runtime.mjs";

test("runtime manifest requires both Paper and Spigot server hashes",()=>{
  const result=validateRuntimeManifest({platforms:[{name:"Paper",required:true,serverJarPath:"paper.jar",serverJarSha256:"a".repeat(64)}],
    execution:{actors:[]}});
  assert.ok(result.some(e=>e.includes("Spigot")));
});
test("runtime manifest requires separate console issuer target and bystander identities",()=>{
  const result=validateRuntimeManifest({platforms:["Paper","Spigot"].map(name=>({name,required:true,serverJarPath:name+".jar",serverJarSha256:"b".repeat(64)})),
    execution:{actors:[{role:"console"},{role:"admin"},{role:"issuer"}]}});
  assert.ok(result.some(e=>e.includes("target")));
  assert.ok(result.some(e=>e.includes("bystander")));
});
test("runtime manifest accepts pinned Paper and Spigot plus privacy actors",()=>{
  const result=validateRuntimeManifest({platforms:["Paper","Spigot"].map(name=>({name,required:true,serverJarPath:name+".jar",serverJarSha256:"c".repeat(64)})),
    execution:{actors:["console","admin","issuer","target","bystander"].map((role,i)=>({id:"actor"+i,role}))}});
  assert.deepEqual(result,[]);
});
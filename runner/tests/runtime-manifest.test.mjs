import test from "node:test";
import assert from "node:assert/strict";
import { validateRuntimeManifest } from "../adapters/minecraft/runtime.mjs";

const platforms=["Paper","Spigot"].map(name=>({name,required:true,serverJarPath:name+".jar",serverJarSha256:"b".repeat(64)}));
const baseActors=["console","admin","issuer","target","bystander","player"].map((role,i)=>({id:"actor"+i,role}));
test("runtime manifest requires both Paper and Spigot server hashes",()=>{
  const result=validateRuntimeManifest({platforms:platforms.slice(0,1),execution:{actors:[]}});
  assert.ok(result.some(e=>e.includes("Spigot")));
});
test("runtime manifest requires console/admin/issuer/target/bystander/player roles",()=>{
  const result=validateRuntimeManifest({platforms,execution:{actors:baseActors.filter(a=>a.role!=="target")}});
  assert.ok(result.some(e=>e.includes("target")));
});
test("runtime manifest accepts pinned Paper and Spigot plus privacy actors",()=>{
  const result=validateRuntimeManifest({platforms,execution:{actors:baseActors},scenarios:[{id:"smoke",required:true,assertions:[]}]});
  assert.deepEqual(result,[]);
});
test("runtime manifest rejects duplicate normalized usernames",()=>{
  const actors=[...baseActors,{id:"actor-0",role:"player"}];
  const result=validateRuntimeManifest({platforms,execution:{actors},scenarios:[{id:"smoke",required:true,assertions:[]}]});
  assert.ok(result.some(e=>e.includes("collide")));
});
import test from "node:test";
import assert from "node:assert/strict";
import { DOMAIN_PROFILES, domainProfile, inspectDomainCoverage } from "../core/domain-profiles.mjs";

test("all supported MineSource plugin families have a specialized profile",()=>{
  for(const domain of ["chat","economy","warp","games","cosmetics","admin","core","anticheat","generic"]) {
    const profile=domainProfile(domain);
    assert.ok(profile.requiredInventory.length>0);
    assert.ok(profile.scenarioTemplates.length>0);
  }
});
test("domain profiles add controls without removing common Poka-Yoke rules",()=>{
  const profile=domainProfile("economy");
  for(const key of ["invalid-input","permission-denial","privacy-leak","persistence-failure","rollback"])
    assert.ok(profile.requiredDimensions.includes(key));
  assert.ok(profile.requiredDimensions.includes("concurrency"));
});
test("warp plugin requires teleport-specific runtime coverage",()=>{
  const profile=domainProfile("warp");
  assert.ok(profile.scenarioTemplates.includes("safe-location"));
  assert.ok(profile.scenarioTemplates.includes("async-chunk-loading"));
  assert.ok(profile.scenarioTemplates.includes("no-safe-location"));
});
test("anticheat plugin requires a legitimate and adversarial movement corpus",()=>{
  const profile=domainProfile("anticheat");
  assert.ok(profile.scenarioTemplates.includes("legitimate-movement-corpus"));
  assert.ok(profile.scenarioTemplates.includes("adversarial-packet-corpus"));
  assert.ok(profile.requiredDimensions.includes("replay"));
});
test("generic profile is still fail-closed about required scenario coverage",()=>{
  const result=inspectDomainCoverage({plugin:{domain:"generic"},inventory:{},scenarios:[]});
  assert.equal(result.valid,false);
  assert.ok(result.errors.some(x=>x.includes("startup-and-shutdown")));
});

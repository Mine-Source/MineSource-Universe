import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { scaffoldManifest } from "../core/manifest-scaffold.mjs";
import { inspectManifest } from "../core/manifest-validator.mjs";

const template=JSON.parse(fs.readFileSync(new URL("../../templates/production-assurance-v3.json",import.meta.url),"utf8"));
const descriptor={
  name:"SourceCore",descriptor:"plugin.yml",
  commands:[{id:"sourcecore",description:"Core root command"}],
  permissions:[{id:"sourcecore.admin",default:"op",description:"Administrator access"}],
  dependencies:[{name:"PlaceholderAPI",required:false,source:"softdepend"}]
};

test("manifest scaffold inventories descriptor surfaces and creates blocked scenario placeholders",()=>{
  const manifest=scaffoldManifest({
    template,descriptor,pluginId:"source-core",repository:"Mine-Source/Source-Core",
    domain:"core",capabilities:["lifecycle","items","world-management","public-api"],
    platforms:["Paper","Spigot","Purpur"],minecraftVersion:"1.21.11",artifactPath:"target/SourceCore.jar"
  });
  assert.equal(manifest.plugin.name,"SourceCore");
  assert.equal(manifest.inventory.commands[0].id,"sourcecore");
  assert.equal(manifest.inventory.permissions[0].risk,"high");
  assert.ok(manifest.inventory.integrations.some(item=>item.id==="PlaceholderAPI"));
  for(const id of ["enable-disable-reload","task-and-listener-cleanup","item-boundaries","world-unload","api-contract"])
    assert.ok(manifest.scenarios.some(scenario=>scenario.id===id),id);
  assert.ok(manifest.platforms.every(platform=>platform.name!=="Velocity"||platform.required===false));
  const validation=inspectManifest(manifest);
  assert.equal(validation.valid,false,"scaffolds must never pass before real scenarios are implemented");
  assert.ok(validation.errors.some(error=>error.includes("has no steps")));
});

test("manifest scaffold rejects unverified domain capabilities and platform names",()=>{
  assert.throws(()=>scaffoldManifest({
    template,descriptor,pluginId:"source-core",repository:"Mine-Source/Source-Core",
    domain:"core",capabilities:["invented-capability"],platforms:["Paper"],
    minecraftVersion:"1.21.11",artifactPath:"target/SourceCore.jar"
  }),/Unknown core capability/);
  assert.throws(()=>scaffoldManifest({
    template,descriptor,pluginId:"source-core",repository:"Mine-Source/Source-Core",
    domain:"core",capabilities:["lifecycle"],platforms:["Folia"],
    minecraftVersion:"1.21.11",artifactPath:"target/SourceCore.jar"
  }),/supported platform names/);
});

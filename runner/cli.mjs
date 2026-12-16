import fs from "node:fs";
import path from "node:path";
import { inspectManifest, makePlan } from "./core/manifest-validator.mjs";

const [command,file]=process.argv.slice(2);
try {
  if (!["validate","plan"].includes(command) || !file) {
    console.error("Usage: node runner/cli.mjs <validate|plan> <manifest.json>"); process.exitCode=2;
  } else {
    const absolute=path.resolve(process.cwd(),file);
    if (!fs.existsSync(absolute)) throw new Error("Manifest not found: " + absolute);
    const manifest=JSON.parse(fs.readFileSync(absolute,"utf8"));
    const result=inspectManifest(manifest);
    if (!result.valid) {
      console.error("Runner v3 manifest rejected (fail-closed):");
      for (const error of result.errors) console.error(" - " + error);
      process.exitCode=1;
    } else if (command==="validate") {
      console.log("Manifest valid: " + manifest.plugin.id + "; " + manifest.platforms.length + " platform entries; " +
        (manifest.scenarios || []).length + " scenarios; " + (manifest.messagePolicies || []).length + " message policies.");
    } else {
      const output=path.resolve(process.cwd(),"production-assurance-plan.json");
      fs.writeFileSync(output,JSON.stringify(makePlan(manifest),null,2)+"\n");
      console.log("Coverage plan written: " + output);
    }
  }
} catch(error) { console.error(error?.stack || String(error)); process.exitCode=1; }
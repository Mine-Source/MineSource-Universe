import fs from "node:fs";
import path from "node:path";
import { EphemeralMinecraftServer, fileSha256 } from "./server.mjs";
import { SyntheticMinecraftClient } from "./client.mjs";
import { createMinecraftScenarioAdapter } from "./scenario-adapter.mjs";
import { executeScenario } from "../../core/scenario-engine.mjs";
import { createReport, addCheck, recordFileEvidence, finalizeReport } from "../../core/report.mjs";

function resolvePluginArtifact(manifest, cliPath) {
  const candidate=cliPath||manifest.artifact?.path;
  if(!candidate) throw new Error("Plugin artifact path is required.");
  const absolute=path.resolve(candidate);
  if(!fs.existsSync(absolute)||!fs.statSync(absolute).isFile()) throw new Error("Plugin artifact not found: "+absolute);
  return absolute;
}
function idForActor(id) { return "Q"+String(id).replace(/[^a-z0-9]/gi,"").slice(0,15); }
function writeJunit(report,file) {
  const cases=report.checks.map(check=>{
    const title=String(check.id).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
    return check.status==="passed"
      ? '<testcase classname="MineSource.Assurance" name="'+title+'"/>'
      : '<testcase classname="MineSource.Assurance" name="'+title+'"><failure message="'+check.status+'">'+
        String(check.details||check.status).replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]))+
        '</failure></testcase>';
  }).join("");
  fs.writeFileSync(file,'<?xml version="1.0" encoding="UTF-8"?>\n<testsuite name="MineSource Production Assurance" tests="'+report.checks.length+
    '" failures="'+report.checks.filter(c=>c.status!=="passed").length+'" skipped="'+report.checks.filter(c=>c.status==="skipped").length+'">'+cases+'</testsuite>\n');
}
export function validateRuntimeManifest(manifest) {
  const errors=[];
  const requiredPlatforms=["Paper","Spigot"];
  for(const name of requiredPlatforms) {
    const p=(manifest.platforms||[]).find(x=>x.name===name&&x.required===true);
    if(!p) errors.push("Required platform config missing: "+name);
    else {
      if(!p.serverJarPath) errors.push(name+" serverJarPath is required for ephemeral runtime");
      if(!/^[a-f0-9]{64}$/i.test(String(p.serverJarSha256||""))) errors.push(name+" requires a pinned serverJarSha256");
    }
  }
  const profiles=manifest.execution?.actors||[];
  const roles=new Set(profiles.map(a=>a.role));
  for(const role of ["console","admin","issuer","target","bystander","player"]) if(!roles.has(role)) errors.push("Runtime actor role required: "+role);
  const actorIds=new Set();
  for(const profile of profiles) { if(!profile.id||actorIds.has(profile.id)) errors.push("Actor IDs must be present and unique: "+profile.id); actorIds.add(profile.id); }
  const usernames=new Set();
  for(const profile of profiles) {
    const username=idForActor(profile.id);
    if(usernames.has(username)) errors.push("Synthetic player usernames collide after normalization: "+username);
    usernames.add(username);
  }
  if(!manifest.execution?.timeouts) errors.push("Runtime timeouts are required.");
  if(!(manifest.scenarios||[]).some(s=>s.required!==false)) errors.push("At least one required scenario is required for runtime execution.");
  for(const policy of manifest.messagePolicies||[]) if(policy.visibility==="public-global"&&Number(policy.minimumRecipients)<3)
    errors.push(policy.id+" must require at least three online synthetic recipients.");
  for(const scenario of manifest.scenarios||[]) for(const assertion of scenario.assertions||[]) if(String(assertion).startsWith("message-policy:")) { const id=String(assertion).slice("message-policy:".length); if(!(manifest.messagePolicies||[]).some(p=>p.id===id)) errors.push(scenario.id+" references unknown message policy "+id); }
  return errors;
}

export async function runMinecraftMatrix(manifest, options={}) {
  const runtimeErrors=validateRuntimeManifest(manifest);
  if(runtimeErrors.length) throw new Error("Runtime manifest rejected:\n- "+runtimeErrors.join("\n- "));
  const pluginJar=resolvePluginArtifact(manifest,options.pluginJar);
  const pluginHash=fileSha256(pluginJar);
  const outputDir=path.resolve(options.outputDir||"production-assurance");
  fs.mkdirSync(outputDir,{recursive:true});
  const report=createReport({plugin:manifest.plugin,artifactSha256:pluginHash,repository:manifest.plugin.repository,commit:options.commit||process.env.GITHUB_SHA||"local"},
    {contract:3,version:options.runnerVersion||"0.1.0"});
  const requiredEvidence=["serverLogs","junit","metrics","artifact"];
  if(manifest.evidence?.clientLogs===true) requiredEvidence.push("clientLogs");
  if(manifest.evidence?.jfr===true) requiredEvidence.push("jfr");
  const metrics=[];
  let scenarioFailure=false;

  for(const platform of manifest.platforms.filter(p=>p.required===true&&["Paper","Spigot"].includes(p.name))) {
    const server=new EphemeralMinecraftServer({
      platform:platform.name,serverJar:path.resolve(platform.serverJarPath),serverJarSha256:platform.serverJarSha256,
      pluginJar,pluginName:manifest.plugin.name,startupTimeoutSeconds:manifest.execution.timeouts.startupSeconds
    });
    const actors=new Map();
    let logEvidenceId=null;
    const platformStart=Date.now();
    try {
      const meta=await server.start();
      const admin=manifest.execution.actors.find(a=>a.role==="admin"||a.operator===true);
      if(admin) await server.command("op "+idForActor(admin.id));
      for(const profile of manifest.execution.actors.filter(a=>a.role!=="console")) {
        const client=new SyntheticMinecraftClient({port:meta.port,username:idForActor(profile.id),role:profile.role,version:manifest.execution.clientVersion||false});
        await client.connect(manifest.execution.timeouts.startupSeconds*1000);
        actors.set(profile.id,client);
      }
      const adapter=createMinecraftScenarioAdapter({server,actors,manifest});
      addCheck(report,{id:"runtime."+platform.name+".startup",status:"passed",evidence:"pending"});
      for(const scenario of manifest.scenarios.filter(s=>!s.platforms||s.platforms.includes(platform.name))) {
        const scenarioStarted=Date.now();
        const result=await executeScenario(scenario,adapter,{platform,actors,server,manifest,afterScenario:options.afterScenario},{
          stepTimeoutSeconds:manifest.execution.timeouts.stepSeconds,
          cleanupTimeoutSeconds:manifest.execution.timeouts.stepSeconds,
          failOnScenarioFailure:true
        });
        if(result.status!=="passed"&&scenario.required!==false) scenarioFailure=true;
        metrics.push({platform:platform.name,scenario:scenario.id,durationMs:Date.now()-scenarioStarted,status:result.status});
        // Scenario evidence is linked after the server log has been copied.
        report.checks.push({id:"scenario."+platform.name+"."+scenario.id,status:result.status==="passed"?"passed":"failed",
          required:scenario.required!==false,evidence:"pending",details:result.errors.join("; ")});
      }
    } catch(error) {
      scenarioFailure=true;
      report.checks.push({id:"runtime."+platform.name+".startup",status:"failed",required:true,evidence:"pending",details:String(error?.stack||error)});
    } finally {
      try {
        for(const client of actors.values()) await client.disconnect("QA platform teardown");
      } catch {}
      try { await server.stop(); } catch {}
      const suffix=platform.name.toLowerCase();
      const logOutput=path.join(outputDir,suffix+"-server.log");
      if(server.logFile&&fs.existsSync(server.logFile)) fs.copyFileSync(server.logFile,logOutput);
      else fs.writeFileSync(logOutput,server.logText||"No server log was created.\n");
      if(server.directory) {
        const jfr=path.join(server.directory,"server.jfr");
        if(fs.existsSync(jfr)) {
          const jfrOutput=path.join(outputDir,suffix+"-server.jfr");
          fs.copyFileSync(jfr,jfrOutput);
          recordFileEvidence(report,"jfr-"+suffix,"jfr",jfrOutput);
        }
      }
      const clientOutput=path.join(outputDir,suffix+"-client-events.json");
      const clientEvents=Object.fromEntries([...actors].map(([id,client])=>[id,client.snapshot()]));
      fs.writeFileSync(clientOutput,JSON.stringify(clientEvents,null,2)+"\\n");
      recordFileEvidence(report,"client-logs-"+suffix,"clientLogs",clientOutput);
      try { await server.cleanup(); } catch {}
      const evidence=recordFileEvidence(report,"log-"+suffix,"serverLogs",logOutput);
      logEvidenceId=evidence.id;
      for(const check of report.checks.filter(c=>c.id==="runtime."+platform.name+".startup"||c.id.startsWith("scenario."+platform.name+".")||c.id.startsWith("message-policy."+platform.name+"."))) {
        check.evidence=logEvidenceId;
      }
    }
    metrics.push({platform:platform.name,totalRuntimeMs:Date.now()-platformStart,pluginSha256:pluginHash});
  }

  const metricsFile=path.join(outputDir,"metrics.json");
  fs.writeFileSync(metricsFile,JSON.stringify(metrics,null,2)+"\n");
  recordFileEvidence(report,"metrics-json","metrics",metricsFile);
  recordFileEvidence(report,"plugin-jar","artifact",pluginJar);
  const junitFile=path.join(outputDir,"junit.xml");
  writeJunit(report,junitFile);
  recordFileEvidence(report,"junit-xml","junit",junitFile);
  finalizeReport(report,requiredEvidence);
  const reportFile=path.join(outputDir,"production-assurance-report.json");
  fs.writeFileSync(reportFile,JSON.stringify(report,null,2)+"\n");
  if(report.status!=="PASSED"||scenarioFailure) throw Object.assign(new Error("Minecraft matrix did not pass; see "+reportFile),{report});
  return report;
}

if(process.argv[1]&&path.resolve(process.argv[1])===path.resolve(new URL(import.meta.url).pathname)) {
  try {
    const [manifestFile,pluginJar,outputDir]=process.argv.slice(2);
    if(!manifestFile) throw new Error("Usage: node runner/adapters/minecraft/runtime.mjs <manifest.json> [plugin.jar] [output-dir]");
    const manifest=JSON.parse(fs.readFileSync(path.resolve(manifestFile),"utf8"));
    const report=await runMinecraftMatrix(manifest,{pluginJar,outputDir});
    console.log("Production assurance matrix result: "+report.status+" ("+report.summary.passed+" checks)");
  } catch(error) {
    console.error(error?.stack||String(error));
    process.exitCode=1;
  }
}
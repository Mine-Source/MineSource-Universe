import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawn } from "node:child_process";

function sha256(file) {
  return crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}
async function requestJson(url,headers) {
  const response=await fetch(url,{headers,signal:AbortSignal.timeout(30000)});
  if(!response.ok) throw new Error("HTTP "+response.status+" for "+url);
  return await response.json();
}
async function downloadVerified(url,destination,expectedSha256,headers={}) {
  const response=await fetch(url,{headers,redirect:"follow",signal:AbortSignal.timeout(180000)});
  if(!response.ok) throw new Error("Download failed ("+response.status+"): "+url);
  const buffer=Buffer.from(await response.arrayBuffer());
  const actual=crypto.createHash("sha256").update(buffer).digest("hex");
  if(actual.toLowerCase()!==String(expectedSha256).toLowerCase())
    throw new Error("SHA-256 mismatch for "+destination+": expected "+expectedSha256+", got "+actual);
  fs.mkdirSync(path.dirname(destination),{recursive:true});
  fs.writeFileSync(destination,buffer,{flag:"wx"});
  return {path:destination,sha256:actual,bytes:buffer.length};
}

export async function provisionPaper({minecraftVersion,outputDir,userAgent}) {
  if(!/^\d+\.\d+(\.\d+)?$/.test(String(minecraftVersion||"")))
    throw new Error("Paper requires an explicit Minecraft version, e.g. 1.21.11.");
  if(!userAgent||!userAgent.includes("https://"))
    throw new Error("Paper downloads require an identifying User-Agent with a contact URL.");
  const headers={"User-Agent":userAgent,"Accept":"application/json"};
  const endpoint="https://fill.papermc.io/v3/projects/paper/versions/"+encodeURIComponent(minecraftVersion)+"/builds";
  const builds=await requestJson(endpoint,headers);
  if(!Array.isArray(builds)) throw new Error("Paper downloads API returned an unexpected payload.");
  const stable=builds.filter(b=>b?.channel==="STABLE"&&b?.downloads?.["server:default"]?.url&&
    /^[a-f0-9]{64}$/i.test(String(b.downloads["server:default"].checksums?.sha256||"")))
    .sort((a,b)=>Number(b.id)-Number(a.id))[0];
  if(!stable) throw new Error("No stable Paper build with SHA-256 metadata exists for Minecraft "+minecraftVersion+".");
  const download=stable.downloads["server:default"];
  const destination=path.resolve(outputDir,"paper-"+minecraftVersion+"-"+stable.id+".jar");
  const artifact=await downloadVerified(download.url,destination,download.checksums.sha256,{ "User-Agent":userAgent });
  return {platform:"Paper",minecraftVersion,serverVersion:String(stable.id),channel:"STABLE",downloadUrl:download.url,...artifact};
}

function run(command,args,{cwd,timeoutMs=30*60*1000}={}) {
  return new Promise((resolve,reject)=>{
    const child=spawn(command,args,{cwd,stdio:["ignore","pipe","pipe"],windowsHide:true,detached:process.platform!=="win32"});
    let output="";
    const append=chunk=>{output=(output+String(chunk)).slice(-2_000_000);};
    child.stdout.on("data",append); child.stderr.on("data",append);
    let settled=false;
    const timer=setTimeout(()=>{
      if(settled)return;
      settled=true;
      try { if(process.platform!=="win32"&&child.pid) process.kill(-child.pid,"SIGTERM"); else child.kill("SIGTERM"); } catch {}
      setTimeout(()=>{try{if(child.exitCode===null) child.kill("SIGKILL");}catch{}},5000).unref();
      reject(new Error(command+" timed out.\n"+output.slice(-20000)));
    },timeoutMs);
    child.once("error",error=>{
      if(settled)return; settled=true; clearTimeout(timer); reject(new Error(command+" failed: "+error.message+"\n"+output));
    });
    child.once("close",(code,signal)=>{
      if(settled)return; settled=true; clearTimeout(timer);
      if(code!==0) reject(new Error(command+" exited with code "+code+" ("+signal+").\n"+output.slice(-20000)));
      else resolve(output);
    });
  });
}

export async function provisionSpigot({minecraftVersion,outputDir,buildToolsJarPath,buildToolsSha256,java="java"}) {
  if(!/^\d+\.\d+(\.\d+)?$/.test(String(minecraftVersion||"")))
    throw new Error("Spigot requires an explicit Minecraft version.");
  if(!buildToolsJarPath||!fs.existsSync(buildToolsJarPath))
    throw new Error("A locally supplied, pinned BuildTools.jar is required.");
  if(!/^[a-f0-9]{64}$/i.test(String(buildToolsSha256||"")))
    throw new Error("BuildTools.jar requires a pinned SHA-256.");
  const actualToolsHash=sha256(buildToolsJarPath);
  if(actualToolsHash.toLowerCase()!==buildToolsSha256.toLowerCase())
    throw new Error("BuildTools.jar SHA-256 mismatch.");
  const work=path.resolve(outputDir,"spigot-buildtools-"+minecraftVersion);
  const artifacts=path.resolve(outputDir,"spigot");
  fs.mkdirSync(work,{recursive:true});
  fs.mkdirSync(artifacts,{recursive:true});
  const jar=path.resolve(artifacts,"spigot-"+minecraftVersion+".jar");
  const logs=await run(java,["-jar",path.resolve(buildToolsJarPath),"--rev",minecraftVersion,
    "--output-dir",artifacts,"--final-name",path.basename(jar)],{cwd:work,timeoutMs:45*60*1000});
  if(!fs.existsSync(jar)) throw new Error("BuildTools finished but expected artifact is missing: "+jar);
  return {platform:"Spigot",minecraftVersion,serverVersion:minecraftVersion,buildToolsSha256:actualToolsHash,
    buildToolsPath:path.resolve(buildToolsJarPath),...{path:jar,sha256:sha256(jar),bytes:fs.statSync(jar).size},
    buildLog:logs.slice(-20000)};
}

if(process.argv[1]&&path.resolve(process.argv[1])===path.resolve(new URL(import.meta.url).pathname)) {
  try {
    const [minecraftVersion,outputDir="runtime-artifacts",buildToolsJarPath,buildToolsSha256]=process.argv.slice(2);
    if(!minecraftVersion) throw new Error("Usage: node runner/tools/provision-servers.mjs <minecraft-version> [output-dir] [BuildTools.jar] [BuildTools-sha256]");
    const userAgent=process.env.PAPERMC_USER_AGENT;
    const paper=await provisionPaper({minecraftVersion,outputDir,userAgent});
    const result={minecraftVersion,paper};
    if(buildToolsJarPath) result.spigot=await provisionSpigot({minecraftVersion,outputDir,buildToolsJarPath,buildToolsSha256});
    const lock=path.resolve(outputDir,"servers.lock.json");
    fs.writeFileSync(lock,JSON.stringify(result,null,2)+"\n");
    console.log("Pinned server artifacts recorded in "+lock);
  } catch(error) { console.error(error?.stack||String(error)); process.exitCode=1; }
}
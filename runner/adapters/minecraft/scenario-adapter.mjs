import { setTimeout as delay } from "node:timers/promises";
import { evaluateMessageDelivery } from "../../core/message-policy.mjs";

function escapeLiteral(value) { return String(value??"").toLocaleLowerCase(); }

export function createMinecraftScenarioAdapter({server,actors,manifest}) {
  const profiles=new Map((manifest?.execution?.actors||[]).map(profile=>[profile.id,profile]));
  const actor=(id)=>{
    if(id==="console") return server;
    const value=actors.get(id);
    if(!value) throw new Error("Unknown scenario actor: "+id);
    return value;
  };
  const observations=new Map();

  return {
    async prepare(scenario,context) {
      const starts=new Map();
      for(const [id,value] of actors) starts.set(id,value.sequence||value.snapshot().at(-1)?.sequence||0);
      observations.set(scenario.id,{startedAt:Date.now(),starts,consoleStart:String(server.logText||"")});
      if(context?.beforeScenario) await context.beforeScenario(scenario);
    },
    async execute(step) {
      const target=actor(step.actor);
      switch(step.action) {
        case "console-command": return await server.command(step.command);
        case "player-command": return await target.command(step.command,step.waitMs??500);
        case "player-chat": return await target.chat(step.message,step.waitMs??350);
        case "click-slot": return await target.clickSlot(step.slot,step.button??0,step.mode??0);
        case "wait":
          await delay(Math.max(0,Math.min(60000,Number(step.durationMs??250))));
          return {waitedMs:Number(step.durationMs??250)};
        case "disconnect":
          await target.disconnect();
          return {connected:false};
        case "reconnect":
          await target.connect(step.timeoutMs??45000);
          return {connected:true};
        default: throw new Error("Unsupported scenario action: "+step.action);
      }
    },
    async assert(assertion,scenario) {
      const [kind,actorId,...args]=String(assertion).split(":");
      const baseline=observations.get(scenario.id);
      if(kind==="message-policy") {
        const policyId=[actorId,...args].join(":");
        const policy=(manifest?.messagePolicies||[]).find(x=>x.id===policyId);
        if(!policy) throw new Error("Unknown message policy: "+policyId);
        const events=[];
        const scopeProfile=profiles.get(policy.scopeActor);
        for(const [id,client] of actors) {
          const profile=profiles.get(id);
          if(!profile) continue;
          const start=baseline?.starts.get(id)??0;
          for(const item of client.snapshot().filter(e=>e.sequence>start)) {
            let recipientRole=profile.role;
            if(policy.visibility==="public-global") recipientRole="online-player";
            else if(policy.visibility==="public-world") {
              if(!scopeProfile?.world||!profile.world) throw new Error(policy.id+" requires a world on scopeActor and all actors.");
              recipientRole=profile.world===scopeProfile.world?"same-world":"other-world";
            } else if(policy.visibility==="public-permission") {
              if(!policy.permission) throw new Error(policy.id+" requires an explicit permission node.");
              recipientRole=(profile.permissions||[]).includes(policy.permission)?"permission-holder":"bystander";
            }
            events.push({...item,recipientId:id,recipientRole});
          }
        }
        const startLog=baseline?.consoleStart||"";
        const freshLog=String(server.logText||"").slice(startLog.length);
        for(const line of freshLog.split(/\r?\n/)) if(line) events.push({recipientId:"server-console",recipientRole:"console",channel:"console",text:line});
        return evaluateMessageDelivery(policy,events);
      }
      if(kind==="message-received"||kind==="message-not-received") {
        const target=actor(actorId);
        if(target===server) throw new Error("Message assertions target player actors; use console-log assertions for console output.");
        const needle=escapeLiteral(args.join(":"));
        const start=baseline?.starts.get(actorId)??0;
        const matched=target.snapshot().some(e=>e.sequence>start&&escapeLiteral(e.text).includes(needle));
        return kind==="message-received"?matched:!matched;
      }
      if(kind==="console-log-contains"||kind==="console-log-not-contains") {
        const needle=escapeLiteral([actorId,...args].join(":"));
        const freshLog=String(server.logText||"").slice((baseline?.consoleStart||"").length);
        const matched=escapeLiteral(freshLog).includes(needle);
        return kind==="console-log-contains"?matched:!matched;
      }
      if(kind==="window-title-contains") {
        const target=actor(actorId);
        return escapeLiteral(target.getWindow()?.title).includes(escapeLiteral(args.join(":")));
      }
      if(kind==="actor-connected") return actor(actorId).connected===true;
      if(kind==="actor-disconnected") return actor(actorId).connected===false;
      if(kind==="scenario-precondition") return true;
      throw new Error("Unsupported assertion type: "+kind+" for "+scenario.id);
    },
    async cleanup(action,scenario,context) {
      const [kind,value]=String(action).split(":");
      if(kind==="disconnect-actor") await actor(value).disconnect();
      else if(kind==="console-command") await server.command(value);
      else if(kind==="callback"&&context?.cleanup) await context.cleanup(value,scenario);
      else throw new Error("Unsupported cleanup action: "+action);
    }
  };
}
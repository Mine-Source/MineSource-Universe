import { setTimeout as delay } from "node:timers/promises";

function escapeLiteral(value) { return String(value??"").toLocaleLowerCase(); }

export function createMinecraftScenarioAdapter({server,actors}) {
  const actor=(id)=>{
    if(id==="console") return server;
    const value=actors.get(id);
    if(!value) throw new Error("Unknown scenario actor: "+id);
    return value;
  };
  const observations=new Map();

  return {
    async prepare(scenario,context) {
      observations.set(scenario.id,{steps:[],startedAt:Date.now()});
      if(context?.beforeScenario) await context.beforeScenario(scenario);
    },
    async execute(step) {
      const target=actor(step.actor);
      let result;
      switch(step.action) {
        case "console-command":
          result=await server.command(step.command);
          break;
        case "player-command":
          result=await target.command(step.command,step.waitMs??500);
          break;
        case "player-chat":
          result=await target.chat(step.message,step.waitMs??350);
          break;
        case "click-slot":
          result=await target.clickSlot(step.slot,step.button??0,step.mode??0);
          break;
        case "wait":
          await delay(Math.max(0,Math.min(60000,Number(step.durationMs??250))));
          result={waitedMs:Number(step.durationMs??250)};
          break;
        case "disconnect":
          await target.disconnect();
          result={connected:false};
          break;
        case "reconnect":
          await target.connect(step.timeoutMs??45000);
          result={connected:true};
          break;
        default:
          throw new Error("Unsupported scenario action: "+step.action);
      }
      observations.get(step.scenarioId||"")?.steps.push(result);
      return result;
    },
    async assert(assertion,scenario) {
      const [kind,actorId,...args]=String(assertion).split(":");
      if(kind==="message-received"||kind==="message-not-received") {
        const target=actor(actorId);
        if(target===server) throw new Error("Message assertions target player actors; use console-log assertions for console output.");
        const needle=escapeLiteral(args.join(":"));
        const matched=target.snapshot().some(e=>escapeLiteral(e.text).includes(needle));
        return kind==="message-received"?matched:!matched;
      }
      if(kind==="console-log-contains"||kind==="console-log-not-contains") {
        const needle=escapeLiteral([actorId,...args].join(":"));
        const matched=escapeLiteral(server.logText).includes(needle);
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
import { setTimeout as delay } from "node:timers/promises";

export class SyntheticMinecraftClient {
  constructor({host="127.0.0.1",port,username,version=false,role="player"}) {
    if(!port||!username) throw new Error("Synthetic client requires port and username.");
    this.options={host,port,username,version,role};
    this.bot=null; this.events=[]; this.connected=false; this.sequence=0;
  }
  async connect(timeoutMs=45000) {
    if(this.connected) return this;
    const {default:mineflayer}=await import("mineflayer");
    const bot=mineflayer.createBot({host:this.options.host,port:this.options.port,username:this.options.username,
      auth:"offline",version:this.options.version,hideErrors:false});
    this.bot=bot;
    const record=(channel,text,extra={})=>this.events.push({sequence:++this.sequence,at:Date.now(),
      actor:this.options.username,role:this.options.role,channel,text:String(text??""),...extra});
    bot.on("messagestr",message=>record("chat",message));
    bot.on("actionBar",message=>record("actionbar",message?.toString?.()??message));
    bot.on("title",title=>record("title",title));
    bot.on("bossBarCreated",bar=>record("bossbar",bar?.title?.toString?.()??bar?.title??"",{action:"created",entityId:bar?.entityId??null}));
    bot.on("bossBarUpdated",bar=>record("bossbar",bar?.title?.toString?.()??bar?.title??"",{action:"updated",entityId:bar?.entityId??null}));
    bot.on("bossBarDeleted",bar=>record("bossbar",bar?.title?.toString?.()??bar?.title??"",{action:"deleted",entityId:bar?.entityId??null}));
    bot.on("kicked",reason=>record("kick",reason));
    bot.on("end",reason=>{this.connected=false;record("disconnect",reason);});
    bot.on("error",error=>record("client-error",error?.message||error));
    const controller=new AbortController();
    try {
      return await Promise.race([
        new Promise((resolve,reject)=>{
          bot.once("spawn",()=>{this.connected=true;record("lifecycle","spawn");resolve(this);});
          bot.once("kicked",reason=>reject(new Error(this.options.username+" kicked: "+String(reason))));
          bot.once("error",reject);
        }),
        delay(timeoutMs,undefined,{signal:controller.signal}).then(()=>{
          try{bot.quit("spawn timeout");}catch{}
          throw new Error(this.options.username+" spawn timeout");
        })
      ]);
    } finally { controller.abort(); }
  }
  snapshot() { return this.events.slice(); }
  async command(command,waitMs=500) {
    if(!this.connected||!this.bot) throw new Error("Actor "+this.options.username+" is disconnected.");
    const before=this.sequence;
    this.bot.chat(String(command).startsWith("/")?String(command):"/"+command);
    await delay(Math.max(0,waitMs));
    return this.events.filter(e=>e.sequence>before);
  }
  async chat(message,waitMs=350) {
    if(!this.connected||!this.bot) throw new Error("Actor "+this.options.username+" is disconnected.");
    const before=this.sequence;
    this.bot.chat(String(message));
    await delay(Math.max(0,waitMs));
    return this.events.filter(e=>e.sequence>before);
  }
  getWindow() {
    if(!this.bot?.currentWindow) return null;
    const window=this.bot.currentWindow;
    return {id:window.id,title:String(window.title||""),type:window.type,
      slots:(window.slots||[]).map((item,slot)=>item?{slot,name:item.name,count:item.count,displayName:item.displayName,customName:item.customName}:null)};
  }
  async clickSlot(slot,button=0,mode=0) {
    if(!this.connected||!this.bot?.currentWindow) throw new Error("No active inventory window for "+this.options.username);
    const before=this.sequence;
    await this.bot.clickWindow(Number(slot),Number(button),Number(mode));
    await delay(300);
    return {events:this.events.filter(e=>e.sequence>before),window:this.getWindow()};
  }
  async closeWindow() {
    if(!this.connected||!this.bot?.currentWindow) return false;
    this.bot.closeWindow(this.bot.currentWindow);
    await delay(150);
    return this.bot.currentWindow===null;
  }
  async disconnect(reason="QA scenario disconnect") {
    if(!this.bot) return;
    try{this.bot.quit(reason);}catch{}
    await delay(200);
    this.connected=false; this.bot=null;
  }
}
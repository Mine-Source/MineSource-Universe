import test from "node:test";
import assert from "node:assert/strict";
import { SyntheticMinecraftClient } from "../adapters/minecraft/client.mjs";

test("synthetic client event buffer stays bounded and records dropped evidence",()=>{
  const client=new SyntheticMinecraftClient({port:25565,username:"MSQguest",maxEvents:100});
  for(let i=0;i<150;i++) client.recordEvent("chat","message-"+i);
  assert.equal(client.sequence,150);
  assert.equal(client.eventsDropped,50);
  assert.equal(client.snapshot().length,100);
  assert.equal(client.snapshot()[0].text,"message-50");
});
test("synthetic client rejects buffers outside configured bounds",()=>{
  assert.throws(()=>new SyntheticMinecraftClient({port:1,username:"MSQguest",maxEvents:99}),/between 100 and 100000/);
  assert.throws(()=>new SyntheticMinecraftClient({port:1,username:"MSQguest",maxEvents:100001}),/between 100 and 100000/);
});
test("aborted player command stops before later commands can be sent",async()=>{
  const client=new SyntheticMinecraftClient({port:25565,username:"MSQguest"});
  let sends=0;
  client.connected=true;
  client.bot={chat:()=>{sends++;}};
  const controller=new AbortController();
  const pending=client.command("/help",1000,controller.signal);
  controller.abort(new Error("scenario timeout"));
  await assert.rejects(pending,/scenario timeout|aborted/i);
  await assert.rejects(()=>client.command("/help",0,controller.signal),/scenario timeout|aborted/i);
  assert.equal(sends,1);
});

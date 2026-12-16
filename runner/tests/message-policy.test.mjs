import test from "node:test";
import assert from "node:assert/strict";
import { evaluateMessageDelivery } from "../core/message-policy.mjs";

test("private issuer output rejects leakage to target and bystander",()=>{
  const result=evaluateMessageDelivery({id:"private",visibility:"private-player",contentPattern:"warp saved",
    allowedRecipients:["issuer"],requiredRecipients:["issuer"],forbiddenRecipients:["target","bystander","online-player"]},[
      {recipientId:"issuer1",recipientRole:"issuer",channel:"chat",text:"Warp saved"},
      {recipientId:"target1",recipientRole:"target",channel:"chat",text:"Warp saved"}
    ]);
  assert.equal(result.passed,false);
  assert.ok(result.failures.some(f=>f.includes("target")));
});
test("console-only output fails when a player receives the message",()=>{
  const result=evaluateMessageDelivery({id:"console",visibility:"console-only",contentPattern:"database migration",
    allowedRecipients:["console"],requiredRecipients:["console"],forbiddenRecipients:["issuer","target","bystander"]},[
      {recipientId:"server",recipientRole:"console",channel:"console",text:"database migration completed"},
      {recipientId:"player",recipientRole:"issuer",channel:"chat",text:"database migration completed"}
    ]);
  assert.equal(result.passed,false);
});
test("public broadcast requires the configured number of distinct players",()=>{
  const policy={id:"broadcast",visibility:"public-global",contentPattern:"event started",
    allowedRecipients:["online-player"],requiredRecipients:["online-player"],forbiddenRecipients:[],minimumRecipients:3};
  const events=[{recipientId:"a",recipientRole:"online-player",text:"Event started"},
    {recipientId:"b",recipientRole:"online-player",text:"Event started"}];
  const result=evaluateMessageDelivery(policy,events);
  assert.equal(result.passed,false);
  assert.ok(result.failures.some(f=>f.includes("minimum required is 3")));
});
test("literal selector treats regex syntax as plain text",()=>{
  const result=evaluateMessageDelivery({id:"literal",visibility:"private-player",contentPattern:"(a+)+$",
    allowedRecipients:["issuer"],requiredRecipients:["issuer"],forbiddenRecipients:[]},
    [{recipientId:"issuer",recipientRole:"issuer",text:"Please type (a+)+$ literally"}]);
  assert.equal(result.passed,true);
});
test("sensitive content cannot be copied to console without redaction",()=>{
  const result=evaluateMessageDelivery({id:"secret",visibility:"private-player",contentPattern:"token=secret",
    allowedRecipients:["issuer","console"],requiredRecipients:["issuer"],forbiddenRecipients:["bystander"],
    sensitive:true,consoleMayReceiveRedactedAudit:true},[
      {recipientId:"issuer",recipientRole:"issuer",text:"token=secret"},
      {recipientId:"console",recipientRole:"console",text:"token=secret",redacted:false}
    ]);
  assert.equal(result.passed,false);
});
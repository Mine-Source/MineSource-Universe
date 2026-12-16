const COMMON = ["invalid-input","missing-input","boundaries","permission-denial","duplicate","replay","concurrency","stale-state","disconnect","persistence-failure","rollback","privacy-leak"];

export const DOMAIN_PROFILES = Object.freeze({
  chat: {
    requiredInventory:["commands","permissions","messageSources","integrations"],
    requiredDimensions:["rate-limit","resource-exhaustion"],
    scenarios:["private-message-routing","public-channel-routing","mute-and-bypass","filter-abuse","offline-target"]
  },
  economy: {
    requiredInventory:["commands","permissions","integrations","events","configuration"],
    requiredDimensions:["concurrency","persistence-failure","rollback","duplicate","replay","boundaries"],
    scenarios:["atomic-debit-credit","double-spend-race","negative-overflow-nan","provider-unavailable","crash-consistency"]
  },
  warp: {
    requiredInventory:["commands","permissions","features","gui","integrations","configuration"],
    requiredDimensions:["cross-world","integration-absent","rate-limit","resource-exhaustion","reload-disable"],
    scenarios:["safe-location","world-border-and-claim","async-chunk-loading","logout-during-teleport","cooldown-and-refund","no-safe-location"]
  },
  games: {
    requiredInventory:["commands","permissions","features","gui","events","integrations","configuration"],
    requiredDimensions:["duplicate","replay","concurrency","disconnect","rollback","resource-exhaustion"],
    scenarios:["lobby-to-round-lifecycle","disconnect-and-rejoin","team-and-spectator-isolation","exactly-once-reward","arena-cleanup"]
  },
  cosmetics: {
    requiredInventory:["commands","permissions","features","gui","integrations","configuration","events"],
    requiredDimensions:["duplicate","replay","persistence-failure","rollback","resource-exhaustion"],
    scenarios:["ownership-validation","purchase-rollback","equip-and-unequip","quit-cleanup","particle-budget"]
  },
  admin: {
    requiredInventory:["commands","permissions","gui","integrations","messageSources","configuration"],
    requiredDimensions:["permission-denial","privacy-leak","wrong-sender","stale-state","duplicate"],
    scenarios:["console-vs-player-sender","role-escalation","private-admin-response","destructive-confirmation","provider-fallback"]
  },
  core: {
    requiredInventory:["commands","permissions","features","events","configuration","publicApis"],
    requiredDimensions:["reload-disable","resource-exhaustion","cross-world","disconnect","concurrency"],
    scenarios:["enable-disable-reload","task-and-listener-cleanup","item-boundaries","world-unload","api-contract"]
  },
  anticheat: {
    requiredInventory:["permissions","features","events","integrations","configuration","publicApis"],
    requiredDimensions:["rate-limit","resource-exhaustion","replay","concurrency","privacy-leak"],
    scenarios:["legitimate-movement-corpus","adversarial-packet-corpus","latency-jitter","false-positive-budget","safe-alert-routing"]
  },
  generic: { requiredInventory:["commands","permissions","features","configuration"], requiredDimensions:[], scenarios:["startup-and-shutdown","permission-boundaries","configuration-recovery"] }
});

export function domainProfile(domain) {
  const profile=DOMAIN_PROFILES[domain];
  if(!profile) throw new Error("Unknown plugin domain: "+domain);
  return {
    domain,
    commonDimensions:[...COMMON],
    requiredDimensions:[...new Set([...COMMON,...profile.requiredDimensions])],
    requiredInventory:[...profile.requiredInventory],
    scenarioTemplates:[...profile.scenarios]
  };
}

export function inspectDomainCoverage(manifest) {
  const profile=domainProfile(manifest.plugin?.domain||"");
  const errors=[];
  const inventory=manifest.inventory||{};
  const scenarios=manifest.scenarios||[];
  const covered=new Set(scenarios.flatMap(s=>s.covers||[]));
  for(const kind of profile.requiredInventory) {
    if(!Array.isArray(inventory[kind])||inventory[kind].length===0)
      errors.push("Domain "+profile.domain+" requires non-empty inventory."+kind);
  }
  for(const dimension of profile.requiredDimensions) {
    if(!covered.has(dimension)) errors.push("Domain "+profile.domain+" lacks Poka-Yoke scenario coverage for "+dimension);
  }
  const scenarioIds=new Set(scenarios.map(s=>s.id));
  for(const expected of profile.scenarioTemplates) {
    if(!scenarioIds.has(expected)) errors.push("Domain "+profile.domain+" is missing specialized scenario: "+expected);
  }
  return {valid:errors.length===0,profile,errors};
}

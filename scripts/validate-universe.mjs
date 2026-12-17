import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(root, file), "utf8"));
const errors = [];
const catalog = readJson("catalog/plugins.json");

if (catalog.schemaVersion !== 1) errors.push("catalog.schemaVersion must be 1");
if (!Array.isArray(catalog.plugins) || catalog.plugins.length === 0) errors.push("catalog.plugins must be a non-empty array");

const ids = new Set();
const repos = new Set();
for (const plugin of catalog.plugins || []) {
  if (!plugin.id || ids.has(plugin.id)) errors.push(`Missing or duplicate plugin id: ${plugin.id}`);
  if (plugin.id) ids.add(plugin.id);
  if (!plugin.repository || repos.has(plugin.repository)) errors.push(`Missing or duplicate repository: ${plugin.repository}`);
  if (plugin.repository) repos.add(plugin.repository);
  if (!plugin.assuranceManifest) errors.push(`${plugin.id}: assuranceManifest is required`);
  if (!Array.isArray(plugin.platforms) || plugin.platforms.length === 0) errors.push(`${plugin.id}: at least one platform must be declared`);
  if (Array.isArray(plugin.platforms)) {
    const supported = new Set(["Paper", "Spigot", "Purpur", "Velocity"]);
    for (const platform of plugin.platforms) {
      if (!supported.has(platform)) errors.push(`${plugin.id}: unsupported catalog platform ${platform}`);
    }
    if (!plugin.platforms.some(platform => ["Paper", "Spigot", "Purpur"].includes(platform))) {
      errors.push(`${plugin.id}: at least one Bukkit runtime platform is required`);
    }
    if (plugin.platforms.includes("Velocity") && plugin.id !== "source-anticheatvolt") {
      errors.push(`${plugin.id}: Velocity is reserved exclusively for the Source-AnticheatVolt proxy module`);
    }
  }
}

const template = readJson("templates/production-assurance.json");
const schema = readJson("schemas/production-assurance.schema.json");
const reportSchema = readJson("schemas/assurance-report.schema.json");
const runnerSchema = readJson("schemas/runner-v2-manifest.schema.json");
const runnerV3Schema = readJson("schemas/runner-v3-manifest.schema.json");
if (schema.$schema !== "https://json-schema.org/draft/2020-12/schema") errors.push("Unexpected JSON Schema dialect");
if (!schema.$defs?.inventoryItemArray) errors.push("Schema must define inventoryItemArray");
const platformSchema = schema.properties?.plugin?.properties?.platforms;
for (const required of ["Paper", "Spigot"]) {
  if (!platformSchema?.allOf?.some(rule => rule.contains?.const === required)) {
    errors.push(`Manifest schema must require platform ${required}`);
  }
  if (!template.plugin?.platforms?.includes(required)) {
    errors.push(`Production assurance template must include platform ${required}`);
  }
}
if (runnerSchema.$schema !== schema.$schema || runnerSchema.properties?.runnerContract?.const !== 2 || !runnerSchema.$defs?.scenario) errors.push("Runner v2 compatibility schema is incomplete or uses a different dialect");
if (runnerV3Schema.$schema !== schema.$schema || runnerV3Schema.properties?.runnerContract?.const !== 3 || !runnerV3Schema.$defs?.messagePolicy || !runnerV3Schema.$defs?.scenario) errors.push("Runner v3 schema must declare message policy and scenario contracts");
if (reportSchema.$schema !== schema.$schema || !reportSchema.required?.includes("subject") || !reportSchema.required?.includes("evidence")) errors.push("Assurance report schema is incomplete or uses a different dialect");
if (template.schemaVersion !== 1 || !template.inventory || !template.runtime || !Array.isArray(template.scenarios)) errors.push("Template does not satisfy the manifest contract");

if (errors.length) {
  console.error("MineSource Universe validation failed:");
  for (const error of errors) console.error(" - " + error);
  process.exit(1);
}
console.log(`MineSource Universe validation passed: ${catalog.plugins.length} catalogued plugins.`);

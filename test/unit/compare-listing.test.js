// What a compare can see: standard value sets, and types that share a folder.
import {test} from "node:test";
import assert from "node:assert/strict";
import "./fixtures/ui-stubs.js";
import {registerTypes, pathToComponent, componentsFromZip, buildDeployEntries, parsePackageXml} from "../../addon/core/deploy.js";
import {toSourceFiles, componentsFromSource, sourcePathType} from "../../addon/core/source-format.js";
import {STANDARD_VALUE_SETS} from "../../addon/core/standard-value-sets.js";
const {listComponents} = await import("../../addon/inspector/shared/deploy-api.js");
const {realProblems} = await import("../../addon/inspector/tabs/release-compare.js");

const enc = s => new TextEncoder().encode(s);
const dec = b => new TextDecoder().decode(b);

test("standard value sets are asked for by name", async () => {
  const list = await listComponents({}, ["StandardValueSet"]);
  for (const n of ["LeadSource", "Industry", "CaseStatus", "OpportunityStage", "AccountPlanStatus"]) {
    assert.equal((list.get("StandardValueSet:" + n) || {}).synthetic, true, n);
  }
  assert.equal(list.size, STANDARD_VALUE_SETS.length);
  assert.equal(new Set(STANDARD_VALUE_SETS.map(n => n.toLowerCase())).size, STANDARD_VALUE_SETS.length);
  assert.ok(!STANDARD_VALUE_SETS.includes("QuestionOrigin"), "documented as unreadable");
});

test("a value set the org doesn't have is not a retrieve problem", () => {
  const other = {fileName: "", problem: "Entity of type 'ApexClass' named 'X' cannot be found"};
  assert.deepEqual(realProblems([{fileName: "unpackaged/package.xml", problem: "Entity of type 'StandardValueSet' named 'CareTeamStatus' cannot be found"}, other, {problem: ""}]), [other]);
});

const t = (xmlName, directoryName, suffix, metaFile) => ({xmlName, directoryName, suffix, metaFile, inFolder: false});
registerTypes([
  t("WaveApplication", "wave", "wapp", false), t("WaveDashboard", "wave", "wdash", true), t("WaveXmd", "wave", "xmd", false), t("WaveDataset", "wave", "wds", false),
  t("KeywordList", "moderation", "keywords", false), t("ModerationRule", "moderation", "rule", false),
  t("DiscoveryGoal", "discovery", "goal", false), t("DiscoveryAIModel", "discovery", "model", true),
  t("OrchestrationContext", "iot", "orchestrationContext", false), t("Orchestration", "iot", "orchestration", true),
  t("Territory2Model", "territory2Models", "territory2Model", false), t("Territory2", "territory2Models", "territory2", false)
]);
const FILES = {
  "wave/Sales.wapp": ["WaveApplication", "Sales"], "wave/Pipe.wdash": ["WaveDashboard", "Pipe"], "wave/Pipe.wdash-meta.xml": ["WaveDashboard", "Pipe"],
  "wave/Opps.xmd": ["WaveXmd", "Opps"], "wave/Opps.wds": ["WaveDataset", "Opps"],
  "moderation/Site.Bad.keywords": ["KeywordList", "Site.Bad"], "moderation/Site.Block.rule": ["ModerationRule", "Site.Block"],
  "discovery/G.goal": ["DiscoveryGoal", "G"], "discovery/M.model": ["DiscoveryAIModel", "M"], "discovery/M.model-meta.xml": ["DiscoveryAIModel", "M"],
  "iot/C.orchestrationContext": ["OrchestrationContext", "C"], "iot/O.orchestration": ["Orchestration", "O"], "iot/O.orchestration-meta.xml": ["Orchestration", "O"],
  "territory2Models/FY27/FY27.territory2Model": ["Territory2Model", "FY27"], "territory2Models/FY27/territories/West.territory2": ["Territory2", "FY27.West"]
};

test("types that share a folder are told apart by their suffix", () => {
  for (const [path, [type, fullName]] of Object.entries(FILES)) assert.deepEqual(pathToComponent(path), {type, fullName}, path);
});

test("and keep their type in package.xml, in source format and back from Git", () => {
  const comps = componentsFromZip(new Map(Object.keys(FILES).map(p => [p, enc(`<x>${p}</x>`)])), dec);
  const {entries} = buildDeployEntries([...comps.keys()], comps, "68.0");
  const pkg = parsePackageXml(new Map(entries).get("package.xml"));
  assert.deepEqual(pkg.WaveDashboard, ["Pipe"]);
  assert.deepEqual(pkg.WaveXmd, ["Opps"]);
  assert.deepEqual(pkg.ModerationRule, ["Site.Block"]);
  const src = toSourceFiles(comps, "");
  for (const p of ["wave/Opps.xmd-meta.xml", "wave/Pipe.wdash", "wave/Pipe.wdash-meta.xml", "iot/O.orchestration", "discovery/G.goal-meta.xml"]) assert.ok(src.has(p), p);
  assert.ok(!src.has("wave/Pipe.wdash-meta.xml-meta.xml"));
  const back = componentsFromSource(new Map([...src].map(([p, v]) => [p, typeof v === "string" ? enc(v) : v])), dec);
  assert.deepEqual([...back.keys()].sort(), [...comps.keys()].sort());
  assert.deepEqual(Object.keys(back.get("WaveDashboard:Pipe").files).sort(), ["wave/Pipe.wdash", "wave/Pipe.wdash-meta.xml"]);
  assert.deepEqual(sourcePathType("wave/Opps.xmd-meta.xml"), {type: "WaveXmd", fullName: "Opps"});
  assert.deepEqual(sourcePathType("moderation/Site.Block.rule-meta.xml"), {type: "ModerationRule", fullName: "Site.Block"});
});

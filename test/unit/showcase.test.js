import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {FEATURES, PERSONAS, CHAPTERS, TAB_LABELS, searchFeatures, forPersona} from "../../addon/showcase/features.js";
import {SHOT_SPOTS} from "../../addon/showcase/shots.js";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const shotsScript = fs.readFileSync(path.join(root, "scripts", "readme-screenshots.js"), "utf8");

test("every feature is complete and points at something that exists", () => {
  const ids = new Set();
  const personas = new Set(PERSONAS.map(p => p.id));
  for (const f of FEATURES) {
    assert.ok(!ids.has(f.id), `duplicate id ${f.id}`);
    ids.add(f.id);
    assert.ok(f.title && f.promise && f.keywords, `${f.id}: title, promise and keywords`);
    assert.equal(f.steps.length, 3, `${f.id}: three steps`);
    assert.ok(CHAPTERS.some(c => c.id === f.chapter), `${f.id}: chapter ${f.chapter}`);
    assert.ok(f.personas.length && f.personas.every(p => personas.has(p) && p !== "all"), `${f.id}: personas`);
    assert.ok(TAB_LABELS[f.tab] || f.tab === "builder" || f.tab === "flows" || f.tab === "settings", `${f.id}: tab ${f.tab}`);
    assert.ok(shotsScript.includes(`"${f.shot}": async`), `${f.id}: no shot named ${f.shot} in readme-screenshots.js`);
  }
});

test("every feature has its picture and dots (run npm run readme-shots -- --showcase)", () => {
  for (const f of FEATURES) {
    assert.ok(fs.existsSync(path.join(root, "addon", "showcase", "img", `${f.id}.webp`)), `${f.id}.webp is missing`);
    assert.ok(Array.isArray(SHOT_SPOTS[f.id]), `${f.id} has no entry in shots.js`);
    assert.equal(SHOT_SPOTS[f.id].length, f.steps.length, `${f.id}: one box per step`);
    SHOT_SPOTS[f.id].forEach((s, i) => {
      assert.ok(Array.isArray(s) && s.length === 4, `${f.id}: step ${i + 1} has nothing to light up`);
      const [x, y, w, hgt] = s;
      assert.ok(x >= 0 && y >= 0 && w > 0 && hgt > 0 && x + w <= 100.1 && y + hgt <= 100.1, `${f.id}: step ${i + 1} box inside the picture`);
    });
  }
});

test("Inspector tab ids in the gallery match the panel's tabs", () => {
  const panel = fs.readFileSync(path.join(root, "addon", "inspector", "inspector-panel.js"), "utf8");
  for (const id of Object.keys(TAB_LABELS)) assert.ok(panel.includes(`id: "${id}"`), `no Inspector tab ${id}`);
});

test("I want to… finds the right feature first", () => {
  const top = q => (searchFeatures(q)[0] || {}).id;
  assert.equal(top("compare two profiles"), "access-compare");
  assert.equal(top("find unused fields"), "schema");
  const flowFail = searchFeatures("why did my flow fail").slice(0, 2).map(f => f.id).sort();
  assert.deepEqual(flowFail, ["flows", "logs"]);
  assert.equal(top("who has Modify All Data"), "access-risky");
  assert.equal(top("AI cost"), "usage");
  assert.equal(top("export data to Excel"), "export");
  assert.equal(top("log in as a user"), "users");
  assert.equal(top("deploy to production"), "deploy");
  assert.equal(searchFeatures("").length, FEATURES.length);
  assert.equal(searchFeatures("zzzz").length, 0);
});

test("persona filter keeps only that persona's features", () => {
  assert.equal(forPersona("all").length, FEATURES.length);
  const ba = forPersona("ba");
  assert.ok(ba.length > 5 && ba.every(f => f.personas.includes("ba")));
});

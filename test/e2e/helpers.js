// Browser tests against the mock org: npm run test:e2e.
// Every test file has its own mock server (the org remembers what is written)
// and every test its own browser profile. BROWSER_CHANNEL: msedge (default) or
// chrome.
import {spawn} from "node:child_process";
import {createServer} from "node:net";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {after, before} from "node:test";
import {chromium} from "playwright-core";

export const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const channel = process.env.BROWSER_CHANNEL || "msedge";

const freePort = () => new Promise((resolve, reject) => {
  const s = createServer();
  s.on("error", reject);
  s.listen(0, "127.0.0.1", () => { const {port} = s.address(); s.close(() => resolve(port)); });
});

// → {open(tool, {params, storage, context}), base(), context()}. Fails a test
// file when a page threw an error nobody handled.
export function mockOrg({setup = ""} = {}) {
  let server;
  let browser;
  let port;
  const contexts = [];
  const problems = [];
  const base = () => `http://127.0.0.1:${port}`;

  before(async () => {
    port = await freePort();
    server = spawn(process.execPath, ["scripts/dev-server.js"], {cwd: root, env: {...process.env, PORT: String(port), MOCK_FAST: "1"}, stdio: "ignore"});
    browser = await chromium.launch({channel});
    for (let i = 0; i < 100; i++) {
      if (await fetch(base() + "/smoke.html").then(r => r.ok, () => false)) {
        if (setup) await fetch(base() + setup); // a mock switch every test of the file needs
        return;
      }
      await new Promise(r => setTimeout(r, 100));
    }
    throw new Error("The mock org did not start");
  });
  after(async () => {
    if (browser) await browser.close();
    if (server) server.kill();
    if (problems.length) throw new Error("Errors in the page:\n" + problems.join("\n"));
  });

  async function context(storage = {}) {
    const c = await browser.newContext({viewport: {width: 1280, height: 900}, acceptDownloads: true});
    c.setDefaultTimeout(15000);
    const ai = {provider: "openai_compatible", apiKey: "mock-key", model: "mock-model", baseUrl: base() + "/mock-llm/v1"};
    await c.addInitScript(items => {
      for (const [k, v] of Object.entries(items)) if (localStorage.getItem(k) == null) localStorage.setItem(k, v);
    }, {"chrome.storage:sfoc_tours": JSON.stringify({done: {}, disabled: true, lastSeenVersion: "9999.0.0"}), "chrome.storage:llmConfig": JSON.stringify(ai), ...storage});
    contexts.push(c);
    return c;
  }

  return {
    base, context,
    async open(tool, {params = "", storage, context: c} = {}) {
      const page = await (c || await context(storage)).newPage();
      page.on("pageerror", e => problems.push(`${tool}: ${e.message}`));
      await page.goto(`${base()}/object-creator.html?host=127.0.0.1&view=inspector&openTab=${tool}${params}`);
      await page.waitForSelector(`#insp-tab-${tool}[aria-selected=true]`);
      return page;
    },
    json: p => fetch(base() + p).then(r => r.json())
  };
}

export const byId = (page, id) => page.locator(`[data-testid=${id}]`);

export async function loadCsv(page, object, csv, {operation, mode} = {}) {
  if (operation) await page.locator("select").filter({has: page.locator("option[value=upsert]")}).selectOption(operation);
  if (mode) await page.locator("select").filter({has: page.locator("option[value=bulk]")}).selectOption(mode);
  await page.locator("input[placeholder^='Account / IT_Asset']").fill(object);
  await page.waitForTimeout(900); // the object is described once typing pauses
  await page.locator("textarea[placeholder*='paste CSV']").fill(csv);
  await page.getByRole("button", {name: "Load pasted CSV"}).click();
  await page.locator(".dm-map-row").first().waitFor();
  await page.waitForTimeout(400);
}

export async function enterPin(page, pin, {again = false} = {}) {
  const dialog = byId(page, "pin-dialog");
  await dialog.waitFor();
  await dialog.locator("input").first().fill(pin);
  if (again) await dialog.locator("input").nth(1).fill(pin);
  await dialog.locator("button[type=submit]").click();
}

// The real extension in a real browser. → {worker, context} or null where the
// browser doesn't load unpacked extensions from the command line (Chrome 137+).
export async function realExtension() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sf-ext-"));
  const addon = path.join(root, "addon");
  const c = await chromium.launchPersistentContext(dir, {channel, headless: false,
    args: ["--headless=new", `--disable-extensions-except=${addon}`, `--load-extension=${addon}`]});
  const mine = () => c.serviceWorkers().find(w => w.url().endsWith("background.js"));
  const worker = mine() || await c.waitForEvent("serviceworker", {timeout: 6000}).catch(() => null);
  if (!worker) { await c.close(); return null; }
  return {context: c, worker, id: new URL(worker.url()).host, close: () => c.close()};
}

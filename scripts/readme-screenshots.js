/* global document, window, HTMLTextAreaElement, Image, innerHeight */
// README screenshots: one per feature, captured from the local preview
// (`npm run dev`) against the mock org and the mock AI, so they show no real
// org data and the same content on every run.
//
//   npm run readme-shots                 # every shot
//   npm run readme-shots -- soql apex    # only these
//   npm run readme-shots -- --showcase   # the Settings gallery (addon/showcase)
//
// Env: BASE_URL (default http://127.0.0.1:8321), BROWSER_CHANNEL (default
// msedge). Writes docs/screenshots/<name>.png. Dev-only.
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "docs", "screenshots");
const BASE_URL = process.env.BASE_URL || "http://127.0.0.1:8321";
const PANEL = `${BASE_URL}/smoke.html?host=127.0.0.1&view=inspector`;
const FROZEN_TIME = new Date("2026-11-18T10:00:00Z");
const VIEWPORT = {width: 1280, height: 860};

const wait = (page, ms = 700) => page.waitForTimeout(ms);
// Buttons, tabs and clickable rows all count: many views use role="tab".
const clickable = (page, text) => page.locator("button, [role=tab], [role=button], a", {hasText: text}).first();
async function click(page, text, ms) {
  await clickable(page, text).click();
  await wait(page, ms);
}
async function tab(page, id) {
  await page.click(`#insp-tab-${id}`);
  await wait(page, 1500);
}
async function first(page, selector, ms, text) {
  await page.locator(selector, text ? {hasText: text} : {}).first().click();
  await wait(page, ms);
}
// Puts `selector` at the top of the window (below nothing) for the shot.
async function show(page, selector, offset = 80) {
  await page.evaluate(([sel, off]) => {
    const el = document.querySelector(sel);
    if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - off);
  }, [selector, offset]);
  await wait(page, 300);
}
async function setTextarea(page, selector, value) {
  await page.evaluate(([sel, v]) => {
    const ta = document.querySelector(sel);
    const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
    set.call(ta, v);
    ta.dispatchEvent(new Event("input", {bubbles: true}));
  }, [selector, value]);
  await wait(page, 300);
}
async function pickCombo(page, inputIndex, optionText) {
  await page.locator("input[placeholder^='Search profiles']").nth(inputIndex).click();
  await wait(page, 400);
  await page.locator("[role=option]", {hasText: optionText}).first().click();
  await wait(page, 500);
}
// The OmniStudio tab is unreleased: its dev preview is turned on for its shots only.
async function omniPreview(page) {
  await page.evaluate(() => globalThis.localStorage.setItem("sfoc_omni_preview", "1"));
  await page.reload();
  await page.waitForSelector("#insp-tab-omni", {timeout: 15000});
  await page.addStyleTag({content: "#fake-record { display: none !important; }"});
}
async function metadataItem(page, kind, text) {
  await tab(page, "metadata");
  if (kind) await click(page, kind, 2000);
  await first(page, ".md-row", 2500, text);
}

// One entry per README screenshot: name -> what to open before the shot.
const SHOTS = {
  "inspector-tabs": async (page) => { await tab(page, "soql"); await click(page, "Run SOQL", 1500); },
  "records": async (page) => {
    await tab(page, "records");
    await page.locator("input").first().fill("Account");
    await click(page, "Load Object", 2500);
  },
  "soql": async (page) => { await tab(page, "soql"); await click(page, "Run SOQL", 1500); await show(page, ".sq3-editor-card", 10); },
  "soql-ai-fix": async (page) => {
    await tab(page, "soql");
    const llm = page.getByLabel(/Enable LLM assistance/);
    if (await llm.count() && !(await llm.isChecked())) await llm.check();
    await setTextarea(page, ".sq3-editor-card textarea", "SELECT Id, Nme FROM Account LIMIT 50");
    await click(page, "Run SOQL", 4000);
    await show(page, ".sq3-editor-card", 10);
  },
  "apex": async (page) => { await tab(page, "apex"); await click(page, /^Execute$/, 3000); },
  "export": async (page) => { await tab(page, "export"); await click(page, "Run Preview", 3000); },
  "import": async (page) => {
    await tab(page, "import");
    await setTextarea(page, "textarea", "Name,Industry,Phone\nAcme Corp,Technology,555-0100\nGlobex,Energy,555-0101\nInitech,Finance,555-0102");
    await click(page, "Load pasted CSV", 1500);
    await page.locator("input[placeholder^='Account / IT_Asset']").fill("Account");
    await wait(page, 1500);
    await click(page, "Auto-suggest", 1500);
  },
  "import-undo": async (page) => {
    await fetch(`${BASE_URL}/services/mock-import?reset=1`);
    await tab(page, "import");
    await page.locator("select").filter({has: page.locator("option[value=upsert]")}).selectOption("update");
    await setTextarea(page, "textarea", "Id,Name,Industry\n001dN00000Undo1AAA,Acme Corp,Technology\n001dN00000Undo2AAA,Globex,Energy\n001dN00000Undo3AAA,Initech,Retail");
    await click(page, "Load pasted CSV", 800);
    await page.locator("input[placeholder^='Account / IT_Asset']").fill("Account");
    await wait(page, 1500);
    await click(page, "Auto-suggest", 800);
    await page.click("[data-testid=dm-import-run]");
    await page.waitForSelector("[data-testid=dm-import-result]", {timeout: 15000});
    await wait(page, 1500);
    await click(page, "Undo this import", 1500);
    await show(page, "[data-testid=dm-import-result]", 60);
  },
  "api-explorer": async (page) => { await tab(page, "api"); await click(page, "Describe Account", 500); await click(page, "Send", 2500); },
  "logs-ai": async (page) => {
    await tab(page, "logs");
    await click(page, "Load logs", 2000);
    await page.locator("button", {hasText: "Analyze"}).nth(1).click();
    await wait(page, 4500);
    await show(page, ".insp-panel, [role=tabpanel]", 10);
  },
  "logs-profile": async (page) => {
    await tab(page, "logs");
    await click(page, "Load logs", 2000);
    await page.locator("button", {hasText: /^View$/}).nth(1).click();
    await wait(page, 2500);
    await click(page, "Profile", 2500);
    await show(page, ".lp-seg", 120);
  },
  "users": async (page) => { await tab(page, "users"); await first(page, ".usr-row", 2500); },
  "users-access-check": async (page) => {
    await tab(page, "users");
    await first(page, ".usr-row", 2500);
    await click(page, "Access Check", 1500);
    await page.locator("input[placeholder^='e.g. Account']").fill("Account");
    await click(page, /^Check$/, 2500);
  },
  "coverage": async (page) => { await tab(page, "coverage"); await wait(page, 1500); },
  "access-compare": async (page) => {
    await tab(page, "access");
    await pickCombo(page, 0, "Standard User");
    await pickCombo(page, 1, "System Administrator");
    await page.locator("button", {hasText: /^Compare$/}).last().click();
    await wait(page, 4000);
  },
  "access-sharing": async (page) => {
    await tab(page, "access");
    await click(page, "Sharing settings", 1500);
    await page.locator(".ff-combo-input").nth(1).click();
    await wait(page, 400);
    const other = page.locator("[role=option]", {hasText: /UAT|localhost/}).first();
    if (await other.count()) { await other.click(); await wait(page, 600); }
    const go = page.locator("button", {hasText: /^Compare/}).last();
    if (await go.isEnabled().catch(() => false)) { await go.click(); await wait(page, 4000); }
  },
  "access-risky": async (page) => { await tab(page, "access"); await click(page, "Risky access", 2500); },
  "access-approvals": async (page) => { await tab(page, "access"); await click(page, "Approvals", 3500); },
  "metadata-apex": async (page) => { await metadataItem(page, null); },
  "metadata-flow": async (page) => { await metadataItem(page, "Flows"); },
  "flow-scan": async (page) => {
    await tab(page, "metadata");
    await click(page, "Flows", 1500);
    await click(page, /^Scan · /, 3000);
    await page.locator(".md-scan-name", {hasText: "Renewal Reminders"}).click();
    await wait(page, 400);
    await show(page, ".md-top", 10);
  },
  "soql-plan": async (page) => {
    await tab(page, "soql");
    await setTextarea(page, ".sq3-editor-card textarea", "SELECT Id, Name FROM Account WHERE Industry = 'Energy'");
    await click(page, /^Plan$/, 1200);
  },
  "recycle-restore": async (page) => {
    await fetch(`${BASE_URL}/services/mock-import?reset=1`);
    await tab(page, "soql");
    await page.getByLabel(/Recycle Bin/).first().check({force: true});
    await setTextarea(page, ".sq3-editor-card textarea", "SELECT Id, Name, Industry, IsDeleted FROM Account WHERE IsDeleted = true");
    await click(page, "Run SOQL", 1500);
    const ticks = page.locator(".soql-results-table tbody input[type=checkbox]");
    await ticks.nth(0).check();
    await ticks.nth(1).check();
    await show(page, ".sq3-results-card", 300);
  },
  "events": async (page) => {
    await tab(page, "events");
    await page.getByLabel("Add an event").fill("Order Event");
    await page.getByRole("option", {name: /Order Event/}).first().click();
    await page.getByLabel("Add an event").fill("Account Change");
    await page.getByRole("option", {name: /Account Change/}).first().click();
    await page.getByLabel("Start with").selectOption("all");
    await click(page, "▶ Watch", 1500);
    await page.locator(".ev-head").nth(1).click();
    await wait(page, 300);
  },
  "metadata-agents": async (page) => {
    await tab(page, "metadata");
    await click(page, "Agents", 1500);
    await page.locator(".md-row", {hasText: "Billing_Assistant"}).click();
    await page.waitForSelector(".ag-sub", {timeout: 20000});
    await show(page, ".md-detail", 10);
  },
  "limits-trend": async (page) => {
    await page.evaluate(() => {
      const t0 = Date.now();
      const points = Array.from({length: 44}, (_, i) => ({t: t0 - (43 - i) * 86400e3 - 3600e3, v: {DataStorageMB: [3400 + i * 18, 5000], FileStorageMB: [9000 + i * 30, 20480],
        DailyApiRequests: [3000 + (i * 7919) % 5200, 15000], DailyAsyncApexExecutions: [20000 + (i * 104729) % 60000, 250000]}}));
      globalThis.localStorage.setItem("chrome.storage:sfoc_limits:FAKE_SESSION", JSON.stringify(points));
    });
    await tab(page, "org");
    await page.waitForSelector(".lt-grid");
    await wait(page, 800);
    await show(page, "[data-testid=limits-trend]", 120);
  },
  "production-warning": async (page) => {
    await fetch(`${BASE_URL}/mock-org?production=1`);
    try {
      await page.reload();
      await tab(page, "apex");
      await page.waitForSelector(".prod-bar");
      await setTextarea(page, "textarea", "update [SELECT Id FROM Account WHERE Industry = null];");
      await click(page, /^Execute$/, 800);
    } finally { await fetch(`${BASE_URL}/mock-org?production=0`); }
  },
  "palette": async (page) => {
    await page.keyboard.press("Control+k");
    await page.locator(".cmdk-input").fill("acc");
    await wait(page, 1200);
  },
  "metadata-lwc": async (page) => { await metadataItem(page, "LWC"); },
  "metadata-validation": async (page) => { await metadataItem(page, "Validation Rules"); },
  "metadata-cmdt": async (page) => { await metadataItem(page, "Custom Metadata"); },
  "metadata-schema": async (page) => {
    await tab(page, "metadata");
    await click(page, "Schema", 2500);
    await click(page, /^Data quality$/, 1200);
    await click(page, "Analyze data", 3500);
  },
  "metadata-new": async (page) => {
    await tab(page, "metadata");
    await click(page, "＋ New", 2000);
    await page.locator("input[placeholder^='PascalCase']").fill("InvoiceReminder");
    await page.locator("input[placeholder^='e.g. Service that closes']").fill("Batch job that emails the owner of every invoice overdue by 7 days, with a test class");
    await wait(page, 500);
  },
  "org-handbook": async (page) => {
    await tab(page, "metadata");
    await click(page, "Org Handbook", 2000);
    // No AI summary: the shot shows the handbook itself, without the confirm box.
    const ai = page.getByLabel(/AI business summary/);
    if (await ai.count() && await ai.isChecked()) await ai.uncheck();
    await click(page, "Build the handbook", 9000);
    await page.evaluate(() => window.scrollTo(0, 0));
  },
  "omnistudio-datamappers": async (page) => {
    // A Data Mapper compared with the same one in UAT.
    await omniPreview(page);
    await tab(page, "omni");
    await wait(page, 2000);
    await first(page, ".omni-list-row", 3000, "PaymentResponseTransform");
    await click(page, "⚖️ Compare", 2500);
    await click(page, "Same as left", 4000);
    await show(page, ".omni-detail", 10);
  },
  "users-actions": async (page) => {
    await tab(page, "users");
    await first(page, ".usr-row", 2500);
    await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find(x => x.textContent.trim() === "Clone User");
      if (b) b.scrollIntoView({block: "center"});
    });
    await wait(page, 400);
  },
  "omnistudio": async (page) => { await omniPreview(page); await tab(page, "omni"); await wait(page, 3000); },
  "ai-builder": async (page) => {
    await click(page, "AI Object Builder", 1500);
    await click(page, "AI Builder", 1000);
    await page.locator("textarea.aib-input").fill("A report for my sales reps showing their recently closed opportunities");
    await page.locator("button", {hasText: /^Build$/}).click();
    await wait(page, 9000);
  },
  "org-info": async (page) => { await tab(page, "org"); await wait(page, 2500); },
  "app-tabs": async (page) => { await tab(page, "apptabs"); await wait(page, 1500); },
  "sandshift-compare": async (page) => { await tab(page, "release"); await page.locator("button", {hasText: /^Compare$/}).last().click(); await wait(page, 7000); },
  "sandshift-deploy": async (page) => {
    // Compare, pick the differences, then validate them against the target.
    await tab(page, "release");
    await page.locator("button", {hasText: /^Compare$/}).last().click();
    await wait(page, 7000);
    await page.locator("thead input[type=checkbox]").first().check().catch(() => {});
    await wait(page, 600);
    await click(page, "Next: validate & deploy", 2000);
    const noSteps = page.locator("button", {hasText: /^No steps/});
    if (await noSteps.count()) { await noSteps.first().click(); await wait(page, 1500); }
    const validate = page.locator("button", {hasText: /^Validate$/}).last();
    if (await validate.isEnabled().catch(() => false)) {
      await validate.click();
      await wait(page, 1500);
      if (await noSteps.count()) { await noSteps.first().click(); await wait(page, 1000); }
      await wait(page, 7000);
    }
  },
  "sandshift-history": async (page) => { await tab(page, "release"); await click(page, "Versions, rollback", 2500); },
  "sandshift-manual": async (page) => {
    // The runbook is built from what is picked in Compare.
    await tab(page, "release");
    await page.locator("button", {hasText: /^Compare$/}).last().click();
    await wait(page, 7000);
    await page.locator("thead input[type=checkbox]").first().check().catch(() => {});
    await wait(page, 600);
    await click(page, "What a deploy can", 3000);
  },
  "sandshift-impact": async (page) => {
    await tab(page, "release");
    await click(page, "Safe to change", 2000);
    const name = page.locator("input[aria-label='Component name']").first();
    await name.click();
    await name.fill("Invoice__c.Amount__c");
    await wait(page, 600);
    await name.press("Enter");
    await wait(page, 400);
    await click(page, /^Check impact$/, 5000);
  },
  "sandbox-studio": async (page) => {
    await tab(page, "release");
    await click(page, "Sandbox Studio", 2000);
    await click(page, "Refresh list", 2500);
    await first(page, ".sbx-name", 1500);
  },
  "builder-chat": async (page) => {
    await click(page, "AI Object Builder", 1500);
    await page.locator("textarea").first().fill("Track customer support tickets for accounts with priority and SLA");
    await page.locator(".enhance-btn-inside").first().click();
    await wait(page, 4000);
  },
  "builder-plan": async (page) => {
    await click(page, "AI Object Builder", 1500);
    const box = page.locator("textarea").first();
    await box.fill("Track customer support tickets for accounts with priority, status and SLA due date");
    await box.press("Enter");
    await wait(page, 7000);
    await page.evaluate(() => window.scrollTo(0, 0));
    await wait(page, 300);
  },
  "ai-usage": async (page) => {
    await SHOTS["soql-ai-fix"](page);
    await wait(page, 300);
  }
};

// Shots that are not the panel.
const PAGES = {
  "ai-flows": async (page) => {
    // ⚡ AI Flows: Salesforce's "Send an Email" sample, planned and built.
    await page.goto(`${BASE_URL}/smoke.html?host=127.0.0.1&view=builder&builderTab=flows`);
    await wait(page, 2000);
    await page.addStyleTag({content: "#fake-record { display: none !important; }"});
    await page.locator(".afl-sample", {hasText: "Send an Email"}).click();
    await page.locator("button", {hasText: "Draft with AI"}).click();
    await wait(page, 5000);
    await page.locator("button", {hasText: /^Create Flow$/}).click();
    await wait(page, 6000);
    await page.locator(".afl-canvas [data-node]").first().click();
    await wait(page, 500);
    await show(page, ".afl-flow", 10);
  },
  "records-show-all": async (page) => {
    // The panel on an Account record page: Show All Data.
    await page.goto(`${PANEL}&openRecObj=Account&openRecId=001dN0000000000000`);
    await page.waitForSelector("[role=tab]", {timeout: 15000});
    await page.addStyleTag({content: "#fake-record { display: none !important; }"});
    await wait(page, 2500);
    await page.locator("button.rec-obj-showall").click();
    await wait(page, 2500);
  },
  "api-names": async (page) => {
    // The harness's fake Order record page with the launcher and side panel
    // (test/smoke.html runs the real content script), API names switched on.
    await page.setViewportSize({width: 1440, height: 860});
    await page.goto(`${BASE_URL}/smoke.html?host=127.0.0.1#/lightning/r/Order/801dN0000000000001/view`);
    await wait(page, 2500);
    await page.addStyleTag({content: "body > #root { display: none !important; } #fake-record { margin: 26px 0 0 40px !important; width: 340px; }"});
    // The harness's chrome.runtime stand-in has no id, which the content
    // script needs before it adds its launcher: give it one and load it again.
    await page.evaluate(() => {
      globalThis.chrome.runtime.id = "dev";
      const s = document.createElement("script");
      s.src = "button.js?shot";
      document.body.appendChild(s);
    });
    await wait(page, 1500);
    await page.click("#sf-object-creator-btn");
    await wait(page, 3500);
    const panel = page.frames().find(fr => fr !== page.mainFrame());
    await panel.locator("button", {hasText: "Show API Names"}).first().click();
    await wait(page, 4000);
  },
  "settings-usage": async (page) => {
    // 30 days of made-up usage (numbers only), the same on every run.
    const {addToTotals, buildEntry} = await import("../addon/core/ai-usage.js");
    const mix = [
      ["Log analysis", "Anthropic Claude", "claude-sonnet-5-5", 13800, 650, 9000],
      ["Explain SOQL", "Anthropic Claude", "claude-sonnet-5-5", 900, 160, 0],
      ["SOQL from text", "OpenAI", "gpt-6.2-sol", 1300, 120, 0],
      ["New Apex with AI", "Anthropic Claude", "claude-sonnet-5-5", 5200, 1800, 3000],
      ["Explain a flow", "OpenAI", "gpt-6.2-sol", 3100, 420, 1200]
    ];
    let totals = null;
    for (let d = 29; d >= 0; d--) {
      const calls = 1 + ((d * 7) % 5) + (d % 7 < 5 ? 2 : 0);
      for (let k = 0; k < calls; k++) {
        const [feature, provider, model, input, output, cached] = mix[(d + k * 3) % mix.length];
        const e = buildEntry({feature, provider, model, usage: {input, output, reasoning: 0, cached}, messages: [], reply: ""});
        totals = addToTotals(totals, {...e, at: FROZEN_TIME.getTime() - d * 864e5 - (calls - k) * 600e3});
      }
    }
    await page.addInitScript(tot => {
      globalThis.localStorage.setItem("sfoc_ai_usage_totals", tot);
      globalThis.localStorage.setItem("llmConfig", JSON.stringify({provider: "claude", model: "claude-sonnet-5-5", apiKey: "mock-key"}));
    }, JSON.stringify(totals));
    await page.goto(`${BASE_URL}/options.html#settings`);
    await wait(page, 1500);
    await show(page, "#ai-usage", 16);
  },
  "settings-ai": async (page) => {
    await page.goto(`${BASE_URL}/options.html#settings`);
    await wait(page, 1200);
    await page.locator(".opt-provider", {hasText: "Free (test)"}).click();
    await wait(page, 400);
    await page.evaluate(() => document.querySelector(".opt-card").scrollIntoView({block: "start"}));
    await wait(page, 300);
  },
  "launcher": async (page) => {
    await page.setViewportSize({width: 1440, height: 860});
    // A stand-in Salesforce page with the launcher and the open sidebar (the
    // real panel), as the content script lays them out.
    const svg = (fs.readFileSync(path.join(root, "addon", "button.js"), "utf8").match(/btn\.innerHTML = `(<svg[\s\S]*?<\/svg>)`/) || [])[1] || "";
    await page.goto(`${BASE_URL}/smoke.html?host=127.0.0.1&view=inspector`);
    await page.setContent(`<!doctype html><html><body style="margin:0;font-family:Segoe UI,Arial,sans-serif;background:#f3f3f3">
      <div style="height:48px;background:#fff;border-bottom:1px solid #ddd;display:flex;align-items:center;padding:0 16px;color:#032d60;font-weight:600">Sales &nbsp;·&nbsp; Accounts &nbsp;·&nbsp; Contacts &nbsp;·&nbsp; Opportunities &nbsp;·&nbsp; Reports</div>
      <div id="sf-record" style="margin:16px;width:440px;background:#fff;border-radius:8px;padding:16px;box-shadow:0 1px 3px rgba(0,0,0,.1)">
        <div style="font-size:12px;color:#706e6b">Account</div><div style="font-size:20px;font-weight:700;color:#080707">Acme Corp</div>
        <div style="margin-top:14px;display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:13px;color:#3e3e3c">
          <div>Industry<br><b>Technology</b></div><div>Phone<br><b>555-0100</b></div><div>Type<br><b>Customer</b></div><div>Owner<br><b>Priya Nair</b></div></div></div>
      <div id="sf-launch" style="position:fixed;right:954px;bottom:24px;width:42px;height:42px;border-radius:50%;background:#032d60;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,.25)">${svg}</div>
      <iframe id="sf-panel" src="${PANEL}" style="position:fixed;top:0;right:0;width:940px;height:100%;border:0;box-shadow:-4px 0 18px rgba(0,0,0,.18);background:#fff"></iframe>
      </body></html>`);
    await wait(page, 4000);
    const panel = page.frames().find(fr => fr !== page.mainFrame() && fr.url().includes("smoke.html"));
    if (panel) {
      await panel.addStyleTag({content: "#fake-record { display: none !important; }"});
      await panel.click("#insp-tab-soql");
      await wait(page, 1500);
      await panel.locator("button", {hasText: "Run SOQL"}).first().click();
      await wait(page, 2000);
    }
  }
};

async function newPage(browser) {
  const context = await browser.newContext({viewport: VIEWPORT, reducedMotion: "reduce"});
  await context.addInitScript(() => {
    const ls = globalThis.localStorage;
    ls.setItem("sfoc_theme", "light");
    const seen = JSON.stringify({done: {}, disabled: true, lastSeenVersion: "9999.0.0"});
    ls.setItem("sfoc_tours", seen);
    ls.setItem("chrome.storage:sfoc_tours", seen);
    ls.setItem("chrome.storage:sfoc_launcher_tip_seen", "true");
    // ✨ features answer from the dev server's mock AI, never a real provider.
    const ai = JSON.stringify({provider: "openai_compatible", apiKey: "mock-key", model: "mock-model", baseUrl: "http://127.0.0.1:8321/mock-llm/v1"});
    ls.setItem("chrome.storage:llmConfig", ai);
    ls.setItem("llmConfig", ai);
  });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  await page.clock.install({time: FROZEN_TIME});
  return {context, page};
}

// ── --showcase: the Settings feature gallery ─────────────────────────────
// Same shots, saved as 800px WebP (quality 0.6) in addon/showcase/img/<feature id>.webp,
// plus where each step's control is on the picture (addon/showcase/shots.js).
const showcaseDir = path.join(root, "addon", "showcase");
const SHOWCASE_WIDTH = 800;
const SHOWCASE_QUALITY = 0.6;

// Each step's control as [x, y, w, h] in % of the window. A step with no `at`,
// or whose `at` isn't on screen, gets the visible control whose text best
// matches the step's words (reported, so a poor guess gets an explicit `at`).
function measureSpots(steps) {
  // "#id", ".class", "[attr]", or a tag with or without .class / [attr] / :pseudo.
  const isSelector = at => /^[#.[]/.test(at) || /^[a-z][a-z0-9-]*([.#[:]|$)/.test(at);
  // Controls in same-origin iframes (the side panel on a record page) count
  // too, measured in the window's coordinates.
  const docs = [{doc: document, dx: 0, dy: 0}];
  for (const fr of document.querySelectorAll("iframe")) {
    try {
      const fr0 = fr.getBoundingClientRect();
      if (fr.contentDocument) docs.push({doc: fr.contentDocument, dx: fr0.left, dy: fr0.top});
    } catch { /* cross-origin */ }
  }
  const offsetOf = new Map();
  const rectOf = el => {
    const r = el.getBoundingClientRect();
    const o = offsetOf.get(el.ownerDocument) || {dx: 0, dy: 0};
    return {left: r.left + o.dx, top: r.top + o.dy, width: r.width, height: r.height, right: r.right + o.dx, bottom: r.bottom + o.dy};
  };
  for (const d of docs) offsetOf.set(d.doc, d);
  const all = sel => docs.flatMap(d => [...d.doc.querySelectorAll(sel)]);
  const visible = el => {
    const r = rectOf(el);
    return r.width > 4 && r.height > 4 && r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth;
  };
  const textOf = el => (el.innerText || el.placeholder || el.getAttribute("aria-label") || el.textContent || "").replace(/\s+/g, " ").trim();
  const CONTROLS = "button, [role=tab], [role=button], a, label, summary, h1, h2, h3, h4, th, input, textarea, select, legend";
  const controls = () => all(CONTROLS).filter(visible);
  const byText = text => {
    const list = controls();
    return list.find(el => textOf(el) === text) || list.find(el => textOf(el).startsWith(text)) || list.find(el => textOf(el).includes(text));
  };
  const STOP = new Set(["open", "then", "the", "and", "with", "your", "this", "that", "from", "into", "each", "every", "pick", "see", "tab", "its", "for", "one", "any", "you", "what", "who", "how", "out", "are", "can", "get"]);
  const words = t => t.toLowerCase().replace(/[^a-z0-9 ]+/g, " ").split(" ").filter(w => w.length > 2 && !STOP.has(w)).map(w => (w.length > 4 ? w.replace(/(ing|ed|es|s)$/, "") : w));
  const used = new Set();
  const guess = text => {
    const want = words(text);
    let best = null;
    for (const el of controls()) {
      const t = textOf(el).toLowerCase();
      if (!t || t.length > 80 || used.has(el)) continue;
      const score = want.filter(w => t.includes(w)).length;
      const r = rectOf(el);
      // Prefer the tool's own content over the panel's tab bar and header.
      const s = score + (r.top > 170 ? 0.3 : 0) - (r.width * r.height > 200000 ? 1 : 0);
      if (score && (!best || s > best.s)) best = {el, s};
    }
    return best && best.el;
  };
  const pct = (v, of) => Math.round((v / of) * 1000) / 10;
  return steps.map(({at, t}) => {
    let el = null;
    try { el = at ? (isSelector(at) ? all(at).find(visible) : byText(at)) : null; } catch { el = null; }
    let guessed = null;
    if (!el) {
      el = guess(t);
      if (el) guessed = textOf(el).slice(0, 40) || el.tagName.toLowerCase();
    }
    if (!el) return {spot: null};
    used.add(el);
    const r = rectOf(el);
    const pad = 4;
    const x = Math.max(0, r.left - pad);
    const y = Math.max(0, r.top - pad);
    const w = Math.min(window.innerWidth - x, r.width + pad * 2);
    const hgt = Math.min(window.innerHeight - y, r.height + pad * 2);
    return {spot: [pct(x, window.innerWidth), pct(y, window.innerHeight), pct(w, window.innerWidth), pct(hgt, window.innerHeight)], guessed};
  });
}

// PNG → WebP in the browser (canvas), so no image tools are needed.
async function toWebp(browser, png) {
  const page = await browser.newPage();
  try {
    const b64 = await page.evaluate(async ([src, width, quality]) => {
      const img = new Image();
      img.src = src;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = width;
      c.height = Math.round((img.height * width) / img.width);
      const g = c.getContext("2d");
      g.imageSmoothingQuality = "high";
      g.drawImage(img, 0, 0, c.width, c.height);
      return c.toDataURL("image/webp", quality).split(",")[1];
    }, [`data:image/png;base64,${png.toString("base64")}`, SHOWCASE_WIDTH, SHOWCASE_QUALITY]);
    return Buffer.from(b64, "base64");
  } finally {
    await page.close();
  }
}

async function showcase(browser, only) {
  const {FEATURES} = await import("../addon/showcase/features.js");
  const manifestFile = path.join(showcaseDir, "shots.js");
  let spots = {};
  // Start from the saved dots, so a feature that fails keeps its last ones.
  if (fs.existsSync(manifestFile)) {
    spots = (await import(`../addon/showcase/shots.js?${Date.now()}`)).SHOT_SPOTS || {};
  }
  fs.mkdirSync(path.join(showcaseDir, "img"), {recursive: true});
  const failed = [];
  for (const f of FEATURES.filter(x => !only.length || only.includes(x.id))) {
    const {context, page} = await newPage(browser);
    try {
      await fetch(`${BASE_URL}/mock-release?reset=1`).catch(() => {});
      if (SHOTS[f.shot]) {
        await page.goto(PANEL);
        await page.waitForSelector("[role=tab]", {timeout: 15000});
        await page.addStyleTag({content: "#fake-record { display: none !important; }"});
        await wait(page, 800);
        await SHOTS[f.shot](page);
      } else if (PAGES[f.shot]) {
        await PAGES[f.shot](page);
      } else {
        throw new Error(`no shot named ${f.shot}`);
      }
      if (process.env.SHOWCASE_PROBE) {
        // Dev aid: the visible controls, to pick a step's `at`.
        const found = await page.evaluate(() => [...document.querySelectorAll("button, [role=tab], a, label, h1, h2, h3, h4, th, input, textarea, select, summary, table, [class*=row]")]
          .filter(el => { const r = el.getBoundingClientRect(); return r.width > 4 && r.height > 4 && r.top < innerHeight && r.bottom > 0; })
          .map(el => `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}${el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/)[0] : ""} ${(el.innerText || el.placeholder || el.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim().slice(0, 40)} @${Math.round(el.getBoundingClientRect().top)}`));
        console.log(`--- ${f.id}\n${[...new Set(found)].join("\n")}`);
      }
      const measured = await page.evaluate(measureSpots, f.steps.map(s => ({at: s.at || null, t: s.t})));
      const png = await page.screenshot({animations: "disabled", caret: "hide"});
      fs.writeFileSync(path.join(showcaseDir, "img", `${f.id}.webp`), await toWebp(browser, png));
      spots[f.id] = measured.map(m => m.spot);
      const notes = measured.map((m, i) => (!m.spot ? `step ${i + 1}: nothing found` : m.guessed ? `step ${i + 1} → "${m.guessed}"` : "")).filter(Boolean);
      console.log(`ok      ${f.id}${notes.length ? `  (${notes.join("; ")})` : ""}`);
    } catch (e) {
      failed.push(f.id);
      console.log(`FAILED  ${f.id}: ${String(e.message || e).split("\n")[0]}`);
    } finally {
      await context.close();
    }
  }
  const body = Object.keys(spots).sort().map(k => `  ${JSON.stringify(k)}: ${JSON.stringify(spots[k])}`).join(",\n");
  fs.writeFileSync(manifestFile,
    "// Generated by `npm run readme-shots -- --showcase`: where each step's control\n" +
    "// is on the feature's picture, as [x%, y%, width%, height%] (null: nothing found).\n" +
    `export const SHOT_SPOTS = {\n${body}\n};\n`);
  console.log(failed.length ? `${failed.length} feature(s) need a look: ${failed.join(", ")}` : "Saved the showcase pictures to addon/showcase/img");
  return failed;
}

async function main() {
  const args = process.argv.slice(2);
  const only = args.filter(a => !a.startsWith("--"));
  if (args.includes("--showcase")) {
    const {chromium} = await import("playwright-core");
    const browser = await chromium.launch({channel: process.env.BROWSER_CHANNEL || "msedge"});
    try {
      process.exitCode = (await showcase(browser, only)).length ? 1 : 0;
    } finally {
      await browser.close();
    }
    return;
  }
  const names = [...Object.keys(SHOTS), ...Object.keys(PAGES)].filter(n => !only.length || only.includes(n));
  const {chromium} = await import("playwright-core");
  const browser = await chromium.launch({channel: process.env.BROWSER_CHANNEL || "msedge"});
  fs.mkdirSync(outDir, {recursive: true});
  const failed = [];
  try {
    for (const name of names) {
      const {context, page} = await newPage(browser);
      try {
        await fetch(`${BASE_URL}/mock-release?reset=1`).catch(() => {});
        if (SHOTS[name]) {
          await page.goto(PANEL);
          await page.waitForSelector("[role=tab]", {timeout: 15000});
          await page.addStyleTag({content: "#fake-record { display: none !important; }"});
          await wait(page, 800);
          await SHOTS[name](page);
        } else {
          await PAGES[name](page);
        }
        await page.screenshot({path: path.join(outDir, `${name}.png`), animations: "disabled", caret: "hide"});
        console.log(`ok      ${name}`);
      } catch (e) {
        failed.push(name);
        await page.screenshot({path: path.join(outDir, `${name}.png`), animations: "disabled", caret: "hide"}).catch(() => {});
        console.log(`FAILED  ${name}: ${String(e.message || e).split("\n")[0]}`);
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }
  console.log(failed.length ? `${failed.length} shot(s) need a look: ${failed.join(", ")}` : `Saved ${names.length} screenshot(s) to docs/screenshots`);
  process.exitCode = failed.length ? 1 : 0;
}

await main();

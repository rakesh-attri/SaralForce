import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {LLM_PROVIDERS} from "../../addon/llm/llm-service.js";
import {CLAUDE_DEFAULT_MODEL} from "../../addon/llm/claude.js";
import {priceFor} from "../../addon/core/ai-pricing.js";

const options = readFileSync(new URL("../../addon/options.js", import.meta.url), "utf8");

test("every listed model has a price and a description, and the default is listed", () => {
  for (const id of ["openai", "claude", "gemini"]) {
    const {models, defaultModel} = LLM_PROVIDERS[id];
    assert.ok(models.includes(defaultModel), defaultModel);
    for (const m of models) {
      assert.ok(priceFor(m, "2026-12-31"), `price for ${m}`);
      assert.ok(options.includes(`"${m}": "`), `description for ${m}`);
    }
  }
  assert.equal(CLAUDE_DEFAULT_MODEL, LLM_PROVIDERS.claude.defaultModel);
});

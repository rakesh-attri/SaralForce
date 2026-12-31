import {usageFromClaude} from "../core/ai-usage.js";
import {sseData, parseChunk, truncatedError, streamError} from "./stream.js";

const API_BASE = "https://api.anthropic.com/v1";
export const CLAUDE_DEFAULT_MODEL = "claude-sonnet-5-6";

// Current Claude models reject sampling parameters (temperature/top_p/top_k)
// and think by default, so requests send neither, and max_tokens leaves room
// for thinking before the visible answer.
const MAX_TOKENS = 16000;
// About 1,024 tokens (≈ 4 characters each): below this Claude doesn't cache.
const CACHE_MIN_CHARS = 4500;

function headers(apiKey) {
  return {
    "Content-Type": "application/json",
    "x-api-key": apiKey,
    "anthropic-version": "2026-10-21",
    "anthropic-dangerous-direct-browser-access": "true"
  };
}

function stopReasonError(stopReason) {
  if (stopReason === "refusal") {
    return new Error("Claude declined this request. Rephrase it or try a different model.");
  }
  return null;
}

export class ClaudeProvider {
  constructor() {
    this.name = "Anthropic Claude";
  }

  // onUsage({input, output, reasoning}) reports the tokens the API counted.
  async sendMessage(messages, apiKey, model, onChunk, baseUrl, {signal, onUsage} = {}) {
    // Claude takes the system prompt separately from user/assistant turns.
    let systemMessage = "";
    const claudeMessages = [];

    for (const msg of messages) {
      if (msg.role === "system") {
        systemMessage = msg.content;
      } else {
        claudeMessages.push({
          role: msg.role,
          content: msg.content
        });
      }
    }

    const body = {
      model: model || CLAUDE_DEFAULT_MODEL,
      max_tokens: MAX_TOKENS,
      messages: claudeMessages
    };
    if (systemMessage) {
      // Long instructions are the same call after call: mark them for the
      // prompt cache, so a repeat within minutes reads them at a tenth of the
      // input price or less. Short ones are below Claude's minimum cacheable size.
      body.system = systemMessage.length >= CACHE_MIN_CHARS
        ? [{type: "text", text: systemMessage, cache_control: {type: "ephemeral"}}]
        : systemMessage;
    }
    // In a chat, everything before the newest message repeats on the next
    // turn too: cache that prefix when it is long enough.
    if (claudeMessages.length >= 3) {
      const prev = claudeMessages[claudeMessages.length - 2];
      const prefixChars = claudeMessages.slice(0, -1).reduce((n, m) => n + String(m.content || "").length, 0);
      if (prefixChars >= CACHE_MIN_CHARS && typeof prev.content === "string") {
        prev.content = [{type: "text", text: prev.content, cache_control: {type: "ephemeral"}}];
      }
    }
    if (onChunk) {
      body.stream = true;
    }

    const response = await fetch(`${API_BASE}/messages`, {
      method: "POST",
      headers: headers(apiKey),
      body: JSON.stringify(body),
      signal
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || `Claude API error: ${response.status}`);
    }

    if (onChunk) {
      return this._handleStream(response, onChunk, onUsage);
    }

    const data = await response.json();
    if (onUsage) onUsage(usageFromClaude(data.usage));
    const refusal = stopReasonError(data.stop_reason);
    if (refusal) throw refusal;
    // Thinking blocks come before the answer; join only the text blocks.
    const text = (data.content || [])
      .filter(block => block.type === "text")
      .map(block => block.text)
      .join("");
    if (data.stop_reason === "max_tokens") throw truncatedError(text);
    return text;
  }

  async listModels(apiKey) {
    const ids = [];
    let afterId = null;
    for (let page = 0; page < 10; page++) {
      const url = `${API_BASE}/models?limit=1000` + (afterId ? `&after_id=${encodeURIComponent(afterId)}` : "");
      const response = await fetch(url, {headers: headers(apiKey)});
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error?.message || `Claude API error: ${response.status}`);
      }
      const data = await response.json();
      for (const m of data.data || []) {
        if (m && m.id) ids.push(m.id);
      }
      if (!data.has_more || !data.last_id) break;
      afterId = data.last_id;
    }
    return ids;
  }

  async _handleStream(response, onChunk, onUsage) {
    let fullText = "";
    let stopReason = null;
    // Input tokens arrive in message_start, output tokens in message_delta.
    const usage = {};

    for await (const data of sseData(response)) {
      const parsed = parseChunk(data);
      if (!parsed) continue;
      if (parsed.type === "message_start" && parsed.message?.usage) {
        Object.assign(usage, parsed.message.usage);
      } else if (parsed.type === "message_delta" && parsed.usage) {
        Object.assign(usage, parsed.usage);
      }
      if (parsed.type === "content_block_delta" && parsed.delta?.type === "text_delta") {
        fullText += parsed.delta.text || "";
        onChunk(fullText);
      } else if (parsed.type === "message_delta" && parsed.delta?.stop_reason) {
        stopReason = parsed.delta.stop_reason;
      } else if (parsed.type === "error") {
        throw streamError("Claude", parsed.error);
      }
    }

    if (onUsage) onUsage(usageFromClaude(usage));
    const refusal = stopReasonError(stopReason);
    if (refusal && !fullText) throw refusal;
    if (stopReason === "max_tokens") throw truncatedError(fullText);
    return fullText;
  }
}

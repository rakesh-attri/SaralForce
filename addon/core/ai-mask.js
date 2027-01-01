// Hides personal data in what goes to an AI provider. Each value becomes a
// placeholder, the same one wherever it appears in a request, so the AI can
// still tell two records or people apart; the real values are put back in the
// answer on this computer. Names and free text can't be recognised reliably
// and are not hidden. Pure, unit-tested; used in one place, askAi (llm.js).
import {looksLikeId} from "./sf-id.js";
import {ORG_HOST} from "./sf-host.js";

// Every repeat below has an upper limit and every pattern a fixed place to
// start: logs run to megabytes, and an open-ended one can take minutes.

// Things that give access. Not put back in an answer people read.
const SECRETS = [
  /\b00D[a-zA-Z0-9]{12,15}![a-zA-Z0-9._]{20,}/g, // Salesforce session Id
  /\beyJ[\w-]{8,4000}\.[\w-]{8,8000}\.[\w-]{8,2000}/g, // JSON web token
  /(?<=\bBearer\s{1,5})[\w.~+/!-]{16,4000}={0,2}/gi,
  /\b(?:sk|pk|rk)[-_][\w-]{16,300}/g, // OpenAI, Anthropic, Stripe…
  /\b(?:gh[opsur]_[A-Za-z0-9]{20,}|github_pat_\w{20,}|glpat-[\w-]{16,}|xox[abprs]-[\w-]{10,}|AKIA[A-Z0-9]{16}|AIza[\w-]{30,}|5Aep861[\w.]{20,})/g,
  // password=abc, "client_secret": "abc", apiKey = 'abc' (a value, never a call or a variable)
  /(?<=\b(?:password|passwd|pwd|client_?secret|api_?key|access_?token|refresh_?token|security_?token)["']?\s{0,5}(?:[:=]|=>)\s{0,5}["'])[^"'\s]{4,500}(?=["'])/gi,
  /(?<=\b(?:password|passwd|client_secret|access_token|refresh_token)=)[^\s&"'();,]{4,2000}/g
];
const EMAIL = /(?<![A-Za-z0-9._%+-])[A-Za-z0-9._%+-]{1,64}@(?:[A-Za-z0-9-]{1,63}\.){1,8}[A-Za-z]{2,24}/g;
const ID = /(?<![A-Za-z0-9_])[a-zA-Z0-9]{15}(?:[a-zA-Z0-9]{3})?(?![A-Za-z0-9_])/g;
const CARD = /(?<![\d.-]|\d,)(?:\d[ -]?){13,18}\d(?![\d-]|[.,]\d)/g;
// Only shapes people write phone numbers in: +44 20 7946 0958, (415) 555-1212,
// 415-555-1212. Bare digits are a phone number only after a label.
const PHONES = [
  /(?<![\w+])\+\d{1,3}[\s.-]?(?:\(\d{1,4}\)[\s.-]?)?\d{1,4}(?:[\s.-]?\d{2,4}){2,4}(?!\w)/g,
  /(?<![\w(])\(\d{3}\)\s?\d{3}[\s.-]\d{4}(?!\w)/g,
  /(?<![\w.-])\d{3}([.\s-])\d{3}\1\d{4}(?![\w-]|\.\d)/g,
  /(?<=(?:phone|mobile|fax)\w{0,20}["']?\s{0,5}[:=]\s{0,5}["']?)\+?\d[\d\s().-]{5,18}\d/gi
];

function isCard(s) {
  const d = s.replace(/\D/g, "");
  if (!/^(?:3[47]\d{13}|(?:4|5[1-5]|2[2-7]|6)\d{15})$/.test(d)) return false;
  let sum = 0;
  for (let i = 0; i < d.length; i++) {
    let n = Number(d[d.length - 1 - i]);
    if (i % 2) { n *= 2; if (n > 9) n -= 9; }
    sum += n;
  }
  return sum % 10 === 0;
}

const KINDS = "SECRET|EMAIL|PHONE|CARD|ORG|ID(?:_[0-9A-Za-z]{3})?";
const TOKEN = new RegExp(`\\[(?:${KINDS})_\\d+\\]`, "g");
// An answer that stops in the middle of a placeholder, while it streams.
const HALF_TOKEN = /\[(?:[A-Z][A-Za-z0-9_]{0,16})?$/;

export const MASK_NOTE = "\n\nText such as [EMAIL_1] or [ID_001_2] stands for a value that was hidden for privacy. " +
  "The same placeholder is the same value. Where you need one, write the placeholder exactly as it is, brackets included.";

// One mask per request: numbering starts over, and the same text always gets
// the same placeholders (providers can then cache repeated requests).
export function createMask() {
  const byValue = new Map(); // value → placeholder
  const byToken = new Map(); // placeholder → value
  const counters = new Map();
  let taken = new Set(); // placeholders the user's own text already has

  function token(kind, value) {
    const known = byValue.get(value);
    if (known) return known;
    let t;
    do {
      const n = (counters.get(kind) || 0) + 1;
      counters.set(kind, n);
      t = `[${kind}_${n}]`;
    } while (taken.has(t));
    byValue.set(value, t);
    byToken.set(t, value);
    return t;
  }

  function mask(text) {
    let s = String(text == null ? "" : text);
    // Placeholders put in by an earlier step are never looked into again.
    const outside = (re, f) => {
      let out = "";
      let at = 0;
      for (const m of s.matchAll(TOKEN)) {
        out += s.slice(at, m.index).replace(re, f) + m[0];
        at = m.index + m[0].length;
      }
      s = out + s.slice(at).replace(re, f);
    };
    for (const re of SECRETS) s = s.replace(re, v => (TOKEN_ONLY.test(v) ? v : token("SECRET", v)));
    outside(EMAIL, v => token("EMAIL", v));
    outside(ORG_HOST, v => token("ORG", v));
    outside(ID, v => (looksLikeId(v) ? token("ID_" + v.slice(0, 3), v) : v));
    outside(CARD, v => (isCard(v) ? token("CARD", v) : v));
    for (const re of PHONES) outside(re, v => (v.replace(/\D/g, "").length >= 7 ? token("PHONE", v) : v));
    return s;
  }

  // secrets: also put back what gives access (only for results the app itself
  // uses, such as changed code: a placeholder left in there would break it).
  // For JSON use unmaskData.
  function unmask(text, {secrets = false} = {}) {
    return String(text == null ? "" : text).replace(TOKEN, t => (byToken.has(t) && (secrets || !t.startsWith("[SECRET")) ? byToken.get(t) : t));
  }

  // The same for a parsed answer: into its strings, after parsing. In the raw
  // JSON a value with a backslash would be read as an escape.
  function unmaskData(value) {
    if (typeof value === "string") return unmask(value, {secrets: true});
    if (Array.isArray(value)) return value.map(unmaskData);
    if (!value || typeof value !== "object") return value;
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [unmask(k, {secrets: true}), unmaskData(v)]));
  }

  return {
    // messages: [{role, content}] → copies with values hidden.
    messages(list) {
      taken = new Set(list.flatMap(m => String(m.content || "").match(TOKEN) || []));
      return list.map(m => ({...m, content: mask(m.content)}));
    },
    mask, unmask, unmaskData,
    // For text that is still arriving.
    unmaskPartial: text => unmask(String(text || "").replace(HALF_TOKEN, "")),
    get count() { return byToken.size; }
  };
}
const TOKEN_ONLY = new RegExp(`^${TOKEN.source}$`);

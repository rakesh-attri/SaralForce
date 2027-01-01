// Salesforce record Ids: 15 characters, or 18 with a checksum. Pure.

export function isSfId(value) {
  return /^(?:[a-zA-Z0-9]{15}|[a-zA-Z0-9]{18})$/.test(String(value == null ? "" : value));
}

// The 3 characters that make a 15-character Id case-insensitive: one per block
// of 5, a bit per capital letter.
export function idChecksum(id15) {
  let out = "";
  for (let block = 0; block < 3; block++) {
    let bits = 0;
    for (let i = 0; i < 5; i++) if (/[A-Z]/.test(id15[block * 5 + i])) bits |= 1 << i;
    out += "ABCDEFGHIJKLMNOPQRSTUVWXYZ012345"[bits];
  }
  return out;
}

// True for 18 characters whose checksum fits: practically never by chance.
export function isCheckedId(value) {
  const v = String(value || "");
  return /^[a-zA-Z0-9]{18}$/.test(v) && idChecksum(v.slice(0, 15)) === v.slice(15).toUpperCase();
}

const PREFIX = /^(00[1-9A-Za-z]|0[1-9A-Za-z][0-9A-Za-z]|[1-9][0-9][0-9]|a[0-9A-Za-z]{2}|e[0-9A-Za-z]{2})/;
// A 15-character Id has no checksum, so ask for the shape of a real one:
// a known kind of prefix and a run of zeros in the middle of the number.
const plainId = w => PREFIX.test(w) && /0{2,}/.test(w.slice(5, 12)) && /[a-zA-Z]/.test(w);

// A word in some text that is most likely a record Id.
export function looksLikeId(word) {
  const w = String(word || "");
  return /^[a-zA-Z0-9]{15}$/.test(w) ? plainId(w) : isCheckedId(w);
}

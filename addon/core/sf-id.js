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

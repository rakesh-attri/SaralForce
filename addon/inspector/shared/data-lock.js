// The panel's side of core/data-lock.js: lock data here, ask the service
// worker for the key of one item to open it.
import {open, seal} from "../../core/data-lock.js";
import {bytesToText, textToBytes} from "../../core/zip.js";

function ask(message, extra = {}) {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage({message, ...extra}, res => {
      const lost = chrome.runtime.lastError;
      if (res && res.ok) resolve(res);
      else reject(Object.assign(new Error((res && res.error) || (lost && "SaralForce was updated. Reload this page.") || "No answer from SaralForce."), {code: res && res.code}));
    });
  });
}

export const lockInfo = () => ask("dataLockInfo");
export const lockBytes = async bytes => seal(await lockInfo(), bytes);
export async function unlockBytes(sealed, data) {
  const {keys} = await ask("dataLockUnwrap", {sealed: [sealed]});
  return open(keys[0], sealed, data);
}

// For plain values (undo copies).
export const lockJson = value => lockBytes(textToBytes(JSON.stringify(value)));
export async function unlockJsonAll(items) {
  if (!items.length) return [];
  const {keys} = await ask("dataLockUnwrap", {sealed: items.map(i => i.sealed)});
  return Promise.all(items.map(async (i, n) => JSON.parse(bytesToText(await open(keys[n], i.sealed, i.data)))));
}

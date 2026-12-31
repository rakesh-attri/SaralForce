// Just enough browser for importing addon/inspector modules in node (they read
// these globals while loading). Import this before them.
const none = {getItem: () => null, setItem() {}, removeItem() {}};
Object.defineProperty(globalThis, "localStorage", {value: none, configurable: true, writable: true});
globalThis.React = {createElement: () => null};
globalThis.window = globalThis;
globalThis.chrome = {runtime: {sendMessage: (msg, cb) => cb && cb(null)}};

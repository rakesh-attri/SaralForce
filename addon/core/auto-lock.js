// When Org Logins locks itself. Pure; background.js keeps the time.
export const AUTO_LOCK_MINUTES = [5, 15, 30, 60, 240, 0]; // 0: when the browser closes
export const AUTO_LOCK_DEFAULT = 30;
export const autoLockLabel = m => (m === 0 ? "When the browser closes" : m >= 60 ? `After ${m / 60} hour${m === 60 ? "" : "s"} without use` : `After ${m} minutes without use`);

// Milliseconds until the lock is due; 0 = now; null = never by time. A clock
// set back must not keep it open, so a last use in the future counts as due.
export function lockDue(usedAt, minutes, now) {
  if (!minutes) return null;
  if (!usedAt || usedAt > now + 60000) return 0;
  return Math.max(0, usedAt + minutes * 60000 - now);
}

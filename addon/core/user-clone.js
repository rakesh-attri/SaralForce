// Clone User helpers. Pure.

// Profile.UserType values that need no Contact (internal users, guests, Chatter Free).
const INTERNAL_TYPES = new Set(["Standard", "Guest", "CsnOnly", ""]);

// Experience Cloud / portal licences (PowerCustomerSuccess, CspLitePortal,
// CustomerSuccess, PowerPartner, …): Salesforce requires a ContactId.
export function isExternalUserType(userType) {
  return !INTERNAL_TYPES.has(String(userType == null ? "" : userType));
}

// Salesforce's common errors when creating an external user, in plain words.
export function friendlyCloneError(message) {
  const m = String(message || "");
  if (/portal account owner must have a role/i.test(m)) {
    return "The Contact's Account owner needs a role in Salesforce before the Account can have Experience Cloud users. Give the Account owner a role, then try again.";
  }
  if (/contact.*already.*(user|associated)|DUPLICATE[_ ]VALUE.*ContactId|already has a portal user/i.test(m)) {
    return "That Contact already has a user. Each Contact can have only one user: pick another Contact or create a new one.";
  }
  if (/INVALID_CROSS_REFERENCE_KEY.*ContactId|contact.*account/i.test(m) && /contact/i.test(m)) {
    return `The Contact must belong to an Account. (${m})`;
  }
  if (/LICENSE_LIMIT_EXCEEDED/i.test(m)) return `No free licences of this type are left in the org. (${m})`;
  return m;
}

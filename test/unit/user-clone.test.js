import {test} from "node:test";
import assert from "node:assert/strict";
import {isExternalUserType, friendlyCloneError} from "../../addon/core/user-clone.js";

test("clone user: which profiles need a Contact", () => {
  for (const t of ["CspLitePortal", "PowerCustomerSuccess", "CustomerSuccess", "PowerPartner"]) assert.equal(isExternalUserType(t), true, t);
  for (const t of ["Standard", "Guest", "CsnOnly", "", null, undefined]) assert.equal(isExternalUserType(t), false, String(t));
});

test("clone user: Salesforce errors in plain words", () => {
  assert.match(friendlyCloneError("portal account owner must have a role"), /Account owner needs a role/);
  assert.match(friendlyCloneError("duplicate value found: ContactId duplicates value"), /already has a user/);
  assert.equal(friendlyCloneError("Something else"), "Something else");
});

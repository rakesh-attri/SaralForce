import {test} from "node:test";
import assert from "node:assert/strict";
import {isLive, orgKindOf} from "../../addon/core/org-kind.js";
import {changesOrg} from "../../addon/core/api-explorer.js";

test("production, sandbox, developer and trial orgs are told apart", () => {
  const now = Date.parse("2027-01-01T00:00:00Z");
  const kind = o => orgKindOf(o, now);
  assert.equal(kind({IsSandbox: false, OrganizationType: "Enterprise Edition"}), "production");
  assert.equal(kind({IsSandbox: false, OrganizationType: "Unlimited Edition", TrialExpirationDate: null}), "production");
  assert.equal(kind({IsSandbox: true, OrganizationType: "Enterprise Edition"}), "sandbox");
  assert.equal(kind({IsSandbox: true, OrganizationType: "Developer Edition", TrialExpirationDate: "2027-01-20T00:00:00.000+0000"}), "sandbox");
  assert.equal(kind({IsSandbox: false, OrganizationType: "Developer Edition"}), "developer");
  assert.equal(kind({IsSandbox: false, OrganizationType: "Partner Developer Edition"}), "developer");
  assert.equal(kind({IsSandbox: false, OrganizationType: "Enterprise Edition", TrialExpirationDate: "2027-01-20T00:00:00.000+0000"}), "trial");
  assert.equal(kind({IsSandbox: false, OrganizationType: "Enterprise Edition", TrialExpirationDate: "2026-01-20T00:00:00.000+0000"}), "production");
  // Not enough to tell: never guessed.
  assert.equal(kind(null), "");
  assert.equal(kind({}), "");
});

test("only a sandbox or a Developer Edition is safe to change without a warning", () => {
  assert.deepEqual(["production", "trial", "", "sandbox", "developer"].map(isLive), [true, true, true, false, false]);
});

test("API Explorer: which requests can change the org", () => {
  const rest = (method, path) => changesOrg({mode: "rest", method, path});
  const soap = xml => changesOrg({mode: "soap", method: "POST", path: "/services/Soap/u/68.0", body: `<soapenv:Envelope><soapenv:Header/><soapenv:Body>\n ${xml}</soapenv:Body></soapenv:Envelope>`});
  assert.equal(rest("GET", "/services/data/v68.0/limits"), false);
  assert.equal(rest("HEAD", "/services/data/v68.0/limits"), false);
  assert.equal(rest("POST", "/services/data/v68.0/sobjects/Account"), true);
  assert.equal(rest("PATCH", "/x"), true);
  assert.equal(rest("GET", "/services/data/v68.0/tooling/executeAnonymous/?anonymousBody=delete%20x;"), true); // runs Apex
  assert.equal(soap("<urn:query><urn:queryString>SELECT Id FROM Account</urn:queryString></urn:query>"), false);
  assert.equal(soap("<describeGlobal/>"), false);
  assert.equal(soap("<!-- query --><urn:create><x/></urn:create>"), true);
  assert.equal(soap("<met:readMetadata><type>ApexClass</type></met:readMetadata>"), false);
  assert.equal(soap("<urn:delete><urn:ids>001</urn:ids></urn:delete>"), true);
  assert.equal(changesOrg({mode: "soap", method: "POST", body: "nonsense"}), true);
});

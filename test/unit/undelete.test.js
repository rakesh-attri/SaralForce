import {test} from "node:test";
import assert from "node:assert/strict";
import {readUndelete, undeleteEnvelope} from "../../addon/core/undelete.js";

const A = "001000000000001AAA", B = "001000000000002AAA";

test("the request carries the Ids and nothing that isn't one", () => {
  const xml = undeleteEnvelope("00D!a&b", [A, B]);
  assert.match(xml, /<urn:sessionId>00D!a&amp;b</);
  assert.match(xml, new RegExp(`<urn:ids>${A}</urn:ids><urn:ids>${B}</urn:ids>`));
  assert.throws(() => undeleteEnvelope("s", ["x</urn:ids>"]), /Not a record Id/);
  assert.throws(() => undeleteEnvelope("s", []), /1 to 200/);
  assert.throws(() => undeleteEnvelope("s", Array(201).fill(A)), /1 to 200/);
});

test("results come back in order, with Salesforce's reason", () => {
  const r = readUndelete(`<soapenv:Envelope><soapenv:Body><undeleteResponse xmlns="urn:partner.soap.sforce.com">
    <result><id>${A}</id><success>true</success></result>
    <result><errors><extendedErrorDetails><id>no</id></extendedErrorDetails><message>entity is not in the recycle bin &amp; can&apos;t be restored</message><statusCode>UNDELETE_FAILED</statusCode></errors><id xsi:nil="true"/><success>false</success></result>
    </undeleteResponse></soapenv:Body></soapenv:Envelope>`);
  assert.deepEqual(r, [{id: A, success: true, errors: []},
    {id: "", success: false, errors: [{statusCode: "UNDELETE_FAILED", message: "entity is not in the recycle bin & can't be restored", fields: []}]}]);
});

test("a refused call throws with its code, so it counts as not done", () => {
  assert.throws(() => readUndelete("<soapenv:Fault><faultcode>sf:INVALID_SESSION_ID</faultcode><faultstring>INVALID_SESSION_ID: expired</faultstring></soapenv:Fault>"),
    e => e.code === "INVALID_SESSION_ID");
});

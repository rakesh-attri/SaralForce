// Mock org: an Experience Cloud (community) user for Clone User, with the
// Contact queries the Contact picker runs, Contact create, and a User create
// that refuses an external profile without a ContactId (as Salesforce does).
let seq = 0;

export function addCommunity({profiles, users, contacts, accounts}) {
  for (const p of profiles) if (!p.UserType) Object.assign(p, {UserType: "Standard", UserLicense: {Name: "Salesforce"}});
  profiles.push({Id: "00e000000000009AAA", Name: "Customer Community User", UserType: "CspLitePortal", UserLicense: {Name: "Customer Community"}});
  // Contact 1 belongs to the community user; contacts 2 and 3 are free (all on Acme).
  users.push({Id: "005dN00000EXpL5UEP", Name: "Maya Iyer", FirstName: "Maya", LastName: "Iyer", Username: "maya@community.saralforce", Email: "maya@acme.example",
    Alias: "MIyer", IsActive: true, ProfileId: "00e000000000009AAA", Profile: {Name: "Customer Community User"}, UserRoleId: null, UserRole: null,
    LastLoginDate: null, UserType: "CspLitePortal", ContactId: contacts[0].Id, TimeZoneSidKey: "Asia/Kolkata", LocaleSidKey: "en_IN",
    EmailEncodingKey: "UTF-8", LanguageLocaleKey: "en_US"});
  const json = (res, body, status = 200) => { res.writeHead(status, {"Content-Type": "application/json", "Access-Control-Allow-Origin": "*"}); res.end(JSON.stringify(body)); };
  const withAccount = c => ({...c, Account: c.AccountId ? {Name: (accounts.find(a => a.Id === c.AccountId) || {}).Name} : null});
  const body = req => new Promise(r => { let b = ""; req.on("data", c => { b += c; }); req.on("end", () => { try { r(JSON.parse(b || "{}")); } catch { r({}); } }); });

  return function communityRest(req, res, url) {
    const p = url.pathname;
    const q = url.searchParams.get("q") || "";
    if (/\/sobjects\/Contact\/?$/.test(p) && req.method === "POST") {
      body(req).then(b => {
        const Id = "003NEW" + String(++seq).padStart(9, "0") + "AAA";
        contacts.unshift({Id, Name: `${b.FirstName || ""} ${b.LastName || ""}`.trim(), LastName: b.LastName, Email: b.Email, AccountId: b.AccountId || null});
        json(res, {id: Id, success: true, errors: []}, 201);
      });
      return true;
    }
    if (/\/sobjects\/User\/?$/.test(p) && req.method === "POST") {
      body(req).then(b => {

        const prof = profiles.find(x => x.Id === b.ProfileId);
        if (prof && prof.UserType !== "Standard" && !b.ContactId) {
          json(res, [{message: "Contact: required field missing for this user type", errorCode: "REQUIRED_FIELD_MISSING", fields: ["ContactId"]}], 400); return;
        }
        if (b.ContactId && users.some(u => u.ContactId === b.ContactId)) {
          json(res, [{message: "duplicate value found: ContactId duplicates value on record with id: 005", errorCode: "DUPLICATE_VALUE"}], 400); return;
        }
        const Id = "005NEW" + String(++seq).padStart(9, "0") + "AAA";
        users.push({...b, Id, Name: `${b.FirstName || ""} ${b.LastName}`.trim(), Profile: {Name: prof ? prof.Name : ""}});
        json(res, {id: Id, success: true, errors: []}, 201);
      });
      return true;
    }
    if (!/\/query\/?$/.test(p)) return false;
    let m;
    if (/FROM Profile/i.test(q) && /UserType/.test(q)) { json(res, {totalSize: profiles.length, done: true, records: profiles}); return true; }
    if ((m = /FROM Contact WHERE Id = '([^']+)'/i.exec(q))) {
      const c = contacts.find(x => x.Id === m[1]);
      json(res, {totalSize: c ? 1 : 0, done: true, records: c ? [withAccount(c)] : []}); return true;
    }
    if (/SELECT Id, Name, Email, AccountId, Account\.Name FROM Contact/i.test(q)) {
      const like = /Name LIKE '%([^%]*)%'/i.exec(q);
      const acc = /AccountId = '([^']+)'/i.exec(q);
      const t = like ? like[1].toLowerCase() : "";
      const list = contacts.filter(c => (t ? (c.Name || "").toLowerCase().includes(t) || (c.Email || "").toLowerCase().includes(t) : acc ? c.AccountId === acc[1] : true)).slice(0, 20);
      json(res, {totalSize: list.length, done: true, records: list.map(withAccount)}); return true;
    }
    if ((m = /SELECT ContactId FROM User WHERE ContactId IN \(([^)]*)\)/i.exec(q))) {
      const ids = new Set(m[1].split(",").map(s => s.trim().replace(/'/g, "")));
      const list = users.filter(u => u.ContactId && ids.has(u.ContactId)).map(u => ({ContactId: u.ContactId}));
      json(res, {totalSize: list.length, done: true, records: list}); return true;
    }
    return false;
  };
}

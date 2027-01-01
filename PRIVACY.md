# SaralForce Privacy Policy

Effective: 1 January 2027

SaralForce is a browser extension for Salesforce administrators and developers. It runs
in your browser: there are no SaralForce accounts, no analytics and no tracking. It is
an independent project by Bhajan Mandali, not affiliated with Salesforce, Inc. or any AI
provider.

## Salesforce access

SaralForce reads your Salesforce session cookie (`sid`) and uses it only to call your
own org's Salesforce APIs as you. If you use **Connect with Salesforce**, it uses the
access token Salesforce returns in the same way. Neither is sent anywhere except
Salesforce.

Org data is read when you open or use a tool, and changed only when you act (for example
an import, a deploy or a user edit). It stays between your browser and your org, except
for what you send to an AI provider or to GitHub, described below.

## Org Logins (optional)

You can save Salesforce logins to open your orgs faster. Nothing is saved until you
choose to save it.

- **Passwords and sign-in (refresh) tokens** are encrypted with your master PIN (PBKDF2
  and AES-GCM) and kept in this browser's extension storage. The PIN itself is not
  stored.
- **Org names, usernames and login addresses** are stored readable, so the list can be
  shown while locked.
- After you unlock, the key stays in memory until you lock Org Logins, until it has not
  been used for 30 minutes (you can change this), or until the browser closes.
- The same PIN protects sandbox backups and undo copies, described below. A forgotten PIN
  can't be recovered: resetting it makes the encrypted data unreadable for good.
- To offer **Save login?**, a password you type on a Salesforce login page is held in
  memory only, for up to 5 minutes.
- Saved logins are used only on Salesforce sign-in pages and services. A backup file you
  export is yours to keep safe.

## AI features (optional)

AI features send data only when you use one. The SOQL tab can also ask the AI whenever a
query fails; this is off until you tick **Enable LLM assistance**.

What is sent depends on the feature: the text you type, plus things like object and
field names, queries, error messages, debug log excerpts, Apex code, data quality
summaries or metadata summaries. **Debug logs and error messages can contain record data
or personal data**, so check that your organization allows this before you use AI
features.

**Hide personal data** (on by default, and always on for Free (test)) replaces email
addresses, phone numbers, card numbers, record Ids, your org's Salesforce address, and
passwords and tokens it recognises with placeholders such as `[EMAIL_1]` before a request
is sent. The real values are put back in the answer in your browser. **Names, addresses and
other free text can't be recognised reliably and are still sent**, and a value in an unusual
format can be missed. **? → AI usage** shows exactly what was sent.

It goes to the provider you choose in Settings, with the API key you enter:

- OpenAI, Anthropic, Google or OpenRouter (which passes requests on to the model you
  pick).
- Your own OpenAI-compatible address.
- **Free (test)**, which needs no key and uses public third-party services: LLM7
  (`api.llm7.io`), Pollinations (`text.pollinations.ai`) and Cehpoint
  (`ai-api.cehpoint.co.in`). If one fails, the next one is tried, so more than one may
  receive the same request. Do not use it with confidential or customer data.

SaralForce does not add your Salesforce session, saved passwords or GitHub token to AI
requests. Each provider handles what it receives under its own privacy policy.

## GitHub (optional)

If you connect a repository, your GitHub personal access token is stored in this browser
and sent only to GitHub (`api.github.com`). SaralForce reads files from the repository
you name and, when you ask it to, sends metadata, commits and pull requests to it.

## What is stored, and where

Everything is stored in this browser on your device.

**Encrypted by SaralForce:**

- Org Logins passwords and refresh tokens.
- **Sandbox backups: the records you chose to back up**, which can include personal data.
  They need your PIN to be restored or downloaded; without a PIN no record data is backed
  up.
- **Undo copies of imports: the old and new values of the records an import changed**, which
  can include personal data. With a PIN they are kept for 7 days (the last 5 imports per
  org). Without one, the values can be opened only until the browser closes. Untick **Keep
  an undo copy** to keep none.

Backups and undo copies made by version 2.4.9 or earlier were not encrypted. They are
encrypted once you have a PIN and have unlocked it; until then they stay as they were, and
undo copies are deleted after 7 days.

**Not encrypted**, so anyone who can use your browser profile may be able to read it:

- AI settings and API keys, the GitHub token, and access tokens from Connect with
  Salesforce.
- Preferences, query and request history, AI chats, saved drafts and AI usage totals.
- Limits over time: how much of the org's limits was used, per org, for 90 days (numbers
  only).
- Release history, metadata snapshots (also those in a sandbox backup) and Org Handbooks.
- What a backup or undo copy is about: object and field names, file names, times, counts
  and record Ids.

You can delete backups, snapshots, undo copies and saved logins inside SaralForce.
Removing the extension deletes everything it stored in the browser. Files you exported
or downloaded stay on your device.

## What we do NOT do

- No analytics, crash reporting, advertising or tracking.
- No SaralForce server: nothing is sent to us.
- No sale or rental of your data. It goes only to Salesforce and to the AI provider and
  GitHub repository you set up.

## Permissions

- `cookies`: read the Salesforce session cookie to call your org's APIs.
- `storage`: keep the settings and data listed above.
- Salesforce sites: show the SaralForce button and call Salesforce APIs.
- Other sites (optional): the browser asks you first, and only for the address needed,
  such as your AI provider or GitHub.

## Other pages

Removing the extension opens a goodbye page hosted on GitHub Pages, which keeps its own
standard web-server logs.

## Changes

If this policy changes, the date above changes with it.

## Contact

Questions: open an issue at https://github.com/rakesh-attri/SaralForce/issues.

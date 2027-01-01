import {sfConn} from "../../inspector.js";
import {safeCopyText} from "../../utils.js";
import {decodeCsvBytes, csvProblemText, unguardFormula} from "../../core/csv.js";
import {confirmDialog} from "../../ui/confirm.js";
import {downloadText, parseCsvEx, toCsvEx} from "../shared/csv.js";
import {ffSuggestFieldMap, ffValidateImport, ffMappingProblems, ffPrepareRows, ffCollectionsChunkSize} from "../shared/import-map.js";
import {ffRunSummary} from "../shared/import-run.js";
import {isRelatedKey, relatedTargets, selfMapping} from "../shared/import-related.js";
import {undoSpec, undoUnavailable, UNDO_LIMITS} from "../shared/import-undo.js";
import {loadRelated, lookupOf, MatchBy} from "./import-related-ui.js";
import {UndoCard, UndoPlan, UndoThisButton} from "./import-undo-ui.js";
import {importRuns, importNeedsPanel, useImportRun} from "./import-state.js";
import {useSfTimeZoneTick, fmtDateTime, fmtNum} from "../shared/format.js";
import {ffIcon, FF_I_CLOCK, FF_I_BOOKMARK, FF_I_DOC, FF_I_ZAP} from "../shared/icons.js";
import {ffLoadJson, ffSaveJson, useFfSession} from "../shared/session-state.js";
import {ffDescribeObject} from "../shared/describe.js";
import {okInProduction, orgKind} from "../shared/production.js";
import {isLive} from "../../core/org-kind.js";

const h = React.createElement;

// ─── Data Import tab (v1.5.0 — three-column data manager) ──────────────────
// Left: setup (saved/history/operation/API/object/external ID/batch/CSV
// options). Center: upload + parse + field mapping + validation + preview.
// Right: execution (Data API batches or Bulk 2.0 ingest) + job tracking.
// Every result shown comes from actual Salesforce responses. The run lives in
// import-state.js, so it goes on while another tab is open.
const FF_IMPORT_OPS = [
  {id: "insert", label: "Insert", destructive: false},
  {id: "update", label: "Update", destructive: false},
  {id: "upsert", label: "Upsert", destructive: false},
  {id: "delete", label: "Delete", destructive: true, recoverable: true},
  {id: "hardDelete", label: "Hard Delete", destructive: true, recoverable: false}
];
const opLabel = id => (id === "undo" ? "Undo import" : id === "undelete" ? "Restore" : (FF_IMPORT_OPS.find(o => o.id === id) || {}).label || id);

const RESULT_FILES = [
  {key: "success", name: "successful-records.csv", label: "successful records"},
  {key: "failed", name: "failed-records.csv", label: "failed records"},
  {key: "unknown", name: "outcome-unknown-records.csv", label: "outcome-unknown records"},
  {key: "unprocessed", name: "unprocessed-records.csv", label: "unprocessed records"},
  {key: "notSent", name: "not-sent-records.csv", label: "records not sent"}
];

function ImportTab() {
  useSfTimeZoneTick();
  // The current or last run, and its result files.
  const {run, files: runFiles} = useImportRun();
  const runSummary = ffRunSummary(run);
  // ── Setup (left) ────────────────────────────────────────────
  const [objectApi, setObjectApi] = useFfSession("import", "objectApi", "");
  const [operation, setOperation] = useFfSession("import", "operation", "insert");
  const [apiMode, setApiMode] = useFfSession("import", "apiMode", "data"); // data | bulk
  const [externalId, setExternalId] = useFfSession("import", "externalId", "");
  const [batchSize, setBatchSize] = useFfSession("import", "batchSize", 200);
  const [csvDelimiter, setCsvDelimiter] = useFfSession("import", "csvDelimiter", ",");
  const [csvLineEnding, setCsvLineEnding] = useFfSession("import", "csvLineEnding", "\r\n");
  const [useFirstRowHeaders, setUseFirstRowHeaders] = useFfSession("import", "useFirstRowHeaders", true);
  const [ignoreBlanks, setIgnoreBlanks] = useFfSession("import", "ignoreBlanks", true);
  const [autoTrim, setAutoTrim] = useFfSession("import", "autoTrim", true);
  const [allowPartial, setAllowPartial] = useFfSession("import", "allowPartial", true);
  const [keepUndo, setKeepUndo] = useFfSession("import", "keepUndo", true);
  const [undoId, setUndoId] = React.useState(null); // the undo plan on screen

  // ── Data (center) ───────────────────────────────────────────
  const [csvText, setCsvText] =useFfSession("import", "csvText", "");
  const [fileName, setFileName] = useFfSession("import", "fileName", "");
  const [fileSize, setFileSize] = useFfSession("import", "fileSize", 0);
  const [headers, setHeaders] = useFfSession("import", "headers", []);
  const [records, setRecords] = useFfSession("import", "records", []);
  const [dupHeaders, setDupHeaders] = useFfSession("import", "dupHeaders", []);
  const [parseError, setParseError] = useFfSession("import", "parseError", null);
  const [fieldMap, setFieldMap] = useFfSession("import", "fieldMap", {});
  const [selfMap, setSelfMap] = useFfSession("import", "selfMap", false); // see selfMapping
  const [pasteText, setPasteText] = React.useState("");
  const [dragOver, setDragOver] = React.useState(false);

  // ── Describe / validation / preview ─────────────────────────
  const [meta, setMeta] = useFfSession("import", "meta", null);
  const [validation, setValidation] = useFfSession("import", "validation", null);
  const [mapTemplateLabel, setMapTemplateLabel] = React.useState("");
  const [mapTemplates, setMapTemplates] = React.useState(() => ffLoadJson("ff_import_templates", []));
  const loading = false; // validation is synchronous
  const [error, setError] = React.useState(null);
  const [note, setNote] = React.useState(null);
  const [saved, setSaved] = React.useState(() => ffLoadJson("ff_import_saved", []));
  const [saveLabel, setSaveLabel] = React.useState("");
  const history = React.useMemo(() => ffLoadJson("ff_import_history", []), [run && run.finishedAt]);
  const [dupCheckKey, setDupCheckKey] = React.useState("");

  // ── Execution (right) ───────────────────────────────────────
  const [jobBusy, setJobBusy] = React.useState(false);
  const [jobError, setJobError] = React.useState(null);
  // Checking the setup or asking to confirm: refs are immune to stale renders,
  // so a double click never starts two runs.
  const startingRef = React.useRef(false);
  // A clean result goes away with the next file; one that asks the user to
  // check something in Salesforce stays until it is dismissed.
  const dropOldResult = () => {
    if (runSummary && runSummary.kind !== "error" && run.status === "done") importRuns.dismiss();
  };

  const opDef = FF_IMPORT_OPS.find(o => o.id === operation) || FF_IMPORT_OPS[0];
  const fields = meta && meta.fields ? meta.fields : [];
  // Mapped targets like Account.External_Id__c: {fields, problems}, checked
  // against the parent object.
  const [related, setRelated] = React.useState({fields: [], problems: {}});
  const fieldByName = {};
  for (const f of [...fields, ...related.fields]) fieldByName[f.name] = f;

  // External-ID candidates: describe fields flagged externalId/idLookup,
  // falling back to any Id-candidate list when the describe lacks flags.
  const externalIdOptions = React.useMemo(() => {
    const list = fields.filter(f => f.externalId || f.idLookup || f.name === "Id");
    return list.length ? list : [{name: "Id", label: "Id", type: "id"}];
  }, [fields]);

  // Hard Delete only when supported: Bulk API 2.0 + hardDelete operation.
  const hardDeleteSupported = apiMode === "bulk";

  // Recent objects shared with the Export tab (org-scoped localStorage).
  const [recents, setRecents] = React.useState(() => ffLoadJson("ff_recent_objects", []));
  const rememberObject = (key) => {
    try {
      const next = [key, ...ffLoadJson("ff_recent_objects", []).filter(n => n !== key)].slice(0, 12);
      ffSaveJson("ff_recent_objects", next);
      setRecents(next);
    } catch (e) { /* ignore */ }
  };

  // Auto-describe when an object is set (field dropdowns need it). Only the
  // latest request may touch meta/error: a slower answer for an earlier name
  // (typing "CaseComment" passes through "Case") is returned but not applied.
  const describeSeq = React.useRef(0);
  const describeObject = React.useCallback(async (obj) => {
    const key = String(obj || "").trim();
    if (!key) return null;
    const seq = ++describeSeq.current;
    const latest = () => seq === describeSeq.current;
    try {
      const d = await ffDescribeObject(key);
      const fieldList = (d.fields || []).map(f => ({
        name: f.name, label: f.label, type: f.type,
        custom: !!f.custom, calculated: !!f.calculated,
        nillable: f.nillable !== false,
        createable: f.createable !== false,
        updateable: f.updateable !== false,
        defaultedOnCreate: !!f.defaultedOnCreate,
        externalId: !!f.externalId,
        idLookup: !!f.idLookup,
        relationshipName: f.relationshipName || "",
        referenceTo: f.referenceTo || [],
        picklistValues: f.picklistValues || []
      }));
      const m = {name: d.name, label: d.label, fields: fieldList};
      if (latest()) {
        setMeta(m);
        rememberObject(key);
      }
      return m;
    } catch (e) {
      if (latest()) {
        setError(`Describe failed for ${key}: ${e.message}`);
        setMeta(null);
      }
      return null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounced, so typing a name does not describe (and fail on) every prefix.
  React.useEffect(() => {
    if (!objectApi.trim()) return undefined;
    const timer = setTimeout(() => describeObject(objectApi), 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [objectApi]);

  // Related targets of the mapping, whichever way they got there (picked,
  // typed, a template or a saved import).
  const relatedKeys = Object.values(fieldMap).filter(isRelatedKey).sort().join("\n");
  React.useEffect(() => {
    let stale = false;
    if (!relatedKeys || !fields.length) { setRelated({fields: [], problems: {}}); return undefined; }
    loadRelated(relatedKeys.split("\n"), fields).then(r => {
      if (stale) return;
      setRelated(r);
      if (Object.keys(r.renamed).length) setFieldMap(prev => Object.fromEntries(Object.entries(prev).map(([c, fa]) => [c, r.renamed[fa] || fa])));
    });
    return () => { stale = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [relatedKeys, meta]);

  // A header that already names a related external Id (Account.ERP_Id__c, as
  // Data Loader and Bulk API write it) maps itself, like exact field names do.
  const mapRelatedHeaders = async (cols, objectFields) => {
    const found = await loadRelated(cols, objectFields);
    const known = new Set(found.fields.map(f => f.name));
    return Object.fromEntries(cols.map(c => [c, found.renamed[c] || c]).filter(([, fa]) => known.has(fa)));
  };
  React.useEffect(() => {
    let stale = false;
    const cols = selfMapping(headers, fieldMap, selfMap);
    if (!cols.length || !fields.length) return undefined;
    mapRelatedHeaders(cols, fields).then(hits => {
      if (stale || !Object.keys(hits).length) return;
      setSelfMap(false);
      setFieldMap(prev => ({...prev, ...Object.fromEntries(Object.entries(hits).filter(([c]) => !prev[c]))}));
    });
    return () => { stale = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [headers, meta, selfMap]);

  // The fields of m plus the related ones this mapping uses.
  const withRelated = async (m) => [...m.fields, ...(await loadRelated(headers.map(c => fieldMap[c]).filter(Boolean), m.fields)).fields];

  // ── CSV ingest (file + paste share one loader) ──────────────
  // extra.reparse: same text parsed again after a CSV setting changed (keeps
  // the mappings of columns that still exist). extra.encoding: how a file was
  // decoded, reported when it was not UTF-8.
  const loadCsvText = (text, name, size, extra) => {
    const {reparse = false, encoding = ""} = extra || {};
    setError(null);
    setNote(null);
    dropOldResult();
    setValidation(null);
    if (!text) return;
    setCsvText(text);
    setFileName(name || "pasted.csv");
    setFileSize(size || text.length);
    const parsed = parseCsvEx(text, {delimiter: csvDelimiter, headers: useFirstRowHeaders !== false, strict: true});
    // Malformed rows would put values in the wrong column: nothing is loaded.
    const problem = parsed.parseError || csvProblemText(parsed.problems);
    if (problem) {
      setParseError(problem);
      setHeaders([]);
      setRecords([]);
      setDupHeaders([]);
      setError("The CSV was not loaded. Fix the rows named above, then load it again.");
      return;
    }
    setParseError(null);
    const hd = parsed.headers;
    // Exports put an apostrophe before =, +, - and @ so spreadsheets don't run
    // the cell; it is not part of the value and must not be saved.
    const recs = parsed.records.map(r => {
      const out = {};
      for (const [k, v] of Object.entries(r)) out[k] = unguardFormula(autoTrim ? v.trim() : v);
      return out;
    });
    setHeaders(hd);
    setRecords(recs);
    setDupHeaders(parsed.duplicates || []);
    // Auto-map: only exact API-name hits (suggestions never guess silently).
    const autoMap = {};
    for (const col of hd) autoMap[col] = "";
    const byName = {};
    if (meta && meta.fields) {
      for (const f of meta.fields) byName[f.name.toLowerCase()] = f.name;
    }
    for (const col of hd) {
      const hit = byName[String(col).trim().toLowerCase()];
      if (reparse && fieldMap[col]) autoMap[col] = fieldMap[col];
      else if (hit) autoMap[col] = hit;
    }
    setFieldMap(autoMap);
    if (!reparse) setSelfMap(true);
    // Guess object from filename: Account.csv → Account (if nothing set).
    if (name && !reparse) {
      const base = name.replace(/\.[^.]+$/, "");
      if (/^[A-Za-z][A-Za-z0-9_]*$/.test(base)) setObjectApi(prev => prev || base);
    }
    setNote(`Parsed ${fmtNum(recs.length)} row(s) · ${hd.length} column(s)` +
      (encoding && encoding !== "UTF-8"
        ? ` · the file is not UTF-8 and was read as ${encoding}; check accented characters in the preview`
        : ""));
  };

  // Changing the delimiter or the header option re-parses the loaded CSV.
  const csvOptsRef = React.useRef({csvDelimiter, useFirstRowHeaders});
  React.useEffect(() => {
    const prev = csvOptsRef.current;
    csvOptsRef.current = {csvDelimiter, useFirstRowHeaders};
    if (prev.csvDelimiter === csvDelimiter && prev.useFirstRowHeaders === useFirstRowHeaders) return;
    if (csvText) loadCsvText(csvText, fileName, fileSize, {reparse: true});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [csvDelimiter, useFirstRowHeaders]);

  const onFile = async (file) => {
    if (!file) return;
    if (file.size > 50 * 1024 * 1024) {
      setError("File larger than 50 MB — split it or use Bulk API 2.0 with a smaller file.");
      return;
    }
    // Excel's plain CSV is Windows-1252, not UTF-8: decodeCsvBytes falls back
    // to it instead of silently importing replacement characters.
    const {text, encoding} = decodeCsvBytes(await file.arrayBuffer());
    loadCsvText(text, file.name, file.size, {encoding});
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) onFile(f);
  };

  const loadPasted = () => {
    if (!pasteText.trim()) return;
    loadCsvText(pasteText, "", pasteText.length);
  };

  // ── Mapping helpers ─────────────────────────────────────────
  const suggestMappings = async () => {
    setError(null);
    const m = meta || await describeObject(objectApi);
    if (!m) { setError("Set an object first (auto-describe runs on selection)."); return; }
    const suggested = ffSuggestFieldMap(headers, m.fields);
    Object.assign(suggested, await mapRelatedHeaders(headers.filter(c => isRelatedKey(c) && !suggested[c]), m.fields));
    setFieldMap(suggested);
    const hitCount = Object.values(suggested).filter(Boolean).length;
    setNote(`Suggested ${hitCount} of ${headers.length} column(s).`);
    setValidation(null);
  };

  const setMapping = (col, val) => {
    if (isRelatedKey(col)) setSelfMap(false);
    setFieldMap(prev => ({...prev, [col]: val}));
    setValidation(null);
  };

  const clearMapping = (col) => setMapping(col, "");

  const duplicateTargets = React.useMemo(() => {
    const counts = {};
    for (const col of headers) {
      const f = fieldByName[fieldMap[col]];
      const sets = f && f.related ? f.related.lookup : fieldMap[col];
      if (sets) counts[sets] = (counts[sets] || 0) + 1;
    }
    return counts;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fieldMap, headers, related]);

  const mappingStatus = (col) => {
    const fa = fieldMap[col];
    if (!fa) return {kind: "warn", text: "Unmapped"};
    const f = fieldByName[fa];
    if (!f && isRelatedKey(fa)) return related.problems[fa] ? {kind: "error", text: related.problems[fa]} : {kind: "warn", text: "Checking…"};
    if (!f) return {kind: "error", text: "Unknown field"};
    if (duplicateTargets[f.related ? f.related.lookup : fa] > 1) return {kind: "error", text: "Duplicate mapping"};
    if (operation === "insert" && f.createable === false) {
      return {kind: "error", text: "Not createable"};
    }
    if ((operation === "update" || operation === "upsert") &&
        f.updateable === false && f.name !== "Id") {
      return {kind: "warn", text: "Not updateable (read-only)"};
    }
    if (f.calculated) return {kind: "warn", text: "Formula field (read-only)"};
    if (f.related) return {kind: "ok", text: `Finds the ${f.related.parent}`};
    return {kind: "ok", text: (f.type || "field") + (f.custom ? " · custom" : "")};
  };

  // ── Mapping templates ───────────────────────────────────────
  const saveTemplate = () => {
    const label = mapTemplateLabel.trim() ||
      `${objectApi.trim() || "object"} ${operation} template ${mapTemplates.length + 1}`;
    const next = [{label, objectApi: objectApi.trim(), operation, externalId,
      fieldMap}, ...mapTemplates.filter(t => t.label !== label)].slice(0, 30);
    setMapTemplates(next);
    ffSaveJson("ff_import_templates", next);
    setMapTemplateLabel("");
    setNote(`Mapping template "${label}" saved.`);
  };

  const loadTemplate = (label) => {
    const t = mapTemplates.find(x => x.label === label);
    if (!t) return;
    setObjectApi(t.objectApi || "");
    setOperation(t.operation || "insert");
    if (t.externalId !== undefined) setExternalId(t.externalId);
    setSelfMap(false);
    setFieldMap(t.fieldMap || {});
    setValidation(null);
    setNote(`Loaded template "${t.label}".`);
  };

  const deleteTemplate = (label) => {
    const next = mapTemplates.filter(t => t.label !== label);
    setMapTemplates(next);
    ffSaveJson("ff_import_templates", next);
  };

  // The describe of the object named now (not of the one typed before it).
  const currentMeta = async () => {
    const obj = objectApi.trim();
    return meta && meta.name.toLowerCase() === obj.toLowerCase() ? meta : describeObject(obj);
  };

  // ── Validation ──────────────────────────────────────────────
  const validateData = async () => {
    setError(null);
    if (!records.length) { setError("Load a CSV first."); return; }
    const m = await currentMeta();
    if (!m) { setError("Set a target object first."); return; }
    const v = ffValidateImport({
      headers, records, fieldMap, fields: await withRelated(m),
      operation, externalId
    });
    setValidation(v);
    setNote(null);
    if (!v.issues.length) {
      setNote(`All ${fmtNum(records.length)} row(s) passed client-side checks.`);
    }
  };

  const downloadErrors = () => {
    if (!validation || !validation.issues.length) return;
    const cols = ["Row", "Field", "Severity", "Problem", "Suggested correction"];
    const rows = validation.issues.map(x => ({
      Row: x.row, Field: x.field, Severity: x.severity,
      Problem: x.problem, "Suggested correction": x.suggestion || ""
    }));
    downloadText("import-validation-errors.csv", toCsvEx(cols, rows, {delimiter: ",", guardFormulas: true}),
      "text/csv;charset=utf-8");
  };

  // Client-side duplicate detection (distinct from Salesforce duplicate rules).
  const runDupCheck = () => {
    const fa = fieldMap[dupCheckKey];
    if (!fa || !records.length) return;
    const seen = new Map();
    const dups = [];
    records.forEach((r, i) => {
      const v = String(r[dupCheckKey] == null ? "" : r[dupCheckKey]).trim();
      if (!v) return;
      if (seen.has(v)) dups.push({value: v, rows: [seen.get(v) + 2, i + 2]});
      else seen.set(v, i);
    });
    if (dups.length) {
      setNote(`Client-side duplicate check: ${dups.length} duplicated value(s) in ` +
        `"${dupCheckKey}" (${fa}) — e.g. "${dups[0].value}" on rows ${dups[0].rows.join(" & ")}. ` +
        `This is a plain value check, NOT Salesforce duplicate rules.`);
    } else {
      setNote(`Client-side duplicate check: no duplicates in "${dupCheckKey}". ` +
        `This does not replace Salesforce duplicate rules.`);
    }
  };

  const downloadResultFile = (f) => {
    if (runFiles && runFiles[f.key]) downloadText(f.name, runFiles[f.key], "text/csv;charset=utf-8");
  };

  const copyJobId = async () => {
    try {
      await safeCopyText(run.job.id);
      setNote("Job ID copied.");
    } catch (e) { /* ignore */ }
  };

  // One job action at a time, its error shown on the job card.
  const jobAction = async (fn) => {
    setJobBusy(true);
    setJobError(null);
    try { await fn(); } catch (e) { setJobError(e.message); } finally { setJobBusy(false); }
  };

  const cancelJob = async () => {
    const ok = await confirmDialog({
      title: "Abort Bulk job?",
      message: `Job ${run.job.id} will be aborted in Salesforce. Records already processed ` +
        "stay changed; unprocessed records are skipped.",
      confirmLabel: "Abort Job",
      cancelLabel: "Keep Running",
      danger: true
    });
    if (ok) await jobAction(() => importRuns.cancelJob());
  };

  // ── Run ─────────────────────────────────────────────────────
  // Checks the setup and freezes it into a run; null (with the error shown)
  // when it must not start.
  const buildRun = async () => {
    const stop = (message) => { setError(message); return null; };
    if (!objectApi.trim()) return stop("Enter a target object API name");
    if (!records.length) return stop("Load a CSV first");
    if (operation === "upsert" && !externalId) return stop("Upsert requires an External ID field (choose it in Import Setup)");
    if (operation === "hardDelete" && !hardDeleteSupported) return stop("Hard Delete requires Bulk API 2.0 (switch the API selector)");
    const m = await currentMeta();
    if (!m) return null; // describeObject showed why
    const allFields = await withRelated(m);
    const problems = ffMappingProblems({headers, fieldMap, fields: allFields});
    if (problems.length) return stop("Fix the field mapping before importing. " + problems.join(" "));
    const prepared = ffPrepareRows({records, fieldMap, fields: allFields, operation, externalId, autoTrim, ignoreBlanks, mode: apiMode});
    let {rows} = prepared;
    const {blocked} = prepared;
    if (!rows.length && !blocked.length) return stop("No mappable rows — map at least one column to a field");
    if (!rows.length) return stop(`No row can be sent: ${blocked.slice(0, 3).map(b => `row ${b.row}: ${b.message}`).join("; ")}`);
    if (blocked.length && apiMode === "data" && !allowPartial) {
      return stop(`Allow partial success is off and ${fmtNum(blocked.length)} row(s) can't be sent, ` +
        `e.g. row ${blocked[0].row}: ${blocked[0].message}. Run Validate Data to see them all.`);
    }
    if (apiMode === "bulk" && opDef.destructive) {
      // A delete row without an Id has nothing to send.
      for (const r of rows) if (!r.idVal) blocked.push({row: r.index + 2, index: r.index, message: "Missing Id"});
      rows = rows.filter(r => r.idVal);
      if (!rows.length) return stop("No row has an Id — map the Id column first.");
    }
    const targets = [...new Set(headers.map(col => fieldMap[col]).filter(Boolean))];
    return {
      mode: apiMode, operation, object: objectApi.trim(), externalId, batchSize, allowPartial, lineEnding: csvLineEnding,
      fileName: fileName || "pasted.csv", headers, records, rows, blocked, targets, related: relatedTargets(targets, allFields),
      undo: keepUndo && !undoUnavailable(operation, rows.length) ? undoSpec({targets, fields: allFields, externalId, operation}) : null
    };
  };

  // Destructive ops need explicit confirmation (object + count shown).
  const needsConfirm = opDef.destructive;
  // A separate dialog, not a second click on the same button: a double-click
  // must never run a delete. Updates to production are confirmed too.
  const confirmRun = async (spec) => {
    const host = sfConn.instanceHostname || "";
    const kind = await orgKind(); // "" = could not tell: ask, as in production
    const isProd = isLive(kind);
    const what = `${fmtNum(spec.rows.length)} ${spec.object} record(s)`;
    const where = host ? ` in ${host}${kind && isProd ? " (production)" : ""}` : "";
    if (needsConfirm) {
      return confirmDialog({
        title: `${opDef.label} ${what}?`,
        message: `This will ${opDef.id === "hardDelete" ? "permanently delete" : "delete"} ${what}${where}. ` +
          (opDef.recoverable
            ? "Deleted records go to the Recycle Bin and can be restored within 15 days (subject to org setup)." + (spec.undo ? " You can undo it here for 7 days." : "")
            : "Hard Delete bypasses the Recycle Bin: the records cannot be recovered.") +
          ` Sent through the ${apiMode === "bulk" ? "Bulk 2.0" : "Data"} API, with no automatic retries.`,
        confirmLabel: opDef.label, danger: true
      });
    }
    if (isProd && operation !== "insert") {
      return confirmDialog({
        title: kind ? `${opDef.label} in production?` : `${opDef.label} ${what}?`,
        message: `This will ${opDef.label.toLowerCase()} ${what}${where}. ` +
          (kind ? "" : "SaralForce could not check whether this is a production org. ") +
          (spec.undo ? "The old values are copied first, so you can undo it afterwards."
            : `No undo copy is kept${keepUndo ? ` (more than ${fmtNum(UNDO_LIMITS[operation])} rows)` : ""}: this can't be undone.`),
        confirmLabel: opDef.label, danger: true
      });
    }
    return operation !== "insert" || okInProduction("import-insert", {title: `Insert ${what}?`, confirmLabel: "Insert",
      message: `This will create ${what}${host ? ` in ${host}` : ""}.` + (spec.undo ? " You can undo it afterwards." : " No undo copy is kept.")});
  };

  const onClickRun = async () => {
    if (startingRef.current || importRuns.active()) return;
    startingRef.current = true;
    try {
      setError(null);
      setNote(null);
      setJobError(null);
      const spec = await buildRun();
      if (!spec || !await confirmRun(spec)) return;
      // Warn (don't block) when validation hasn't run or has errors.
      if (!validation) {
        setNote("Running without Validate Data — client-side validation is preliminary; " +
          "Salesforce remains the final authority.");
      } else if (validation.hardErrors) {
        setNote(`Continuing with ${fmtNum(validation.hardErrors)} validation error(s) — rows with an invalid number are not sent; ` +
          "Salesforce will reject other invalid rows and report them individually.");
      }
      if (!importRuns.start(spec)) setError("Another import is still running. Wait for it to finish.");
    } finally {
      startingRef.current = false;
    }
  };

  const saveCurrent = () => {
    const label = saveLabel.trim() ||
      `${objectApi.trim() || "import"} ${operation} ${saved.length + 1}`;
    const next = [{label, objectApi: objectApi.trim(), operation, apiMode,
      externalId, batchSize, fieldMap, csvDelimiter, ignoreBlanks, autoTrim,
      allowPartial},
      ...saved.filter(s => s.label !== label)].slice(0, 50);
    setSaved(next);
    ffSaveJson("ff_import_saved", next);
    setSaveLabel("");
    setNote(`Saved import "${label}".`);
  };

  const loadSaved = (label) => {
    const s = saved.find(x => x.label === label);
    if (!s) return;
    setObjectApi(s.objectApi || "");
    setOperation(s.operation || "insert");
    setApiMode(s.apiMode || "data");
    setExternalId(s.externalId || "");
    if (s.batchSize) setBatchSize(s.batchSize);
    setSelfMap(false);
    setFieldMap(s.fieldMap || {});
    if (s.csvDelimiter) setCsvDelimiter(s.csvDelimiter);
    if (s.ignoreBlanks !== undefined) setIgnoreBlanks(s.ignoreBlanks);
    if (s.autoTrim !== undefined) setAutoTrim(s.autoTrim);
    if (s.allowPartial !== undefined) setAllowPartial(s.allowPartial);
    setValidation(null);
    dropOldResult();
    setNote(`Loaded saved import "${label}". Load the CSV again to re-parse.`);
  };

  const deleteSaved = (label) => {
    const next = saved.filter(s => s.label !== label);
    setSaved(next);
    ffSaveJson("ff_import_saved", next);
  };

  // ── Preview table (first 50 rows + severity indicators) ─────
  const previewRows = records.slice(0, 50);
  const previewRowIdx = i => validation ? (validation.rowSeverity[i] || "ok") : null;

  const stats = [
    ["Rows", fmtNum(records.length)],
    ["Columns", String(headers.length)],
    ["Object", objectApi.trim() || "—"],
    ["Operation", opDef.label],
    ["API", apiMode === "bulk" ? "Bulk 2.0" : "Data API"],
    ["Mapped", `${Object.values(fieldMap).filter(Boolean).length}/${headers.length}`],
    ["Validation", validation
      ? (validation.hardErrors
        ? `${validation.hardErrors} error(s)`
        : "Passed")
      : "Not run"]
  ];

  const running = !!run && run.status === "running";
  const runProgressText = !running ? "" : run.phase === "copying"
    ? `Keeping an undo copy…${run.copied ? ` ${fmtNum(run.copied.done)}/${fmtNum(run.copied.total)}` : ""}`
    : run.mode === "data"
    ? `${run.undoOf ? "Undoing" : run.operation === "undelete" ? "Restoring" : "Importing"}… ${fmtNum(run.progress.done)}/${fmtNum(run.progress.total)}`
    : {creating: "Creating the Bulk job…", uploading: "Uploading to Salesforce…", results: "Getting the results…"}[run.phase] ||
      `Bulk job running…${run.job && run.job.processed ? ` ${fmtNum(run.job.processed)}/${fmtNum(run.sent)}` : ""}`;
  // Bulk files hold a header line even when no row is in them.
  const hasRows = key => {
    const n = {success: "ok"}[key] || key;
    return !run.result || run.result[n] !== 0;
  };
  const canRefetch = !!run && !!run.job && !!run.result && run.status !== "lost" &&
    (run.result.fileErrors.length > 0 || !runFiles || runFiles.success == null);

  const statusPill = (kind) =>
    "dm-pill dm-pill-" + (kind || "ok");

  return h("div", {className: "insp-panel"},
    h("div", {className: "dm-layout dm-imp"},

      // ── Left: Import Setup ─────────────────────────────────
      h("div", {className: "dm-side"},
        h("div", {className: "sq3-card"},
          h("div", {className: "sq3-card-h"},
            h("span", {className: "sq3-card-ico", "aria-hidden": "true"}, ffIcon(FF_I_DOC)),
            h("span", {className: "sq3-card-t"}, "Import Setup")),
          h("label", {className: "insp-field sq3-field"},
            h("span", null, "Saved imports"),
            h("select", {
              value: "",
              onChange: e => { loadSaved(e.target.value); e.target.value = ""; }
            },
              h("option", {value: ""}, saved.length ? "— load —" : "No saved imports"),
              saved.map(s => h("option", {key: s.label, value: s.label}, s.label))
            )
          ),
          h("div", {className: "soql-save-row"},
            h("input", {
              className: "soql-save-input",
              value: saveLabel,
              placeholder: "Import name",
              onChange: e => setSaveLabel(e.target.value),
              onKeyDown: e => { if (e.key === "Enter") saveCurrent(); }
            }),
            h("button", {className: "btn btn-secondary btn-sm", onClick: saveCurrent},
              "Save Import")
          ),
          saved.length > 0 && h("div", {className: "insp-chips-row"},
            saved.slice(0, 6).map(s =>
              h("span", {key: s.label, className: "insp-chip-group"},
                h("button", {className: "insp-chip", title: `${s.objectApi} · ${s.operation}`,
                  onClick: () => loadSaved(s.label)}, s.label),
                h("button", {className: "insp-chip-x", title: `Delete "${s.label}"`,
                  onClick: () => deleteSaved(s.label)}, "×")
              )
            )
          ),
          history.length > 0 && h("label", {className: "insp-field sq3-field"},
            h("span", null, "Import history"),
            h("select", {value: "", onChange: e => {
              const i = parseInt(e.target.value, 10);
              if (!isNaN(i) && history[i]) {
                const hh = history[i];
                setNote(`History: ${hh.operation} ${hh.objectApi} — ` +
                  (hh.interrupted ? "interrupted, " : "") +
                  `${hh.ok == null ? "?" : fmtNum(hh.ok)} ok / ${hh.failed == null ? "?" : fmtNum(hh.failed)} failed ` +
                  (hh.unknown ? `/ ${fmtNum(hh.unknown)} outcome unknown ` : "") +
                  (hh.notSent ? `/ ${fmtNum(hh.notSent)} not sent ` : "") +
                  `on ${new Date(hh.ts).toLocaleString()}` +
                  (hh.jobId ? ` · job ${hh.jobId}` : ""));
              }
              e.target.value = "";
            }},
              h("option", {value: ""}, "— recent imports —"),
              history.map((hh, i) => h("option", {key: i, value: String(i)},
                `${new Date(hh.ts).toLocaleString()} — ${hh.operation} ${hh.objectApi}`))
            )
          ),
          h("label", {className: "insp-field sq3-field"},
            h("span", null, "Operation"),
            h("select", {value: operation, onChange: e => {
              setOperation(e.target.value);
              setValidation(null);
            }},
              FF_IMPORT_OPS.map(o => h("option", {key: o.id, value: o.id,
                disabled: o.id === "hardDelete" && !hardDeleteSupported}, o.label))
            )
          ),
          operation === "hardDelete" && !hardDeleteSupported &&
            h("div", {className: "insp-warn"},
              "Hard Delete needs Bulk API 2.0 — switch the API selector."),
          h("label", {className: "insp-field sq3-field"},
            h("span", null, "API"),
            h("select", {value: apiMode, onChange: e => {
              setApiMode(e.target.value);
              if (e.target.value !== "bulk" && operation === "hardDelete") {
                setOperation("delete");
              }
            }},
              h("option", {value: "data"}, "Data API (batched REST)"),
              h("option", {value: "bulk"}, "Bulk API 2.0 (ingest job)")
            )
          ),
          h("label", {className: "insp-field sq3-field"},
            h("span", null, "Object"),
            h("input", {
              value: objectApi,
              list: "dm-imp-objects",
              placeholder: "Account / IT_Asset__c",
              onChange: e => setObjectApi(e.target.value)
            }),
            h("datalist", {id: "dm-imp-objects"},
              recents.map(n => h("option", {key: n, value: n})))
          ),
          operation === "upsert" && h("label", {className: "insp-field sq3-field"},
            h("span", null, "External ID field"),
            h("select", {value: externalId, onChange: e => setExternalId(e.target.value)},
              h("option", {value: ""},
                meta ? "— select —" : "Describe the object first"),
              externalIdOptions.map(f => h("option", {key: f.name, value: f.name},
                `${f.name} (${f.label || f.type || ""})`))
            )
          ),
          apiMode === "data" && h("label", {className: "insp-field sq3-field"},
            h("span", null, "Records per call"),
            h("input", {type: "number", min: 1, max: 200, value: batchSize,
              onChange: e => setBatchSize(e.target.value),
              title: "Records sent per sObject Collections call (1–200, default 200)"}),
            h("span", {className: "insp-meta"},
              "Records per sObject Collections request (1–200). Lower it if triggers or flows hit limits.")
          ),
          h("div", {className: "sq3-card-sub", style: {marginTop: "8px"}}, "CSV settings"),
          h("label", {className: "insp-field sq3-field"},
            h("span", null, "Delimiter"),
            h("select", {value: csvDelimiter, onChange: e => setCsvDelimiter(e.target.value)},
              h("option", {value: ","}, "Comma ( , )"),
              h("option", {value: ";"}, "Semicolon ( ; )"),
              h("option", {value: "\t"}, "Tab"),
              h("option", {value: "|"}, "Pipe ( | )"))
          ),
          h("label", {className: "insp-field sq3-field"},
            h("span", null, "Line ending (export/upload)"),
            h("select", {value: csvLineEnding === "\n" ? "\n" : "\r\n",
              onChange: e => setCsvLineEnding(e.target.value)},
              h("option", {value: "\r\n"}, "CRLF (Windows)"),
              h("option", {value: "\n"}, "LF (Unix)"))
          ),
          h("label", {className: "sq3-check"},
            h("input", {type: "checkbox", checked: useFirstRowHeaders,
              onChange: e => setUseFirstRowHeaders(e.target.checked)}),
            h("span", null, "Use first row as headers")),
          h("label", {className: "sq3-check"},
            h("input", {type: "checkbox", checked: ignoreBlanks,
              onChange: e => setIgnoreBlanks(e.target.checked)}),
            h("span", null, "Ignore blank fields")),
          h("label", {className: "sq3-check"},
            h("input", {type: "checkbox", checked: autoTrim,
              onChange: e => setAutoTrim(e.target.checked)}),
            h("span", null, "Auto-trim spaces")),
          h("label", {className: "sq3-check",
            title: "Data API only. Off: each call (up to 200 rows) is all-or-nothing and the import " +
              "stops at the first call with a failure. Calls already completed are not rolled back."},
            h("input", {type: "checkbox", checked: allowPartial,
              onChange: e => setAllowPartial(e.target.checked)}),
            h("span", null, "Allow partial success")),
          !allowPartial && h("span", {className: "insp-meta"},
            apiMode === "bulk"
              ? "Not used by Bulk API 2.0: a Bulk job always saves the rows that succeed."
              : "All-or-nothing per call (up to 200 rows), not for the whole file: " +
                "calls completed before a failure stay saved."),
          operation !== "hardDelete" && h("label", {className: "sq3-check",
            title: operation === "delete" ? "Notes the Ids of the deleted records, so you can bring them back from the Recycle Bin for 7 days."
              : "Copies the old values of the records this import changes, and notes the Ids of those it creates, " +
              "so you can undo it for 7 days. The copy stays in this browser, encrypted with your Org Logins PIN. Without a PIN it lasts until the browser closes."},
            h("input", {type: "checkbox", checked: keepUndo, onChange: e => setKeepUndo(e.target.checked)}),
            h("span", null, "Keep an undo copy")),
          operation !== "hardDelete" && keepUndo && records.length > 0 && undoUnavailable(operation, records.length) &&
            h("span", {className: "insp-meta"}, undoUnavailable(operation, records.length))
        )
      ),

      // ── Center: Upload & Field Mapping ─────────────────────
      h("div", {className: "dm-main"},
        h("div", {className: "sq3-card"},
          h("div", {className: "insp-card-title", style: {marginBottom: "8px"}},
            "Upload Data"),
          h("div", {
            className: "dm-drop" + (dragOver ? " over" : ""),
            onDragOver: e => { e.preventDefault(); setDragOver(true); },
            onDragLeave: () => setDragOver(false),
            onDrop
          },
            h("div", {className: "dm-drop-t"}, "Drag & drop a CSV file here"),
            h("div", {className: "dm-drop-s"}, "or"),
            h("label", {className: "insp-file"},
              h("span", {className: "btn btn-secondary btn-sm"}, "Choose CSV file"),
              h("input", {
                type: "file",
                accept: ".csv,text/csv",
                style: {display: "none"},
                onChange: e => onFile(e.target.files && e.target.files[0])
              })
            )
          ),
          h("div", {className: "dm-paste-row"},
            h("textarea", {
              rows: 3,
              value: pasteText,
              placeholder: "…or paste CSV here (first line = column headers)\nId,Name,Industry\n001xx…,Acme,Technology",
              onChange: e => setPasteText(e.target.value)
            }),
            h("button", {
              className: "btn btn-secondary btn-sm",
              disabled: !pasteText.trim(),
              onClick: loadPasted
            }, "Load pasted CSV")
          ),
          records.length > 0 && h("div", {className: "dm-stats"},
            h("span", {className: "dm-stat"},
              h("b", null, fileName || "pasted.csv")),
            fileSize > 0 && h("span", {className: "dm-stat"},
              `${(fileSize / 1024).toFixed(1)} KB`),
            stats.map(([k, v]) => h("span", {key: k, className: "dm-stat"},
              h("i", null, k + ": "), v)),
            h("span", {className: statusPill(validation
              ? (validation.hardErrors ? "error" : "ok") : "idle")},
              validation
                ? (validation.hardErrors ? "Validation: errors" : "Validation: passed")
                : "Validation: not run")
          ),
          parseError && h("div", {className: "insp-error"}, parseError),
          dupHeaders.length > 0 && h("div", {className: "insp-warn"},
            `Duplicate CSV header(s): ${dupHeaders.join(", ")} — rename them before importing.`)
        ),

        // Field mapping
        headers.length > 0 && h("div", {className: "sq3-card"},
          h("div", {className: "soql-results-h"},
            h("div", {className: "insp-card-title"}, "Field Mapping"),
            h("div", {className: "dm-btn-row"},
              h("button", {className: "btn btn-secondary btn-sm", onClick: suggestMappings},
                "Auto-suggest"),
              h("button", {className: "btn btn-secondary btn-sm",
                onClick: () => { setSelfMap(false); setFieldMap({}); setValidation(null); }},
                "Clear all"))),
          h("div", {className: "dm-map"},
            h("div", {className: "dm-map-head"},
              h("span", null, "CSV Column"),
              h("span", null, "Sample value"),
              h("span", null, "Salesforce field"),
              h("span", null, "Status")),
            headers.map(col => {
              const sampleRec = records.find(r => String(r[col] || "").trim() !== "");
              const sample = sampleRec ? String(sampleRec[col]) : "";
              const st = mappingStatus(col);
              const fa = fieldMap[col] || "";
              return h("div", {key: col, className: "dm-map-row"},
                h("span", {className: "dm-map-csv", title: col}, col),
                h("span", {className: "dm-map-sample", title: sample},
                  sample.length > 40 ? sample.slice(0, 40) + "…" : (sample || "—")),
                h("span", {className: "dm-map-field"},
                  h("input", {
                    list: "dm-field-options",
                    value: fa,
                    placeholder: "Field API name (type to search)",
                    onChange: e => setMapping(col, e.target.value)
                  }),
                  fa && h("button", {
                    className: "insp-chip-x",
                    title: "Clear mapping",
                    onClick: () => clearMapping(col)
                  }, "×"),
                  lookupOf(fa, fields) && h(MatchBy, {lookup: lookupOf(fa, fields), column: col, value: fa, onChange: v => setMapping(col, v)})),
                h("span", {className: statusPill(st.kind), title: st.text}, st.text)
              );
            })
          ),
          h("datalist", {id: "dm-field-options"},
            fields.map(f => h("option", {key: f.name, value: f.name},
              `${f.label || f.name} (${f.type || ""})`))),
          h("div", {className: "dm-tpl-row"},
            h("input", {
              value: mapTemplateLabel,
              placeholder: "Template name",
              onChange: e => setMapTemplateLabel(e.target.value)
            }),
            h("button", {className: "btn btn-secondary btn-sm", onClick: saveTemplate},
              "Save Template"),
            mapTemplates.length > 0 && h("select", {
              value: "",
              onChange: e => { loadTemplate(e.target.value); e.target.value = ""; }
            },
              h("option", {value: ""}, "— load template —"),
              mapTemplates.map(t => h("option", {key: t.label, value: t.label}, t.label)))),
          mapTemplates.length > 0 && h("div", {className: "insp-chips-row"},
            mapTemplates.slice(0, 6).map(t =>
              h("span", {key: t.label, className: "insp-chip-group"},
                h("button", {className: "insp-chip", onClick: () => loadTemplate(t.label)},
                  t.label),
                h("button", {className: "insp-chip-x",
                  onClick: () => deleteTemplate(t.label)}, "×"))))
        ),

        // Validation actions
        headers.length > 0 && h("div", {className: "sq3-card"},
          h("div", {className: "soql-results-h"},
            h("div", {className: "insp-card-title"}, "Validate Data"),
            h("div", {className: "dm-btn-row"},
              h("button", {
                className: "btn btn-primary btn-sm",
                disabled: loading || !records.length,
                onClick: validateData
              }, loading ? "Validating…" : "Validate Data"),
              validation && validation.issues.length > 0 && h("button", {
                className: "btn btn-secondary btn-sm",
                onClick: downloadErrors
              }, "Download error CSV"),
              records.length > 0 && h("select", {
                className: "dm-dupselect",
                value: dupCheckKey,
                onChange: e => setDupCheckKey(e.target.value),
                title: "Client-side duplicate check column"
              },
                h("option", {value: ""}, "Duplicate check…"),
                headers.map(c => h("option", {key: c, value: c}, c))),
              dupCheckKey && h("button", {
                className: "btn btn-secondary btn-sm",
                onClick: runDupCheck
              }, "Run duplicate check"))),
          validation && h("div", {className: "dm-valstats"},
            h("span", {className: "dm-pill dm-pill-ok"},
              `${fmtNum(validation.okRows)} ok`),
            h("span", {className: "dm-pill dm-pill-warn"},
              `${fmtNum(validation.warnRows)} warning(s)`),
            h("span", {className: "dm-pill dm-pill-error"},
              `${fmtNum(validation.errorRows)} error(s)`),
            h("span", {className: "insp-meta"},
              "Client-side validation is preliminary — Salesforce decides the final result.")),
          validation && validation.issues.length > 0 && h("div", {className: "insp-table-wrap"},
            h("table", {className: "insp-table dm-valtable"},
              h("thead", null, h("tr", null,
                h("th", null, "Row"), h("th", null, "Field"),
                h("th", null, "Problem"), h("th", null, "Severity"),
                h("th", null, "Suggested fix"))),
              h("tbody", null,
                validation.issues.slice(0, 100).map((x, i) => h("tr", {key: i},
                  h("td", null, x.row === 0 ? "—" : x.row),
                  h("td", null, x.field),
                  h("td", null, x.problem),
                  h("td", null, h("span", {className: statusPill(
                    x.severity === "error" ? "error" : "warn")}, x.severity)),
                  h("td", null, x.suggestion || "—")))),
              validation.issues.length > 100 && h("tfoot", null, h("tr", null,
                h("td", {colSpan: 5},
                  `Showing 100 of ${validation.issues.length} — download the error CSV for all.`)))))
        ),

        // Preview table with row indicators
        previewRows.length > 0 && h("div", {className: "sq3-card"},
          h("div", {className: "insp-card-title", style: {marginBottom: "8px"}},
            `Import Preview · first ${previewRows.length} of ${fmtNum(records.length)}`),
          h("div", {className: "insp-table-wrap"},
            h("table", {className: "insp-table"},
              h("thead", null, h("tr", null,
                h("th", {className: "dm-sev-col"}, ""),
                h("th", null, "#"),
                headers.map(c => h("th", {key: c}, c)))),
              h("tbody", null,
                previewRows.map((r, i) => {
                  const sev = previewRowIdx(i);
                  return h("tr", {key: i,
                    className: sev === "error" ? "dm-row-error"
                      : sev === "warn" ? "dm-row-warn" : "",
                    title: sev === "error" ? "This row has validation errors"
                      : sev === "warn" ? "This row has validation warnings" : undefined},
                    h("td", {className: "dm-sev-col"},
                      sev ? h("span", {className: statusPill(sev), title: sev},
                        sev === "error" ? "!" : sev === "warn" ? "△" : "✓") : ""),
                    h("td", null, i + 2),
                    headers.map(c => h("td", {key: c},
                      String(r[c] == null ? "" : r[c]).slice(0, 60))));
                })))),
          records.length > previewRows.length && h("div", {className: "insp-more"},
            `Showing first ${previewRows.length} of ${fmtNum(records.length)} rows.`)
        ),

        note && h("div", {className: "insp-meta"}, note),
        error && h("div", {className: "insp-error"}, error),

        // The action bar + destructive confirmation live at the end of the
        // layout (see below), not inside this column — see the note there.

        running && h("div", {className: "dm-run-live", role: "status"},
          h("div", null, `${opLabel(run.operation)} ${run.object} · ${run.fileName} — ${runProgressText}`),
          run.progress.total > 0 && run.mode === "data" && h("div", {className: "dm-run-bar", role: "progressbar",
            "aria-valuemin": 0, "aria-valuemax": run.progress.total, "aria-valuenow": run.progress.done},
            h("div", {style: {width: `${Math.round(100 * run.progress.done / run.progress.total)}%`}})),
          h("div", {className: "insp-meta"}, importNeedsPanel(run)
            ? "You can use other tools meanwhile. Keep SaralForce and this page open: closing them stops the import part-way."
            : "The job runs in Salesforce. You can use other tools or close SaralForce; open Import again to see the result.")),
        runSummary && h("div", {className: runSummary.kind === "error" ? "insp-error" : runSummary.kind === "warn" ? "insp-warn" : "insp-ok",
          "data-testid": "dm-import-result"},
          h("div", null, runSummary.text),
          runSummary.details.map((d, i) => h("div", {key: i, className: "dm-run-detail"}, d))),
        runSummary && h("div", {className: "dm-resultfiles"},
          h("div", {className: "sq3-card-sub"}, `${opLabel(run.operation)} ${run.object}${run.fileName ? ` · ${run.fileName}` : ""}`),
          h("div", {className: "dm-btn-row"},
            RESULT_FILES.filter(f => runFiles && runFiles[f.key] && hasRows(f.key)).map(f =>
              h("button", {key: f.key, className: "btn btn-secondary btn-sm", onClick: () => downloadResultFile(f)}, `Download ${f.label}`)),
            run.status === "lost" && h("button", {className: "btn btn-primary btn-sm", onClick: () => importRuns.checkAgain()}, "Check the job again"),
            canRefetch && h("button", {className: "btn btn-secondary btn-sm", disabled: jobBusy,
              onClick: () => jobAction(() => importRuns.refetchFiles())}, jobBusy ? "Fetching…" : "Get result files"),
            run.undo && run.status !== "lost" && h(UndoThisButton, {run, openId: undoId, onOpen: setUndoId}),
            h("button", {className: "btn btn-secondary btn-sm", onClick: () => { setJobError(null); importRuns.dismiss(); }},
              run.status === "lost" ? "Stop watching" : "Dismiss"))),
        undoId && h(UndoPlan, {key: undoId, id: undoId, onClose: () => setUndoId(null)})
      ),

      // ── Right: Execution & Job Tracking ────────────────────
      h("div", {className: "dm-adv"},
        h("div", {className: "sq3-card"},
          h("div", {className: "sq3-card-h"},
            h("span", {className: "sq3-card-ico", "aria-hidden": "true"}, ffIcon(FF_I_ZAP)),
            h("span", {className: "sq3-card-t"}, "Execution")),
          h("div", {className: "dm-job"},
            h("div", {className: "dm-job-row"},
              h("span", {className: "dm-job-k"}, "Mode"),
              h("span", {className: "dm-job-v"},
                apiMode === "bulk" ? "Bulk API 2.0 ingest" : "Data API (sObject Collections)")),
            h("div", {className: "dm-job-row"},
              h("span", {className: "dm-job-k"}, "Operation"),
              h("span", {className: "dm-job-v"}, opDef.label)),
            h("div", {className: "dm-job-row"},
              h("span", {className: "dm-job-k"}, "Object"),
              h("span", {className: "dm-job-v"}, objectApi.trim() || "—")),
            apiMode === "data" && h("div", {className: "dm-job-row"},
              h("span", {className: "dm-job-k"}, "Records per call"),
              h("span", {className: "dm-job-v"}, ffCollectionsChunkSize(batchSize))),
            operation === "upsert" && h("div", {className: "dm-job-row"},
              h("span", {className: "dm-job-k"}, "External ID"),
              h("span", {className: "dm-job-v"}, externalId || "—"))
          ),
          apiMode === "data"
            ? h("div", {className: "sq3-card-sub"},
                "Records are sent in sObject Collections calls (up to 200 each); every success and failure is captured from its own SaveResult. Partial success is reported honestly — never as full success.")
            : h("div", {className: "sq3-card-sub"},
                "Bulk ingest: create job → upload CSV → close → poll → download result files.")
        ),

        run && run.job && h("div", {className: "sq3-card"},
          h("div", {className: "sq3-card-h"},
            h("span", {className: "sq3-card-ico", "aria-hidden": "true"}, ffIcon(FF_I_CLOCK)),
            h("span", {className: "sq3-card-t"}, "Import Job")),
          h("div", {className: "dm-job"},
            h("div", {className: "dm-job-row"},
              h("span", {className: "dm-job-k"}, "Job ID"),
              h("span", {className: "dm-job-v dm-mono", title: run.job.id},
                run.job.id || "—"),
              h("button", {className: "btn btn-secondary btn-sm", onClick: copyJobId},
                "Copy")),
            h("div", {className: "dm-job-row"},
              h("span", {className: "dm-job-k"}, "Operation"),
              h("span", {className: "dm-job-v"},
                opLabel(run.operation))),
            h("div", {className: "dm-job-row"},
              h("span", {className: "dm-job-k"}, "Object"),
              h("span", {className: "dm-job-v"}, run.object || "—")),
            h("div", {className: "dm-job-row"},
              h("span", {className: "dm-job-k"}, "API"),
              h("span", {className: "dm-job-v"}, "Bulk 2.0")),
            h("div", {className: "dm-job-row"},
              h("span", {className: "dm-job-k"}, "Status"),
              h("span", {className: "dm-job-v dm-state dm-state-" +
                String(run.job.state || "").toLowerCase()},
                run.job.state || "—")),
            run.job.processed != null && h("div", {className: "dm-job-row"},
              h("span", {className: "dm-job-k"}, "Processed"),
              h("span", {className: "dm-job-v"},
                fmtNum(run.job.processed))),
            run.job.failed != null && h("div", {className: "dm-job-row"},
              h("span", {className: "dm-job-k"}, "Failed"),
              h("span", {className: "dm-job-v"},
                fmtNum(run.job.failed))),
            run.job.createdDate && h("div", {className: "dm-job-row"},
              h("span", {className: "dm-job-k"}, "Started"),
              h("span", {className: "dm-job-v"}, fmtDateTime(run.job.createdDate))),
            run.job.completedDate && h("div", {className: "dm-job-row"},
              h("span", {className: "dm-job-k"}, "Completed"),
              h("span", {className: "dm-job-v"}, fmtDateTime(run.job.completedDate))),
            h("div", {className: "dm-btn-row"},
              h("button", {
                className: "btn btn-secondary btn-sm",
                disabled: jobBusy || ["JobComplete", "Failed", "Aborted"].includes(run.job.state),
                onClick: cancelJob
              }, jobBusy ? "Working…" : "Cancel Job"))
          ),
          jobError && h("div", {className: "insp-error"}, jobError)
        ),

        h(UndoCard, {run, openId: undoId, onOpen: setUndoId}),

        h("div", {className: "sq3-card"},
          h("div", {className: "sq3-card-h"},
            h("span", {className: "sq3-card-ico", "aria-hidden": "true"}, ffIcon(FF_I_BOOKMARK)),
            h("span", {className: "sq3-card-t"}, "Security notes")),
          h("ul", {className: "dm-security"},
            h("li", null, "Runs on your existing Salesforce session — no tokens stored."),
            h("li", null, "CRUD/FLS still apply: Salesforce rejects what you can't do."),
            h("li", null, "Destructive operations always ask for confirmation."),
            h("li", null, "Saved configs are scoped to this org (localStorage key suffix)."))
        )
      ),

      // ── Action bar (spans the full layout) ─────────────────
      // It used to sit inside the centre column, whose height is smaller than
      // the row: once the page scrolled past that column the bar scrolled out
      // of the viewport and the Run button became unreachable. As its own
      // full-width row at the end of the grid it is always the last thing in
      // the scroll range, so it is reachable at every scroll position (and
      // becomes a fixed bottom bar below 860px, where the columns stack).
      h("div", {className: "dm-runbar"},
        h("button", {
          className: "btn btn-primary",
          disabled: importRuns.active() || !records.length,
          title: run && run.status === "lost" ? "Check the last Bulk job first" : undefined,
          onClick: onClickRun,
          "data-testid": "dm-import-run"
        },
          running ? runProgressText : `${opDef.label} ${fmtNum(records.length)} row(s)`),
        running && (run.mode === "data" || run.phase === "copying") && h("button", {
          className: "btn btn-secondary",
          title: "Stops after the records currently being sent; nothing is rolled back",
          onClick: () => importRuns.stop()
        }, "Stop"),
        needsConfirm && h("span", {className: "insp-meta"},
          "Destructive operation — you'll be asked to confirm."))
    )
  );
}

export {ImportTab};

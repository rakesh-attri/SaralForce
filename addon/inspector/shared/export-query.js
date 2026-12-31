import {applyDefaultLimit, soqlNeedsLimit, soqlTopLimit} from "../../core/soql.js";

// The Export tab's queries. Pure (unit-tested). The Row limit setting belongs
// to the Data API and is added only when a Data API query runs. It is never
// written into the editor: switching to Bulk API 2.0 would then carry a limit
// nobody typed into a job that promises every row.
const DEFAULT_LIMIT = 10000;
export const DEFAULT_EXPORT_QUERY = "SELECT Id, Name FROM Account";

const rowLimit = (limit) => parseInt(limit, 10) || DEFAULT_LIMIT;

// Object Export: SELECT <fields> FROM <object> [WHERE …].
export function ffObjectQuery({object, fields, where}) {
  const w = String(where || "").trim();
  return `SELECT ${fields} FROM ${object}${w ? ` WHERE ${w}` : ""}`;
}

// The SOQL that is sent for the editor text.
export function ffRunnableQuery(query, {apiMode, limit}) {
  const q = String(query || "").trim();
  return apiMode === "bulk" ? q : applyDefaultLimit(q, rowLimit(limit));
}

// What limits the run, shown under the editor ("" when there is nothing to say).
export function ffLimitNote(query, {apiMode, limit}) {
  const q = String(query || "").trim();
  if (!q) return "";
  const typed = soqlTopLimit(q);
  if (typed) return `This query has LIMIT ${typed}: it returns at most that many rows. Remove it to get every row.`;
  if (apiMode === "bulk") return "No limit: the Bulk job returns every row the query matches.";
  return soqlNeedsLimit(q) ? `LIMIT ${rowLimit(limit)} is added when it runs (Row limit in Export Setup).` : "";
}

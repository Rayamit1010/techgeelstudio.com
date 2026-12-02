// Read-only triage: never publishes, retries, unlocks or edits history.
const GRAPH = "https://graph.facebook.com/v21.0";
const numeric = value => /^\d+$/.test(String(value ?? ""));
function dateValue(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) throw new Error("Use YYYY-MM-DD dates");
  const date = new Date(value + "T00:00:00Z");
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) throw new Error("Invalid date");
  return date;
}
function dates(from, to) {
  const start = dateValue(from), end = dateValue(to);
  const days = (end - start) / 86400000;
  if (days < 0 || days > 30) throw new Error("Date range must be 1–31 days");
  return Array.from({ length: days + 1 }, (_, i) => new Date(+start + i * 86400000).toISOString().slice(0, 10));
}
async function get(path, fields, token, fetchImpl) {
  const url = new URL(GRAPH + path);
  url.searchParams.set("fields", fields);
  if (path === "/me/accounts") url.searchParams.set("limit", "100");
  try {
    const response = await fetchImpl(url.href, {
      method: "GET", headers: { Authorization: "Bearer " + token },
      redirect: "error", signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) return { error: "provider_http_" + response.status };
    const data = await response.json();
    if (!data || data.error) return { error: "provider_error" };
    return { data };
  } catch { return { error: "provider_unavailable" }; }
}
async function makeProvider({ pageId, token, fetchImpl = fetch }) {
  if (!numeric(pageId) || !token) throw new Error("Explicit FB_PAGE_ID and FB_TOKEN required");
  const result = await get("/me/accounts", "id,access_token", token, fetchImpl);
  const matches = Array.isArray(result.data?.data) ? result.data.data.filter(p => String(p.id) === String(pageId) && typeof p.access_token === "string" && p.access_token) : [];
  if (matches.length !== 1) throw new Error("Expected Page not uniquely verified; no video lookups performed");
  const pageToken = matches[0].access_token;
  return async id => {
    if (!numeric(id)) return { outcome: "invalid_video_id" };
    const result = await get("/" + id, "id,from,status", pageToken, fetchImpl);
    if (result.error) return { outcome: result.error };
    const data = result.data;
    if (String(data.id) !== String(id) || String(data.from?.id) !== String(pageId)) return { outcome: "identity_unverified" };
    const status = data.status || {};
    const phases = [status.uploading_phase, status.processing_phase, status.publishing_phase];
    if (phases.some(p => p?.status === "error") || ["error", "upload_failed", "expired"].includes(status.video_status)) return { outcome: "provider_reported_error" };
    if (status.publishing_phase?.status === "complete" && status.publishing_phase?.publish_status === "published") return { outcome: "provider_reported_published" };
    return { outcome: "provider_unconfirmed" };
  };
}
async function audit(history, { from, to, lookup = null }) {
  if (!Array.isArray(history)) throw new Error("Invalid history snapshot");
  const rows = [];
  for (const date of dates(from, to)) {
    const matches = history.filter(row => row?.date === date);
    if (matches.length !== 1) {
      rows.push({ date, outcome: matches.length ? "duplicate_journal_date" : "missing_journal_date" });
      continue;
    }
    const row = matches[0], status = row.platformResults?.facebook?.status;
    const result = { date, journalStatus: ["posted","publishing","unknown","failed","skipped"].includes(status) ? status : "unrecorded" };
    if (row.fbId && row.fbId !== "posted") result.outcome = "journal_recorded_id";
    else if (result.journalStatus === "skipped") result.outcome = "journal_skipped";
    else if (!numeric(row.facebookReelId)) result.outcome = "no_usable_reel_id_manual_review";
    else {
      result.videoId = String(row.facebookReelId);
      result.outcome = lookup ? (await lookup(result.videoId)).outcome : "lookup_required";
    }
    rows.push(result);
  }
  return { mode: "read-only", rows, note: "No outcome authorizes replay or changes the journal; review provider evidence and public visibility separately." };
}
async function main(args = process.argv.slice(2), env = process.env) {
  if (args.length < 2 || args.length > 3 || (args.length === 3 && args[2] !== "--provider")) throw new Error("Usage: node reconcile-facebook.js YYYY-MM-DD YYYY-MM-DD [--provider]");
  const [from, to] = args;
  dates(from, to);
  const history = require("./history").load({ strict: true });
  const lookup = args[2] === "--provider" ? await makeProvider({ pageId: env.FB_PAGE_ID, token: env.FB_TOKEN }) : null;
  const report = await audit(history, { from, to, lookup });
  console.log(JSON.stringify(report, null, 2));
  if (report.rows.some(row => !["journal_recorded_id", "journal_skipped", "provider_reported_published"].includes(row.outcome))) process.exitCode = 2;
}
if (require.main === module) main().catch(error => { console.error("Reconciliation stopped:", error.message); process.exitCode = 1; });
module.exports = { audit, dates, makeProvider };

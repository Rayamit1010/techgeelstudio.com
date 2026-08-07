/**
 * history.js — persistent posting history over SFTP.
 *
 * Phase 11 (maintain history, never publish duplicate content) + Phase 12/13
 * (store per-post metrics so the strategy can learn from winners). State lives in
 * <social dir>/history.json on the server. Fails soft: if SFTP isn't configured
 * or the fetch fails, the run continues without dedup rather than crashing.
 */
const { execFileSync } = require("child_process");
const os = require("os");
const fs = require("fs");
const path = require("path");

const PY = process.env.PYTHON_BIN || "python3";
const STORE = path.join(__dirname, "store.py");
const FILE = "history.json";
const MAX = 120; // keep ~4 months of daily posts

function sftpReady() {
  return !!(process.env.SFTP_HOST && process.env.SFTP_USER && process.env.SFTP_PASS);
}

/** Local path when running on the host itself (server-cron mode). */
function localFile() {
  const dir = process.env.LOCAL_SOCIAL_DIR;
  return dir ? path.join(dir, FILE) : null;
}

/** Load the history array from the server (empty on any problem). */
function load() {
  // SERVER MODE: read straight off disk. This host has no python3, so the
  // paramiko path below can't run there.
  const lf = localFile();
  if (lf) {
    try {
      if (!fs.existsSync(lf)) return [];
      const j = JSON.parse(fs.readFileSync(lf, "utf8") || "[]");
      return Array.isArray(j) ? j : [];
    } catch (e) {
      console.warn("[history] local load failed — continuing without dedup:", e.message);
      return [];
    }
  }

  if (!sftpReady()) return [];
  try {
    const out = execFileSync(PY, [STORE, "get", FILE], { encoding: "utf8" });
    if (!out.trim()) return [];
    const j = JSON.parse(out);
    return Array.isArray(j) ? j : [];
  } catch (e) {
    console.warn("[history] load failed — continuing without dedup:", e.message);
    return [];
  }
}

/** Persist the history array back to the server (trimmed to the last MAX). */
function save(list) {
  const lf = localFile();
  if (lf) {
    try {
      fs.mkdirSync(path.dirname(lf), { recursive: true });
      fs.writeFileSync(lf, JSON.stringify(list.slice(-MAX), null, 1));
    } catch (e) {
      console.warn("[history] local save failed:", e.message);
    }
    return;
  }

  if (!sftpReady()) return;
  try {
    const json = JSON.stringify(list.slice(-MAX), null, 1);
    const tmp = path.join(os.tmpdir(), "tgs-social-history.json");
    fs.writeFileSync(tmp, json);
    execFileSync(PY, [STORE, "put", FILE], { input: fs.readFileSync(tmp) });
  } catch (e) {
    console.warn("[history] save failed:", e.message);
  }
}

/** The last n headlines/hooks, for the generator to avoid repeating. */
function recentHeadlines(list, n = 40) {
  return list.slice(-n).flatMap((e) => [e.headline, e.hook]).filter(Boolean);
}

/** Has this exact headline been posted before? (belt-and-suspenders dedup) */
function seen(list, headline) {
  const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const h = norm(headline);
  return list.some((e) => norm(e.headline) === h);
}

/**
 * Has a post already gone out for this UTC date?
 *
 * The workflow fires at several times because GitHub's scheduler is best-effort
 * — observed 2-3 HOURS late on the contended :30 slot — so a single cron often
 * missed the 11:00 IST target entirely. Multiple windows mean one of them lands
 * near the target; this guard means only the first one actually posts.
 *
 * Fails OPEN: if history can't be read (SFTP down) it returns false, so the
 * agent still posts rather than silently skipping the day.
 */
function postedToday(list, date = new Date()) {
  const today = date.toISOString().slice(0, 10);
  return list.some((e) => e && e.date === today && (e.fbId || e.igId));
}

module.exports = { load, save, recentHeadlines, seen, sftpReady, postedToday };

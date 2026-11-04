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
function load({ strict = false } = {}) {
  // SERVER MODE: read straight off disk. This host has no python3, so the
  // paramiko path below can't run there.
  const lf = localFile();
  if (lf) {
    try {
      if (!fs.existsSync(lf)) return [];
      const j = JSON.parse(fs.readFileSync(lf, "utf8") || "[]");
      if (!Array.isArray(j)) throw new Error("history is not an array");
      return j;
    } catch (e) {
      if (strict) throw new Error("Posting history is unreadable; refusing to publish without duplicate protection.");
      console.warn("[history] local load unavailable");
      return [];
    }
  }

  if (!sftpReady()) { if (strict) throw new Error("Configure LOCAL_SOCIAL_DIR or SFTP history storage before publishing."); return []; }
  try {
    const out = execFileSync(PY, [STORE, "get", FILE], { encoding: "utf8" });
    if (!out.trim()) return [];
    const j = JSON.parse(out);
    if (!Array.isArray(j)) throw new Error("history is not an array");
    return j;
  } catch (e) {
    if (strict) throw new Error("Posting history is unavailable; refusing to publish without duplicate protection.");
    console.warn("[history] remote load unavailable");
    return [];
  }
}

/** Persist the history array back to the server (trimmed to the last MAX). */
function save(list) {
  const lf = localFile();
  if (lf) {
    try {
      fs.mkdirSync(path.dirname(lf), { recursive: true });
      const tmp = lf + "." + process.pid + ".tmp";
      fs.writeFileSync(tmp, JSON.stringify(list.slice(-MAX), null, 1));
      fs.renameSync(tmp, lf);
      return true;
    } catch (e) {
      console.warn("[history] local save failed");
      return false;
    }
    return;
  }

  if (!sftpReady()) return false;
  try {
    const json = JSON.stringify(list.slice(-MAX), null, 1);
    const tmp = path.join(os.tmpdir(), "tgs-social-history.json");
    fs.writeFileSync(tmp, json);
    execFileSync(PY, [STORE, "put", FILE], { input: fs.readFileSync(tmp) });
    fs.unlinkSync(tmp);
    return true;
  } catch (e) {
    console.warn("[history] save failed");
    return false;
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
 * Hostinger cron is the primary trigger and the GitHub schedule is a recovery
 * fallback. Either may arrive first; this guard means only the first successful
 * trigger actually posts for the UTC day.
 *
 * Fails OPEN: if history can't be read (SFTP down) it returns false, so the
 * agent still posts rather than silently skipping the day.
 */
function postedToday(list, date = new Date()) {
  const today = date.toISOString().slice(0, 10);
  return list.some((e) => e && e.date === today && (e.fbId || e.igId));
}

/* ------------------------------------------------ performance signal ------- */

/**
 * Minimum evidence before past engagement is allowed to steer content.
 *
 * This gate is the whole point of the function. insights.js has been scoring
 * every post since 4 Aug, but on a Page with no audience those scores are 0s
 * and a stray 1 — technically variable, statistically meaningless. Ranking
 * pillars on that would "learn" that Educational wins because one post caught a
 * single like, then compound the mistake daily. Superstition is worse than the
 * fixed rotation, which is at least balanced by design.
 *
 * So: require several scored posts per pillar AND enough total engagement that
 * the differences cannot come down to one interaction. Until then this reports
 * not-confident and strategy.js runs its deterministic mix untouched.
 */
const MIN_SCORED_POSTS = 12;   // scored posts across the corpus
const MIN_PER_PILLAR   = 3;    // scored posts before a pillar is rankable
const MIN_TOTAL_SCORE  = 25;   // total engagement before differences mean anything

/**
 * Aggregate engagement by content pillar.
 * @returns {{confident: boolean, reason: string, pillars: object[]}}
 */
function pillarPerformance(list) {
  const scored = (list || []).filter(
    (e) => e && e.pillar && e.metrics && typeof e.metrics.score === "number"
      // Bank fallbacks are excluded: fromBank() ignores the assigned pillar,
      // yet index.js still records the rotation's label, so their `pillar` does
      // not describe the content. Counting them would attribute engagement to
      // whichever pillar happened to be scheduled that day. Entries with no
      // `source` predate this field and are kept — they cannot open the gate on
      // their own, since it also requires real total engagement.
      && !["bank", "calendar"].includes(e.source),
  );
  const totalScore = scored.reduce((s, e) => s + e.metrics.score, 0);

  const byPillar = new Map();
  for (const e of scored) {
    const p = byPillar.get(e.pillar) || { pillar: e.pillar, posts: 0, total: 0 };
    p.posts += 1;
    p.total += e.metrics.score;
    byPillar.set(e.pillar, p);
  }
  const pillars = [...byPillar.values()]
    .map((p) => ({ ...p, avg: p.posts ? p.total / p.posts : 0 }))
    .sort((a, b) => b.avg - a.avg);

  if (scored.length < MIN_SCORED_POSTS) {
    return { confident: false, reason: `only ${scored.length}/${MIN_SCORED_POSTS} scored posts`, pillars };
  }
  if (totalScore < MIN_TOTAL_SCORE) {
    return { confident: false, reason: `total engagement ${totalScore} < ${MIN_TOTAL_SCORE}`, pillars };
  }
  const rankable = pillars.filter((p) => p.posts >= MIN_PER_PILLAR);
  if (rankable.length < 2) {
    return { confident: false, reason: `only ${rankable.length} pillar(s) with ${MIN_PER_PILLAR}+ posts`, pillars };
  }
  return { confident: true, reason: `${scored.length} posts, total score ${totalScore}`, pillars: rankable };
}

/** Headlines of the best-performing posts — context for the generator. */
function topPerformers(list, n = 3) {
  return (list || [])
    .filter((e) => e && e.metrics && typeof e.metrics.score === "number" && e.metrics.score > 0)
    .sort((a, b) => b.metrics.score - a.metrics.score)
    .slice(0, n)
    .map((e) => ({ headline: e.headline, pillar: e.pillar, score: e.metrics.score }));
}

module.exports = {
  load, save, recentHeadlines, seen, sftpReady, postedToday,
  pillarPerformance, topPerformers,
  MIN_SCORED_POSTS, MIN_PER_PILLAR, MIN_TOTAL_SCORE,
};


/**
 * dashboard.js — mirror a published post into the Laravel `social_posts` table
 * so /dashboard/social stops being blind.
 *
 * The agent's own source of truth stays history.json: dedup, the duplicate
 * guard and the learning loop all read it, and they must keep working if the
 * database, PHP or the app config is unavailable. This is a one-way mirror for
 * visibility, and every failure here is swallowed — a dashboard row is never
 * worth losing or blocking the day's post.
 *
 * Calls artisan directly instead of an HTTP endpoint: the agent and Laravel run
 * on the same host as the same user, so there is no public surface to secure
 * and no shared secret to distribute.
 */
const { execFile } = require("child_process");
const fs = require("fs");
const path = require("path");
const os = require("os");

// Same interpreter the blog cron uses; overridable for other environments.
const PHP = process.env.PHP_BIN || "/opt/alt/php84/usr/bin/php";
const API_DIR = process.env.LARAVEL_DIR ||
  path.join(os.homedir(), "domains/techgeekstudio.com/public_html/api");

/**
 * @param {object} payload  see SocialRecordCommand for the accepted shape
 * @returns {Promise<{ok: boolean, detail: string}>} never rejects
 */
function record(payload) {
  return new Promise((resolve) => {
    if (process.env.NO_DASHBOARD_SYNC === "1") {
      return resolve({ ok: false, detail: "disabled via NO_DASHBOARD_SYNC" });
    }
    if (!fs.existsSync(path.join(API_DIR, "artisan"))) {
      return resolve({ ok: false, detail: `no artisan at ${API_DIR}` });
    }

    // Payload goes via a temp file, not the command line: captions contain
    // quotes, emoji and newlines, and shell-quoting that is a bug factory.
    let tmp;
    try {
      tmp = path.join(os.tmpdir(), `tgs-social-record-${Date.now()}.json`);
      fs.writeFileSync(tmp, JSON.stringify(payload), "utf8");
    } catch (e) {
      return resolve({ ok: false, detail: `could not stage payload: ${e.message}` });
    }

    const child = execFile(
      PHP,
      ["artisan", "social:record"],
      { cwd: API_DIR, timeout: 60000 },
      (err, stdout, stderr) => {
        try { fs.unlinkSync(tmp); } catch { /* best effort */ }
        if (err) {
          return resolve({ ok: false, detail: (stderr || err.message || "").trim().slice(0, 200) });
        }
        resolve({ ok: true, detail: String(stdout || "").trim().slice(0, 200) });
      },
    );

    // Feed the JSON on stdin so nothing has to survive shell quoting.
    try {
      child.stdin.end(fs.readFileSync(tmp));
    } catch (e) {
      resolve({ ok: false, detail: `stdin write failed: ${e.message}` });
    }
  });
}

module.exports = { record };

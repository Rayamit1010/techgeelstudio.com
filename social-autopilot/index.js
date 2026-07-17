/**
 * index.js — the daily run. Pick a trending topic → render a branded creative →
 * host it → publish to Facebook + Instagram.
 *
 * Runs from a scheduled GitHub Action (see .github/workflows/daily-social.yml).
 *
 * Env:
 *   FB_TOKEN              Page or System-User token (required to publish)
 *   OPENROUTER_API_KEY    optional — enables AI topic generation (else uses bank)
 *   SFTP_HOST/USER/PASS   required to publish (hosts the image publicly)
 *   FB_PAGE_NAME          optional — page name to match (default "techgeekstudio")
 *   DRY_RUN=1             render + resolve only, do NOT post
 *   SKIP_INSTAGRAM=1      post to Facebook only
 */

const os = require("os");
const path = require("path");
const fs = require("fs");
const { getTodayTopic } = require("./topics");
const { renderPost } = require("./render");
const { resolveTargets, uploadImage, postFacebook, postInstagram, postThreads, postLinkedIn } = require("./publish");

const DRY_RUN = process.env.DRY_RUN === "1";
const SKIP_IG = process.env.SKIP_INSTAGRAM === "1";
const SKIP_THREADS = process.env.SKIP_THREADS === "1";
const SKIP_LINKEDIN = process.env.SKIP_LINKEDIN === "1";

function log(...a) { console.log(`[${new Date().toISOString()}]`, ...a); }

(async () => {
  // 1) Topic
  const topic = await getTodayTopic();
  log(`Topic (${topic._source}):`, topic.headline, `[${topic.category}]`);

  // 2) Render creative
  const date = new Date().toISOString().slice(0, 10);
  const localPath = path.join(os.tmpdir(), `tgs-social-${date}.jpg`);
  await renderPost(topic, localPath);
  log("Rendered:", localPath, `(${fs.statSync(localPath).size} bytes)`);

  if (DRY_RUN) {
    log("DRY_RUN=1 — not publishing. Caption below:\n" + topic.fullCaption);
    return;
  }

  // 3) Resolve FB/IG targets from the token
  const token = process.env.FB_TOKEN;
  if (!token) throw new Error("FB_TOKEN not set — cannot publish.");
  const targets = await resolveTargets(token, process.env.FB_PAGE_NAME || "techgeekstudio");
  log(`Page: ${targets.pageName} (${targets.pageId}) | IG: ${targets.igUserId || "none linked"}`);

  // 4) Host the image publicly
  const imageUrl = await uploadImage(localPath, `daily-${date}.jpg`);
  log("Image hosted:", imageUrl);

  // 5) Publish — never let one network's failure block the other
  const results = {};
  try {
    results.facebook = await postFacebook(targets, imageUrl, topic.fullCaption);
    log("✅ Facebook:", `https://www.facebook.com/${results.facebook}`);
  } catch (e) {
    results.facebookError = e.message;
    log("❌ Facebook failed:", e.message);
  }

  if (!SKIP_IG && targets.igUserId) {
    try {
      results.instagram = await postInstagram(targets, imageUrl, topic.fullCaption);
      log("✅ Instagram:", results.instagram);
    } catch (e) {
      results.instagramError = e.message;
      log("❌ Instagram failed:", e.message);
    }
  } else if (!SKIP_IG) {
    log("⚠️  No Instagram account linked — skipped. Link one in Meta Business Suite.");
  }

  // Threads — only if a THREADS_TOKEN is configured (its own API + token).
  if (!SKIP_THREADS && process.env.THREADS_TOKEN) {
    try {
      results.threads = await postThreads(imageUrl, topic.fullCaption);
      log("✅ Threads:", results.threads);
    } catch (e) {
      results.threadsError = e.message;
      log("❌ Threads failed:", e.message);
    }
  }

  // LinkedIn — only if LINKEDIN_TOKEN + LINKEDIN_ORG_ID are configured.
  if (!SKIP_LINKEDIN && process.env.LINKEDIN_TOKEN && process.env.LINKEDIN_ORG_ID) {
    try {
      results.linkedin = await postLinkedIn(localPath, topic.fullCaption);
      log("✅ LinkedIn:", results.linkedin);
    } catch (e) {
      results.linkedinError = e.message;
      log("❌ LinkedIn failed:", e.message);
    }
  }

  const posted = results.facebook || results.instagram || results.threads || results.linkedin;
  if (!posted) throw new Error("Nothing published. FB: " + (results.facebookError || "-") + " | IG: " + (results.instagramError || "-"));
  log("Done.");
})().catch((e) => {
  console.error("FATAL:", e.message);
  process.exit(1);
});

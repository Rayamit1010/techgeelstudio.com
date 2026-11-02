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
const { renderPost, renderCarousel, renderReelScenes } = require("./render");
const { resolveTargets, uploadImage, postFacebook, postInstagram, postInstagramCarousel, postFacebookAlbum, postInstagramReel, postThreads, postLinkedIn } = require("./publish");
const history = require("./history");
const insights = require("./insights");
const dashboard = require("./dashboard");
const video = require("./video");
const { pillarForToday, dayNumber } = require("./strategy");
const { fetchPromotableBlog, topicFromBlog } = require("./blog");

const DRY_RUN = process.env.DRY_RUN === "1";
const SKIP_IG = process.env.SKIP_INSTAGRAM === "1";
const SKIP_THREADS = process.env.SKIP_THREADS === "1";
const SKIP_LINKEDIN = process.env.SKIP_LINKEDIN === "1";

function log(...a) { console.log(`[${new Date().toISOString()}]`, ...a); }

// Append markdown to the GitHub Actions run summary (no-op when run locally).
function stepSummary(md) {
  const f = process.env.GITHUB_STEP_SUMMARY;
  if (f) { try { fs.appendFileSync(f, md + "\n"); } catch { /* ignore */ } }
}

function statusRow(name, id, err, link) {
  if (id) return `| ${name} | ✅ ${link ? `[view post](${link})` : "posted"} |`;
  if (err) return `| ${name} | ❌ ${String(err).replace(/\|/g, "/").slice(0, 90)} |`;
  return `| ${name} | — not configured / skipped |`;
}

(async () => {
  // 0) Load posting history (Phase 11 dedup + Phase 12/13 learning) — fails soft.
  const hist = history.load();
  const avoid = history.recentHeadlines(hist, 40);
  if (hist.length) log(`History: ${hist.length} prior posts (avoiding last ${avoid.length} headlines/hooks).`);

  // Phase 13: close the loop. insights.js has been scoring posts all along and
  // nothing consumed it. The gate lives in history.js — until there is enough
  // real engagement to separate signal from a stray like, this reports
  // not-confident and the deterministic pillar mix runs untouched.
  const perf = history.pillarPerformance(hist);
  if (perf.confident) {
    perf.topHeadlines = history.topPerformers(hist, 3).map((p) => p.headline);
    log(`Performance signal ACTIVE (${perf.reason}); best pillar: ${perf.pillars[0].pillar}`);
  } else {
    log(`Performance signal held back — ${perf.reason}. Using the fixed pillar rotation.`);
  }

  // Hostinger cron is the primary trigger; GitHub's scheduled workflow is a
  // recovery fallback. Whichever trigger wins posts; the other exits here so
  // the page never gets duplicates.
  if (!DRY_RUN && history.postedToday(hist)) {
    log("Already posted today — exiting without publishing (duplicate guard).");
    stepSummary("## ⏭️ Daily Social Post — skipped\n\nA post already went out today; this run exited without publishing.");
    return;
  }

  // 1) Topic — steered away from anything recently used.
  // On alternating educational slots, promote a fresh blog post instead of a
  // generic topic. The blog autopilot publishes daily but nothing pointed
  // social traffic at it; alternating keeps the feed from becoming a link dump.
  let topic = null;
  const pillar = pillarForToday();
  if (pillar.key === "educational" && dayNumber() % 2 === 0) {
    const promoted = hist.map((e) => e.blogSlug).filter(Boolean);
    const post = await fetchPromotableBlog(promoted);
    if (post) {
      topic = topicFromBlog(post);
      log(`Promoting blog: ${post.slug}`);
    }
  }
  if (!topic) topic = await getTodayTopic(avoid, perf);
  log(`Topic (${topic._source} · ${topic.pillar}):`, topic.headline, `[${topic.category}]`);

  // 2) Render creative
  const date = new Date().toISOString().slice(0, 10);
  const localPath = path.join(os.tmpdir(), `tgs-social-${date}.jpg`);

  // Carousel on the pillars whose value IS the list of takeaways, and only when
  // the generator actually produced three. Every swipe is a fresh impression,
  // so a carousel earns more reach than the same three points squeezed into one
  // square — but a carousel of one thin idea is worse than a single strong
  // image, hence the pillar gate rather than "always".
  const CAROUSEL_PILLARS = new Set(["educational", "authority"]);
  const wantsCarousel =
    process.env.NO_CAROUSEL !== "1" &&
    CAROUSEL_PILLARS.has(pillar.key) &&
    Array.isArray(topic.points) &&
    topic.points.filter(Boolean).length === 3;

  let slidePaths = null;
  if (wantsCarousel) {
    const dir = path.join(os.tmpdir(), `tgs-carousel-${date}`);
    fs.mkdirSync(dir, { recursive: true });
    try {
      slidePaths = await renderCarousel(topic, dir);
      log(`Rendered carousel: ${slidePaths.length} slides`);
    } catch (e) {
      // Never let a carousel problem cost the day's post — fall back to the
      // single image, which is the long-verified path.
      log("Carousel render failed, falling back to single image:", e.message);
      slidePaths = null;
    }
  }

  if (!slidePaths) {
    await renderPost(topic, localPath);
    log("Rendered:", localPath, `(${fs.statSync(localPath).size} bytes)`);
  }

  if (DRY_RUN) {
    log("DRY_RUN=1 — not publishing. Caption below:\n" + topic.fullCaption);
    stepSummary(
      `## 🧪 Daily Social Post — DRY RUN (${date})\n\n` +
      `**Topic:** ${topic.headline} · _${topic.category}_ (source: ${topic._source})\n\n` +
      "```\n" + topic.fullCaption + "\n```\n\n_Creative rendered OK; publishing skipped._"
    );
    return;
  }

  // 3) Resolve FB/IG targets from the token
  const token = process.env.FB_TOKEN;
  if (!token) throw new Error("FB_TOKEN not set — cannot publish.");
  const targets = await resolveTargets(token, process.env.FB_PAGE_NAME || "techgeekstudio");
  log(`Page: ${targets.pageName} (${targets.pageId}) | IG: ${targets.igUserId || "none linked"}`);

  // Phase 12: backfill engagement metrics on the most recent prior post (it's had
  // ~24h to accrue). Stored on the history record so Phase 13 can rank winners.
  try {
    const prev = [...hist].reverse().find((e) => (e.fbId || e.igId) && !e.metrics);
    if (prev) {
      prev.metrics = await insights.collect(targets.pageToken, prev.fbId, prev.igId);
      log(`Metrics backfilled for ${prev.date}: score=${prev.metrics.score}`);
    }
  } catch (e) { log("metrics backfill skipped:", e.message); }

  // 4) Host the image(s) publicly — Meta fetches them by URL, so every slide
  //    needs its own reachable address.
  let imageUrl, slideUrls = null, reelUrl = null, reelScenePaths = null, reelCoverUrl = null;
  if (slidePaths) {
    slideUrls = [];
    for (const [i, p] of slidePaths.entries()) {
      slideUrls.push(await uploadImage(p, `daily-${date}-s${i + 1}.jpg`));
    }
    imageUrl = slideUrls[0];               // cover doubles as the preview
    log(`Slides hosted: ${slideUrls.length}`);

    // Render a separate native 9:16 composition. Reusing square slides here
    // created empty bands and made the Reel feel like a repackaged carousel.
    // Best-effort: if encoding or hosting fails we still publish the carousel.
    if (process.env.NO_REEL !== "1") {
      try {
        const reelDir = path.join(os.tmpdir(), `tgs-reel-scenes-${date}`);
        reelScenePaths = await renderReelScenes(topic, reelDir);
        reelCoverUrl = await uploadImage(reelScenePaths[0], `daily-${date}-reel-cover.jpg`);
        const mp4 = path.join(os.tmpdir(), `tgs-reel-${date}.mp4`);
        await video.buildReel(reelScenePaths, mp4, {
          audioPath: process.env.REEL_AUDIO_PATH || null,
        });
        reelUrl = await uploadImage(mp4, `daily-${date}.mp4`);
        log(`Reel built and hosted: ${reelUrl} (${(fs.statSync(mp4).size / 1048576).toFixed(2)}MB)`);
      } catch (e) {
        log("Reel unavailable, carousel only:", e.message);
        reelUrl = null;
        reelScenePaths = null;
        reelCoverUrl = null;
      }
    }
  } else {
    imageUrl = await uploadImage(localPath, `daily-${date}.jpg`);
    log("Image hosted:", imageUrl);
  }

  // 5) Publish — never let one network's failure block the other
  const results = {};
  try {
    const fbCaption = topic.captions?.facebook || topic.fullCaption;
    const fbComment = topic.captions?.facebookComment;
    results.facebook = slideUrls
      ? await postFacebookAlbum(targets, slideUrls, fbCaption, fbComment)
      : await postFacebook(targets, imageUrl, fbCaption, fbComment);
    log("✅ Facebook:", `https://www.facebook.com/${results.facebook}`);
  } catch (e) {
    results.facebookError = e.message;
    log("❌ Facebook failed:", e.message);
  }

  if (!SKIP_IG && targets.igUserId) {
    try {
      const igCaption = topic.captions?.instagram || topic.fullCaption;
      results.instagram = reelUrl
        ? await postInstagramReel(targets, reelUrl, igCaption, reelCoverUrl)
        : slideUrls
          ? await postInstagramCarousel(targets, slideUrls, igCaption)
          : await postInstagram(targets, imageUrl, igCaption);
      if (reelUrl) results.instagramFormat = "reel";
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

  // Phase 11/13: record this post + persist history (dedup + learning). Only on
  // success, so history stays a clean record of what actually went out.
  if (posted) {
    hist.push({
      date,
      pillar: topic.pillar || null,
      // Provenance matters for the learning loop: fromBank() ignores the
      // assigned pillar entirely, but we stamp the rotation's label on it
      // anyway, so a bank post's `pillar` is fiction. pillarPerformance()
      // excludes these rather than attributing their engagement to a pillar
      // that had nothing to do with the content.
      source: topic._source || null,
      category: topic.category || null,
      headline: topic.headline,
      hook: topic.hook || null,
      creativeVersion: reelUrl ? "reel-native-v2" : slideUrls ? "carousel-v2" : "image-v1",
      format: reelUrl ? "reel" : slideUrls ? "carousel" : "image",
      durationSeconds: reelUrl && reelScenePaths ? video.reelDuration(reelScenePaths.length) : null,
      cta: topic.cta || "Link in bio",
      creativeStyle: topic.creativeStyle || null,
      blogSlug: topic._blogSlug || null,   // so a post is only promoted once
      fbId: results.facebook || null,
      igId: results.instagram || null,
      linkedinId: results.linkedin || null,
      ts: new Date().toISOString(),
    });
    history.save(hist);
    log(`History updated (${hist.length} posts).`);

    // Mirror into social_posts so /dashboard/social reflects reality. The table
    // existed with a full API and sat at 0 rows because nothing ever wrote to
    // it. Strictly best-effort: history.json above remains the source of truth
    // for dedup and learning, and a failure here must never cost a published
    // post its record.
    try {
      const res = await dashboard.record({
        date,
        pillar: topic.pillar || null,
        source: topic._source || null,
        category: topic.category || null,
        headline: topic.headline,
        hook: topic.hook || null,
        captions: {
          facebook: topic.captions?.facebook || topic.fullCaption,
          instagram: topic.captions?.instagram || topic.fullCaption,
          linkedin: topic.captions?.linkedin || topic.fullCaption,
        },
        hashtags: topic.hashtags || null,
        mediaUrl: imageUrl,
        mediaType: reelUrl ? "reel" : slideUrls ? "carousel" : "image",
        creativeVersion: reelUrl ? "reel-native-v2" : slideUrls ? "carousel-v2" : "image-v1",
        format: reelUrl ? "reel" : slideUrls ? "carousel" : "image",
        durationSeconds: reelUrl && reelScenePaths ? video.reelDuration(reelScenePaths.length) : null,
        cta: topic.cta || "Link in bio",
        creativeStyle: topic.creativeStyle || null,
        slides: slideUrls || null,
        blogSlug: topic._blogSlug || null,
        fbId: results.facebook || null,
        igId: results.instagram || null,
        linkedinId: results.linkedin || null,
        ts: new Date().toISOString(),
      });
      log(res.ok ? `Dashboard synced: ${res.detail}` : `Dashboard sync skipped: ${res.detail}`);
    } catch (e) {
      log("Dashboard sync failed (non-fatal):", e.message);
    }
  }

  stepSummary(
    `## 📣 Daily Social Post — ${date}\n\n` +
    `**Topic:** ${topic.headline} · _${topic.category}_ (source: ${topic._source})\n\n` +
    `![creative](${imageUrl})\n\n` +
    `| Network | Result |\n|---|---|\n` +
    statusRow("Facebook", results.facebook, results.facebookError, results.facebook ? `https://www.facebook.com/${results.facebook}` : null) + "\n" +
    statusRow("Instagram", results.instagram, results.instagramError) + "\n" +
    (process.env.THREADS_TOKEN ? statusRow("Threads", results.threads, results.threadsError) + "\n" : "") +
    (process.env.LINKEDIN_TOKEN && process.env.LINKEDIN_ORG_ID ? statusRow("LinkedIn", results.linkedin, results.linkedinError) + "\n" : "")
  );

  if (!posted) throw new Error("Nothing published. FB: " + (results.facebookError || "-") + " | IG: " + (results.instagramError || "-"));
  log("Done.");
})().catch((e) => {
  console.error("FATAL:", e.message);
  stepSummary(
    `## ❌ Daily Social Post — failed\n\n` +
    "```\n" + e.message + "\n```\n\n" +
    (/API access blocked/i.test(e.message)
      ? "_Meta has restricted this app's API access (code 200). Check **Required actions** " +
        "in the [app dashboard](https://developers.facebook.com/apps/1972127376788888/dashboard/) " +
        "— usually business verification or an appeal. Regenerating the token will not help._"
      : "_See the step log above for details._")
  );
  // exitCode (not exit()) so pending handles unwind — process.exit() here tripped
  // a libuv assertion on Windows and masked the real error.
  process.exitCode = 1;
});

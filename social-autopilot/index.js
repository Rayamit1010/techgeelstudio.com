/**
 * Daily editorial pipeline. Separate platform outcomes make partial failures
 * recoverable without republishing the platforms that already succeeded.
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const { localDate, collectContext } = require("./editorial");
const { VERSION: CREATIVE_VERSION } = require("./studio-design");
const { hasUnconfirmedMetaDelivery } = require("./insights");
const { platformCaptions, qualityIssues, captionIssues } = require("./content-quality");
const { IDS, configuredPlatforms, pendingPlatforms, publishPending, postX, postYouTube, PublishError } = require("./platform-adapters");
const { describeMetaError, formatMetaDiagnostic } = require("./meta-targets");
function runtime() {
  return {
    history: require("./history"), ...require("./topics"), ...require("./render"),
    ...require("./publish"), ...require("./blog"), ...require("./strategy"),
    video: require("./video"), dashboard: require("./dashboard"), insights: require("./insights"),
  };
}
function log(...args) { console.log(new Date().toISOString(), ...args); }
function summary(record, platforms) {
  const rows = platforms.map(p => `| ${p} | ${record?.[IDS[p]] ? "posted: " + record[IDS[p]] : record?.platformResults?.[p]?.status || "not attempted"} |`).join("\n");
  const md = `## Social publishing — ${record.date}\n\n| Platform | Outcome |\n|---|---|\n${rows}\n`;
  if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md);
  return md;
}
async function run({ env = process.env, now = new Date(), deps = runtime() } = {}) {
  if (env.DRY_RUN === "1") return runLocked({ env, now, deps });
  const release = deps.history.acquireLock();
  try { return await runLocked({ env, now, deps }); }
  finally { release(); }
}
async function runLocked({ env, now, deps }) {
  const dry = env.DRY_RUN === "1";
  const date = localDate(now, env.SOCIAL_TIMEZONE || "Asia/Kolkata");
  const platforms = configuredPlatforms(env);
  const hist = deps.history.load({ strict: !dry });
  let record = hist.find(e => e.date === date);
  if (!dry && !platforms.length) throw new Error("No publishing platforms configured.");
  const pending = pendingPlatforms(record, platforms);
  if (!dry && !pending.length) {
    if (platforms.every(p => record?.[IDS[p]] || record?.platformResults?.[p]?.status === "skipped")) { log("Already completed or explicitly skipped every configured platform."); return record; }
    for (const platform of platforms) {
      const state = record?.[IDS[platform]] ? "posted" : record?.platformResults?.[platform]?.status;
      log(`Prior ${platform} state: ${["posted","skipped","unconfirmed","failed"].includes(state) ? state : "not attempted"}`);
    }
    throw new Error("Unconfirmed publishing attempt: reconcile platform history before retry.");
  }
  if (!dry && record && !record.topicPayload && Object.values(IDS).some(key => record[key])) {
    throw new Error("Legacy record has no reusable content snapshot. Start additional platforms on the next posting day, or reconcile manually.");
  }
  const perf = deps.history.pillarPerformance(hist);
  log("Performance signal:", perf.reason);
  let topic = record?.topicPayload;
  if (!topic) {
    const context = await (deps.collectContext || collectContext)({ date: now, env });
    const pillar = deps.pillarForToday(now);
    // Seasonal preparation takes precedence; blogs remain useful on normal days.
    if (!context.events.some(e => e.daysAway <= 7) && pillar.key === "educational" && deps.dayNumber(now) % 2 === 0) {
      const blog = await deps.fetchPromotableBlog(hist.map(e => e.blogSlug).filter(Boolean));
      if (blog) {
        const candidate = deps.topicFromBlog(blog);
        if (!qualityIssues(candidate).length) { topic = candidate; topic.research = context; }
        else log("Blog promotion did not pass the content gate; selecting a different brief.");
      }
    }
    topic ||= await deps.getTodayTopic(deps.history.recentHeadlines(hist, 40), perf, { context, date: now, env });
    topic.captions = platformCaptions(topic, now);
    topic.fullCaption = topic.captions.facebook;
  }
  // Preserve the recorded design on retries instead of changing hosted media for an existing post.
  if (record?.topicPayload && !topic.designVersion) topic = { ...topic, designVersion: record.creativeVersion || "editorial-v3" };
  const creativeVersion = ["legacy", "editorial-v3"].includes(topic.designVersion) ? topic.designVersion : CREATIVE_VERSION;
  const issues = [...qualityIssues(topic), ...captionIssues(topic, platforms)];
  if (issues.length) throw new Error("Content quality gate: " + [...new Set(issues)].join("; "));
  const contentChecks = { policy: "content-v5", status: "passed", platforms, checkedAt: now.toISOString() };
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tgs-social-" + date + "-"));
  const image = path.join(dir, "cover.jpg");
  let slides = null, reel = null, scenes = null;
  try {
    // Always render a dedicated cover. LinkedIn previously referenced a file
    // that was never created on carousel days.
    await deps.renderPost(topic, image);
    if (env.NO_CAROUSEL !== "1" && topic.points?.length === 3) {
      try { slides = await deps.renderCarousel(topic, path.join(dir, "carousel")); } catch { log("Carousel unavailable; using the cover."); }
    }
    const facebookReels = env.FACEBOOK_REELS_ENABLED === "1";
    const needsVideo = platforms.includes("youtube") || platforms.includes("instagram") || (facebookReels && platforms.includes("facebook")) || dry;
    if (env.NO_REEL !== "1" && needsVideo && topic.points?.length === 3) {
      try {
        scenes = await deps.renderReelScenes(topic, path.join(dir, "reel-scenes"));
        reel = path.join(dir, "reel.mp4");
        await deps.video.buildReel(scenes, reel, { audioPath: env.REEL_AUDIO_PATH || null });
      } catch { reel = null; scenes = null; log("Reel unavailable; other formats remain eligible."); }
    }
    if (dry) {
      const output = { date, configuredPlatforms: platforms, topic, contentChecks, media: { image, slides, reel } };
      fs.writeFileSync(path.join(dir, "preview.json"), JSON.stringify(output, null, 2));
      log("DRY RUN: no hosting, account lookup, upload, history write or publishing. Preview:", dir);
      return output;
    }
    record ||= { date };
    Object.assign(record, {
      pillar: topic.pillar, source: topic._source, category: topic.category, contentChecks,
      headline: topic.headline, hook: topic.hook, blogSlug: topic._blogSlug || null,
      research: topic.research || null, event: topic._event || null,
      creativeVersion, topicPayload: topic,
      format: reel ? "reel" : slides ? "carousel" : "image",
      durationSeconds: reel && scenes ? deps.video.reelDuration(scenes.length) : null,
    });
    if (!hist.includes(record)) hist.push(record);
    const persist = () => {
      if (deps.history.save(hist) !== true) throw new Error("Cannot persist posting outcomes; stopped before another platform request.");
    };
    await persist();
    let targets = null, hosting = null, metaError = null, hostingError = null;
    if (pending.includes("facebook") || pending.includes("instagram")) {
      try {
        targets = await deps.resolveTargets(env.FB_TOKEN, env.FB_PAGE_NAME || "techgeekstudio", {
          pageId: env.FB_PAGE_ID, includeInstagram: pending.includes("instagram"),
        });
      } catch (e) {
        metaError = formatMetaDiagnostic(describeMetaError(e));
        log("Facebook/Instagram preflight:", metaError);
      }
    }
    const instagramError = targets && !targets.igUserId && pending.includes("instagram")
      ? (targets.instagramIssue ? formatMetaDiagnostic(targets.instagramIssue) : "No Instagram account linked to the resolved Facebook Page")
      : null;
    if (instagramError) log("Instagram preflight:", instagramError);
    if (pending.includes("threads") ||
        (targets && (pending.includes("facebook") || (pending.includes("instagram") && !instagramError)))) {
      try {
        const hostedSlides = [];
        if (slides) for (let i = 0; i < slides.length; i++) hostedSlides.push(await deps.uploadImage(slides[i], `daily-${date}-s${i + 1}.jpg`));
        const hostedImage = await deps.uploadImage(image, `daily-${date}.jpg`);
        let hostedReel = null, hostedCover = null;
        if (reel && (pending.includes("instagram") || (facebookReels && pending.includes("facebook")))) {
          try { hostedReel = await deps.uploadImage(reel, `daily-${date}.mp4`); hostedCover = await deps.uploadImage(scenes[0], `daily-${date}-reel-cover.jpg`); }
          catch { log("Reel hosting unavailable; using the carousel."); hostedReel = null; }
        }
        hosting = { image: hostedImage, slides: hostedSlides, reel: hostedReel, cover: hostedCover };
      } catch {
        hostingError = "Media hosting failed before publishing";
        log("Social preflight failed: media_hosting");
      }
    }
    const metaCall = async (fn, accountError = null) => {
      if (accountError) throw new PublishError(accountError);
      if (!hosting) throw new PublishError(hostingError || "Media hosting unavailable");
      try { return await fn(); } catch { throw new PublishError("Platform request failed; reconcile platform before retry", true); }
    };
    const adapters = {
      facebook: () => metaCall(() => facebookReels && hosting.reel
        ? deps.postFacebookReel(targets, hosting.reel, topic.captions.facebookReel || [topic.captions.facebook, topic.captions.facebookComment].filter(Boolean).join("\n\n"), async videoId => {
          record.facebookReelId = videoId;
          await persist();
        })
        : hosting.slides.length
        ? deps.postFacebookAlbum(targets, hosting.slides, topic.captions.facebook, topic.captions.facebookComment)
        : deps.postFacebook(targets, hosting.image, topic.captions.facebook, topic.captions.facebookComment), metaError),
      instagram: () => metaCall(() => hosting.reel
        ? deps.postInstagramReel(targets, hosting.reel, topic.captions.instagram, hosting.cover)
        : hosting.slides.length
        ? deps.postInstagramCarousel(targets, hosting.slides, topic.captions.instagram)
        : deps.postInstagram(targets, hosting.image, topic.captions.instagram), metaError || instagramError),
      threads: () => metaCall(() => deps.postThreads(hosting.image, topic.captions.threads)),
      linkedin: async () => { try { return await deps.postLinkedIn(image, topic.captions.linkedin); } catch { throw new PublishError("LinkedIn request failed; reconcile before retry", true); } },
      twitter: () => (deps.postX || postX)(topic.captions.twitter, { env }),
      youtube: () => (deps.postYouTube || postYouTube)(reel, topic, { env }),
    };
    await publishPending(record, platforms, adapters, persist);
    const previous = [...hist].reverse().find(e => e.date !== date && (e.fbId || e.igId) &&
      (!e.metrics || e.metrics.complete === false || e.metrics.fb?.error || e.metrics.ig?.error));
    if (targets && previous) {
      try { previous.metrics = await deps.insights.collect(targets.pageToken, previous.fbId, previous.igId, { missingDelivery: hasUnconfirmedMetaDelivery(previous) }); await persist(); } catch { log("Metrics unavailable; retained as missing."); }
    }
    record.ts ||= now.toISOString();
    await persist();
    try {
      await deps.dashboard.record({ ...record, captions: topic.captions, mediaUrl: hosting?.image || null,
        mediaType: record.format, creativeVersion: record.creativeVersion, durationSeconds: record.durationSeconds, slides: hosting?.slides || null });
    } catch { log("Dashboard mirror unavailable; publishing record is preserved."); }
    log(summary(record, platforms));
    if (platforms.some(p => !record[IDS[p]] && record.platformResults?.[p]?.status !== "skipped")) throw new Error("Some platforms remain failed or unconfirmed; see per-platform history.");
    return record;
  } finally {
    if (!dry) fs.rmSync(dir, { recursive: true, force: true });
  }
}
if (require.main === module) run().catch(error => { console.error("FATAL:", error.message); process.exitCode = 1; });
module.exports = { run, runtime };



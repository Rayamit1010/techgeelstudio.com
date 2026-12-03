// Optional adapters: enabling a platform is separate from possessing credentials.
const fs = require("fs");
const IDS = { facebook: "fbId", instagram: "igId", linkedin: "linkedinId", threads: "threadsId", twitter: "xId", youtube: "youtubeId" };
function configuredPlatforms(env = process.env) {
  const platforms = [];
  if (env.FB_TOKEN || env.REQUIRE_META === "1") { platforms.push("facebook"); if (env.SKIP_INSTAGRAM !== "1") platforms.push("instagram"); }
  if (env.LINKEDIN_TOKEN && env.LINKEDIN_ORG_ID && env.SKIP_LINKEDIN !== "1") platforms.push("linkedin");
  if (env.THREADS_TOKEN && env.SKIP_THREADS !== "1") platforms.push("threads");
  if (env.X_ENABLED === "1") platforms.push("twitter");
  if (env.YOUTUBE_ENABLED === "1") platforms.push("youtube");
  return platforms;
}
function published(record, platform) { return Boolean(record?.[IDS[platform]]); }
function pendingPlatforms(record, platforms) {
  return platforms.filter(p => !published(record, p) && !["publishing", "unknown", "skipped"].includes(record?.platformResults?.[p]?.status));
}
class SkipPlatform extends Error { constructor(message) { super(message); this.skipped = true; } }
class PublishError extends Error {
  constructor(message, uncertain = false) { super(message); this.uncertain = uncertain; }
}
async function request(fetchImpl, url, options, label) {
  let response;
  try { response = await fetchImpl(url, { ...options, signal: AbortSignal.timeout(120000), redirect: "error" }); }
  catch { throw new PublishError(label + ": network outcome unknown; reconcile before retry", true); }
  if (!response.ok) throw new PublishError(label + ": HTTP " + response.status, response.status >= 500);
  return response;
}
async function postX(text, { env = process.env, fetchImpl = fetch } = {}) {
  if (!env.X_USER_ACCESS_TOKEN) throw new PublishError("X_USER_ACCESS_TOKEN is required (user-context write access)");
  const response = await request(fetchImpl, "https://api.x.com/2/tweets", {
    method: "POST", headers: { Authorization: "Bearer " + env.X_USER_ACCESS_TOKEN, "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  }, "X create post");
  let data; try { data = await response.json(); } catch { throw new PublishError("X returned unreadable confirmation", true); }
  if (!data.data?.id) throw new PublishError("X returned no post ID; reconcile before retry", true);
  return data.data.id;
}
async function youtubeToken(env, fetchImpl) {
  if (env.YOUTUBE_ACCESS_TOKEN) return env.YOUTUBE_ACCESS_TOKEN;
  if (!env.YOUTUBE_CLIENT_ID || !env.YOUTUBE_CLIENT_SECRET || !env.YOUTUBE_REFRESH_TOKEN) throw new PublishError("YouTube OAuth credentials are incomplete");
  const response = await request(fetchImpl, "https://oauth2.googleapis.com/token", {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: env.YOUTUBE_CLIENT_ID, client_secret: env.YOUTUBE_CLIENT_SECRET, refresh_token: env.YOUTUBE_REFRESH_TOKEN, grant_type: "refresh_token" }).toString(),
  }, "YouTube token refresh");
  const data = await response.json();
  if (!data.access_token) throw new PublishError("YouTube token refresh returned no access token");
  return data.access_token;
}
async function postYouTube(file, topic, { env = process.env, fetchImpl = fetch } = {}) {
  if (!file || !fs.existsSync(file)) throw new PublishError("YouTube needs an encoded video file");
  const privacy = env.YOUTUBE_PRIVACY || "private";
  if (!["private", "unlisted", "public"].includes(privacy)) throw new PublishError("Invalid YOUTUBE_PRIVACY");
  const token = await youtubeToken(env, fetchImpl);
  const bytes = fs.readFileSync(file);
  const metadata = { snippet: { title: [...String(topic.headline)].slice(0, 100).join(""), description: String(topic.captions.youtube).slice(0, 5000), categoryId: "27" }, status: { privacyStatus: privacy, selfDeclaredMadeForKids: false } };
  const init = await request(fetchImpl, "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status", {
    method: "POST", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json", "X-Upload-Content-Type": "video/mp4", "X-Upload-Content-Length": String(bytes.length) },
    body: JSON.stringify(metadata),
  }, "YouTube upload initialization");
  const location = init.headers.get("location");
  let url; try { url = new URL(location); } catch { throw new PublishError("YouTube returned no usable upload session"); }
  // Never send OAuth credentials to an arbitrary Location returned upstream.
  if (url.protocol !== "https:" || url.hostname !== "www.googleapis.com" || !url.pathname.startsWith("/upload/youtube/v3/videos")) throw new PublishError("Unexpected YouTube upload host");
  const response = await request(fetchImpl, url.toString(), { method: "PUT", headers: { Authorization: "Bearer " + token, "Content-Type": "video/mp4" }, body: bytes }, "YouTube video upload");
  let data; try { data = await response.json(); } catch { throw new PublishError("YouTube returned unreadable confirmation", true); }
  if (!data.id) throw new PublishError("YouTube returned no video ID; reconcile before retry", true);
  return data.id;
}
async function publishPending(record, platforms, adapters, persist = async () => {}) {
  record.platformResults ||= {};
  for (const platform of pendingPlatforms(record, platforms)) {
    record.platformResults[platform] = { status: "publishing", attemptedAt: new Date().toISOString() };
    // Persist BEFORE the request. A process crash leaves a reconciliation hold,
    // rather than silently sending the same post again on the next run.
    await persist(record);
    try {
      const id = await adapters[platform]();
      if (!id || id === "posted") throw new PublishError("No external post ID returned", true);
      record[IDS[platform]] = id;
      record.platformResults[platform] = { status: "posted", externalId: id };
    } catch (error) {
      // Adapter wrappers intentionally provide redacted errors; never persist tokens.
      record.platformResults[platform] = { status: error.skipped ? "skipped" : error.uncertain ? "unknown" : "failed", error: String(error.message).slice(0, 180) };
    }
    await persist(record);
  }
  return record;
}
module.exports = { IDS, configuredPlatforms, pendingPlatforms, published, PublishError, SkipPlatform, postX, postYouTube, publishPending };

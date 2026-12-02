// Same scheduled pipeline and Page token as photo posts. No browser session.
// Write requests deliberately never retry: reconcile a lost confirmation first.
async function postFacebookReel({ pageId, pageToken }, videoUrl, description, {
  graph, fetchImpl = fetch, wait = ms => new Promise(resolve => setTimeout(resolve, ms)),
  onVideoId = async () => {},
} = {}) {
  if (!/^\d+$/.test(String(pageId)) || !pageToken) throw new Error("Facebook Page credentials are incomplete");
  const media = new URL(videoUrl);
  if (media.protocol !== "https:" || media.username || media.password) throw new Error("Facebook reel needs an HTTPS media URL");
  const session = await graph(`/${pageId}/video_reels`, {
    upload_phase: "start", access_token: pageToken,
  }, "POST");
  const videoId = String(session.video_id || "");
  if (!/^\d+$/.test(videoId)) throw new Error("Facebook returned no usable reel ID");
  // Persist the provider's reconciliation ID BEFORE sending the video.
  await onVideoId(videoId);
  const upload = new URL(session.upload_url);
  if (upload.protocol !== "https:" || upload.hostname !== "rupload.facebook.com" ||
      upload.port || upload.username || upload.password || upload.search || upload.hash ||
      !new RegExp(`^/video-upload/v\\d+\\.\\d+/${videoId}$`).test(upload.pathname)) {
    throw new Error("Unexpected Facebook reel upload destination");
  }
  const response = await fetchImpl(upload.href, {
    method: "POST", redirect: "error", signal: AbortSignal.timeout(120000),
    headers: { Authorization: `OAuth ${pageToken}`, file_url: media.href },
  });
  const uploaded = await response.json().catch(() => ({}));
  if (!response.ok || uploaded.success !== true) throw new Error("Facebook reel upload was not confirmed");
  const finished = await graph(`/${pageId}/video_reels`, {
    upload_phase: "finish", video_id: videoId, video_state: "PUBLISHED",
    description, access_token: pageToken,
  }, "POST");
  if (finished.success !== true) throw new Error("Facebook reel publish request was not confirmed");
  // Upload success is not proof of public publication.
  for (let attempt = 0; attempt < 60; attempt++) {
    const result = await graph(`/${videoId}`, { fields: "status", access_token: pageToken });
    const status = result.status || {};
    if ([status.uploading_phase, status.processing_phase, status.publishing_phase].some(p => p?.status === "error") ||
        ["error", "upload_failed", "expired"].includes(status.video_status)) {
      throw new Error("Facebook reel processing or publication failed");
    }
    if (status.publishing_phase?.status === "complete" && status.publishing_phase?.publish_status === "published") return videoId;
    if (attempt < 59) await wait(5000);
  }
  throw new Error("Facebook reel publication unconfirmed; reconcile the saved video ID before retry");
}
module.exports = { postFacebookReel };

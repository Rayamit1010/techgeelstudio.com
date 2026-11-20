/**
 * publish.js — host the image on our own domain, then post to Facebook + Instagram.
 *
 * Instagram's Graph API only accepts a PUBLIC image URL (no binary upload), so we
 * SFTP the day's PNG into public_html/social/ first — same server + credentials the
 * site already deploys with — then both networks post by that URL.
 *
 * Only ONE token is needed (a Page or System-User token). We auto-resolve the Page
 * id, the Page access token, and the linked Instagram account from it.
 */

const fs = require("fs");
const path = require("path");

const GRAPH = "https://graph.facebook.com/v21.0";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ------------------------------------------------------------ Graph helper -
   Read requests can retry transient failures. Publishing requests never retry
   automatically: a lost confirmation can still represent a successful post. */

// Meta reports throttling as an ERROR CODE IN THE BODY, not as a 5xx, so a
// status-only check sails straight past it and loses the day's post over a
// condition that clears in seconds.
//   1   unknown/transient        2   service temporarily unavailable
//   4   app rate limit           17  user rate limit
//   32  page rate limit          613 calls-per-second limit
// Deliberately NOT here: 190 (bad token), 100 (bad param), 200 (permissions) —
// those never succeed on retry and should fail loudly.
const TRANSIENT_CODES = new Set([1, 2, 4, 17, 32, 613]);

async function graph(pathname, params, method = "GET", attempt = 1) {
  const url = new URL(GRAPH + pathname);
  const body = new URLSearchParams(params);
  const opts = { method, signal: AbortSignal.timeout(120000), redirect: "error" };
  if (method === "GET") url.search = body.toString();
  else opts.body = body;

  let res, json;
  try {
    res = await fetch(url, opts);
    json = await res.json().catch(() => ({}));
  } catch (netErr) {
    // A network failure cannot establish whether a write reached the provider.
    if (method === "GET" && attempt < 3) {
      await sleep(attempt * 4000);
      return graph(pathname, params, method, attempt + 1);
    }
    throw new Error(`Graph ${method} ${pathname} → network: ${netErr.message}`);
  }

  if (!res.ok || json.error) {
    const e = json.error || {};
    const retryable = res.status >= 500 || TRANSIENT_CODES.has(e.code);
    if (method === "GET" && retryable && attempt < 3) {
      await sleep(attempt * 4000);
      return graph(pathname, params, method, attempt + 1);
    }
    throw new Error(
      `Graph ${method} ${pathname} → ${res.status}` +
      (e.code ? ` [code ${e.code}]` : "") + `: ${e.message || JSON.stringify(json)}`,
    );
  }
  return json;
}

/** From any token, find the target Page (+ its page token + linked IG account). */
async function resolveTargets(token, pageNameMatch = "techgeekstudio") {
  const me = await graph("/me/accounts", { access_token: token, limit: "100" });
  const pages = me.data || [];
  if (!pages.length) throw new Error("Token manages no Pages (needs pages_show_list + admin on the Page).");

  let page = pages.find((p) => (p.name || "").toLowerCase().includes(pageNameMatch.toLowerCase()));
  if (!page && pages.length === 1) page = pages[0];
  if (!page) throw new Error(`No page matched "${pageNameMatch}". Pages: ${pages.map((p) => p.name).join(", ")}`);

  const pageToken = page.access_token;
  if (!pageToken) throw new Error("No Page token returned — add pages_manage_posts permission.");

  let igUserId = null;
  try {
    const ig = await graph(`/${page.id}`, { fields: "instagram_business_account", access_token: pageToken });
    igUserId = ig?.instagram_business_account?.id || null;
  } catch { /* IG optional */ }

  return { pageId: page.id, pageName: page.name, pageToken, igUserId };
}

/* --------------------------------------------------------------- SFTP ------ */

async function uploadImage(localPath, remoteName) {
  // SERVER MODE: when this runs from the host's own cron, the web root is on
  // the same filesystem — just copy the file into place. No SFTP hop (the exact
  // step that broke the daily post), and no Python, which this host lacks
  // (only 2.7 is installed).
  const localDir = process.env.LOCAL_SOCIAL_DIR;
  if (localDir) {
    const fs = require("fs");
    fs.mkdirSync(localDir, { recursive: true });
    fs.copyFileSync(localPath, path.join(localDir, remoteName));
    const base = (process.env.PUBLIC_SOCIAL_BASE || "https://techgeekstudio.com/social").replace(/\/+$/, "");
    return `${base}/${remoteName}`;
  }

  // CI MODE: upload via Python/paramiko. The Node ssh2 client hangs on
  // Hostinger's SSH key-exchange, so we shell out to a tiny paramiko script.
  const { execFileSync } = require("child_process");
  const py = process.env.PYTHON_BIN || "python3";
  const script = path.join(__dirname, "upload_image.py");
  if (!process.env.SFTP_HOST || !process.env.SFTP_USER || !process.env.SFTP_PASS)
    throw new Error("SFTP_HOST / SFTP_USER / SFTP_PASS not set.");
  const out = execFileSync(py, [script, localPath, remoteName], { encoding: "utf8" }).trim();
  const url = out.split("\n").filter(Boolean).pop().trim();
  if (!/^https?:\/\//.test(url)) throw new Error("upload_image.py did not return a URL:\n" + out);
  return url;
}

/* ------------------------------------------------------------- posting ----- */

/**
 * @param {string} [linkComment]  URL/CTA to post as the FIRST COMMENT rather
 *   than in the caption. Facebook demotes posts that send people off-platform,
 *   so a link in the body costs reach on every post. Putting it in the first
 *   comment keeps the destination one tap away without paying that tax.
 *   Non-fatal: if the comment fails, the post still stands.
 */
async function postFacebook({ pageId, pageToken }, imageUrl, message, linkComment) {
  const out = await graph(`/${pageId}/photos`, {
    url: imageUrl,
    message,
    published: "true",
    access_token: pageToken,
  }, "POST");
  const postId = out.post_id || out.id;

  if (linkComment && postId) {
    try {
      await graph(`/${postId}/comments`, {
        message: linkComment,
        access_token: pageToken,
      }, "POST");
    } catch (e) {
      console.warn("[publish] first comment failed (post is still live):", e.message);
    }
  }
  return postId;
}

async function postInstagram({ igUserId, pageToken }, imageUrl, caption) {
  if (!igUserId) throw new Error("No Instagram Business account linked to the Page.");
  // 1) create container — Instagram now goes and fetches image_url itself
  const container = await graph(`/${igUserId}/media`, {
    image_url: imageUrl,
    caption,
    access_token: pageToken,
  }, "POST");

  // 2) Wait for Instagram to finish fetching, by ASKING rather than guessing.
  //    This used to be a flat 6s sleep, which is a race: if IG's fetch of our
  //    Hostinger-hosted image ran slow, media_publish fired against a container
  //    that was still IN_PROGRESS and the day's Instagram post was lost. Poll
  //    the documented status_code instead, up to ~45s.
  let status = "IN_PROGRESS";
  for (let i = 0; i < 15 && status === "IN_PROGRESS"; i++) {
    await sleep(3000);
    const s = await graph(`/${container.id}`, {
      fields: "status_code,status",
      access_token: pageToken,
    });
    status = s.status_code || "IN_PROGRESS";
    if (status === "ERROR") {
      throw new Error(`Instagram rejected the media container: ${s.status || "unknown reason"}`);
    }
  }
  if (status !== "FINISHED") {
    throw new Error(`Instagram media container not ready after ~45s (status ${status})`);
  }

  const pub = await graph(`/${igUserId}/media_publish`, {
    creation_id: container.id,
    access_token: pageToken,
  }, "POST");
  return pub.id;
}

/* --------------------------------------------------------------- Threads --- */
// Threads has its own API host + token (graph.threads.net; scopes
// threads_basic + threads_content_publish). Env-gated: no THREADS_TOKEN = skip.
const THREADS = "https://graph.threads.net/v1.0";

async function threadsCall(pathname, params, method = "GET", attempt = 1) {
  const url = new URL(THREADS + pathname);
  const body = new URLSearchParams(params);
  const opts = { method, signal: AbortSignal.timeout(120000), redirect: "error" };
  if (method === "GET") url.search = body.toString();
  else opts.body = body;
  const res = await fetch(url, opts);
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.error) {
    if (method === "GET" && res.status >= 500 && attempt < 3) {
      await sleep(attempt * 4000);
      return threadsCall(pathname, params, method, attempt + 1);
    }
    const e = json.error || {};
    throw new Error(`Threads ${method} ${pathname} → ${res.status}: ${e.message || JSON.stringify(json)}`);
  }
  return json;
}

async function postThreads(imageUrl, text) {
  const token = process.env.THREADS_TOKEN;
  if (!token) return null; // not configured → skip silently
  let userId = process.env.THREADS_USER_ID;
  if (!userId) userId = (await threadsCall("/me", { fields: "id", access_token: token })).id;
  // Threads caps a post at 500 characters.
  const capped = text.length > 500 ? text.slice(0, 497).trimEnd() + "…" : text;
  // 1) create container
  const container = await threadsCall(`/${userId}/threads`, {
    media_type: "IMAGE", image_url: imageUrl, text: capped, access_token: token,
  }, "POST");
  // 2) let Threads fetch the image, then publish
  await new Promise((r) => setTimeout(r, 6000));
  const pub = await threadsCall(`/${userId}/threads_publish`, {
    creation_id: container.id, access_token: token,
  }, "POST");
  return pub.id;
}

/* -------------------------------------------------------------- LinkedIn --- */
// Posts an image to a LinkedIn Organization (Company Page). Needs an access
// token with w_organization_social + the numeric org id. Env-gated.
// Flow: initialize image upload → PUT the bytes → create the post.
const LI_BASE = "https://api.linkedin.com/rest";
// Keep this overrideable because LinkedIn sunsets marketing versions; the
// January 2026 release is current for this deployment and remains supported
// longer than the older 2025 defaults.
const LI_VERSION = process.env.LINKEDIN_VERSION || "202601";

// LinkedIn "commentary" is Little-Text-Format: escape reserved chars that would
// 422 the request or trigger accidental formatting. Leave # and @ for tags.
function liEscape(s) {
  return String(s).replace(/[\\<>~_|{}()\[\]*]/g, (m) => "\\" + m);
}

async function postLinkedIn(localPath, text) {
  const token = process.env.LINKEDIN_TOKEN;
  const orgId = process.env.LINKEDIN_ORG_ID;
  if (!token || !orgId) return null; // not configured → skip
  if (!/^\d{3,30}$/.test(String(orgId))) throw new Error("LinkedIn organization ID must be numeric.");
  const author = `urn:li:organization:${orgId}`;
  const base = { Authorization: `Bearer ${token}`, "LinkedIn-Version": LI_VERSION, "X-Restli-Protocol-Version": "2.0.0" };

  // 1) initialize the image upload
  const initRes = await fetch(`${LI_BASE}/images?action=initializeUpload`, {
    method: "POST",
    headers: { ...base, "Content-Type": "application/json" },
    body: JSON.stringify({ initializeUploadRequest: { owner: author } }),
  });
  const init = await initRes.json().catch(() => ({}));
  if (!initRes.ok) throw new Error(`LinkedIn init upload ${initRes.status}: ${JSON.stringify(init).slice(0, 300)}`);
  const { uploadUrl, image: imageUrn } = init.value || {};
  if (!uploadUrl || !imageUrn) throw new Error("LinkedIn init: missing uploadUrl/image");

  // 2) upload the image bytes
  const up = await fetch(uploadUrl, { method: "PUT", headers: { Authorization: `Bearer ${token}` }, body: fs.readFileSync(localPath) });
  if (!up.ok) throw new Error(`LinkedIn image upload ${up.status}`);

  // 3) create the post
  const res = await fetch(`${LI_BASE}/posts`, {
    method: "POST",
    headers: { ...base, "Content-Type": "application/json" },
    body: JSON.stringify({
      author,
      commentary: liEscape(text),
      visibility: "PUBLIC",
      distribution: { feedDistribution: "MAIN_FEED", targetEntities: [], thirdPartyDistributionChannels: [] },
      content: { media: { title: "TechGeekStudio", id: imageUrn } },
      lifecycleState: "PUBLISHED",
      isReshareDisabledByAuthor: false,
    }),
  });
  if (!res.ok) throw new Error(`LinkedIn create post ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return res.headers.get("x-restli-id") || "posted";
}

/* -------------------------------------------------------------- carousel --- */

/** Wait for one IG container to finish fetching its image. */
async function waitForContainer(containerId, pageToken, label = "container") {
  let status = "IN_PROGRESS";
  for (let i = 0; i < 15 && status === "IN_PROGRESS"; i++) {
    await sleep(3000);
    const s = await graph(`/${containerId}`, { fields: "status_code,status", access_token: pageToken });
    status = s.status_code || "IN_PROGRESS";
    if (status === "ERROR") throw new Error(`Instagram rejected ${label}: ${s.status || "unknown reason"}`);
  }
  if (status !== "FINISHED") throw new Error(`Instagram ${label} not ready after ~45s (status ${status})`);
}

/**
 * Publish an Instagram carousel (3-10 images).
 *
 * Three-step flow, unlike a single image: each slide becomes its own container
 * with is_carousel_item=true, then a CAROUSEL parent holds the children and
 * carries the caption, then the parent is published. Every child is polled to
 * FINISHED first — publishing a parent whose children are still fetching fails
 * the whole carousel.
 */
async function postInstagramCarousel({ igUserId, pageToken }, imageUrls, caption) {
  if (!igUserId) throw new Error("No Instagram Business account linked to the Page.");
  if (imageUrls.length < 3 || imageUrls.length > 10) {
    throw new Error(`Instagram carousels take 3-10 images, got ${imageUrls.length}`);
  }

  const children = [];
  for (const [i, url] of imageUrls.entries()) {
    const child = await graph(`/${igUserId}/media`, {
      image_url: url,
      is_carousel_item: "true",
      access_token: pageToken,
    }, "POST");
    await waitForContainer(child.id, pageToken, `slide ${i + 1}`);
    children.push(child.id);
  }

  const parent = await graph(`/${igUserId}/media`, {
    media_type: "CAROUSEL",
    children: children.join(","),
    caption,
    access_token: pageToken,
  }, "POST");
  await waitForContainer(parent.id, pageToken, "carousel");

  const pub = await graph(`/${igUserId}/media_publish`, {
    creation_id: parent.id,
    access_token: pageToken,
  }, "POST");
  return pub.id;
}

/**
 * Publish a Facebook multi-photo post.
 *
 * Photos are uploaded UNPUBLISHED first, then attached to a single feed post —
 * otherwise each photo appears as its own separate post and the page looks
 * spammed. Link still goes in the first comment (see postFacebook).
 */
async function postFacebookAlbum({ pageId, pageToken }, imageUrls, message, linkComment) {
  const mediaIds = [];
  for (const url of imageUrls) {
    const photo = await graph(`/${pageId}/photos`, {
      url,
      published: "false",
      access_token: pageToken,
    }, "POST");
    mediaIds.push(photo.id);
  }

  const params = { message, access_token: pageToken };
  mediaIds.forEach((id, i) => { params[`attached_media[${i}]`] = JSON.stringify({ media_fbid: id }); });
  const out = await graph(`/${pageId}/feed`, params, "POST");
  const postId = out.post_id || out.id;

  if (linkComment && postId) {
    try {
      await graph(`/${postId}/comments`, { message: linkComment, access_token: pageToken }, "POST");
    } catch (e) {
      console.warn("[publish] first comment failed (post is still live):", e.message);
    }
  }
  return postId;
}

/**
 * Publish an Instagram Reel.
 *
 * Worth the extra machinery on an account with no audience: Instagram pushes
 * Reels to NON-followers through the Reels feed, while a feed post mostly
 * reaches people who already follow you.
 *
 * Video containers take far longer to become FINISHED than images — Instagram
 * has to download and transcode the file — so this polls longer than the image
 * path rather than reusing its ~45s budget.
 */
async function postInstagramReel({ igUserId, pageToken }, videoUrl, caption, coverUrl) {
  if (!igUserId) throw new Error("No Instagram Business account linked to the Page.");

  const params = {
    media_type: "REELS",
    video_url: videoUrl,
    caption,
    share_to_feed: "true",     // also appear in the grid, not only the Reels tab
    access_token: pageToken,
  };
  if (coverUrl) params.cover_url = coverUrl;

  const container = await graph(`/${igUserId}/media`, params, "POST");

  // Up to ~5 minutes: transcoding a 1080x1920 clip is not instant, and
  // publishing an unfinished container fails the whole post.
  let status = "IN_PROGRESS";
  for (let i = 0; i < 60 && status === "IN_PROGRESS"; i++) {
    await sleep(5000);
    const s = await graph(`/${container.id}`, { fields: "status_code,status", access_token: pageToken });
    status = s.status_code || "IN_PROGRESS";
    if (status === "ERROR") throw new Error(`Instagram rejected the reel: ${s.status || "unknown reason"}`);
  }
  if (status !== "FINISHED") throw new Error(`Instagram reel not ready after ~5min (status ${status})`);

  const pub = await graph(`/${igUserId}/media_publish`, {
    creation_id: container.id,
    access_token: pageToken,
  }, "POST");
  return pub.id;
}

module.exports = {
  postFacebookReel: (targets, videoUrl, caption, onVideoId) => require("./facebook-reels").postFacebookReel(targets, videoUrl, caption, { graph, onVideoId }),
  resolveTargets, uploadImage, postFacebook, postInstagram,
  postInstagramCarousel, postFacebookAlbum, postInstagramReel,
  postThreads, postLinkedIn,
};



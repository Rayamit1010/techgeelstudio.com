"use strict";

const POST_ENDPOINT = "https://api.linkedin.com/rest/posts";
const DEFAULT_LINKEDIN_VERSION = "202608";

function linkedinVersion(env = process.env) {
  const version = env.LINKEDIN_VERSION || DEFAULT_LINKEDIN_VERSION;
  if (!/^20\d{2}(0[1-9]|1[0-2])$/.test(version)) {
    throw new Error("LinkedIn API version must be in YYYYMM format.");
  }
  return version;
}

async function check(env = process.env, fetchImpl = fetch) {
  if (!env.LINKEDIN_TOKEN || !/^\d{3,30}$/.test(env.LINKEDIN_ORG_ID || "")) {
    return { ok: false, status: "configuration_missing" };
  }
  let version;
  try {
    version = linkedinVersion(env);
  } catch {
    return { ok: false, status: "invalid_version" };
  }
  const author = "urn:li:organization:" + env.LINKEDIN_ORG_ID;
  const params = new URLSearchParams({ author, q: "author", count: "1", sortBy: "CREATED" });
  let response;
  try {
    response = await fetchImpl(POST_ENDPOINT + "?" + params, {
      method: "GET",
      redirect: "error",
      signal: AbortSignal.timeout(12000),
      headers: {
        Authorization: "Bearer " + env.LINKEDIN_TOKEN,
        "LinkedIn-Version": version,
        "X-Restli-Protocol-Version": "2.0.0",
        Accept: "application/json",
      },
    });
  } catch {
    return { ok: false, status: "transport_error", version };
  }
  if (!response.ok) {
    const status = {
      401: "token_rejected",
      403: "read_not_authorized",
      404: "not_found",
      426: "version_not_supported",
      429: "rate_limited",
    }[response.status] || "http_error";
    return { ok: false, status, http: response.status, version };
  }
  try {
    const payload = await response.json();
    if (!Array.isArray(payload.elements) || payload.elements.some(post => post?.author !== author)) {
      return { ok: false, status: "unexpected_response", version };
    }
  } catch {
    return { ok: false, status: "unexpected_response", version };
  }
  return { ok: true, status: "page_posts_read_verified", version };
}

if (require.main === module) {
  check().then(result => {
    // This can execute in a public repository. Never emit the response body,
    // account IDs, tokens, LinkedIn content or request diagnostics.
    console.log(JSON.stringify(result));
    console.log("Read-only lookup. Posting permission and publishing history are not verified by this check.");
    if (!result.ok) process.exitCode = 1;
  }).catch(() => { console.error("LinkedIn read-only check failed."); process.exitCode = 1; });
}
module.exports = { check, linkedinVersion };

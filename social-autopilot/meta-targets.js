// GET-only account resolution shared by the publisher and the operator probe.
// Never forward provider messages, response bodies, IDs or credentials to logs.
const GRAPH = "https://graph.facebook.com/v21.0";
const retryCodes = new Set([1, 2, 4, 17, 32, 613]);
const numericId = x => typeof x === "string" && /^\d{1,30}$/.test(x);
const nameKey = x => String(x || "").normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
const messages = Object.freeze({
  missing_token: "FB_TOKEN is not configured",
  invalid_page_id: "FB_PAGE_ID must be a numeric Facebook Page ID",
  invalid_page_name: "FB_PAGE_NAME does not identify a Page",
  token_rejected: "Meta rejected the access token; check or renew the existing credential",
  permission_denied: "Meta denied access; check app permissions and the assigned Page or Instagram asset",
  transient: "Meta account lookup temporarily unavailable",
  request_rejected: "Meta rejected the account lookup; verify the configured token type and asset",
  invalid_response: "Meta returned an unusable account response",
  page_not_found: "Expected Facebook Page not accessible; verify Page assignment and account selection",
  page_ambiguous: "More than one Facebook Page matched; configure FB_PAGE_ID to pin the intended Page",
  page_token_missing: "Meta did not return a Page credential; check Page access and posting permissions",
  instagram_unlinked: "No Instagram professional account found on the selected Page; verify its connection and permissions",
});
const diagnostic = (reason, stage, info = {}) => ({
  reason, stage, message: messages[reason], ...info,
});
const error = (reason, stage, info) => Object.assign(new Error(messages[reason]), { metaDiagnostic: diagnostic(reason, stage, info) });
function describeMetaError(e, stage = "facebook") {
  const d = e?.metaDiagnostic;
  const safe = d && Object.hasOwn(messages, d.reason) && ["facebook", "instagram"].includes(d.stage);
  if (!safe) return diagnostic("invalid_response", stage);
  const small = (n, max) => Number.isInteger(n) && n > 0 && n <= max;
  return diagnostic(d.reason, d.stage, {
    ...(small(d.http, 599) ? { http: d.http } : {}),
    ...(small(d.code, 9999) ? { code: d.code } : {}),
    ...(small(d.subcode, 9999999) ? { subcode: d.subcode } : {}),
  });
}
function formatMetaDiagnostic(d) {
  const info = [d.reason, d.http && "HTTP " + d.http, d.code && "code " + d.code, d.subcode && "subcode " + d.subcode].filter(Boolean);
  return d.message + " (" + info.join(", ") + ")";
}

async function resolveTargets(token, pageName = "techgeekstudio", {
  pageId = "", includeInstagram = true, fetchImpl = fetch,
  delay = ms => new Promise(resolve => setTimeout(resolve, ms)),
} = {}) {
  token = String(token || "").trim();
  pageId = String(pageId || "").trim();
  const key = nameKey(pageName);
  if (!token) throw error("missing_token", "facebook");
  if (pageId && !numericId(pageId)) throw error("invalid_page_id", "facebook");
  if (!pageId && !key) throw error("invalid_page_name", "facebook");

  async function get(path, fields, credential, stage, paging = {}) {
    const url = new URL(GRAPH + path);
    url.search = new URLSearchParams({ fields, ...paging }).toString();
    for (let attempt = 0; attempt < 3; attempt++) {
      let res, data;
      try {
        res = await fetchImpl(url.href, {
          method: "GET", headers: { Authorization: "Bearer " + credential },
          redirect: "error", signal: AbortSignal.timeout(15000),
        });
        data = await res.json().catch(() => null);
      } catch {
        if (attempt < 2) { await delay(1000 * (attempt + 1)); continue; }
        throw error("transient", stage);
      }
      if (res.ok && data && typeof data === "object" && !Array.isArray(data) && !data.error) return data;
      const code = data?.error?.code, subcode = data?.error?.error_subcode;
      const reason = !res.ok || data?.error
        ? code === 190 || code === 102 || res.status === 401 ? "token_rejected"
          : code === 10 || code === 200 || code === 299 || res.status === 403 ? "permission_denied"
          : res.status === 429 || res.status >= 500 || retryCodes.has(code) || data?.error?.is_transient === true ? "transient"
          : "request_rejected"
        : "invalid_response";
      if (reason === "transient" && attempt < 2) { await delay(1000 * (attempt + 1)); continue; }
      throw error(reason, stage, { http: res.status, code, subcode });
    }
  }

  let page, accountFailure;
  try {
    const matches = new Map(), cursors = new Set();
    let after;
    for (let count = 0; count < 5; count++) {
      const response = await get("/me/accounts", "id,name,access_token", token, "facebook", { limit: "100", ...(after ? { after } : {}) });
      if (!Array.isArray(response.data)) throw error("invalid_response", "facebook");
      for (const item of response.data) {
        if (numericId(item?.id) && (pageId ? item.id === pageId : nameKey(item.name) === key)) matches.set(item.id, item);
      }
      if ((pageId && matches.has(pageId)) || !response.paging?.next) break;
      // Never follow an upstream URL; use only its cursor on our fixed Graph origin.
      after = response.paging?.cursors?.after;
      if (typeof after !== "string" || !/^[A-Za-z0-9_+/=.-]{1,2048}$/.test(after) || cursors.has(after) || count === 4) throw error("invalid_response", "facebook");
      cursors.add(after);
    }
    if (matches.size > 1) throw error("page_ambiguous", "facebook");
    page = matches.values().next().value;
  } catch (e) {
    accountFailure = e;
    if (["token_rejected", "transient", "page_ambiguous"].includes(describeMetaError(e).reason)) throw e;
  }

  if (typeof page?.access_token !== "string" || !page.access_token.trim()) {
    // A Page token has no /me/accounts edge. Verify that its /me identity is
    // the intended Page (including node type), not simply a publicly readable ID.
    let identity;
    try { identity = await get("/me", "id,name", token, "facebook", { metadata: "1" }); }
    catch (e) {
      if (!accountFailure || ["token_rejected", "transient"].includes(describeMetaError(e).reason)) throw e;
    }
    if (identity?.metadata?.type === "page" && numericId(identity.id) &&
      (pageId ? identity.id === pageId : nameKey(identity.name) === key)) {
      page = { ...identity, access_token: token };
    } else if (page) {
      throw error("page_token_missing", "facebook");
    } else {
      throw accountFailure || error("page_not_found", "facebook");
    }
  }

  const result = { pageId: page.id, pageName: page.name, pageToken: page.access_token, igUserId: null, instagramIssue: null };
  if (includeInstagram) {
    try {
      let ig;
      try {
        ig = await get("/" + page.id, "id,instagram_business_account", result.pageToken, "instagram");
      } catch (e) {
        if (token === result.pageToken || !["permission_denied", "request_rejected"].includes(describeMetaError(e).reason)) throw e;
        ig = await get("/" + page.id, "id,instagram_business_account", token, "instagram");
      }
      if (ig.id !== page.id) throw error("invalid_response", "instagram");
      const id = ig.instagram_business_account?.id;
      if (!id) throw error("instagram_unlinked", "instagram");
      if (!numericId(id)) throw error("invalid_response", "instagram");
      result.igUserId = id;
    } catch (e) { result.instagramIssue = describeMetaError(e, "instagram"); }
  }
  return result;
}

module.exports = { resolveTargets, describeMetaError, formatMetaDiagnostic };

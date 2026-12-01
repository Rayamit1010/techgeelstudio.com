/** Read-only Meta analytics. Missing measurements stay null, never zero. */
const GRAPH = "https://graph.facebook.com/v21.0";
const FB_FIELDS = ["likes", "comments", "shares"];
const IG_FIELDS = ["reach", "likes", "comments", "saved", "shares"];
const count = value => typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : null;

async function getJson(url, fetchImpl) {
  try {
    const response = await fetchImpl(url, { signal: AbortSignal.timeout(15000) });
    if (!response.ok) return null;
    const data = await response.json();
    return data && !data.error ? data : null;
  } catch { return null; } // never persist provider errors containing tokens/URLs
}
async function fbInsights(token, id, fetchImpl) {
  if (!id) return null;
  const data = await getJson(GRAPH + "/" + encodeURIComponent(id) + "?fields=likes.summary(true),comments.summary(true),shares&access_token=" + encodeURIComponent(token), fetchImpl);
  const values = { likes: count(data?.likes?.summary?.total_count), comments: count(data?.comments?.summary?.total_count), shares: count(data?.shares?.count) };
  return { ...values, status: FB_FIELDS.every(key => values[key] !== null) ? "available" : FB_FIELDS.some(key => values[key] !== null) ? "partial" : "unavailable" };
}
async function igInsights(token, id, fetchImpl) {
  if (!id) return null;
  const data = await getJson(GRAPH + "/" + encodeURIComponent(id) + "/insights?metric=" + IG_FIELDS.join(",") + "&access_token=" + encodeURIComponent(token), fetchImpl);
  const values = Object.fromEntries(IG_FIELDS.map(key => [key, null]));
  for (const metric of Array.isArray(data?.data) ? data.data : []) {
    if (IG_FIELDS.includes(metric.name)) values[metric.name] = count(metric.values?.[0]?.value ?? metric.total_value?.value);
  }
  return { ...values, status: IG_FIELDS.every(key => values[key] !== null) ? "available" : IG_FIELDS.some(key => values[key] !== null) ? "partial" : "unavailable" };
}
function hasUnconfirmedMetaDelivery(record) {
  return [["facebook", record.fbId], ["instagram", record.igId]].some(([platform, id]) => {
    const status = record.platformResults?.[platform]?.status;
    return !id && Boolean((status && status !== "skipped") || (platform === "facebook" && record.facebookReelId));
  });
}

async function collect(pageToken, fbPostId, igMediaId, { fetchImpl = fetch, missingDelivery = false } = {}) {
  const [fb, ig] = await Promise.all([fbInsights(pageToken, fbPostId, fetchImpl), igInsights(pageToken, igMediaId, fetchImpl)]);
  const active = [fb, ig].filter(Boolean);
  const complete = !missingDelivery && active.length > 0 && active.every(metrics => metrics.status === "available");
  const weights = { likes: 1, comments: 2, shares: 3, saved: 4 };
  const score = complete ? active.reduce((sum, metrics) => sum + Object.entries(weights).reduce((subtotal, [key, weight]) => subtotal + (metrics[key] ?? 0) * weight, 0), 0) : null;
  const any = active.some(metrics => metrics.status !== "unavailable");
  return { fb, ig, complete, status: complete ? "available" : any ? "partial" : "unavailable", score, collectedAt: new Date().toISOString() };
}
module.exports = { collect, hasUnconfirmedMetaDelivery };


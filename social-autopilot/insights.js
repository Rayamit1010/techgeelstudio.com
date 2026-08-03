/**
 * insights.js — Phase 12 (performance analysis). Pull engagement metrics for a
 * previously-published post from the Graph API so each history record can be
 * scored, and Phase 13 can learn which hooks/pillars/topics win.
 *
 * Called on the PRIOR day's post (it needs ~24h to accrue engagement), never the
 * one just published. Fails soft — metrics are a bonus, never block posting.
 */
const GRAPH = "https://graph.facebook.com/v21.0";

async function getJson(url) {
  const r = await fetch(url);
  return r.json();
}

async function fbInsights(pageToken, fbPostId) {
  if (!fbPostId) return null;
  const fields = "likes.summary(true),comments.summary(true),shares";
  const j = await getJson(`${GRAPH}/${fbPostId}?fields=${fields}&access_token=${pageToken}`);
  if (j.error) return { error: j.error.message };
  return {
    likes: j.likes?.summary?.total_count ?? 0,
    comments: j.comments?.summary?.total_count ?? 0,
    shares: j.shares?.count ?? 0,
  };
}

async function igInsights(pageToken, igMediaId) {
  if (!igMediaId) return null;
  // reach = unique accounts reached; saved + shares are the strongest intent signals.
  const j = await getJson(`${GRAPH}/${igMediaId}/insights?metric=reach,likes,comments,saved,shares&access_token=${pageToken}`);
  if (j.error) return { error: j.error.message };
  const out = {};
  for (const m of j.data || []) out[m.name] = m.values?.[0]?.value ?? 0;
  return out;
}

/** Collect FB + IG metrics for one post; returns a compact record. */
async function collect(pageToken, fbPostId, igMediaId) {
  const [fb, ig] = await Promise.all([
    fbInsights(pageToken, fbPostId).catch((e) => ({ error: e.message })),
    igInsights(pageToken, igMediaId).catch((e) => ({ error: e.message })),
  ]);
  // A single engagement score for easy ranking later (weights intent over vanity).
  const n = (v) => (typeof v === "number" ? v : 0);
  const score =
    n(fb?.likes) + 2 * n(fb?.comments) + 3 * n(fb?.shares) +
    n(ig?.likes) + 2 * n(ig?.comments) + 4 * n(ig?.saved) + 3 * n(ig?.shares);
  return { fb, ig, score, collectedAt: new Date().toISOString() };
}

module.exports = { collect };

const test = require("node:test");
const assert = require("node:assert/strict");
const { collect } = require("../insights");
const { pillarPerformance, topPerformers } = require("../history");

test("provider and network failures remain unavailable and never expose credentials", async () => {
  for (const fetchImpl of [
    async () => new Response("error", { status: 503 }),
    async () => Response.json({ error: { message: "access_token=secret" } }),
    async () => { throw new Error("access_token=secret"); },
  ]) {
    const result = await collect("secret", "fb1", "ig1", { fetchImpl });
    assert.equal(result.status, "unavailable");
    assert.equal(result.score, null);
    assert.equal(result.fb.likes, null);
    assert.equal(result.ig.reach, null);
    assert.doesNotMatch(JSON.stringify(result), /secret/);
  }
});

test("a partial analytics response preserves known values without inventing a score", async () => {
  const result = await collect("token", "fb1", "ig1", { fetchImpl: async url => url.includes("/insights")
    ? Response.json({ data: [{ name: "reach", values: [{ value: 100 }] }, { name: "likes", values: [{ value: 0 }] }] })
    : Response.json({ likes: { summary: { total_count: 2 } }, comments: { summary: { total_count: 0 } } }),
  });
  assert.equal(result.status, "partial");
  assert.equal(result.complete, false);
  assert.equal(result.fb.likes, 2);
  assert.equal(result.fb.shares, null);
  assert.equal(result.ig.likes, 0);
  assert.equal(result.ig.saved, null);
  assert.equal(result.score, null);
});

test("complete measured zeros are valid and an unconfigured platform makes no request", async () => {
  let calls = 0;
  const result = await collect("token", "fb1", null, { fetchImpl: async () => {
    calls++;
    return Response.json({ likes: { summary: { total_count: 0 } }, comments: { summary: { total_count: 0 } }, shares: { count: 0 } });
  } });
  assert.equal(calls, 1);
  assert.equal(result.status, "available");
  assert.equal(result.complete, true);
  assert.equal(result.score, 0);
  assert.equal(result.ig, null);
});

test("complete responses keep the intended engagement weights", async () => {
  const result = await collect("token", null, "ig1", { fetchImpl: async () => Response.json({ data:
    Object.entries({ reach: 200, likes: 2, comments: 3, saved: 4, shares: 5 }).map(([name, value]) => ({ name, total_value: { value } })),
  }) });
  assert.equal(result.score, 39);
  assert.equal(result.complete, true);
});

test("partial legacy scores cannot train the content strategy or become top performers", () => {
  const list = Array.from({ length: 20 }, (_, i) => ({
    headline: "Unverified winner", pillar: i % 2 ? "authority" : "educational",
    metrics: { score: 100, complete: false, status: "partial" },
  }));
  assert.equal(pillarPerformance(list).confident, false);
  assert.deepEqual(topPerformers(list), []);
  for (const metrics of [{ score: 100, fb: { error: "permission denied" } }, { score: 100, status: "partial" }]) {
    const legacy = list.map(entry => ({ ...entry, metrics }));
    assert.equal(pillarPerformance(legacy).confident, false);
    assert.deepEqual(topPerformers(legacy), []);
  }
});

test("an unconfirmed Facebook reel cannot make Instagram-only measurements a complete campaign score", async () => {
  const { hasUnconfirmedMetaDelivery } = require("../insights");
  const record = { igId: "ig1", facebookReelId: "123", platformResults: { facebook: { status: "unknown" } } };
  const result = await collect("token", null, record.igId, {
    missingDelivery: hasUnconfirmedMetaDelivery(record),
    fetchImpl: async () => Response.json({ data: ["reach","likes","comments","saved","shares"].map(name => ({ name, total_value: { value: 1 } })) }),
  });
  assert.equal(result.ig.status, "available");
  assert.equal(result.status, "partial");
  assert.equal(result.score, null);
  const legacy = { ...record, metrics: { complete: true, score: 10 } };
  assert.deepEqual(topPerformers([legacy]), []);
  assert.equal(hasUnconfirmedMetaDelivery({ igId: "ig1", platformResults: { facebook: { status: "skipped" } } }), false);
});

test("unconfirmed delivery excludes partial legacy campaign measurements from ranking", () => {
  const { hasUnconfirmedMetaDelivery } = require("../insights");
  const records = Array.from({ length: 20 }, () => ({
    pillar: "authority", headline: "Incomplete delivery", igId: "ig1",
    platformResults: { facebook: { status: "unknown" } },
    metrics: { complete: true, score: 100 }
  }));
  assert.equal(hasUnconfirmedMetaDelivery(records[0]), true);
  assert.equal(pillarPerformance(records).confident, false);
  assert.deepEqual(topPerformers(records), []);
  assert.equal(hasUnconfirmedMetaDelivery({ fbId: "fb1", igId: "ig1" }), false);
});

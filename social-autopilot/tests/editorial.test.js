const test = require("node:test");
const assert = require("node:assert/strict");
const { localDate, upcomingEvents, parseFeed, collectContext, researchBrief } = require("../editorial");
const { qualityIssues, calendarIssues, fallbackTopic, platformCaptions } = require("../content-quality");
test("calendar respects IST midnight and does not repeat a movable holiday next year", () => {
  assert.equal(localDate(new Date("2026-11-03T19:00:00Z")), "2026-11-04");
  const today = new Date("2026-11-04T05:30:00Z");
  const diwali = upcomingEvents(today).filter(e => e.name === "Diwali");
  assert.equal(diwali.length, 1);
  assert.equal(diwali[0].daysAway, 4);
  assert.equal(upcomingEvents(new Date("2027-11-04T05:30:00Z")).some(e => e.name === "Diwali"), false);
  assert.equal(upcomingEvents(new Date("2026-01-20T00:00:00Z")).filter(e => e.name === "Republic Day" && e.date === "2026-01-26").length, 1);
});
test("only valid source-backed dates enter the calendar", () => {
  const events = [{ name: "Invented", date: "2026-02-30", source: "https://example.org", angle: "test" },
    { name: "No source", date: "2026-11-04", angle: "test" }];
  assert.deepEqual(upcomingEvents(new Date("2026-11-04T00:00:00Z"), { events }), []);
});
test("calendar grounding rejects invented dates and premature celebration", () => {
  const context = { events: [{ name: "Diwali", date: "2026-11-08", daysAway: 4 }] };
  assert.ok(calendarIssues({ headline: "Diwali is today" }, context).length);
  assert.ok(calendarIssues({ headline: "Christmas is today", event_name: null, event_date: null }, context).length);
  assert.ok(calendarIssues({ headline: "Happy Republic Day", event_name: null, event_date: null }, context).length);
  assert.ok(calendarIssues({ headline: "Diwali is today", event_name: "Diwali", event_date: "2026-11-08" }, context).length);
  assert.ok(calendarIssues({ headline: "Prepare for Diwali", event_name: "Diwali", event_date: "2026-11-04" }, context).length);
  assert.deepEqual(calendarIssues({ headline: "Prepare for Diwali", event_name: "Diwali", event_date: "2026-11-08" }, context), []);
});
test("feed parsing rejects stale, undated, irrelevant and future headlines", () => {
  const now = new Date("2026-11-04T10:00:00Z");
  const item = (title, date) => `<item><title><![CDATA[${title}]]></title><link>https://example.org/story</link><pubDate>${date}</pubDate></item>`;
  const xml = "<rss><channel><title>Google Trends</title>" +
    item("Google Ads &amp; campaign reporting", now.toUTCString()) +
    item("Cricket score", now.toUTCString()) + item("AI marketing", "Mon, 01 Jan 2024 00:00:00 GMT") +
    item("New SEO guide", "") + item("AI in 2027", "Thu, 04 Nov 2027 10:00:00 GMT") + "</channel></rss>";
  const items = parseFeed(xml, "https://example.org/feed", now);
  assert.equal(items.length, 1); assert.equal(items[0].title, "Google Ads & campaign reporting");
});
test("feed outage is visible and cannot become a fabricated trend", async () => {
  const context = await collectContext({ date: new Date("2026-11-04T10:00:00Z"), fetchImpl: async () => { throw new Error("offline"); } });
  assert.equal(context.feeds[0].ok, false); assert.deepEqual(context.trends, []);
  assert.match(researchBrief(context), /No fresh relevant trend/);
  const topic = fallbackTopic([], { date: new Date("2026-11-04T10:00:00Z"), event: context.events[0] });
  assert.match(topic.caption, /is on 2026-11-08/); assert.doesNotMatch(topic.caption, /is today/);
});
test("fallbacks supply distinct topic-specific advice without invented statistics", () => {
  for (let day = 1; day < 25; day++) {
    const topic = fallbackTopic([], { date: new Date(`2026-02-${String(day).padStart(2, "0")}T12:00:00Z`) });
    assert.deepEqual(qualityIssues(topic), [], topic.headline);
  }
  const topic = fallbackTopic();
  assert.ok(qualityIssues({ ...topic, caption: "We guarantee results with 99% growth" }).length);
  assert.ok(qualityIssues({ ...topic, points: ["Find the first gap", "Fix one step today", "Measure the change"] }).length);
});
test("captions adapt by platform and tracking preserves attribution", () => {
  const captions = platformCaptions(fallbackTopic(), new Date("2026-11-04T05:30:00Z"));
  assert.match(captions.facebookComment, /utm_source=facebook/);
  assert.match(captions.linkedin, /utm_source=linkedin/);
  assert.match(captions.youtube, /utm_content=2026-11-04/);
  assert.match(captions.instagram, /Message us/);
  assert.doesNotMatch(captions.instagram, /link in bio/);
  assert.doesNotMatch(captions.linkedin, /first comment/);
  assert.ok(captions.twitter.length < 280);
});
test("every calendar fallback fits the quality gate and blog promotion keeps its destination", () => {
  const fs = require("node:fs"), path = require("node:path");
  const events = JSON.parse(fs.readFileSync(path.join(__dirname, "../editorial-calendar.json")));
  for (const event of events) {
    const topic = fallbackTopic([], { event: { ...event, date: event.date || "2026-" + event.monthDay, daysAway: 1 } });
    assert.deepEqual(qualityIssues(topic), [], event.name);
  }
  const captions = platformCaptions({ ...fallbackTopic(), _blogSlug: "real-estate-guide" });
  assert.match(captions.facebookComment, /\/blog\/real-estate-guide\//);
  assert.match(captions.youtube, /utm_source=youtube/);
});


const test = require("node:test");
const assert = require("node:assert/strict");
const { composeCreative, CREATIVE_VERSION } = require("../render");
const { fallbackTopic } = require("../content-quality");
const events = require("../editorial-calendar.json");
const { FORMATS } = require("../studio-design");

test("all editorial fallbacks fit every studio surface without overlapping text", () => {
  const { serviceTopic, SERVICES } = require("../service-campaigns");
  const topics = [
    ...Object.keys(SERVICES).flatMap(k => [serviceTopic(k, "b2b"), serviceTopic(k, "b2c")]),
    ...Array.from({ length: 24 }, (_, i) => fallbackTopic([], { date: new Date("2026-02-" + String(i + 1).padStart(2, "0") + "T12:00:00Z") })),
    ...events.map(e => fallbackTopic([], { event: { ...e, date: e.date || "2026-" + e.monthDay, daysAway: 1 } })),
    { category: "Category ".repeat(30), headline: "X".repeat(500), subtext: "Long supporting copy ".repeat(40),
      points: ["Y".repeat(250), "Long useful advice ".repeat(35), "Z".repeat(400)], cta: "Long CTA ".repeat(20) },
  ];
  for (const topic of topics) for (const format of Object.keys(FORMATS)) {
    for (let slide = 0; slide < (format === "square" ? 1 : 5); slide++) {
      const design = composeCreative(topic, { format, slide, themeIndex: 0 });
      assert.equal(design.version, CREATIVE_VERSION);
      assert.doesNotMatch(design.svg, /NaN|undefined|Infinity|<text[\s>]/);
      for (const box of design.blocks) {
        assert.ok(box.widths.every(width => width <= box.width + 1));
        assert.ok(box.bottom <= box.y + box.height + 1);
        assert.ok(box.x >= 80 && box.x + box.width <= 1000);
        assert.ok(box.y >= (format === "reel" ? 220 : 0));
        assert.ok(box.bottom <= (format === "reel" ? 1600 : design.height));
      }
      for (const logo of design.brandBounds) {
        assert.ok(logo.x >= 80 && logo.x + logo.width <= 1000);
        assert.ok(logo.y >= (format === "reel" ? 200 : 0));
        assert.ok(logo.y + logo.height <= FORMATS[format].category);
      }
      for (const diagram of design.diagrams) {
        assert.ok(diagram.x >= 80 && diagram.x + diagram.width <= 1000);
        assert.ok(diagram.y >= (format === "reel" ? 220 : 0));
        assert.ok(diagram.y + diagram.height <= (format === "reel" ? 1600 : design.height));
        for (const label of diagram.blocks) {
          assert.ok(label.x >= diagram.x && label.x + label.width <= diagram.x + diagram.width);
          assert.ok(label.y >= diagram.y && label.bottom <= diagram.y + diagram.height);
          assert.ok(label.widths.every(width => width <= label.width + 1));
        }
        for (const box of design.blocks) {
          const overlapX = Math.max(diagram.x, box.x) < Math.min(diagram.x + diagram.width, box.x + box.width);
          const overlapY = Math.max(diagram.y, box.y) < Math.min(diagram.y + diagram.height, box.bottom);
          assert.ok(!(overlapX && overlapY), format + " slide " + slide + " has text/diagram overlap");
        }
      }
      for (const art of design.visuals) {
        assert.ok(art.x >= 80 && art.x + art.width <= 1000);
        assert.ok(art.y >= (format === "reel" ? 220 : 0));
        assert.ok(art.y + art.height <= (format === "reel" ? 1600 : design.height));
        for (const box of design.blocks) {
          const overlapX = Math.max(art.x, box.x) < Math.min(art.x + art.width, box.x + box.width);
          const overlapY = Math.max(art.y, box.y) < Math.min(art.y + art.height, box.bottom);
          assert.ok(!(overlapX && overlapY), format + " slide " + slide + " has text/art overlap");
        }
      }
      for (let i = 0; i < design.blocks.length; i++) for (let j = i + 1; j < design.blocks.length; j++) {
        const a = design.blocks[i], b = design.blocks[j];
        const overlapX = Math.max(a.x, b.x) < Math.min(a.x + a.width, b.x + b.width);
        const overlapY = Math.max(a.y, b.y) < Math.min(a.bottom, b.bottom);
        assert.ok(!(overlapX && overlapY), format + " slide " + slide + " has overlapping text boxes");
      }
    }
  }
});

test("studio formats, themes and input rules remain deterministic", () => {
  const topic = fallbackTopic();
  const a = composeCreative(topic, { format: "carousel", themeIndex: -1 });
  const b = composeCreative(topic, { format: "carousel", themeIndex: -1 });
  assert.equal(a.svg, b.svg);
  assert.equal(a.width, 1080); assert.equal(a.height, 1350);
  assert.throws(() => composeCreative(topic, { format: "unknown" }), /Unsupported/);
  assert.throws(() => composeCreative(topic, { format: "carousel", slide: 5 }), /Invalid/);
  assert.throws(() => composeCreative({ points: ["only one"] }, { format: "reel" }), /exactly 3/);
  assert.equal(composeCreative({ headline: "A single useful idea" }, { format: "square" }).height, 1080);
});

test("explicit legacy versions keep square carousel compatibility", async t => {
  const fs = require("node:fs"), os = require("node:os"), path = require("node:path"), sharp = require("sharp");
  const { renderPost, renderCarousel } = require("../render");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tgs-design-compat-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const designVersion of ["legacy", "editorial-v3"]) {
    const topic = { ...fallbackTopic(), designVersion };
    const cover = path.join(dir, designVersion + ".jpg");
    await renderPost(topic, cover, 0);
    assert.equal((await sharp(cover).metadata()).height, 1080);
    const slides = await renderCarousel(topic, path.join(dir, designVersion), 0);
    assert.equal(slides.length, 5);
    assert.equal((await sharp(slides[0]).metadata()).height, 1080);
  }
});


test("illustrations and icons match the topic without external fonts or assets", () => {
  const { sceneFor, iconFor, icon, illustration } = require("../creative-art");
  const topics = { search: "Local SEO", leads: "Lead Generation", automation: "AI Automation", social: "Social Media", ads: "Paid Ads", analytics: "Analytics Reporting", web: "Website Design", strategy: "Brand Strategy" };
  for (const [kind, category] of Object.entries(topics)) {
    assert.equal(sceneFor({ category }), kind);
    const art = illustration(kind, { x: 0, y: 0, width: 360, height: 300, accent: "#2455F4" });
    assert.ok(art.includes('data-illustration="' + kind + '"'));
    assert.doesNotMatch(art, /NaN|undefined|Infinity|<image|<text|https?:/);
  }
  assert.equal(iconFor("Capture an enquiry"), "inbox");
  assert.equal(iconFor("Assign an owner"), "user");
  assert.equal(iconFor("Track the reply"), "chat");
  assert.equal(iconFor("Track calls and enquiries"), "chart");
  assert.equal(iconFor("Update contact details"), "user");
  assert.equal(sceneFor({ category: "Chair design" }), "strategy");
  assert.doesNotMatch(icon("<bad>", 0, 0, 24, "#142033"), /<bad>/);
});

test("lead carousel teaches distinct steps and ends with one balanced CTA", () => {
  const topic = { category: "Lead Generation", headline: "Who owns your next enquiry?", subtext: "Follow the hand-off.",
    points: ["Capture the enquiry in one place", "Assign a clear owner for every lead", "Track the reply, not just the form"], cta: "Save this checklist" };
  const before = JSON.stringify(topic);
  const steps = [1, 2, 3].map(slide => composeCreative(topic, { format: "carousel", slide }));
  assert.deepEqual(steps.map(d => d.diagrams[0].labels), [
    ["Form", "Inbox", "CRM"], ["New enquiry", "Owner", "Next action"], ["Received", "Assigned", "Replied"]]);
  assert.equal(new Set(steps.map((d, i) => d.story.steps[i].question)).size, 3);
  for (const d of steps) {
    const copy = d.blocks.flatMap(b => b.lines).join(" ");
    assert.ok(!copy.includes(topic.subtext));
    assert.ok(!copy.includes(topic.cta));
    assert.equal(d.visuals.length, 0);
  }
  const closing = composeCreative(topic, { format: "carousel", slide: 4 });
  assert.deepEqual(closing.blocks.filter(b => b.y === 245 || b.y === 361).map(b => b.lines), [["Check your"], ["enquiry journey."]]);
  assert.equal(closing.blocks.filter(b => b.lines.join(" ") === topic.cta).length, 1);
  const rows = closing.blocks.filter(b => b.y >= 858 && b.y <= 1082);
  assert.equal(rows.length, 3);
  assert.ok(rows.every(b => b.size >= 36));
  assert.equal(JSON.stringify(topic), before);
});

test("topic families select three coordinated cover treatments", () => {
  const { storyFor } = require("../creative-story");
  for (const [category, layout] of [["Local SEO", "illustration"], ["Lead Generation", "process"], ["Paid Ads", "comparison"]]) {
    const d = composeCreative({ ...fallbackTopic(), category }, { format: "square" });
    assert.equal(d.layout, layout);
    assert.equal(d.visuals.length, layout === "illustration" ? 1 : 0);
    assert.equal(d.diagrams.length, layout === "illustration" ? 0 : 1);
  }
  assert.equal(storyFor({ category: "Local SEO", coverLayout: "process" }).layout, "process");
  assert.equal(storyFor({ category: "Local SEO", coverLayout: "unknown" }).layout, "illustration");
});

test("approved logo and green brand treatments remain self-contained", async () => {
  const { brandLogo } = require("../brand-logo");
  const sharp = require("sharp");
  const light = brandLogo(0, 0, 600), dark = brandLogo(0, 0, 600, true);
  assert.ok(light.svg.includes("data:image/png;base64,"));
  assert.ok(dark.svg.includes('filter="url(#brand-white)"'));
  const d = composeCreative(fallbackTopic(), { format: "carousel", slide: 4 });
  assert.ok(d.svg.includes('data-brand="techgeekstudio"'));
  assert.doesNotMatch(d.svg, /#2455F4|#5041D9|#005FC4/);
  for (const logo of [light, dark]) {
    const png = await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="600" height="264">' + logo.svg + '</svg>')).png().toBuffer();
    assert.equal((await sharp(png).metadata()).hasAlpha, true);
  }
});

test("Reel guidance matches playback while carousel guidance matches swiping", () => {
  const topic = fallbackTopic();
  const reel = composeCreative(topic, { format: "reel" });
  const carousel = composeCreative(topic, { format: "carousel" });
  assert.ok(reel.blocks.flatMap(b => b.lines).join(" ").includes("Three steps. One clearer process."));
  assert.doesNotMatch(reel.blocks.flatMap(b => b.lines).join(" "), /Swipe/);
  assert.ok(carousel.blocks.flatMap(b => b.lines).join(" ").includes("Swipe for the three checkpoints."));
});

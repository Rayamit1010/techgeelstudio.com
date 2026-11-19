const test = require("node:test");
const assert = require("node:assert/strict");
const { composeCreative, CREATIVE_VERSION } = require("../render");
const { fallbackTopic } = require("../content-quality");
const events = require("../editorial-calendar.json");
const { FORMATS } = require("../studio-design");

test("all editorial fallbacks fit every studio surface without overlapping text", () => {
  const topics = [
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

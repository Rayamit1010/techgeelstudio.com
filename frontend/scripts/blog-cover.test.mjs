import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { blogCoverFallback, blogCoverSource, blogShareImage, LEGACY_BROKEN_BLOG_COVERS } from "../lib/blog-cover.ts";

test("all audited 404s have a local themed cover and valid sharing fallback", () => {
  const urls = Object.keys(LEGACY_BROKEN_BLOG_COVERS);
  assert.equal(urls.length, 38);
  assert.equal(new Set(Object.values(LEGACY_BROKEN_BLOG_COVERS)).size, 9);
  for (const featured_image of urls) {
    const post = { featured_image };
    const path = blogCoverSource(post);
    assert.match(path, /^\/blog-covers\/[a-z-]+\.svg$/);
    const image = readFileSync(new URL("../public" + path, import.meta.url), "utf8");
    assert.match(image, /viewBox="0 0 1200 630"/);
    assert.equal(blogShareImage(post), "https://techgeekstudio.com/og/blog.png");
  }
});

test("a working original and new CMS cover are kept", () => {
  const working = "https://images.unsplash.com/example?w=1200";
  const fresh = "https://api.techgeekstudio.com/storage/blog-images/new-cover.jpg";
  assert.equal(blogCoverSource({ featured_image: working }), working);
  assert.equal(blogShareImage({ featured_image: working }), working);
  assert.equal(blogCoverSource({ featured_image: fresh, title: "Google Ads" }), fresh);
  assert.equal(blogCoverFallback({ title: "Google Ads" }), "/blog-covers/measurement.svg");
});

test("missing covers are assigned by article subject rather than one placeholder", () => {
  assert.equal(blogCoverSource({ title: "SEO Ranking Factors" }), "/blog-covers/search.svg");
  assert.equal(blogCoverSource({ title: "Build a Flutter app" }), "/blog-covers/apps.svg");
  assert.equal(blogCoverSource({ title: "Property company websites" }), "/blog-covers/property.svg");
});

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { blogCoverFallback, blogCoverSource, blogShareImage, LEGACY_BROKEN_BLOG_COVERS } from "../lib/blog-cover.ts";

test("audited missing URLs use distinct local raster covers on-page and in social metadata", () => {
  const urls = Object.keys(LEGACY_BROKEN_BLOG_COVERS);
  assert.equal(urls.length, 38);
  assert.equal(new Set(Object.values(LEGACY_BROKEN_BLOG_COVERS)).size, 9);
  const paths = new Set();
  for (const featured_image of urls) {
    const post = { featured_image };
    const path = blogCoverSource(post);
    assert.match(path, /^\/blog-covers\/editorial\/[a-z0-9-]+\.jpg$/);
    assert.ok(!paths.has(path), path);
    paths.add(path);
    const image = readFileSync(new URL("../public" + path, import.meta.url));
    assert.equal(image.subarray(0, 3).toString("hex"), "ffd8ff");
    assert.ok(image.length < 110_000, path);
    assert.equal(blogShareImage(post), "https://techgeekstudio.com" + path);
    assert.match(blogCoverFallback(post), /^\/blog-covers\/[a-z-]+\.svg$/);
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

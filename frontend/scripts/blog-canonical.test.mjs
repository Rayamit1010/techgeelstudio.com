import assert from "node:assert/strict";
import test from "node:test";
import { blogCanonicalUrl, isCanonicalBlogArticle } from "../lib/blog-canonical.ts";
const guide = "content-marketing-for-saas-india-pipeline-guide";
const old = "/blog/content-marketing-india-ltZW/";
const own = "https://techgeekstudio.com/blog/" + guide + "/";
test("known retired redirect no longer excludes the standalone SaaS guide", () => {
  assert.equal(blogCanonicalUrl(guide, old), own);
  assert.equal(isCanonicalBlogArticle(guide, old), true);
});
test("other editorial choices and later guide overrides are not overwritten", () => {
  assert.equal(blogCanonicalUrl("unrelated", old), "https://techgeekstudio.com" + old);
  assert.equal(isCanonicalBlogArticle("unrelated", old), false);
  assert.equal(blogCanonicalUrl(guide, "/blog/editor-specified/"), "https://techgeekstudio.com/blog/editor-specified/");
  assert.equal(isCanonicalBlogArticle(guide, "https://example.com/blog/" + guide + "/"), false);
  assert.equal(isCanonicalBlogArticle(guide, undefined), true);
});

import assert from "node:assert/strict";
import test from "node:test";
import {isStudioWebsiteHost, resolveStudioMetaPixel} from "../lib/meta-pixel-binding.ts";
const expected = "2255321545025944";

test("production fallback binds only the confirmed studio dataset", () => {
  assert.equal(resolveStudioMetaPixel("https://techgeekstudio.com", ""), expected);
  assert.equal(resolveStudioMetaPixel("https://www.techgeekstudio.com", expected), expected);
  assert.equal(resolveStudioMetaPixel("https://techgeekstudio.com", "111111111"), "");
});

test("other hosts cannot enable a production Pixel even with an explicit ID", () => {
  for (const host of ["localhost", "preview.techgeekstudio.com", "techgeekstudio.com.example", "nottechgeekstudio.com"]) {
    assert.equal(isStudioWebsiteHost(host), false);
    assert.equal(resolveStudioMetaPixel("https://" + host, expected), "");
  }
  assert.equal(resolveStudioMetaPixel("http://techgeekstudio.com", expected), "");
});

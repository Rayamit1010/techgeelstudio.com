const test = require("node:test");
const assert = require("node:assert/strict");
const { sceneFor } = require("../creative-art");
test("known campaign categories beat incidental headline keywords", () => {
  assert.equal(sceneFor({ category: "Automation", headline: "Follow up on Google leads" }), "automation");
  assert.equal(sceneFor({ category: "Editorial", headline: "Improve Google listings" }), "search");
  assert.equal(sceneFor({ category: "Editorial", headline: "Build a better routine" }), "strategy");
});

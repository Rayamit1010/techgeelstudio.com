import assert from "node:assert/strict";
import test from "node:test";
import { wardrobeForSession } from "../lib/chat-wardrobe.ts";

test("opening the same conversation keeps its chosen look", () => {
  const first = wardrobeForSession(null, "conversation-a");
  assert.equal(first.outfit, "cobalt");
  assert.deepEqual(wardrobeForSession(JSON.parse(JSON.stringify(first)), "conversation-a"), first);
});
test("new conversations rotate through the four existing looks without a repeat", () => {
  let last = null;
  const looks = [];
  for (let i = 0; i < 5; i++) {
    const next = wardrobeForSession(last, "session-" + i);
    assert.notEqual(next.outfit, last?.outfit);
    looks.push(next.outfit);
    last = next;
  }
  assert.deepEqual(looks, ["cobalt", "navy", "sand", "mint", "cobalt"]);
});
test("invalid stored outfit safely resets to an approved asset name", () => {
  assert.deepEqual(wardrobeForSession({sessionId:"s1",outfit:"../../private"}, "s1"), {sessionId:"s1",outfit:"cobalt"});
});

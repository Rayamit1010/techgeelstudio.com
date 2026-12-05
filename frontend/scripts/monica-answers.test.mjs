import assert from "node:assert/strict";
import { test } from "node:test";
import { MONICA_RESOURCE_PATHS, monicaInstantAnswer, monicaFallbackAnswer } from "../lib/monica-answers.mjs";

test("the screenshot's greeting gets a natural response without the API", () => {
  for (const message of ["Hi", "hello!", "Hey Monica AI 👋"]) {
    const answer = monicaInstantAnswer(message);
    assert.match(answer.content, /^Hi!/);
    assert.equal(answer.resource, undefined);
    assert.equal(answer.quickReplies.length, 3);
  }
});
test("a greeting does not swallow a substantive question", () => {
  assert.equal(monicaInstantAnswer("Hi, can you build a CRM?"), null);
  const answer = monicaFallbackAnswer("Hi, can you build a CRM?");
  assert.match(answer.content, /custom CRMs/);
  assert.equal(answer.resource.href, "/services/crm/");
});
test("natural English and Hinglish acknowledgements; answer stable technical basics", () => {
  assert.match(monicaInstantAnswer("नमस्ते 🙏").content, /Namaste/);
  assert.match(monicaInstantAnswer("Thanks Monica").content, /welcome/);
  assert.match(monicaInstantAnswer("What is CTR?").content, /5% CTR/);
  assert.match(monicaInstantAnswer("backlinks kya hai").content, /website.*link/);
});
test("ambiguous pricing follow-up uses recent visitor context, without guessing a price", () => {
  const answer = monicaFallbackAnswer("How much?", ["Can you improve SEO?", "Can you build us a custom CRM?"]);
  assert.match(answer.content, /custom CRM development/);
  assert.equal(answer.resource.href, "/pricing/");
  assert.doesNotMatch(answer.content, /[\$₹]\s*\d/);
});
test("SEO timing does not get mistaken for a price request", () => {
  const answer = monicaFallbackAnswer("How much time?", ["Will you help with SEO?"]);
  assert.match(answer.content, /no fixed SEO timeline/);
  assert.equal(answer.resource.href, "/services/seo/");
});
test("U.S. pricing goes to the USD quote without converting Indian prices", () => {
  const answer = monicaFallbackAnswer("What is your pricing in USD for a website?");
  assert.equal(answer.resource.href, "/contact/?topic=us-business&request=usd-quote");
  assert.doesNotMatch(answer.content, /[\$₹]\s*\d/);
});
test("separate property manager case, maintenance advice and Google Ads audit", () => {
  assert.equal(monicaFallbackAnswer("Any property management case studies?").resource.href, "/portfolio/5-star-property-management-el-paso/");
  assert.match(monicaFallbackAnswer("Can we get more property maintenance contracts?").content, /job type and urgency/);
  assert.equal(monicaFallbackAnswer("Can you audit our Google Ads?").resource.href, "/free-google-ads-audit/");
});
test("unknown topics ask a useful question instead of dumping the contact page", () => {
  const answer = monicaFallbackAnswer("Can you repair my bike?");
  assert.match(answer.content, /don’t have a reliable answer/);
  assert.equal(answer.resource, undefined);
});
test("all suggestions use fixed same-site destinations", () => {
  assert.ok(MONICA_RESOURCE_PATHS.every(x => /^\/(?!\/)/.test(x)));
  assert.equal(MONICA_RESOURCE_PATHS.length, new Set(MONICA_RESOURCE_PATHS).size);
});

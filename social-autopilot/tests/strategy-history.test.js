const test = require('node:test');
const assert = require('node:assert/strict');
const { pillarForToday, creativeStyleForToday, dayNumber, ROTATION } = require('../strategy');
const { seen, postedToday, pillarPerformance } = require('../history');

test('strategy is deterministic for the same UTC date', () => {
  const date = new Date('2026-10-21T12:00:00Z');
  assert.deepEqual(pillarForToday(date), pillarForToday(new Date(date)));
  assert.equal(dayNumber(date) % ROTATION.length, dayNumber(new Date(date)) % ROTATION.length);
  assert.equal(creativeStyleForToday(date), creativeStyleForToday(new Date(date)));
});

test('history deduplication is case and punctuation insensitive', () => {
  assert.equal(seen([{ headline: 'Build Better Reels!' }], 'build-better reels'), true);
  assert.equal(seen([{ headline: 'Build Better Reels!' }], 'A different hook'), false);
});

test('postedToday only treats a dated published record as a completed run', () => {
  const date = new Date('2026-10-21T12:00:00Z');
  assert.equal(postedToday([{ date: '2026-10-21', fbId: '123' }], date), true);
  assert.equal(postedToday([{ date: '2026-10-21' }], date), false);
  assert.equal(postedToday([{ date: '2026-10-20', fbId: '123' }], date), false);
});

test('learning remains unconfident without enough evidence', () => {
  const result = pillarPerformance([{ pillar: 'educational', metrics: { score: 10 } }]);
  assert.equal(result.confident, false);
});


import test from 'node:test';
import assert from 'node:assert/strict';
import { summarize, thirds, isSoftware, median, verdictFrames, verdictStart } from '../src/stats.js';

const at = (ms, n) => Array(n).fill(ms);

test('a steady 60 a second is 60, and passes', () => {
  const s = summarize(at(1000 / 60, 600));
  assert.ok(Math.abs(s.fps - 60) < 0.01 && s.slowPct === 0 && s.frozen === 0);
  assert.equal(verdictFrames({ summary: s }), 'pass');
});
test('fast frames cannot hide long ones: images are counted over real time', () => {
  const s = summarize([...at(8, 500), ...at(100, 60)]); // 560 images in 10 s
  assert.ok(Math.abs(s.fps - 56) < 0.01);
  assert.ok(s.low1 < 11 && s.slowPct > 10);
});
test('49 a second fails, 50 passes', () => {
  assert.equal(verdictFrames({ summary: summarize(at(1000 / 49, 500)) }), 'fail');
  assert.equal(verdictFrames({ summary: { fps: 50 } }), 'pass');
});
test("Android's lower count wins over the page's", () => {
  assert.equal(verdictFrames({ summary: summarize(at(16, 500)), drawnFps: 31 }), 'fail');
});
test('an interrupted or empty run is never a pass', () => {
  assert.equal(verdictFrames({ summary: summarize(at(16, 500)), interrupted: true }), 'again');
  assert.equal(verdictFrames({ summary: summarize([]) }), 'again');
});
test('a phone that slows when warm shows in the last third', () => {
  const t = thirds([...at(16, 600), ...at(32, 160)]);
  assert.ok(t[0] > 60 && t[2] < 45);
});
test('start time: median of at least three', () => {
  assert.equal(median([1, 9, 2]), 2);
  assert.equal(verdictStart([900, 950]), 'again');
  assert.equal(verdictStart([900, 5000, 950]), 'pass');
  assert.equal(verdictStart([3000, 3100, 900]), 'fail');
});
test('software drawing is recognised', () => {
  assert.ok(isSoftware('ANGLE (Google, Vulkan (SwiftShader Device))'));
  assert.ok(!isSoftware('Adreno (TM) 610'));
});

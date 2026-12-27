import test from 'node:test';
import assert from 'node:assert/strict';
import { NO_HOLD, trackHold, spansKeyboard } from '../src/core/calibration.js';

const hold = (pitches) => pitches.reduce(
  ({ state, frequency }, pitch, i) => {
    const next = trackHold(state, { time: i * 16, rms: pitch ? 0.1 : 0, frequency: pitch });
    return { state: next.state, frequency: frequency ?? next.frequency };
  }, { state: NO_HOLD, frequency: null }).frequency;

test('reports the pitch after a steady hold', () => {
  assert.equal(hold(Array(60).fill(220)), 220);
});
test('a short touch or a wandering pitch is not enough', () => {
  assert.equal(hold([...Array(15).fill(220), ...Array(15).fill(null), ...Array(15).fill(220)]), null);
  assert.equal(hold(Array.from({ length: 60 }, (_, i) => 200 + i * 8)), null);
});
test('checks that keys 1 and 12 are 19 semitones apart', () => {
  assert.equal(spansKeyboard(220, 220 * 2 ** (19 / 12)), true);
  assert.equal(spansKeyboard(220, 220 * 2 ** (7 / 12)), false);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { IDLE, trackNote } from '../src/core/noteTracker.js';

// Each segment is [label, loudness, milliseconds], sampled at 60 fps.
const run = (segments) => {
  let state = IDLE;
  let time = 0;
  const heard = [];
  for (const [label, rms, ms] of segments) {
    for (const end = time + ms; time < end; time += 16) {
      const next = trackNote(state, { time, rms, label });
      state = next.state;
      if (next.played) heard.push(next.played);
    }
  }
  return heard;
};

test('a held note is heard once', () => {
  assert.deepEqual(run([[null, 0, 100], ['8', 0.1, 900]]), ['8']);
});
test('lifting the stylus lets the same note repeat', () => {
  assert.deepEqual(run([['8', 0.1, 200], [null, 0, 60], ['8', 0.1, 200]]), ['8', '8']);
});
test('sliding to a new key is a new note', () => {
  assert.deepEqual(run([['3', 0.1, 200], ['4', 0.1, 200]]), ['3', '4']);
});
test('keys brushed past quickly are ignored', () => {
  assert.deepEqual(run([['3', 0.1, 200], ['4', 0.1, 30], ['5', 0.1, 200]]), ['3', '5']);
});
test('a fading room echo is not a second note', () => {
  assert.deepEqual(run([['3', 0.2, 300], ['3', 0.04, 50], ['3', 0.02, 100], [null, 0, 200]]), ['3']);
});
test('quiet background noise is ignored', () => {
  assert.deepEqual(run([['3', 0.002, 500]]), []);
});

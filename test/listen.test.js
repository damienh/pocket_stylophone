import test from 'node:test';
import assert from 'node:assert/strict';
import { listenForKeys } from '../src/audio/listen.js';
import { frequencyOf } from '../src/core/keys.js';

const BASE = 220;
const FRAME_MS = 16;
const quiet = { pitch: () => null, ms: 200 };
const cents = (amount) => 2 ** (amount / 1200);
const steady = (frequency, ms = 400) => ({ pitch: () => frequency, ms });
const vibrato = (frequency, depth, hertz, ms = 400) =>
  ({ pitch: (time) => frequency * cents(depth * Math.sin((2 * Math.PI * hertz * time) / 1000)), ms });

function hear(...sounds) {
  let push = null;
  let result = { played: [], lost: 0 };
  listenForKeys({ onFrame: (fn) => { push = fn; return () => {}; } }, () => BASE, {
    onPlayed: (label) => { result = { ...result, played: [...result.played, label] }; },
    onLost: () => { result = { ...result, lost: result.lost + 1 }; },
  });
  sounds.flatMap(({ pitch, ms }) => Array.from({ length: Math.ceil(ms / FRAME_MS) }, () => pitch))
    .forEach((pitch, i) => {
      const time = i * FRAME_MS;
      const frequency = pitch(time);
      push({ time, rms: frequency ? 0.1 : 0, frequency });
    });
  return result;
}
const times = (count, sound) => Array.from({ length: count }, () => [sound, quiet]).flat();

test('clean notes play and never ask for tuning', () => {
  const notes = ['8', '8', '6', '12'].flatMap((label) => [steady(frequencyOf(label, BASE)), quiet]);
  assert.deepEqual(hear(...notes), { played: ['8', '8', '6', '12'], lost: 0 });
});

test('gentle vibrato still plays', () => {
  assert.deepEqual(hear(vibrato(440, 25, 6, 2000), quiet), { played: ['8'], lost: 0 });
});

test('strong vibrato asks for help on short notes and on one long note', () => {
  assert.deepEqual(hear(...times(3, vibrato(440, 60, 7))), { played: [], lost: 1 });
  assert.equal(hear(vibrato(440, 60, 7, 2000)).lost, 1);
});

test('half a note out of tune asks for help', () => {
  assert.deepEqual(hear(...times(3, steady(440 * cents(48)))), { played: [], lost: 1 });
});

test('one odd noise, or odd noises between good notes, stay silent', () => {
  const odd = steady(440 * cents(48));
  const good = steady(440);
  assert.equal(hear(odd, quiet).lost, 0);
  assert.equal(hear(odd, quiet, odd, quiet, good, quiet, odd, quiet, odd, quiet).lost, 0);
});

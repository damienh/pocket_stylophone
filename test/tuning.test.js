import test from 'node:test';
import assert from 'node:assert/strict';
import { FIRST_STEP, trackTuning } from '../src/core/tuning.js';
import { KEYS, frequencyOf, labelForFrequency } from '../src/core/keys.js';

const BASE = 220;
const FRAME_MS = 16;
const key = (label, ms = 1000) => ({ pitch: () => frequencyOf(label, BASE), ms });
const lift = { pitch: () => null, ms: 200 };

/** Plays the sounds in order and collects what the tuner reports. */
function tune(...sounds) {
  const frames = sounds.flatMap(({ pitch, ms }) => Array.from({ length: Math.ceil(ms / FRAME_MS) }, () => pitch));
  return frames.reduce(({ state, events }, pitch, i) => {
    const time = i * FRAME_MS;
    const frequency = pitch(time);
    const next = trackTuning(state, { time, rms: frequency ? 0.1 : 0, frequency });
    return { state: next.state, events: next.event ? [...events, next.event] : events };
  }, { state: FIRST_STEP, events: [] });
}

test('key 1 then key 12 tunes in', () => {
  const { state, events } = tune(key('1'), lift, key('12'));
  assert.deepEqual(events, ['low', 'done']);
  assert.ok(Math.abs(state.base - BASE) < 0.01);
});

test('holding 12 first is explained, and holding 1 then puts it right', () => {
  const { state, events } = tune(key('12'), lift, key('12', 4000), lift, key('1'), lift, key('12'));
  assert.deepEqual(events, ['low', 'tooLow', 'low', 'done']);
  assert.ok(Math.abs(state.base - BASE) < 0.01);
});

test('every possible wrong first key can be put right', () => {
  for (const { label } of KEYS.slice(1)) {
    const { state } = tune(key(label), lift, key('12', 4000), lift, key('1'), lift, key('12'));
    assert.equal(state.step, 'done', `stuck after ${label}`);
    assert.ok(Math.abs(state.base - BASE) < 0.01, `wrong base after ${label}`);
  }
});

test('she gets time to move off key 1 before being told anything', () => {
  assert.deepEqual(tune(key('1', 2500)).events, ['low']);
  assert.deepEqual(tune(key('1', 6000)).events, ['low', 'tooLow']);
});

test('two keys further apart than the keyboard start over', () => {
  const { state, events } = tune({ pitch: () => 110, ms: 1000 }, lift, key('12'));
  assert.deepEqual(events, ['low', 'mismatch']);
  assert.equal(state.step, 'low');
});

test('a wobbling pitch is explained', () => {
  const wobble = (time) => BASE * 2 ** (Math.sin(time / 25) * 0.8 / 12);
  assert.deepEqual(tune({ pitch: wobble, ms: 3500 }).events, ['unsteady']);
});

test('whenever tuning succeeds, every key can be heard', () => {
  for (const error of [-0.59, -0.45, 0, 0.45, 0.59]) {
    const stretch = (label) => {
      const { semitone } = KEYS.find((k) => k.label === label);
      return BASE * 2 ** ((semitone * (1 + error / 19)) / 12);
    };
    const { state } = tune({ pitch: () => stretch('1'), ms: 1000 }, lift, { pitch: () => stretch('12'), ms: 1000 });
    assert.equal(state.step, 'done', `span error ${error}`);
    KEYS.forEach(({ label }) => assert.equal(labelForFrequency(stretch(label), state.base), label));
  }
});

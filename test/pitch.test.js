import test from 'node:test';
import assert from 'node:assert/strict';
import { detectPitch, rms } from '../src/core/pitch.js';

const RATE = 48000;
const wave = (freq, shape, amp = 0.2) =>
  Float32Array.from({ length: 2048 }, (_, i) => amp * shape((i * freq / RATE) % 1));
const SHAPES = {
  sine: (p) => Math.sin(2 * Math.PI * p),
  square: (p) => (p < 0.5 ? 1 : -1),
  narrowPulse: (p) => (p < 0.15 ? 0.85 : -0.15),
  saw: (p) => 2 * p - 1,
};
const cents = (a, b) => Math.abs(1200 * Math.log2(a / b));

for (const [name, shape] of Object.entries(SHAPES)) {
  test(`finds the pitch of a ${name} wave without octave errors`, () => {
    for (const freq of [55, 110, 164.8, 220, 440, 659.3, 1318.5, 1760, 1975.5, 2217.5, 2637]) {
      const found = detectPitch(wave(freq, shape), RATE);
      assert.ok(found && cents(found, freq) < 30, `${freq} -> ${found}`);
    }
  });
}

// Laptop microphones and tiny speakers lose the low end, leaving mostly overtones.
test('finds low notes when their deep part is missing', () => {
  for (const freq of [110, 220, 440, 880]) {
    const thin = wave(freq, (p) => [1, 2, 3, 4, 5, 6].reduce(
      (sum, n) => sum + Math.sin(2 * Math.PI * n * p) * (n === 1 ? 0.1 : 1 / n), 0));
    const found = detectPitch(thin, RATE);
    assert.ok(found && cents(found, freq) < 30, `${freq} -> ${found}`);
  }
});

test('returns null for silence and noise', () => {
  assert.equal(detectPitch(new Float32Array(2048), RATE), null);
  let seed = 7;
  const noise = Float32Array.from({ length: 2048 }, () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 1073741823 - 1;
  });
  assert.equal(detectPitch(noise, RATE), null);
});

test('rms measures only the newest samples', () => {
  const samples = new Float32Array(2048).fill(0);
  samples.fill(0.5, 1024);
  assert.equal(rms(samples, 1024), 0.5);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { KEYS, keyByLabel, frequencyOf, labelForFrequency } from '../src/core/keys.js';

test('has the 20 keys of the S-1, 12 below and 8 above', () => {
  assert.equal(KEYS.length, 20);
  assert.equal(KEYS.filter((k) => k.row === 'lower').length, 12);
  assert.deepEqual(KEYS.filter((k) => k.row === 'upper').map((k) => k.label),
    ['1.5', '3.5', '4.5', '6.5', '7.5', '8.5', '10.5', '11.5']);
});

test('names notes from A to E', () => {
  assert.equal(keyByLabel('1').note, 'A');
  assert.equal(keyByLabel('3').note, 'C');
  assert.equal(keyByLabel('12').note, 'E');
  assert.throws(() => keyByLabel('2.5'), /Unknown key/);
});

test('every key frequency maps back to its key, even slightly out of tune', () => {
  for (const base of [55, 110, 220, 440]) {
    for (const key of KEYS) {
      assert.equal(labelForFrequency(frequencyOf(key.label, base) * 1.012, base), key.label);
    }
  }
});

test('ignores sounds between keys or off the keyboard', () => {
  assert.equal(labelForFrequency(220 * 2 ** (0.5 / 12), 220), null);
  assert.equal(labelForFrequency(100, 220), null);
  assert.equal(labelForFrequency(220 * 4, 220), null);
  assert.equal(labelForFrequency(null, 220), null);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { missHint } from '../src/core/hints.js';

test('points her the right way', () => {
  assert.equal(missHint('6', '8'), 'That was 6. Go right to 8.');
  assert.equal(missHint('12', '8'), 'That was 12. Go left to 8.');
});

test('explains the top row when she lands next to it', () => {
  assert.equal(missHint('4', '4.5'), 'That was 4. You need 4.5, on the top row just to the right.');
  assert.equal(missHint('4.5', '4'), 'That was 4.5. You need 4, on the bottom row just to the left.');
});

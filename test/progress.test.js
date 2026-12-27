import test from 'node:test';
import assert from 'node:assert/strict';
import { EMPTY, parseProgress, withStars, withBase, isUnlocked, currentLevelId } from '../src/core/progress.js';
import { LEVELS } from '../src/core/levels.js';

const [first, second, third] = LEVELS;

test('only the first level starts unlocked, finishing it unlocks the next', () => {
  assert.equal(isUnlocked(EMPTY, first.id), true);
  assert.equal(isUnlocked(EMPTY, second.id), false);
  const after = withStars(EMPTY, first.id, 1);
  assert.equal(isUnlocked(after, second.id), true);
  assert.equal(isUnlocked(after, third.id), false);
  assert.equal(currentLevelId(after), second.id);
});
test('keeps the best star score', () => {
  assert.equal(withStars(withStars(EMPTY, first.id, 3), first.id, 1).stars[first.id], 3);
});
test('survives a save and load', () => {
  const saved = withBase(withStars(EMPTY, first.id, 2), 221.5);
  assert.deepEqual(parseProgress(JSON.stringify(saved)), saved);
});
test('drops damaged or unknown data', () => {
  assert.deepEqual(parseProgress(null), EMPTY);
  assert.deepEqual(parseProgress('{oops'), EMPTY);
  assert.deepEqual(parseProgress('null'), EMPTY);
  assert.deepEqual(parseProgress(JSON.stringify({ stars: { nope: 3, [first.id]: 9 }, base: -4 })), EMPTY);
});

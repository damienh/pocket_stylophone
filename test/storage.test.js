import test from 'node:test';
import assert from 'node:assert/strict';
import { EMPTY, loadProgress, saveProgress, withBase } from '../src/core/progress.js';

function fakeStorage() {
  const items = new Map();
  return { getItem: (k) => items.get(k) ?? null, setItem: (k, v) => { items.set(k, v); } };
}
const blocked = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('full'); } };

test('saves and loads, starting empty', () => {
  const storage = fakeStorage();
  assert.deepEqual(loadProgress(storage), EMPTY);
  saveProgress(storage, withBase(EMPTY, 221.5));
  assert.equal(loadProgress(storage).base, 221.5);
});

test('blocked storage does not break the game', () => {
  assert.deepEqual(loadProgress(blocked), EMPTY);
  assert.doesNotThrow(() => saveProgress(blocked, EMPTY));
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { WORLDS, LEVELS, nextLevel } from '../src/core/levels.js';

test('level ids are unique and all notes exist', () => {
  assert.equal(new Set(LEVELS.map((l) => l.id)).size, LEVELS.length);
  for (const level of LEVELS) assert.ok(level.phrases.flat().length > 0, level.id);
});
test('every world ends with a Mario level', () => {
  for (const world of WORLDS) assert.equal(world.levels.at(-1).mario, true, world.name);
});
test('upper keys do not appear in world 1', () => {
  const labels = WORLDS[0].levels.flatMap((l) => l.phrases.flat()).map((n) => n.label);
  assert.ok(labels.every((label) => !label.includes('.')));
});
test('next level crosses worlds and stops at the end', () => {
  assert.equal(nextLevel(WORLDS[0].levels.at(-1).id).id, WORLDS[1].levels[0].id);
  assert.equal(nextLevel(LEVELS.at(-1).id), null);
});

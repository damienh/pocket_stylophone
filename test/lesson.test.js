import test from 'node:test';
import assert from 'node:assert/strict';
import { createLesson, playNote, currentNote, isDone, starsFor } from '../src/core/lesson.js';
import { parsePhrases } from '../src/core/notation.js';

const lesson = () => createLesson(parsePhrases(['8 8 6', '3:2']));

test('parses labels and beats, one beat by default', () => {
  assert.deepEqual(parsePhrases(['8:0.5 3']), [[{ label: '8', beats: 0.5 }, { label: '3', beats: 1 }]]);
  assert.throws(() => parsePhrases(['99']), /Unknown key/);
  assert.throws(() => parsePhrases(['8:x']), /Bad beats/);
});

test('waits for the right note, then moves through phrases to the end', () => {
  const start = lesson();
  const end = ['8', '8', '6', '3'].reduce((l, label) => playNote(l, label).lesson, start);
  assert.equal(isDone(end), true);
  assert.equal(starsFor(end), 3);
  assert.equal(start.index, 0, 'original is untouched');
});

test('a wrong note counts but does not move her back', () => {
  const { lesson: after, result } = playNote(playNote(lesson(), '8').lesson, '5');
  assert.equal(result, 'miss');
  assert.equal(after.misses, 1);
  assert.equal(currentNote(after).label, '8');
});

test('echoing the note just played is forgiven', () => {
  const two = playNote(playNote(lesson(), '8').lesson, '8').lesson;
  const { lesson: after, result } = playNote(two, '8');
  assert.equal(result, 'repeat');
  assert.equal(after.misses, 0);
});

test('one slip never costs a star, even on a very short level', () => {
  assert.equal(starsFor({ ...lesson(), misses: 1 }), 3);
  assert.equal(starsFor({ ...createLesson(parsePhrases(['1 2 3'])), misses: 1 }), 3);
});

test('more wrong notes cost stars, but there is always one', () => {
  assert.equal(starsFor({ ...createLesson(parsePhrases(['1 2 3 4 5 6 7 8'])), misses: 2 }), 2);
  assert.equal(starsFor({ ...lesson(), misses: 50 }), 1);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { createMic, friendlyMicError } from '../src/audio/mic.js';

const withMedia = (getUserMedia) =>
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { mediaDevices: { getUserMedia } } });
const denied = () => Promise.reject(Object.assign(new Error('no'), { name: 'NotAllowedError' }));

test('a blocked microphone is remembered and announced', async () => {
  withMedia(denied);
  const mic = createMic(() => false);
  const seen = [];
  mic.onChange(() => seen.push(mic.status()));
  await assert.rejects(mic.start(), { name: 'NotAllowedError' });
  assert.equal(mic.status(), 'failed');
  assert.equal(mic.problem().name, 'NotAllowedError');
  assert.deepEqual(seen, ['starting', 'failed']);
  assert.match(friendlyMicError(mic.problem()), /not allowed/);
});

test('starting twice asks for permission once', async () => {
  let asked = 0;
  withMedia(() => { asked += 1; return denied(); });
  const mic = createMic(() => false);
  await Promise.allSettled([mic.start(), mic.start()]);
  assert.equal(asked, 1);
});

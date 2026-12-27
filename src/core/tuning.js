// The tuning steps: hear key 1, then key 12, and work out the pitch of key 1.
// Holding the wrong key first is fine, because a lower note replaces the first.
import { NO_HOLD, fitBase, semitonesBetween, spansKeyboard, trackHold } from './calibration.js';
import { TOP_SEMITONE } from './keys.js';
import { MIN_RMS } from './noteTracker.js';

const UNSTEADY_MS = 3000; // sound for this long without one steady note
const MOVE_MS = 3000; // time to slide from 1 to 12 before saying anything
const LOWER_SEMITONES = 0.5;

export const FIRST_STEP = Object.freeze({
  step: 'low', low: null, base: null, hold: NO_HOLD, stepSince: 0, loudSince: null, told: false,
});

function hearLow(frequency, time) {
  return { state: { ...FIRST_STEP, step: 'high', low: frequency, stepSince: time }, event: 'low' };
}

function hearHigh(state, frequency, time) {
  const { low } = state;
  const span = semitonesBetween(low, frequency);
  if (spansKeyboard(low, frequency)) {
    return { state: { ...state, step: 'done', base: fitBase(low, frequency) }, event: 'done' };
  }
  if (span < -LOWER_SEMITONES) return hearLow(frequency, time);
  if (span > TOP_SEMITONE) return { state: FIRST_STEP, event: 'mismatch' };
  if (state.told || time - state.stepSince < MOVE_MS) return { state, event: null };
  return { state: { ...state, told: true }, event: 'tooLow' };
}

/**
 * Feeds in one microphone frame. `event` is null, or what just happened:
 * low (first key heard), done, tooLow, mismatch (start over) or unsteady.
 */
export function trackTuning(state, frame) {
  if (state.step === 'done') return { state, event: null };
  const { time } = frame;
  if (frame.rms < MIN_RMS) {
    return { state: { ...state, hold: NO_HOLD, loudSince: null, told: false }, event: null };
  }
  const { state: hold, frequency } = trackHold(state.hold, frame);
  if (frequency) {
    const heard = { ...state, hold: NO_HOLD, loudSince: null };
    return state.step === 'low' ? hearLow(frequency, time) : hearHigh(heard, frequency, time);
  }
  const loudSince = state.loudSince ?? time;
  const unsteady = time - loudSince >= UNSTEADY_MS;
  return { state: { ...state, hold, loudSince: unsteady ? time : loudSince }, event: unsteady ? 'unsteady' : null };
}

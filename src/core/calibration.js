// Learns the pitch of her Stylophone, whatever its tuning or octave switch.
import { MIN_RMS } from './noteTracker.js';
import { TOP_SEMITONE } from './keys.js';

const HOLD_MS = 600;
const DRIFT_SEMITONES = 0.5;
const SPAN_TOLERANCE = 0.6;

export const NO_HOLD = Object.freeze({ since: 0, pitches: Object.freeze([]) });

export const semitonesBetween = (low, high) => 12 * Math.log2(high / low);

const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
};

/** Reports `frequency` once one steady note has been held long enough. */
export function trackHold(state, { time, rms, frequency }) {
  if (rms < MIN_RMS || !frequency) return { state: NO_HOLD, frequency: null };
  const drifted = state.pitches.length > 0
    && Math.abs(semitonesBetween(state.pitches[0], frequency)) > DRIFT_SEMITONES;
  if (state.pitches.length === 0 || drifted) {
    return { state: { since: time, pitches: [frequency] }, frequency: null };
  }
  const pitches = [...state.pitches, frequency];
  const held = time - state.since >= HOLD_MS;
  return { state: { ...state, pitches }, frequency: held ? median(pitches) : null };
}

/** Keys 1 and 12 should be 19 semitones apart, or one was the wrong key. */
export function spansKeyboard(low, high) {
  return Math.abs(semitonesBetween(low, high) - TOP_SEMITONE) <= SPAN_TOLERANCE;
}

/**
 * The pitch of key 1 that suits both ends best. Sharing the error between them
 * keeps every key within the matching tolerance, not just the low ones.
 */
export function fitBase(low, high) {
  const error = semitonesBetween(low, high) - TOP_SEMITONE;
  return low * 2 ** (error / 2 / 12);
}

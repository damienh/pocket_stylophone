// Notices when she is playing but nothing she plays matches a key, so the app
// can say so. Usually vibrato is on, or the tuning has moved.
import { MIN_RMS } from './noteTracker.js';

const LONG_NOTE_MS = 1500;
const SHORT_NOTE_MS = 150; // anything shorter is a click or a bump
const SHORT_NOTES = 3;

export const NOT_LOST = Object.freeze({ since: null, until: 0, missed: 0 });

/** `recognised` means this frame belongs to a key. `lost` is true once per warning. */
export function trackLost(state, { time, rms, frequency, recognised }) {
  if (recognised) return { state: NOT_LOST, lost: false };
  if (rms < MIN_RMS) {
    const wasNote = state.since !== null && state.until - state.since >= SHORT_NOTE_MS;
    const missed = state.missed + (wasNote ? 1 : 0);
    const lost = missed >= SHORT_NOTES;
    return { state: { ...NOT_LOST, missed: lost ? 0 : missed }, lost };
  }
  if (!frequency) return { state, lost: false };
  const since = state.since ?? time;
  if (time - since > LONG_NOTE_MS) return { state: NOT_LOST, lost: true };
  return { state: { ...state, since, until: time }, lost: false };
}

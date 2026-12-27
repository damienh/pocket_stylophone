// Turns a stream of { time, rms, label } frames into separate played notes.
export const MIN_RMS = 0.008;
const STEADY_MS = 45;
const RELEASE_RATIO = 0.3; // below this share of recent loudness = stylus lifted
const FLOOR_DECAY = 0.95;

export const IDLE = Object.freeze({ active: null, candidate: null, since: 0, floor: 0 });

/** Returns the next state, plus `played` when a new note has just begun. */
export function trackNote(state, { time, rms, label }) {
  const floor = Math.max(state.floor * FLOOR_DECAY, rms * RELEASE_RATIO);
  if (rms < Math.max(MIN_RMS, state.floor)) {
    return { state: { ...IDLE, floor }, played: null };
  }
  if (label === null || label === state.active) {
    return { state: { ...state, candidate: null, floor }, played: null };
  }
  if (label !== state.candidate) {
    return { state: { ...state, candidate: label, since: time, floor }, played: null };
  }
  if (time - state.since < STEADY_MS) {
    return { state: { ...state, floor }, played: null };
  }
  return { state: { active: label, candidate: null, since: time, floor }, played: label };
}

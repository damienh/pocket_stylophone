import { labelForFrequency } from '../core/keys.js';
import { NOT_LOST, trackLost } from '../core/lostTracker.js';
import { IDLE, trackNote } from '../core/noteTracker.js';

/**
 * Calls `onPlayed(label)` for each key she plays on the real Stylophone, and
 * `onLost()` when her notes keep matching no key, so it needs tuning.
 */
export function listenForKeys(mic, getBase, { onPlayed, onLost }) {
  let note = IDLE;
  let search = NOT_LOST;

  return mic.onFrame((frame) => {
    if (!getBase()) return;
    const label = labelForFrequency(frame.frequency, getBase());
    const { state, played } = trackNote(note, { time: frame.time, rms: frame.rms, label });
    note = state;
    const recognised = label !== null && label === state.active;
    const next = trackLost(search, { ...frame, recognised });
    search = next.state;
    if (played) onPlayed(played);
    if (next.lost) onLost();
  });
}

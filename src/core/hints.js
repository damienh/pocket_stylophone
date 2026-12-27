import { keyByLabel } from './keys.js';

export function missHint(playedLabel, targetLabel) {
  const played = keyByLabel(playedLabel);
  const target = keyByLabel(targetLabel);
  const direction = target.semitone > played.semitone ? 'right' : 'left';
  const nextDoor = Math.abs(target.semitone - played.semitone) === 1;
  if (nextDoor && played.row !== target.row) {
    const row = target.row === 'upper' ? 'top' : 'bottom';
    return `That was ${playedLabel}. You need ${targetLabel}, on the ${row} row just to the ${direction}.`;
  }
  return `That was ${playedLabel}. Go ${direction} to ${targetLabel}.`;
}

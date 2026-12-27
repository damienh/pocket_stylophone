import { keyByLabel } from './keys.js';

function parseNote(token) {
  const [label, beatsText = '1'] = token.split(':');
  const beats = Number(beatsText);
  if (!(beats > 0)) throw new Error(`Bad beats: ${token}`);
  return Object.freeze({ label: keyByLabel(label).label, beats });
}

/** "8:0.5 3" means key 8 for half a beat, then key 3 for one beat. */
export function parsePhrases(lines) {
  return lines.map((line) => line.trim().split(/\s+/).map(parseNote));
}

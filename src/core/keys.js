// The S-1 plate: whole numbers on the lower row (white notes), halves on the
// upper row (black notes), running from A up to E in semitone steps.
const LABELS = ['1', '1.5', '2', '3', '3.5', '4', '4.5', '5', '6', '6.5',
  '7', '7.5', '8', '8.5', '9', '10', '10.5', '11', '11.5', '12'];
const NOTES = ['A', 'A♯', 'B', 'C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯'];
const SEMITONE_TOLERANCE = 0.4;

export const KEYS = Object.freeze(LABELS.map((label, semitone) => Object.freeze({
  label,
  semitone,
  note: NOTES[semitone % 12],
  row: label.includes('.') ? 'upper' : 'lower',
})));

export const TOP_SEMITONE = KEYS.length - 1;

const BY_LABEL = new Map(KEYS.map((key) => [key.label, key]));

export function keyByLabel(label) {
  const key = BY_LABEL.get(label);
  if (!key) throw new Error(`Unknown key: ${label}`);
  return key;
}

/** `base` is the frequency of key 1, measured when she tunes in. */
export function frequencyOf(label, base) {
  return base * 2 ** (keyByLabel(label).semitone / 12);
}

export function labelForFrequency(frequency, base) {
  if (!frequency || !base) return null;
  const exact = 12 * Math.log2(frequency / base);
  const nearest = Math.round(exact);
  if (Math.abs(exact - nearest) > SEMITONE_TOLERANCE) return null;
  return KEYS[nearest]?.label ?? null;
}

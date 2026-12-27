// Pitch detection with the YIN algorithm. It compares the signal with delayed
// copies of itself, so it copes with the Stylophone's buzzy, overtone-rich wave.
const MIN_FREQUENCY = 50;
const MAX_FREQUENCY = 3000; // key 12 is about 2637 Hz if key 1 is 880 Hz
const THRESHOLD = 0.15;

/** Loudness of the newest `count` samples. */
export function rms(samples, count = samples.length) {
  const recent = samples.subarray(samples.length - count);
  return Math.sqrt(recent.reduce((sum, x) => sum + x * x, 0) / recent.length);
}

// Normalised difference per lag: near 0 means the wave repeats at that lag.
function normalisedDifference(samples, maxLag) {
  const window = samples.length - maxLag;
  const result = new Float32Array(maxLag + 1).fill(1);
  let runningSum = 0;
  for (let lag = 1; lag <= maxLag; lag += 1) {
    let sum = 0;
    for (let i = 0; i < window; i += 1) {
      const delta = samples[i] - samples[i + lag];
      sum += delta * delta;
    }
    runningSum += sum;
    result[lag] = runningSum > 0 ? (sum * lag) / runningSum : 1;
  }
  return result;
}

function firstDip(difference, minLag) {
  for (let lag = minLag; lag < difference.length - 1; lag += 1) {
    if (difference[lag] < THRESHOLD && difference[lag] <= difference[lag + 1]) return lag;
  }
  return null;
}

// Fit a parabola through the dip to get finer than one-sample accuracy.
function refine(difference, lag) {
  const [before, at, after] = [difference[lag - 1], difference[lag], difference[lag + 1]];
  const curve = before - 2 * at + after;
  return curve === 0 ? lag : lag + (before - after) / (2 * curve);
}

/** Returns the frequency in Hz, or null when there is no clear note. */
export function detectPitch(samples, sampleRate) {
  const maxLag = Math.min(Math.ceil(sampleRate / MIN_FREQUENCY), Math.floor(samples.length / 2));
  const difference = normalisedDifference(samples, maxLag);
  const lag = firstDip(difference, Math.max(2, Math.floor(sampleRate / MAX_FREQUENCY)));
  return lag === null ? null : sampleRate / refine(difference, lag);
}

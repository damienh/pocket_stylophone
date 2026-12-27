import { LEVELS } from './levels.js';

const STORAGE_KEY = 'stylophone-progress';
const MIN_BASE = 40;
const MAX_BASE = 1000;

export const EMPTY = Object.freeze({ stars: Object.freeze({}), base: null });

const validBase = (base) => (Number.isFinite(base) && base >= MIN_BASE && base <= MAX_BASE ? base : null);

/** Reads saved text, keeping only values that make sense. */
export function parseProgress(text) {
  try {
    const data = JSON.parse(text);
    const stars = Object.fromEntries(LEVELS
      .map(({ id }) => [id, data?.stars?.[id]])
      .filter(([, count]) => [1, 2, 3].includes(count)));
    return { stars, base: validBase(data?.base) };
  } catch (error) {
    console.warn('Saved progress was unreadable, starting fresh.', error);
    return EMPTY;
  }
}

export const withStars = (progress, id, count) => ({
  ...progress,
  stars: { ...progress.stars, [id]: Math.max(count, progress.stars[id] ?? 0) },
});

export const withBase = (progress, base) => ({ ...progress, base });

export function isUnlocked(progress, id) {
  const index = LEVELS.findIndex((level) => level.id === id);
  return index === 0 || Boolean(progress.stars[LEVELS[index - 1]?.id]);
}

/** The first unfinished level, or the last one when everything is done. */
export function currentLevelId(progress) {
  return (LEVELS.find(({ id }) => !progress.stars[id]) ?? LEVELS.at(-1)).id;
}

export function loadProgress(storage) {
  try {
    return parseProgress(storage.getItem(STORAGE_KEY));
  } catch (error) {
    console.warn('Could not read saved progress.', error);
    return EMPTY;
  }
}

export function saveProgress(storage, progress) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch (error) {
    console.error('Could not save progress.', error);
  }
}

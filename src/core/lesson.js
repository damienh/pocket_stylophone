// A lesson waits for each right note. Wrong notes cost stars, never progress.
const FREE_MISSES = 1; // one slip is fine, however short the level
const THREE_STAR_MISS_RATE = 0.1;
const TWO_STAR_MISS_RATE = 0.35;

export function createLesson(phrases) {
  const notes = phrases.flatMap((phrase, phraseIndex) =>
    phrase.map((note, noteIndex) => ({ ...note, phraseIndex, noteIndex })));
  return Object.freeze({ notes, index: 0, misses: 0 });
}

export const currentNote = (lesson) => lesson.notes[lesson.index] ?? null;
export const isDone = (lesson) => lesson.index >= lesson.notes.length;

export function playNote(lesson, label) {
  if (isDone(lesson)) return { lesson, result: 'done' };
  if (label === currentNote(lesson).label) {
    return { lesson: { ...lesson, index: lesson.index + 1 }, result: 'hit' };
  }
  // The microphone can hear one long note twice, so forgive an echo.
  if (label === lesson.notes[lesson.index - 1]?.label) return { lesson, result: 'repeat' };
  return { lesson: { ...lesson, misses: lesson.misses + 1 }, result: 'miss' };
}

export function starsFor(lesson) {
  const missRate = lesson.misses / lesson.notes.length;
  if (lesson.misses <= FREE_MISSES || missRate <= THREE_STAR_MISS_RATE) return 3;
  return missRate <= TWO_STAR_MISS_RATE ? 2 : 1;
}

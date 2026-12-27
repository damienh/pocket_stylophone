import { listenForKeys } from '../audio/listen.js';
import { missHint } from '../core/hints.js';
import { createLesson, currentNote, isDone, playNote, starsFor } from '../core/lesson.js';
import { levelById, nextLevel } from '../core/levels.js';
import { isUnlocked, withStars } from '../core/progress.js';
import { el, starRow } from './dom.js';
import { createKeyboard } from './keyboard.js';
import { topBar } from './topBar.js';

const MISSES_BEFORE_TUNING_HINT = 5;
const ENCORE_DELAY_MS = 900;
const CHEERS = { 3: 'Superstar!', 2: 'Great playing!', 1: 'You did it!' };
const TUNING_HINT = 'Sounds different from before? Check vibrato is off, then go to the map and tune again.';

function chip(note, index, lesson) {
  const position = note.noteIndex;
  const start = lesson.index - (currentNote(lesson)?.noteIndex ?? 0);
  const at = start + position;
  const state = at < lesson.index ? 'played' : at === lesson.index ? 'next' : '';
  return el('li', { class: `chip ${state}`, style: `--beats:${note.beats}`, 'data-index': index }, note.label);
}

function phraseList(lesson, phraseIndex) {
  const notes = lesson.notes.filter((note) => note.phraseIndex === phraseIndex);
  return el('ol', { class: 'phrase', 'aria-label': 'Keys to play' }, notes.map((note, i) => chip(note, i, lesson)));
}

function finishCard(level, stars, { onEncore, onAgain }) {
  const next = nextLevel(level.id);
  return el('section', { class: 'finish' },
    starRow(stars, 'stars big'),
    el('h2', { tabindex: -1 }, CHEERS[stars]),
    el('p', {}, `You played ${level.title}.${stars < 3 ? ' Fewer wrong keys will win more stars.' : ''}`),
    el('div', { class: 'actions' },
      next ? el('a', { class: 'button primary', href: `#level/${next.id}` }, `Next: ${next.title}`)
        : el('a', { class: 'button primary', href: '#jam' }, 'Now make up your own tune'),
      el('button', { class: 'button', type: 'button', onclick: onAgain }, 'Play again'),
      el('button', { class: 'button', type: 'button', onclick: onEncore }, 'Hear the song')));
}

export function levelView(root, app, id) {
  const level = levelById(id);
  if (!level || !isUnlocked(app.progress(), id)) {
    app.go('map');
    return () => {};
  }

  const { synth } = app;
  let lesson = createLesson(level.phrases);
  let missesInARow = 0;
  let encoreTimer = null;

  const hint = el('p', { class: 'hint', role: 'status' }, level.tip);
  const lineCount = el('p', { class: 'line-count' });
  const stage = el('div', { class: 'stage' });
  const say = (text, tone = '') => {
    hint.className = `hint ${tone}`;
    hint.textContent = text;
  };
  const bar = topBar(app, level.title, (message) => say(message, 'bad'));
  const keyboard = createKeyboard({ synth, onPlayed: handlePlayed });
  const hearLine = el('button', { class: 'button', type: 'button', onclick: () => demo() }, 'Hear this line');
  const restart = el('button', { class: 'button', type: 'button', onclick: () => begin() }, 'Start again');
  const controls = el('div', { class: 'actions' }, hearLine, restart);

  function paint() {
    const note = currentNote(lesson);
    const lines = level.phrases.length;
    lineCount.textContent = lines > 1 ? `Line ${note.phraseIndex + 1} of ${lines}` : '';
    stage.replaceChildren(lineCount, phraseList(lesson, note.phraseIndex));
    keyboard.setTarget(note.label);
  }

  function begin() {
    clearTimeout(encoreTimer);
    synth.stop();
    lesson = createLesson(level.phrases);
    missesInARow = 0;
    controls.hidden = false;
    hint.hidden = false;
    say(level.tip);
    paint();
  }

  function playAlong(notes, onNote) {
    keyboard.setTarget(null);
    synth.playSong(notes, level.tempo, {
      onNote: (i) => { keyboard.flash(notes[i].label, 'good'); onNote(i); },
      onEnd: () => { if (!isDone(lesson)) paint(); },
    });
  }

  function demo() {
    const { phraseIndex } = currentNote(lesson);
    playAlong(level.phrases[phraseIndex], (i) => {
      stage.querySelectorAll('.chip').forEach((item, n) => item.classList.toggle('sounding', n === i));
    });
  }

  function finish() {
    const stars = starsFor(lesson);
    app.updateProgress((progress) => withStars(progress, level.id, stars));
    const encore = () => playAlong(level.phrases.flat(), () => {});
    controls.hidden = true;
    hint.hidden = true;
    keyboard.setTarget(null);
    stage.replaceChildren(finishCard(level, stars, { onEncore: encore, onAgain: begin }));
    stage.querySelector('h2').focus({ preventScroll: true });
    encoreTimer = setTimeout(encore, ENCORE_DELAY_MS);
  }

  function handleHit(label, before) {
    missesInARow = 0;
    keyboard.flash(label, 'good');
    if (isDone(lesson)) return finish();
    const newLine = currentNote(lesson).phraseIndex !== before.phraseIndex;
    say(newLine ? 'Line done! Here comes the next one.' : level.tip, newLine ? 'good' : '');
    return paint();
  }

  function handlePlayed(label) {
    if (isDone(lesson)) return;
    const before = currentNote(lesson);
    const outcome = playNote(lesson, label);
    lesson = outcome.lesson;
    if (outcome.result === 'hit') handleHit(label, before);
    if (outcome.result === 'miss') {
      missesInARow += 1;
      keyboard.flash(label, 'bad');
      const lost = missesInARow >= MISSES_BEFORE_TUNING_HINT && app.mic.isOn();
      say(lost ? TUNING_HINT : missHint(label, before.label), 'bad');
    }
    if (outcome.result !== 'hit') paint();
  }

  root.append(el('div', { class: `screen world-${level.worldId}` },
    bar.element, el('main', { class: 'lesson' }, stage, hint, controls, keyboard.element)));
  const stopListening = listenForKeys(app.mic, () => app.progress().base, {
    onPlayed: handlePlayed, onLost: () => say(TUNING_HINT, 'bad'),
  });
  begin();
  bar.checkListening();

  return () => {
    clearTimeout(encoreTimer);
    stopListening();
    bar.cleanup();
    keyboard.destroy();
    synth.stop();
  };
}

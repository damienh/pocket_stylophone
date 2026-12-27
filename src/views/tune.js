import { friendlyMicError } from '../audio/mic.js';
import { FIRST_STEP, trackTuning } from '../core/tuning.js';
import { el } from './dom.js';
import { createKeyboard } from './keyboard.js';

const METER_GAIN = 6;

const STEPS = {
  start: { title: 'Let’s tune in', text: 'Turn on your Stylophone, switch vibrato off and put it close to the computer. Then I can hear which keys you play.' },
  low: { title: 'Hold the stylus on 1', text: 'It is the first key on the left. Keep it there until I say so.', key: '1' },
  high: { title: 'Now hold it on 12', text: 'All the way over on the right.', key: '12' },
  done: { title: 'Tuned in!', text: 'I can hear every key now. If you move the octave or tuning control, come back and tune again.' },
};

const PROBLEMS = {
  tooLow: 'I need a higher note. Slide all the way right to 12. Already on 12? Then hold 1 again.',
  mismatch: 'Those two keys did not match up. Check vibrato is off, then hold 1 again.',
  unsteady: 'I can hear a sound, but it keeps wobbling. Check vibrato is off, move closer and hold one key still.',
};

export function tuneView(root, app, nextRoute) {
  const destination = nextRoute ? `#level/${nextRoute}` : '#map';
  let step = 'start';
  let tuning = FIRST_STEP;

  const title = el('h1', {});
  const text = el('p', { class: 'lead', role: 'status' });
  const level = el('div', { class: 'meter-fill' });
  const meter = el('div', { class: 'meter', 'aria-hidden': 'true' }, level);
  const start = el('button', { class: 'button primary', type: 'button', onclick: begin }, 'Start listening');
  const skip = el('button', { class: 'button', type: 'button', onclick: skipTuning }, 'Tap the screen instead');
  const carryOn = el('a', { class: 'button primary', href: destination }, nextRoute ? 'Start playing' : 'Back to the map');
  const keyboard = createKeyboard({ synth: app.synth, onPlayed: () => {} });

  function show(name, message = STEPS[name].text) {
    step = name;
    title.textContent = STEPS[name].title;
    text.textContent = message;
    keyboard.setTarget(STEPS[name].key ?? null);
    start.hidden = name !== 'start';
    skip.hidden = name === 'done';
    carryOn.hidden = name !== 'done';
    meter.hidden = !STEPS[name].key;
  }

  async function begin() {
    start.disabled = true;
    try {
      await app.mic.start();
      show('low');
    } catch (error) {
      console.error('Microphone failed to start.', error);
      show('start', friendlyMicError(error));
    } finally {
      start.disabled = false;
    }
  }

  function skipTuning() {
    app.skipTuning();
    window.location.hash = destination;
  }

  function handleEvent(event) {
    if (event === 'low') return show('high');
    if (event === 'mismatch') return show('low', PROBLEMS.mismatch);
    if (event === 'done') {
      app.finishTuning(tuning.base);
      return show('done');
    }
    text.textContent = PROBLEMS[event];
    return undefined;
  }

  const stopFrames = app.mic.onFrame((frame) => {
    if (!STEPS[step].key) return;
    level.style.transform = `scaleX(${Math.min(1, frame.rms * METER_GAIN)})`;
    const next = trackTuning(tuning, frame);
    tuning = next.state;
    if (next.event) handleEvent(next.event);
  });

  root.append(el('div', { class: 'screen world-show' },
    el('header', { class: 'top-bar' }, el('a', { class: 'back', href: '#map' }, 'Map')),
    el('main', { class: 'lesson' }, el('div', { class: 'stage' }, title, text, meter),
      el('div', { class: 'actions' }, start, carryOn, skip), keyboard.element)));
  show('start');

  return () => {
    stopFrames();
    keyboard.destroy();
    app.synth.stop();
  };
}

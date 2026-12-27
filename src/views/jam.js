import { listenForKeys } from '../audio/listen.js';
import { el } from './dom.js';
import { createKeyboard } from './keyboard.js';
import { topBar } from './topBar.js';

const TRAIL_LENGTH = 14;
const INVITE = 'Play anything. Your keys get written down here so you can play your tune again.';

export function jamView(root, app) {
  let trail = [];
  const message = el('p', { class: 'hint', role: 'status' }, INVITE);
  const list = el('ol', { class: 'phrase', 'aria-label': 'Keys you played' });
  const bar = topBar(app, 'Free play', (problem) => { message.textContent = problem; });
  const paint = () => list.replaceChildren(...trail.map((label) => el('li', { class: 'chip', style: '--beats:1' }, label)));
  const add = (label) => {
    trail = [...trail, label].slice(-TRAIL_LENGTH);
    keyboard.flash(label, 'good');
    paint();
  };
  const keyboard = createKeyboard({ synth: app.synth, onPlayed: add });
  const clear = el('button', { class: 'button', type: 'button', onclick: () => { trail = []; paint(); } }, 'Clear');

  root.append(el('div', { class: 'screen world-tunes' }, bar.element,
    el('main', { class: 'lesson' }, el('div', { class: 'stage' }, list), message,
      el('div', { class: 'actions' }, clear), keyboard.element)));
  const stopListening = listenForKeys(app.mic, () => app.progress().base, {
    onPlayed: add,
    onLost: () => { message.textContent = 'I can hear you, but the notes do not match. Go to the map and tune again.'; },
  });
  return () => {
    stopListening();
    bar.cleanup();
    keyboard.destroy();
    app.synth.stop();
  };
}

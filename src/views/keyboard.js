// A drawing of the S-1: grille, badge, and one silver plate split into keys.
import { KEYS, keyByLabel } from '../core/keys.js';
import { stylusShape, svg } from './dom.js';

const KEY_WIDTH = 80;
const PLATE = { x: 60, y: 176, height: 210 };
const UPPER = { width: 52, height: 112, chamfer: 14 };
const VIEW = { width: 1080, height: 446 };
const TAP_MS = 260;
const FLASH_MS = 320;

const column = (label) => Math.floor(Number(label)) - 1;

function centreOf({ label, row }) {
  const upper = row === 'upper';
  return {
    x: PLATE.x + (column(label) + (upper ? 1 : 0.5)) * KEY_WIDTH,
    y: PLATE.y + (upper ? UPPER.height * 0.6 : PLATE.height * 0.8),
  };
}

function outline(key) {
  const { x } = centreOf(key);
  if (key.row === 'lower') {
    return `M${x - KEY_WIDTH / 2} ${PLATE.y}h${KEY_WIDTH}v${PLATE.height}h${-KEY_WIDTH}z`;
  }
  const { width, height, chamfer: c } = UPPER;
  return `M${x - width / 2} ${PLATE.y}h${width}v${height - c}l${-c} ${c}h${2 * c - width}l${-c} ${-c}z`;
}

function drawKey(key) {
  const { x } = centreOf(key);
  const upper = key.row === 'upper';
  return svg('g', {
    class: `key ${key.row}`, 'data-label': key.label, tabindex: 0, role: 'button',
    'aria-label': `Key ${key.label}, note ${key.note}`,
  },
  svg('path', { d: outline(key) }),
  svg('text', { x, y: upper ? PLATE.y - 12 : PLATE.y + PLATE.height + 34, class: 'key-label' }, key.label));
}

function drawBody() {
  return [
    svg('defs', {}, svg('pattern', { id: 'weave', width: 10, height: 10, patternUnits: 'userSpaceOnUse' },
      svg('rect', { width: 10, height: 10, fill: '#8d9090' }),
      svg('path', { d: 'M0 0h5v5h-5zM5 5h5v5h-5z', fill: '#c9cccc' }))),
    svg('rect', { width: VIEW.width, height: VIEW.height, rx: 34, class: 'body' }),
    svg('rect', { x: 34, y: 28, width: 1012, height: 98, rx: 12, fill: 'url(#weave)' }),
    svg('rect', { x: 380, y: 50, width: 320, height: 54, rx: 8, class: 'badge' }),
    svg('text', { x: 540, y: 87, class: 'badge-text' }, 'Stylophone'),
  ];
}

export function createKeyboard({ synth, onPlayed }) {
  const ordered = [...KEYS].sort((a, b) => (a.row === b.row ? 0 : a.row === 'lower' ? -1 : 1));
  const shapes = new Map(ordered.map((key) => [key.label, drawKey(key)]));
  const stylus = stylusShape('stylus hidden');
  const element = svg('svg', {
    viewBox: `0 0 ${VIEW.width} ${VIEW.height}`, class: 'keyboard', role: 'group', 'aria-label': 'Stylophone keys',
  }, drawBody(), [...shapes.values()], stylus);
  let pressed = null;

  function press(label) {
    pressed = label;
    synth.press(label);
    onPlayed(label);
  }

  const labelAt = ({ clientX, clientY }) => {
    const hit = document.elementFromPoint(clientX, clientY)?.closest('[data-label]');
    return hit && element.contains(hit) ? hit.dataset.label : null;
  };

  function release() {
    if (pressed === null) return;
    pressed = null;
    synth.stop();
  }

  element.addEventListener('pointerdown', (event) => {
    const label = labelAt(event);
    if (label) press(label);
  });
  element.addEventListener('pointermove', (event) => {
    if (pressed === null) return;
    const label = labelAt(event);
    if (label && label !== pressed) press(label);
  });
  element.addEventListener('keydown', (event) => {
    const label = event.target.closest('[data-label]')?.dataset.label;
    if (!label || event.repeat || !['Enter', ' '].includes(event.key)) return;
    event.preventDefault();
    press(label);
    setTimeout(release, TAP_MS);
  });
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);

  return {
    element,
    /** Glows on one key and rests the stylus there. Pass null to clear. */
    setTarget(label) {
      shapes.forEach((shape, name) => shape.classList.toggle('target', name === label));
      stylus.classList.toggle('hidden', label === null);
      if (label === null) return;
      const { x, y } = centreOf(keyByLabel(label));
      stylus.style.transform = `translate(${x}px, ${y}px)`;
    },
    flash(label, kind) {
      const shape = shapes.get(label);
      shape.classList.add(kind);
      setTimeout(() => shape.classList.remove(kind), FLASH_MS);
    },
    destroy() {
      release();
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
    },
  };
}

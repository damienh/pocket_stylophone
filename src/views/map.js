import { WORLDS, LEVELS } from '../core/levels.js';
import { currentLevelId, isUnlocked } from '../core/progress.js';
import { el, starRow, stylusShape, svg } from './dom.js';

const WORLD_HEIGHT = 360;
const NODE_Y = 212;
const WAVE = 24;
const EDGE = 12; // percent
const NODE_RADIUS = 42;

// Worlds run left to right, then right to left, so the cable snakes down.
function nodePositions() {
  return WORLDS.flatMap((world, worldIndex) => world.levels.map((level, i) => {
    const share = i / (world.levels.length - 1);
    const across = worldIndex % 2 === 0 ? share : 1 - share;
    return {
      level,
      x: EDGE + across * (100 - 2 * EDGE),
      y: worldIndex * WORLD_HEIGHT + NODE_Y + (i % 2 === 0 ? -WAVE : WAVE),
    };
  }));
}

function curve(from, to) {
  if (Math.abs(from.x - to.x) < 1) {
    const bulge = from.x > 50 ? 9 : -9;
    return `C${from.x + bulge} ${from.y + 60} ${to.x + bulge} ${to.y - 60} ${to.x} ${to.y}`;
  }
  const middle = (from.x + to.x) / 2;
  return `C${middle} ${from.y} ${middle} ${to.y} ${to.x} ${to.y}`;
}

function cablePath(points) {
  return points.slice(1).reduce((path, point, i) => path + curve(points[i], point),
    `M${points[0].x} ${points[0].y}`);
}

function cable(positions, currentIndex) {
  const points = [{ x: EDGE, y: 0 }, ...positions];
  const line = (from, to, name) => svg('path', { d: cablePath(points.slice(from, to)), class: name });
  return svg('svg', {
    class: 'cable', viewBox: `0 0 100 ${WORLDS.length * WORLD_HEIGHT}`, preserveAspectRatio: 'none', 'aria-hidden': 'true',
  },
  currentIndex + 2 < points.length ? line(currentIndex + 1, points.length, 'ahead') : null,
  line(0, currentIndex + 2, 'travelled'));
}

function node({ level, x, y }, index, progress, currentId) {
  const open = isUnlocked(progress, level.id);
  const current = level.id === currentId;
  const stars = progress.stars[level.id];
  const classes = ['node', level.mario && 'mario', current && 'current', !open && 'locked', stars && 'done'];
  const pen = current && !stars ? svg('svg', { class: 'resting-pen', viewBox: '-20 -150 120 160', 'aria-hidden': 'true' }, stylusShape()) : null;
  const props = { class: classes.filter(Boolean).join(' '), style: `left:${x}%; top:${y - NODE_RADIUS}px` };
  const inside = [
    el('span', { class: 'disc', 'aria-hidden': 'true' }, String(index + 1)), pen,
    el('span', { class: 'node-title' }, level.title),
    stars ? starRow(stars) : null,
  ];
  if (open) return el('a', { ...props, href: `#level/${level.id}` }, inside);
  return el('span', { ...props, role: 'img', 'aria-label': `${level.title}, locked` }, inside);
}

function hero(app, progress) {
  const total = Object.values(progress.stars).reduce((sum, count) => sum + count, 0);
  const allDone = LEVELS.every(({ id }) => progress.stars[id]);
  const mainLabel = allDone ? 'Play the show' : total > 0 ? 'Keep going' : 'Start';
  return el('header', { class: 'hero' },
    el('div', {},
      el('h1', {}, 'Stylophone Quest'),
      el('p', {}, 'Follow the cable from your first note to the whole Mario theme.'),
      el('p', { class: 'star-total' }, `${total} of ${LEVELS.length * 3} stars`)),
    el('nav', { class: 'hero-actions', 'aria-label': 'Main' },
      el('a', { class: 'button primary', href: `#level/${currentLevelId(progress)}` }, mainLabel),
      el('a', { class: 'button', href: '#jam' }, 'Free play'),
      el('a', { class: 'button', href: '#tune' }, progress.base ? 'Tune again' : 'Tune in')));
}

export function mapView(root, app) {
  const progress = app.progress();
  const currentId = currentLevelId(progress);
  const positions = nodePositions();
  const currentIndex = positions.findIndex(({ level }) => level.id === currentId);
  const bands = WORLDS.map((world, i) => el('section', {
    class: `world world-${world.id} ${i % 2 === 0 ? 'title-right' : ''}`, style: `height:${WORLD_HEIGHT}px`,
  }, el('h2', {}, world.name), el('p', {}, world.blurb)));
  root.append(hero(app, progress), el('main', { class: 'map' }, bands, cable(positions, currentIndex),
    positions.map((position, i) => node(position, i, progress, currentId))));
  if (currentIndex >= WORLDS[0].levels.length) {
    root.querySelector('.node.current').scrollIntoView({ block: 'center' });
  }
  return () => {};
}

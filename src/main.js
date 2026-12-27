import { createMic } from './audio/mic.js';
import { createSynth } from './audio/synth.js';
import { isUnlocked, loadProgress, saveProgress, withBase } from './core/progress.js';
import { levelById } from './core/levels.js';
import { jamView } from './views/jam.js';
import { levelView } from './views/level.js';
import { mapView } from './views/map.js';
import { tuneView } from './views/tune.js';

const VIEWS = { map: mapView, level: levelView, tune: tuneView, jam: jamView };

let progress = loadProgress(window.localStorage);
let tuningSkipped = false;
let cleanup = () => {};

const synth = createSynth(() => progress.base);
const app = {
  synth,
  mic: createMic(() => synth.isSounding()),
  progress: () => progress,
  updateProgress(change) {
    progress = change(progress);
    saveProgress(window.localStorage, progress);
  },
  finishTuning(base) {
    tuningSkipped = false;
    app.updateProgress((current) => withBase(current, base));
  },
  skipTuning() { tuningSkipped = true; },
  wantsMic: () => Boolean(progress.base) && !tuningSkipped,
  go(route) { window.location.replace(`#${route}`); },
};

function showRoute() {
  const [name, param] = window.location.hash.slice(1).split('/');
  const playable = name === 'level' && levelById(param) && isUnlocked(progress, param);
  if (playable && !progress.base && !tuningSkipped) {
    app.go(`tune/${param}`);
    return;
  }
  cleanup();
  const root = document.getElementById('app');
  root.replaceChildren();
  window.scrollTo(0, 0);
  cleanup = (VIEWS[name] ?? mapView)(root, app, param);
}

// Opening a level is a click, so it is a good moment to start listening again.
document.addEventListener('click', (event) => {
  const opensLevel = event.target.closest?.('a[href^="#level/"]');
  if (!opensLevel || !app.wantsMic()) return;
  app.mic.start().catch((error) => console.warn('Microphone is off.', error));
});

window.addEventListener('hashchange', showRoute);
showRoute();

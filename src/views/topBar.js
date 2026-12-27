import { friendlyMicError } from '../audio/mic.js';
import { el } from './dom.js';

const LISTENING_OFF = 'I am not listening yet. Click “Turn on listening” at the top, or tap the keys on the screen.';

function earButton(app, onProblem) {
  const button = el('button', { class: 'ear', type: 'button' });
  const paint = () => {
    const on = app.mic.isOn();
    button.classList.toggle('on', on);
    button.textContent = on ? 'Listening' : 'Turn on listening';
    button.setAttribute('aria-pressed', String(on));
  };
  button.addEventListener('click', async () => {
    if (app.mic.isOn()) return app.mic.stop();
    if (!app.progress().base) return app.go('tune');
    try {
      await app.mic.start();
    } catch (error) {
      console.error('Microphone failed to start.', error);
    }
    return undefined;
  });
  paint();
  const cleanup = app.mic.onChange(() => {
    paint();
    if (app.mic.status() === 'failed') onProblem(friendlyMicError(app.mic.problem()));
  });
  return { button, cleanup };
}

export function topBar(app, title, onProblem) {
  const ear = earButton(app, onProblem);
  return {
    element: el('header', { class: 'top-bar' },
      el('a', { class: 'back', href: '#map' }, 'Map'), el('h1', {}, title), ear.button),
    cleanup: ear.cleanup,
    /** Explains a silent microphone, if she was expecting it to be on. */
    checkListening() {
      const status = app.mic.status();
      if (!app.wantsMic() || status === 'on' || status === 'starting') return;
      onProblem(status === 'failed' ? friendlyMicError(app.mic.problem()) : LISTENING_OFF);
    },
  };
}

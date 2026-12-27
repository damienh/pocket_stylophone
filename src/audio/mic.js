// Listens to the microphone and reports loudness and pitch for each frame.
// Audio is only analysed in memory: nothing is recorded or sent anywhere.
import { audioContext } from './context.js';
import { detectPitch, rms } from '../core/pitch.js';
import { MIN_RMS } from '../core/noteTracker.js';

const BUFFER_SIZE = 2048;
const HIGH_RATE = 50000;
const LOUDNESS_SAMPLES = 512;

// Call clean-up filters treat a steady buzz as noise and would remove it.
const RAW_AUDIO = { echoCancellation: false, noiseSuppression: false, autoGainControl: false };

const MESSAGES = {
  NotAllowedError: 'The browser is not allowed to use the microphone. Ask a grown-up to click the icon beside the web address and allow it.',
  NotFoundError: 'I could not find a microphone on this computer.',
  NotReadableError: 'Another app is using the microphone. Close it and try again.',
};

export function friendlyMicError(error) {
  return MESSAGES[error?.name] ?? 'The microphone did not start. Try again, or tap the keys on the screen.';
}

export function createMic(isMuted) {
  const listeners = new Set();
  const watchers = new Set();
  let running = null;
  let starting = null;
  let problem = null;

  const announce = () => watchers.forEach((watch) => watch(running !== null));

  function readFrame({ analyser, samples, context }) {
    analyser.getFloatTimeDomainData(samples);
    const loudness = rms(samples, LOUDNESS_SAMPLES);
    const frequency = loudness >= MIN_RMS ? detectPitch(samples, context.sampleRate) : null;
    return { rms: loudness, frequency };
  }

  function loop(time) {
    if (!running) return;
    const frame = isMuted() ? { rms: 0, frequency: null } : readFrame(running);
    listeners.forEach((listen) => listen({ ...frame, time }));
    requestAnimationFrame(loop);
  }

  function status() {
    if (running) return 'on';
    if (starting) return 'starting';
    return problem ? 'failed' : 'off';
  }

  function stop() {
    running?.stream.getTracks().forEach((track) => track.stop());
    running?.source.disconnect();
    running = null;
    announce();
  }

  async function open() {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: RAW_AUDIO });
    const context = audioContext();
    const fftSize = context.sampleRate > HIGH_RATE ? BUFFER_SIZE * 2 : BUFFER_SIZE;
    const analyser = new AnalyserNode(context, { fftSize });
    const source = context.createMediaStreamSource(stream);
    source.connect(analyser);
    stream.getAudioTracks()[0].addEventListener('ended', stop);
    running = { stream, source, analyser, context, samples: new Float32Array(fftSize) };
    requestAnimationFrame(loop);
  }

  async function openAndAnnounce() {
    try {
      await open();
    } catch (error) {
      problem = error;
      throw error;
    } finally {
      starting = null;
      announce();
    }
  }

  /** Clicks that arrive while the browser is still asking share one request. */
  async function start() {
    if (running) return;
    if (!starting) {
      problem = null;
      starting = openAndAnnounce();
      announce();
    }
    await starting;
  }

  const subscribe = (set) => (fn) => {
    set.add(fn);
    return () => set.delete(fn);
  };

  return {
    start, stop, isOn: () => running !== null, status, problem: () => problem, onFrame: subscribe(listeners), onChange: subscribe(watchers),
  };
}

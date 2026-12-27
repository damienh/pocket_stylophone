// The app's own buzzy Stylophone voice, tuned to match her real one.
import { audioContext } from './context.js';
import { frequencyOf } from '../core/keys.js';

const DEFAULT_BASE = 220;
const VOLUME = 0.13;
const FADE_SECONDS = 0.012;
const BRIGHTNESS_HZ = 2600;
const SOUNDING_SHARE = 0.86; // the rest of each beat is a gap between notes
const ROOM_ECHO_MS = 180;

export function createSynth(getBase) {
  let voice = null;
  let quietAt = 0;
  let songTimer = null;

  function silence() {
    if (!voice) return;
    const { context, oscillator, gain } = voice;
    gain.gain.setTargetAtTime(0, context.currentTime, FADE_SECONDS);
    oscillator.stop(context.currentTime + FADE_SECONDS * 8);
    voice = null;
    quietAt = performance.now() + ROOM_ECHO_MS;
  }

  function sound(label) {
    silence();
    const context = audioContext();
    const oscillator = new OscillatorNode(context, {
      type: 'square', frequency: frequencyOf(label, getBase() ?? DEFAULT_BASE),
    });
    const filter = new BiquadFilterNode(context, { type: 'lowpass', frequency: BRIGHTNESS_HZ });
    const gain = new GainNode(context, { gain: 0 });
    gain.gain.setTargetAtTime(VOLUME, context.currentTime, FADE_SECONDS);
    oscillator.connect(filter).connect(gain).connect(context.destination);
    oscillator.start();
    voice = { context, oscillator, gain };
  }

  function stop() {
    clearTimeout(songTimer);
    songTimer = null;
    silence();
  }

  /** Plays notes in order. `onNote(index)` fires as each one starts. */
  function playSong(notes, tempo, { onNote, onEnd }) {
    stop();
    const step = (index) => {
      if (index >= notes.length) {
        stop();
        onEnd();
        return;
      }
      const length = (notes[index].beats * 60000) / tempo;
      sound(notes[index].label);
      onNote(index);
      songTimer = setTimeout(() => {
        silence();
        songTimer = setTimeout(() => step(index + 1), length * (1 - SOUNDING_SHARE));
      }, length * SOUNDING_SHARE);
    };
    step(0);
  }

  return {
    press(label) { stop(); sound(label); },
    playSong,
    stop,
    /** True while the app itself makes sound, so the mic can ignore it. */
    isSounding: () => songTimer !== null || voice !== null || performance.now() < quietAt,
  };
}

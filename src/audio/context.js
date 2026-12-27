let context = null;

/** One shared AudioContext. Browsers only let it start after a click. */
export function audioContext() {
  context ??= new AudioContext();
  if (context.state === 'suspended') {
    context.resume().catch((error) => console.warn('Audio could not start yet.', error));
  }
  return context;
}

/* Wake-up signal: the hero typography/UI entrance waits for the Cybernetic
   Eye to begin opening, so the awakening is the unmistakable first moment.
   A fallback fires if WebGL is unavailable or slow to initialise. */

let awake = false;
const listeners = new Set();

export function emitEyeWake() {
  if (awake) return;
  awake = true;
  listeners.forEach((fn) => fn());
  listeners.clear();
}

export function onEyeWake(fn) {
  if (awake) {
    fn();
    return () => {};
  }
  listeners.add(fn);
  return () => listeners.delete(fn);
}

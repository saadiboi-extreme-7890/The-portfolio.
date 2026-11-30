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

/* Opening spotlight: right after waking, the eye stares at the Guide button
   until the visitor clicks it (or scrolls / steps away). A plain object the
   engine reads each frame; listeners fire only when the state changes.
   'released' is final, so a visitor who leaves early never gets locked. */
export const guideSpotlight = { state: 'idle', x: 0, y: 0 }; // 'idle' | 'active' | 'released'
const spotListeners = new Set();

function setSpotlight(state) {
  if (guideSpotlight.state === state || guideSpotlight.state === 'released') return;
  guideSpotlight.state = state;
  spotListeners.forEach((fn) => fn(state));
}
export const activateGuideSpotlight = () => setSpotlight('active');
export const releaseGuideSpotlight = () => setSpotlight('released');

/** Aim at an element's centre, in the engine's -1…1 pointer space (y up). */
export function setGuideTarget(el) {
  const r = el.getBoundingClientRect();
  guideSpotlight.x = ((r.left + r.width / 2) / window.innerWidth) * 2 - 1;
  guideSpotlight.y = -(((r.top + r.height / 2) / window.innerHeight) * 2 - 1);
}

export function onGuideSpotlight(fn) {
  spotListeners.add(fn);
  return () => spotListeners.delete(fn);
}

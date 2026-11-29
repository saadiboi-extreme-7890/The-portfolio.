import { cancelFrame, frame } from 'framer-motion';

/* ═══════════════════════════════════════════════════════════════════════════
   Master frame loop — rides Framer Motion's own frame scheduler, so the site
   has ONE requestAnimationFrame: Lenis, the Cybernetic Eye, cursor springs and
   every Framer transition all run in the same browser frame.
   Lenis (priority -100) runs first so every later subscriber (scroll-linked
   motion values, the eye render) sees this frame's scroll position.
   ═══════════════════════════════════════════════════════════════════════════ */

const subscribers = [];
let running = false;

/** Per-frame shared state written early in the frame (Lenis runs first). */
export const frameState = {
  scrollVelocity: 0, // Lenis velocity (px / frame); the eye freezes redraws while |v| > 0.15
};

function run({ timestamp }) {
  for (let i = 0; i < subscribers.length; i++) subscribers[i].fn(timestamp);
}

/** Register a per-frame callback. Lower priority runs earlier. Returns an unsubscribe fn. */
export function addFrame(fn, priority = 0) {
  const entry = { fn, priority };
  subscribers.push(entry);
  subscribers.sort((a, b) => a.priority - b.priority);
  if (!running) {
    frame.update(run, true); // keepAlive: re-run every frame until cancelled
    running = true;
  }
  return () => {
    const i = subscribers.indexOf(entry);
    if (i !== -1) subscribers.splice(i, 1);
    if (subscribers.length === 0 && running) {
      cancelFrame(run);
      running = false;
    }
  };
}

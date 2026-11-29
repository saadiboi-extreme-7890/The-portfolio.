/* ═══════════════════════════════════════════════════════════════════════════
   Master frame loop — the ONE requestAnimationFrame on the site.
   Lenis (priority -100) runs first so every later subscriber (scroll-linked
   motion values, the Cybernetic Eye render) sees this frame's scroll position.
   ═══════════════════════════════════════════════════════════════════════════ */

const subscribers = [];

/** Per-frame shared state written early in the frame (Lenis runs first). */
export const frameState = {
  scrollVelocity: 0, // Lenis velocity (px / frame); the eye freezes redraws while |v| > 0.15
};
let rafId = 0;

function loop(time) {
  for (let i = 0; i < subscribers.length; i++) subscribers[i].fn(time);
  rafId = requestAnimationFrame(loop);
}

/** Register a per-frame callback. Lower priority runs earlier. Returns an unsubscribe fn. */
export function addFrame(fn, priority = 0) {
  const entry = { fn, priority };
  subscribers.push(entry);
  subscribers.sort((a, b) => a.priority - b.priority);
  if (!rafId) rafId = requestAnimationFrame(loop);
  return () => {
    const i = subscribers.indexOf(entry);
    if (i !== -1) subscribers.splice(i, 1);
    if (subscribers.length === 0 && rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  };
}

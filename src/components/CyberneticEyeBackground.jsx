import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue } from 'framer-motion';
import { addFrame } from '../lib/frameLoop';
import { lenisRef, useSmoothScroll } from '../lib/scroll';
import { emitEyeWake } from '../lib/eyeSignal';

const WAKE_FALLBACK_MS = 2600;

/**
 * Persistent full-viewport V2 Cybernetic Eye, mounted once at the app root
 * behind every section (fixed, z-0, pointer-events none).
 * - Engine is created after first paint so procedural texture generation
 *   never blocks the initial page render.
 * - Rendered from the master frame loop; pauses itself while the tab is hidden.
 * - A radial legibility veil deepens as you leave the hero (MotionValues only).
 */
export default function CyberneticEyeBackground() {
  const mountRef = useRef(null);
  const { progress } = useSmoothScroll();
  const depth = useMotionValue(0); // 0 at hero → 1 one viewport down
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;
    let engine = null;
    let removeFrame = null;
    let cancelled = false;

    const fallback = window.setTimeout(emitEyeWake, WAKE_FALLBACK_MS);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouch = window.matchMedia('(pointer: coarse)').matches;

    const boot = async () => {
      try {
        const { createEyeEngine } = await import('./eye/eyeEngine');
        if (cancelled) return;
        engine = createEyeEngine(mount, { reducedMotion, isTouch, onWake: emitEyeWake });
        removeFrame = addFrame((time) => {
          const lenis = lenisRef.current;
          const y = lenis ? lenis.scroll : window.scrollY;
          depth.set(Math.min(1, Math.max(0, y / window.innerHeight)));
          engine.setScroll(progress ? progress.get() : 0);
          engine.tick(time);
        }, 10);
      } catch (err) {
        console.warn('Cybernetic Eye unavailable, using static backdrop.', err);
        setFailed(true);
        emitEyeWake();
      }
    };

    // Let the first frame of the page paint before the heavy build
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(boot, { timeout: 400 })
      : window.setTimeout(boot, 60);

    return () => {
      cancelled = true;
      window.clearTimeout(fallback);
      if (window.cancelIdleCallback && window.requestIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
      removeFrame?.();
      engine?.dispose();
    };
  }, [depth, progress]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 h-[100vh] w-[100vw] bg-[#030305]">
      <div ref={mountRef} className="absolute inset-0" />
      {failed && (
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,rgba(224,64,251,0.28),rgba(138,63,252,0.12)_30%,transparent_60%)]" />
      )}
      {/* Legibility veil — whisper-light at the hero… */}
      <div className="absolute inset-0 bg-[rgba(4,4,8,0.10)]" />
      {/* …deepening around the edges on lower sections, clearer in the centre */}
      <motion.div
        style={{ opacity: depth }}
        className="absolute inset-0 bg-[radial-gradient(ellipse_75%_70%_at_50%_50%,rgba(4,4,8,0.06)_0%,rgba(4,4,8,0.22)_55%,rgba(4,4,8,0.36)_100%)]"
      />
    </div>
  );
}

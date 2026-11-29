import { useEffect, useMemo } from 'react';
import Lenis from 'lenis';
import { useMotionValue } from 'framer-motion';
import { ScrollContext, registerLenis, scrollToSection } from '../lib/scroll';
import { addFrame, frameState } from '../lib/frameLoop';

/**
 * Owns the ONE app-wide Lenis instance (mount-only, destroyed on unmount),
 * driven by the master frame loop. Exposes:
 *   progress         MotionValue 0→1 of the whole page, written every frame
 *                    (no React state on scroll — ring, veil and eye read it)
 *   scrollToSection  the unified jump controller
 */
export default function SmoothScrollProvider({ children }) {
  const progress = useMotionValue(0);

  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.1, // crisp, responsive buttery glide
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.5,
      syncTouch: false,
      autoRaf: false, // driven by the master frame loop below
    });
    registerLenis(lenis);

    const remove = addFrame((time) => {
      lenis.raf(time);
      frameState.scrollVelocity = lenis.velocity;
      const p = lenis.progress;
      if (Number.isFinite(p) && p !== progress.get()) progress.set(p);
    }, -100);

    return () => {
      remove();
      lenis.destroy();
      registerLenis(null);
    };
  }, [progress]);

  const value = useMemo(() => ({ progress, scrollToSection }), [progress]);
  return <ScrollContext.Provider value={value}>{children}</ScrollContext.Provider>;
}

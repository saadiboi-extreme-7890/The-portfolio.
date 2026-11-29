import { createContext, useContext } from 'react';

/* ═══════════════════════════════════════════════════════════════════════════
   Unified jump controller.
   The single Lenis instance lives in <SmoothScrollProvider/> and registers
   itself here. EVERY navigation action — guider map jumps, ↑/↓ steps, quick
   tour stops, keyboard shortcuts, left rail, menu, hero CTAs, Say Hi, back to
   top — calls scrollToSection(). No native scrollIntoView / window.scrollTo.
   ═══════════════════════════════════════════════════════════════════════════ */

export const lenisRef = { current: null };
export const ScrollContext = createContext({ progress: null, scrollToSection: () => {} });
export const useSmoothScroll = () => useContext(ScrollContext);

export const JUMP_DURATION = 1.05; // seconds — crisp, fluid, zero snap
export const HEADER_OFFSET = -92; // breathing room below the top-center guider

// Expo-out: fast departure, long soft settle
export const easeOutExpo = (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t));

let lockCount = 0;

export function registerLenis(instance) {
  lenisRef.current = instance;
}

export function scrollToSection(sectionId) {
  const lenis = lenisRef.current;
  if (!lenis) return;
  const top = sectionId === 'home' || sectionId === 'top';
  const target = top ? 0 : document.getElementById(sectionId);
  if (!target && target !== 0) return;
  lenis.scrollTo(target, {
    offset: top ? 0 : HEADER_OFFSET,
    duration: JUMP_DURATION,
    easing: easeOutExpo,
    immediate: false,
    force: true,
  });
}

// Reference-counted scroll lock (menu + drawer can both request it)
export function lockScroll() {
  lockCount += 1;
  if (lockCount === 1) {
    lenisRef.current?.stop();
    const gap = window.innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.overflow = 'hidden';
    if (gap > 0) document.documentElement.style.paddingRight = `${gap}px`;
  }
}

export function unlockScroll() {
  lockCount = Math.max(0, lockCount - 1);
  if (lockCount === 0) {
    document.documentElement.style.overflow = '';
    document.documentElement.style.paddingRight = '';
    lenisRef.current?.start();
  }
}

import { forwardRef, useCallback, useEffect, useRef } from 'react';
import { cancelFrame, frame } from 'framer-motion';
import { cn } from '../lib/utils';
import { lenisRef } from '../lib/scroll';

const LERP = 0.16; // sheen follow weight — lower = silkier / heavier

/**
 * Apple iOS 26 Liquid Glass surface.
 * Layers behind the content: optical blur (.lg-refract) → crystal fill & inner depth (.lg-tint) → blown-glass rim
 * (::before) → damped cursor-tracking crystal sheen (.glass-wash / .glass-spot).
 *
 * Props
 *   refract   marks stationary chrome (guider, hero glass): skips the
 *             layout/style containment used on scrolling cards
 *   dense     slightly deeper legibility tint for text-heavy surfaces
 *   spotlight cursor-reactive sheen (default true)
 */
const GlassPanel = forwardRef(function GlassPanel(
  { as: Tag = 'div', refract = false, dense = false, spotlight = true, className, children, onPointerMove, onPointerEnter, onPointerLeave, ...rest },
  forwardedRef
) {
  const localRef = useRef(null);
  const state = useRef({ tx: 0, ty: 0, x: 0, y: 0, tg: 0, g: 0, active: false, primed: false });

  const setRefs = useCallback(
    (node) => {
      localRef.current = node;
      if (typeof forwardedRef === 'function') forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    },
    [forwardedRef]
  );

  const step = useCallback(() => {
    const s = state.current;
    const el = localRef.current;
    if (!el) {
      s.active = false;
      return;
    }
    s.x += (s.tx - s.x) * LERP;
    s.y += (s.ty - s.y) * LERP;
    s.g += (s.tg - s.g) * 0.12;
    el.style.setProperty('--mouse-x', `${s.x.toFixed(1)}px`);
    el.style.setProperty('--mouse-y', `${s.y.toFixed(1)}px`);
    el.style.setProperty('--glow', s.g.toFixed(3));
    const settled = Math.abs(s.tx - s.x) < 0.3 && Math.abs(s.ty - s.y) < 0.3 && Math.abs(s.tg - s.g) < 0.004;
    // same shared frame as Lenis + the eye (no private requestAnimationFrame)
    if (settled) s.active = false;
    else frame.update(step);
  }, []);

  const kick = useCallback(() => {
    if (!state.current.active) {
      state.current.active = true;
      frame.update(step);
    }
  }, [step]);

  useEffect(() => () => cancelFrame(step), [step]);

  // Cards gliding under a resting cursor fire pointer events mid-scroll;
  // the sheen only wakes for real pointer movement.
  const scrolling = () => Boolean(lenisRef.current?.isScrolling);

  const setTarget = (e) => {
    const el = localRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const s = state.current;
    s.tx = e.clientX - r.left;
    s.ty = e.clientY - r.top;
    if (!s.primed) {
      s.x = s.tx;
      s.y = s.ty;
      s.primed = true;
    }
  };

  const handleEnter = (e) => {
    if (spotlight && !scrolling()) {
      setTarget(e);
      state.current.tg = 1;
      kick();
    }
    onPointerEnter?.(e);
  };
  const handleMove = (e) => {
    if (spotlight && !scrolling()) {
      setTarget(e);
      state.current.tg = 1;
      kick();
    }
    onPointerMove?.(e);
  };
  const handleLeave = (e) => {
    if (spotlight) {
      state.current.tg = 0;
      state.current.primed = false;
      kick();
    }
    onPointerLeave?.(e);
  };

  return (
    <Tag
      ref={setRefs}
      onPointerEnter={handleEnter}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={cn('glass-panel', refract && 'is-live', dense && 'is-dense', className)}
      {...rest}
    >
      <span aria-hidden="true" className="lg-layer lg-refract" />
      <span aria-hidden="true" className="lg-layer lg-tint" />
      {spotlight && <span aria-hidden="true" className="lg-layer glass-wash" />}
      {spotlight && <span aria-hidden="true" className="lg-layer glass-spot" />}
      {children}
    </Tag>
  );
});

export default GlassPanel;

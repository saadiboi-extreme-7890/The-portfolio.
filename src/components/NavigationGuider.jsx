import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion, useTransform } from 'framer-motion';
import { ArrowDown, ArrowRight, ArrowUp, ChevronDown } from 'lucide-react';
import { SECTION_TOTAL, guide, sections } from '../data/portfolioData';
import { scrollToSection, useSmoothScroll } from '../lib/scroll';
import { EASE, cn } from '../lib/utils';
import { guideSpotlight, onGuideSpotlight, releaseGuideSpotlight, setGuideTarget } from '../lib/eyeSignal';
import useMediaQuery from '../hooks/useMediaQuery';
import GlassPanel from './GlassPanel';
import GlassButton from './GlassButton';

/* ═══════════════════════════════════════════════════════════════════════════
   NAVIGATION GUIDER — Apple iOS 26 Liquid Glass Dynamic Island
   Lives in the top-center slot of the header.
   Collapsed: crystal capsule (progress ring · 01 · Home · live prompt · ↑ ↓ · Guide)
   Expanded:  morphs DOWNWARD into the 5-section map or the docked Quick Tour.
   Keyboard: ↑/↓ or J/K step sections (or tour stops) while focused or open,
   Esc and click-outside collapse back to the capsule.
   ═══════════════════════════════════════════════════════════════════════════ */

const ISLAND = { type: 'spring', stiffness: 260, damping: 30, mass: 0.9 }; // Dynamic Island spring
const ENTER = { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.28, delay: 0.1, ease: EASE } };

function ProgressRing({ progress, label, size = 34 }) {
  const r = (size - 4) / 2;
  const c = 2 * Math.PI * r;
  // MotionValue → SVG attribute: zero React renders while scrolling
  const offset = useTransform(progress, (v) => c * (1 - Math.min(1, Math.max(0, v))));
  return (
    <span className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} className="absolute inset-0 -rotate-90" aria-hidden="true">
        <defs>
          <linearGradient id="guider-ring" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#F4E8FF" />
            <stop offset="1" stopColor="#E040FB" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="1.5" />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="url(#guider-ring)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={c}
          style={{ strokeDashoffset: offset }}
        />
      </svg>
      <span className="text-[10.5px] font-semibold tabular-nums text-alabaster">{label}</span>
    </span>
  );
}

function SiteMap({ activeIdx, onJump }) {
  return (
    <ul className="flex flex-col gap-0.5">
      {sections.map((s, i) => {
        const isActive = i === activeIdx;
        return (
          <li key={s.id}>
            <button
              type="button"
              onClick={() => onJump(i)}
              aria-current={isActive ? 'true' : undefined}
              className="group relative flex w-full items-start gap-3.5 rounded-[18px] px-3.5 py-3 text-left transition-colors duration-300 hover:bg-white/[0.05]"
            >
              {isActive && (
                <motion.span
                  layoutId="guider-active"
                  transition={{ duration: 0.55, ease: EASE }}
                  className="absolute inset-0 rounded-[18px] bg-white/[0.09] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.2),inset_0_1px_1.5px_rgba(255,255,255,0.4)]"
                />
              )}
              <span className={cn('relative mt-0.5 w-6 shrink-0 text-[12px] font-semibold tabular-nums', isActive ? 'text-iris' : 'text-steel')}>
                {s.index}
              </span>
              <span className="relative min-w-0 flex-1">
                <span className="block text-[15px] font-semibold text-alabaster">{guide[s.id].title}</span>
                <span className="mt-0.5 block text-[12.5px] leading-snug text-alabaster/75">{guide[s.id].desc}</span>
              </span>
              <ArrowRight
                size={14}
                className="relative mt-1 shrink-0 text-ash opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100"
              />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function TourCard({ step, onBack, onNext, onExit }) {
  const stop = sections[step];
  const info = guide[stop.id].tour;
  const last = step === sections.length - 1;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <span className="text-[12.5px] font-medium text-ash">
          <span className="text-iris">Quick Tour</span> · Step {step + 1} of {sections.length}
        </span>
        <button
          type="button"
          onClick={onExit}
          className="rounded-full px-2.5 py-1 text-[12.5px] text-ash transition-colors hover:bg-white/10 hover:text-alabaster"
        >
          Exit
        </button>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={stop.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.35, ease: EASE }}
        >
          <h3 className="font-display text-[1.3rem] font-extrabold uppercase leading-none tracking-tight text-alabaster">{info.title}</h3>
          <p className="mt-2 text-[13.5px] leading-relaxed text-alabaster/80">{info.tip}</p>
        </motion.div>
      </AnimatePresence>
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-1.5" aria-hidden="true">
          {sections.map((s, i) => (
            <span key={s.id} className="relative h-1.5 w-1.5 rounded-full bg-white/20">
              {i === step && (
                <motion.span layoutId="tour-dot" transition={{ duration: 0.5, ease: EASE }} className="absolute -inset-x-1 inset-y-0 rounded-full bg-iris" />
              )}
            </span>
          ))}
        </span>
        <span className="flex items-center gap-2">
          <GlassButton variant="secondary" size="sm" icon={null} onClick={onBack} disabled={step === 0}>
            Back
          </GlassButton>
          <GlassButton variant="primary" size="sm" dir="e" onClick={onNext}>
            {last ? 'Finish' : 'Next'}
          </GlassButton>
        </span>
      </div>
    </div>
  );
}

export default function NavigationGuider({ active }) {
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const { progress } = useSmoothScroll();
  const [mode, setMode] = useState('compact'); // 'compact' | 'map' | 'tour'
  const [step, setStep] = useState(0);
  const [focusWithin, setFocusWithin] = useState(false);
  const rootRef = useRef(null);
  const guideRef = useRef(null);
  const navTarget = useRef({ idx: 0, t: 0 });
  const [spot, setSpot] = useState(guideSpotlight.state);
  const [lit, setLit] = useState(false);

  const idx = Math.max(0, sections.findIndex((s) => s.id === active));
  const current = sections[idx];
  const info = guide[current.id];
  const open = mode !== 'compact';

  /* ── Navigation (all through the unified jump controller) ─────────── */
  const goSection = useCallback(
    (target) => {
      // rapid presses build on the last requested target, not the stale active one
      const recent = performance.now() - navTarget.current.t < 2200;
      const base = recent ? navTarget.current.idx : idx;
      const next = typeof target === 'function' ? target(base) : target;
      const clamped = Math.min(sections.length - 1, Math.max(0, next));
      navTarget.current = { idx: clamped, t: performance.now() };
      scrollToSection(sections[clamped].id);
    },
    [idx]
  );
  const goStep = useCallback((i) => {
    const clamped = Math.min(sections.length - 1, Math.max(0, i));
    setStep(clamped);
    navTarget.current = { idx: clamped, t: performance.now() };
    scrollToSection(sections[clamped].id);
  }, []);
  const startTour = () => {
    setMode('tour');
    goStep(0);
  };
  const nextStep = useCallback(() => (step >= sections.length - 1 ? setMode('compact') : goStep(step + 1)), [step, goStep]);
  const prevStep = useCallback(() => goStep(step - 1), [step, goStep]);
  const collapse = useCallback(() => setMode('compact'), []);
  const toggle = () => {
    releaseGuideSpotlight();
    setMode((m) => (m === 'compact' ? 'map' : 'compact'));
  };

  /* ── Opening eye spotlight: publish the Guide button's centre while the eye
     stares at it, light it up as the iris locks on, release on any exit. ── */
  useEffect(() => onGuideSpotlight(setSpot), []);
  useEffect(() => {
    if (spot !== 'active') {
      setLit(false);
      return undefined;
    }
    const measure = () => guideRef.current && setGuideTarget(guideRef.current);
    measure();
    const t = window.setTimeout(() => {
      measure();
      setLit(true);
    }, 250);
    const ro = new ResizeObserver(measure); // island width + header offset (sidebar toggle)
    ro.observe(rootRef.current);
    ro.observe(rootRef.current.closest('header') ?? rootRef.current);
    const onScroll = () => window.scrollY > 160 && releaseGuideSpotlight();
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.clearTimeout(t);
      ro.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', onScroll);
    };
  }, [spot, isDesktop]);

  /* ── Keyboard ─────────────────────────────────────────────────────── */
  useEffect(() => {
    if (!open && !focusWithin) return undefined;
    const onKey = (e) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      if (document.documentElement.style.overflow === 'hidden') return; // a modal owns the keyboard
      if (e.target.closest?.('input, textarea, select, [contenteditable="true"]')) return;
      const k = e.key;
      if (k === 'ArrowDown' || k === 'j' || k === 'J') {
        e.preventDefault();
        if (mode === 'tour') nextStep();
        else goSection((b) => b + 1);
      } else if (k === 'ArrowUp' || k === 'k' || k === 'K') {
        e.preventDefault();
        if (mode === 'tour') prevStep();
        else goSection((b) => b - 1);
      } else if (k === 'Escape' && open) {
        e.preventDefault();
        collapse();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, focusWithin, mode, goSection, nextStep, prevStep, collapse]);

  /* ── Click outside collapses ──────────────────────────────────────── */
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) collapse();
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open, collapse]);

  const focusHandlers = {
    onFocus: () => setFocusWithin(true),
    onBlur: (e) => {
      if (!e.currentTarget.contains(e.relatedTarget)) setFocusWithin(false);
    },
  };

  const indicator = (
    <button
      type="button"
      onClick={toggle}
      aria-expanded={open}
      aria-label={`${current.index} ${info.title} — open site navigator`}
      className="flex min-w-0 items-center gap-2.5 rounded-full pr-1 text-left"
    >
      <ProgressRing progress={progress} label={current.index} size={isDesktop ? 34 : 30} />
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={current.id}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
          transition={{ duration: 0.25, ease: EASE }}
          className="whitespace-nowrap text-[13.5px] font-semibold text-alabaster"
        >
          {current.index} · {info.title}
        </motion.span>
      </AnimatePresence>
    </button>
  );

  const guideToggle = (
    <button
      ref={guideRef}
      type="button"
      onClick={toggle}
      aria-expanded={open}
      data-eye-illuminated={lit || undefined}
      className="flex items-center gap-1.5 rounded-full bg-white/[0.1] px-3.5 py-2 text-[13px] font-medium text-alabaster shadow-[inset_0_0_0_1px_rgba(255,255,255,0.22),inset_0_1px_1px_rgba(255,255,255,0.4)] transition-colors hover:bg-white/[0.16]"
    >
      Guide
      <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.45, ease: EASE }} className="inline-flex">
        <ChevronDown size={14} strokeWidth={2} />
      </motion.span>
    </button>
  );

  const mapContent = (
    <div>
      <div className="mb-2 flex items-center justify-between px-1.5">
        <span className="text-[12.5px] font-medium text-ash">
          <span className="text-iris">Navigator</span> · {current.index} / {SECTION_TOTAL}
        </span>
        <span className="hidden text-[11.5px] text-alabaster/60 sm:inline">↑ ↓ or J K · Esc</span>
      </div>
      <LayoutGroup id={isDesktop ? 'guider-map' : 'guider-map-m'}>
        <SiteMap
          activeIdx={idx}
          onJump={(i) => {
            goSection(i);
            if (!isDesktop) collapse();
          }}
        />
      </LayoutGroup>
      <GlassButton variant="primary" size="lg" dir="e" block wrapClassName="mt-3" onClick={startTour}>
        Start Quick Tour
      </GlassButton>
    </div>
  );

  const tourContent = (
    <LayoutGroup id="guider-tour">
      <TourCard step={step} onBack={prevStep} onNext={nextStep} onExit={collapse} />
    </LayoutGroup>
  );

  /* ── Mobile: compact centered pill + downward panel ───────────────── */
  if (!isDesktop) {
    return (
      <div ref={rootRef} role="navigation" aria-label="Navigation guider" className="relative" {...focusHandlers}>
        <GlassPanel refract spotlight={false} className="flex items-center gap-1 py-1 pl-1 pr-1" style={{ borderRadius: 9999 }}>
          {indicator}
          <button
            ref={guideRef}
            type="button"
            onClick={toggle}
            aria-expanded={open}
            aria-label="Guide"
            data-eye-illuminated={lit || undefined}
            className="flex items-center gap-1 rounded-full px-2 py-1.5 text-[12.5px] font-medium text-alabaster/90"
          >
            Guide
            <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.45, ease: EASE }} className="inline-flex">
              <ChevronDown size={13} strokeWidth={2} />
            </motion.span>
          </button>
        </GlassPanel>
        <AnimatePresence>
          {open && (
            <motion.div
              key="sheet"
              data-lenis-prevent
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.97 }}
              transition={ISLAND}
              style={{ transformOrigin: 'top center' }}
              className="fixed inset-x-3 top-[64px] z-[70] max-h-[calc(100svh-80px)] overflow-y-auto rounded-[28px]"
            >
              <GlassPanel refract dense className="p-3.5" style={{ borderRadius: 28 }}>
                {mode === 'tour' ? tourContent : mapContent}
              </GlassPanel>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  /* ── Desktop: one island that morphs downward ──────────────────────── */
  return (
    <div ref={rootRef} role="navigation" aria-label="Navigation guider" className="relative flex justify-center" {...focusHandlers}>
      <GlassPanel
        as={motion.div}
        layout
        refract
        dense={open}
        transition={{ layout: ISLAND }}
        className={cn(open ? 'w-[420px] p-3' : 'py-1 pl-1.5 pr-1.5')}
        style={{ borderRadius: open ? 28 : 9999 }}
      >
        {mode === 'compact' && (
          <motion.div key="compact" layout="position" {...ENTER} className="flex items-center gap-3">
            {indicator}
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={spot === 'active' ? 'spotlight' : current.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="hidden max-w-[250px] truncate text-[12.5px] text-ash xl:block"
              >
                {spot === 'active' ? 'Click Guide to explore' : info.prompt}
              </motion.span>
            </AnimatePresence>
            <span className="flex items-center gap-1">
              <GlassButton
                variant="secondary"
                size="sm"
                icon={ArrowUp}
                dir="n"
                aria-label="Previous section"
                disabled={idx === 0}
                onClick={() => {
                  releaseGuideSpotlight();
                  goSection((b) => b - 1);
                }}
              />
              <GlassButton
                variant="secondary"
                size="sm"
                icon={ArrowDown}
                dir="s"
                aria-label="Next section"
                disabled={idx === sections.length - 1}
                onClick={() => {
                  releaseGuideSpotlight();
                  goSection((b) => b + 1);
                }}
              />
            </span>
            {guideToggle}
          </motion.div>
        )}

        {mode === 'map' && (
          <motion.div key="map" layout="position" {...ENTER}>
            <div className="mb-1 flex items-center justify-between">
              {indicator}
              {guideToggle}
            </div>
            {mapContent}
          </motion.div>
        )}

        {mode === 'tour' && (
          <motion.div key="tour" layout="position" {...ENTER} className="p-1.5">
            {tourContent}
          </motion.div>
        )}
      </GlassPanel>
    </div>
  );
}

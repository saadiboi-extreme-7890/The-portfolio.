import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { hero, profile } from '../data/portfolioData';
import { scrollToSection } from '../lib/scroll';
import { EASE } from '../lib/utils';
import useEyeAwake, { UI_STAGGER } from '../hooks/useEyeAwake';
import GlassPanel from '../components/GlassPanel';
import GlassButton from '../components/GlassButton';
import Magnetic from '../components/Magnetic';

/* Scroll-linked depth spring for the hero lettering */
const PARALLAX_SPRING = { stiffness: 90, damping: 24, mass: 0.6 };

/* Entrance — every delay is measured from the moment the eye starts waking */
const T = { type: UI_STAGGER, labels: UI_STAGGER + 0.2, columns: UI_STAGGER + 0.35, dock: UI_STAGGER + 0.5 };

function WireGlobe() {
  return (
    <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" fill="none" stroke="currentColor" strokeWidth="0.8" aria-hidden="true">
      <circle cx="20" cy="20" r="16" />
      <ellipse cx="20" cy="20" rx="16" ry="5.5" />
      <line x1="4" y1="20" x2="36" y2="20" strokeOpacity="0.5" />
      <ellipse cx="20" cy="20" rx="16" ry="16" stroke="#E9B4FF">
        <animate attributeName="rx" values="16;0.4;16" dur="6s" repeatCount="indefinite" />
      </ellipse>
      <ellipse cx="20" cy="20" rx="8" ry="16" strokeOpacity="0.6">
        <animate attributeName="rx" values="0.4;16;0.4" dur="6s" repeatCount="indefinite" />
      </ellipse>
    </svg>
  );
}

function Telemetry() {
  return (
    <span className="flex h-9 w-9 shrink-0 items-end justify-center gap-[3px] pb-2" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <span
          key={i}
          className="eq-bar w-[3px] rounded-full bg-iris"
          style={{ height: 18, animationDelay: `${i * 0.16}s`, opacity: 0.5 + i * 0.1 }}
        />
      ))}
    </span>
  );
}

function StatusDot() {
  return (
    <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/[0.06] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.18)]" aria-hidden="true">
      <span className="h-2 w-2 rounded-full bg-iris shadow-[0_0_12px_rgba(214,166,255,0.9)]" />
    </span>
  );
}

const DOCK_ICONS = { studio: WireGlobe, stack: Telemetry, status: StatusDot };

/* Giant edge-to-edge lettering. SVG on desktop so it always spans exactly. */
function GiantName() {
  return (
    <>
      <svg viewBox="0 0 1000 74" className="hidden w-full overflow-visible lg:block" aria-hidden="true">
        <defs>
          <linearGradient id="name-fade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#F4F4F8" stopOpacity="0.95" />
            <stop offset="0.6" stopColor="#F4F4F8" stopOpacity="0.5" />
            <stop offset="1" stopColor="#F4F4F8" stopOpacity="0.12" />
          </linearGradient>
        </defs>
        <text
          x="0"
          y="72"
          textLength="1000"
          lengthAdjust="spacing"
          fill="url(#name-fade)"
          style={{ fontFamily: 'Syne, Oswald, sans-serif', fontWeight: 800, fontSize: 98 }}
        >
          SAAD SHEIKH
        </text>
      </svg>
      <span
        aria-hidden="true"
        className="block bg-gradient-to-b from-alabaster via-alabaster/60 to-alabaster/10 bg-clip-text text-center font-display font-extrabold uppercase leading-[0.86] tracking-[-0.04em] text-transparent lg:hidden"
        style={{ fontSize: 'clamp(3rem, 14.5vw, 12rem)' }}
      >
        Saad
        <br />
        Sheikh
      </span>
    </>
  );
}

function Column({ side, data, delay, awake, children }) {
  const right = side === 'right';
  // Positioning (incl. the -50% centring translate) lives on the outer div;
  // the entrance animation writes its own transform on the inner one.
  return (
    <div
      className={
        right
          ? 'lg:absolute lg:right-8 lg:top-[52%] lg:z-20 lg:w-[290px] lg:-translate-y-1/2 xl:right-12 xl:w-[310px] 3xl:right-24'
          : 'lg:absolute lg:left-8 lg:top-[52%] lg:z-20 lg:w-[290px] lg:-translate-y-1/2 xl:left-12 xl:w-[310px] 3xl:left-24'
      }
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={awake ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
        transition={{ duration: 1, ease: EASE, delay: awake ? delay : 0 }}
      >
        <GlassPanel refract dense className={right ? 'p-5 lg:text-right' : 'p-5'}>
          <p className="mb-2 text-[13px] font-medium text-iris">{data.label}</p>
          <p className="mb-5 text-[14.5px] leading-relaxed text-alabaster/85">{data.text}</p>
          {children}
        </GlassPanel>
      </motion.div>
    </div>
  );
}

export default function Hero() {
  const ref = useRef(null);
  const awake = useEyeAwake();
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const progress = useSpring(scrollYProgress, PARALLAX_SPRING);
  // As Section 01 leaves, the lettering glides up faster and softens; the
  // eye behind it drifts with heavier inertia via its scroll-linked camera.
  const nameY = useTransform(progress, [0, 1], [0, reduced ? 0 : -90]);
  const nameOpacity = useTransform(progress, [0, 0.7], [1, reduced ? 1 : 0.35]);

  return (
    <section ref={ref} id="home" aria-label="Intro" className="relative z-[1] bg-transparent lg:h-[100svh] lg:min-h-[760px]">
      <h1 className="sr-only">
        {profile.name} — {profile.role}, {profile.studio}. {profile.location}.
      </h1>

      {/* Monumental lettering, framing the iris from above */}
      <motion.div
        style={{ y: nameY, opacity: nameOpacity }}
        className="pointer-events-none absolute inset-x-0 top-[12svh] z-0 px-3 will-change-transform sm:px-6 lg:top-[11%] lg:px-8 xl:px-10"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: awake ? 1 : 0 }}
          transition={{ duration: 0.8, ease: EASE, delay: awake ? T.labels : 0 }}
          className="legible mb-3 flex justify-between gap-4 whitespace-nowrap px-1 text-[12px] font-medium tracking-wide text-alabaster/70 sm:text-[13px] lg:mb-4"
        >
          <span>{hero.topLeft}</span>
          <span className="hidden text-right sm:inline">{hero.topRight}</span>
        </motion.div>
        <div className="overflow-hidden pb-[1.5%]">
          <motion.div
            initial={{ y: '108%' }}
            animate={{ y: awake ? '0%' : '108%' }}
            transition={{ duration: 1.1, ease: EASE, delay: awake ? T.type : 0 }}
          >
            <GiantName />
          </motion.div>
        </div>
      </motion.div>

      {/* Flanking editorial glass, kept clear of the optical focal centre */}
      <div className="section-pad relative z-20 flex flex-col gap-4 pb-8 pt-[74svh] sm:pt-[76svh] lg:static lg:p-0">
        <div className="grid gap-4 sm:grid-cols-2 lg:contents">
          <Column side="left" data={hero.left} delay={T.columns} awake={awake}>
            <GlassButton variant="secondary" dir="e" onClick={() => scrollToSection('builds')}>
              {hero.left.cta}
            </GlassButton>
          </Column>
          <Column side="right" data={hero.right} delay={T.columns + 0.08} awake={awake}>
            <GlassButton variant="primary" dir="ne" onClick={() => scrollToSection('contact')}>
              {hero.right.cta}
            </GlassButton>
          </Column>
        </div>

        {/* Bottom liquid-glass dock */}
        <motion.div
          id="hero-dock"
          initial={{ opacity: 0, y: 30 }}
          animate={awake ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 1.1, ease: EASE, delay: awake ? T.dock : 0 }}
          className="lg:absolute lg:inset-x-8 lg:bottom-6 lg:z-30 xl:inset-x-12 3xl:inset-x-24"
        >
          <GlassPanel refract className="grid grid-cols-1 md:grid-cols-[1fr_1fr_1fr_auto]">
            {hero.dock.map((m, i) => {
              const Icon = DOCK_ICONS[m.id];
              const content = (
                <>
                  <span className="text-alabaster/75">
                    <Icon />
                  </span>
                  <span className="flex min-w-0 flex-col gap-1">
                    <span className="text-[14px] font-semibold text-alabaster">{m.title}</span>
                    <span className="text-[13px] leading-snug text-ash">{m.text}</span>
                  </span>
                </>
              );
              const base =
                'relative flex items-center gap-4 px-5 py-4 text-left md:px-6 md:py-5 ' +
                (i > 0 ? 'border-t border-white/10 md:border-l md:border-t-0' : '');
              return m.id === 'status' ? (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => scrollToSection('contact')}
                  className={`${base} group transition-colors duration-500 hover:bg-white/[0.05] md:rounded-none`}
                >
                  {content}
                  <ArrowUpRight
                    size={14}
                    className="absolute right-4 top-4 text-iris opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                  />
                </button>
              ) : (
                <div key={m.id} className={base}>
                  {content}
                </div>
              );
            })}
            <div className="hidden items-center border-l border-white/10 px-5 md:flex">
              <Magnetic strength={0.4}>
                <GlassButton variant="secondary" size="md" dir="s" onClick={() => scrollToSection('about')} aria-label="Scroll to About" />
              </Magnetic>
            </div>
          </GlassPanel>
        </motion.div>
      </div>
    </section>
  );
}

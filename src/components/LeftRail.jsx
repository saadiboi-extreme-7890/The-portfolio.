import { AnimatePresence, motion } from 'framer-motion';
import { SECTION_TOTAL, sections, socials } from '../data/portfolioData';
import { scrollToSection } from '../lib/scroll';
import { EASE, cn } from '../lib/utils';
import { SocialIcon } from './Icons';
import { useCopy } from './Toast';
import MenuDots from './MenuDots';

export default function LeftRail({ active, onMenu }) {
  const copy = useCopy();
  const current = sections.find((s) => s.id === active) ?? sections[0];

  return (
    <motion.aside
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.9, ease: EASE, delay: 0.2 }}
      className="fixed inset-y-0 left-0 z-50 hidden w-16 flex-col items-center justify-between liquid-rail py-5 lg:flex"
      aria-label="Section rail"
    >
      <MenuDots onClick={onMenu} />

      {/* Active section tracker */}
      <nav aria-label="Sections" className="flex flex-col items-center gap-4">
        <div className="relative h-5 w-8 overflow-hidden text-center">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={current.index}
              initial={{ y: 14, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -14, opacity: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="hud absolute inset-0 text-iris"
            >
              {current.index}
            </motion.span>
          </AnimatePresence>
        </div>
        <ul className="flex flex-col items-center gap-2.5">
          {sections.map((s) => {
            const isActive = s.id === active;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => scrollToSection(s.id)}
                  aria-label={`Go to ${s.label}`}
                  aria-current={isActive ? 'true' : undefined}
                  className="group relative flex h-6 w-6 items-center justify-center"
                >
                  {isActive ? (
                    <motion.span
                      layoutId="rail-pill"
                      transition={{ duration: 0.6, ease: EASE }}
                      className="h-6 w-[3px] rounded-full bg-iris shadow-[0_0_14px_rgba(214,166,255,0.85)]"
                    />
                  ) : (
                    <span className="h-2 w-px bg-steel transition-all duration-500 group-hover:h-4 group-hover:bg-alabaster" />
                  )}
                  <span className="hud-sm pointer-events-none absolute left-9 whitespace-nowrap rounded-sm border border-hairline bg-surface/90 px-2 py-1 text-alabaster opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    {s.index} {s.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <span className="hud-sm text-steel">{SECTION_TOTAL}</span>
      </nav>

      {/* Follow */}
      <div className="flex flex-col items-center gap-4">
        <span className="hud-sm text-steel [writing-mode:vertical-rl] rotate-180">Follow</span>
        <span className="h-6 w-px bg-hairline" />
        <ul className="flex flex-col items-center gap-3.5">
          {socials.map((s) => (
            <li key={s.id}>
              {s.href ? (
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${s.label} — ${s.handle}`}
                  className="block text-steel transition-colors duration-300 hover:text-iris"
                >
                  <SocialIcon id={s.id} size={15} />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => copy(s.copy, s.toast)}
                  aria-label={`Copy ${s.label} handle ${s.handle}`}
                  className="block text-steel transition-colors duration-300 hover:text-iris"
                >
                  <SocialIcon id={s.id} size={15} />
                </button>
              )}
            </li>
          ))}
        </ul>
      </div>

      {/* Scroll */}
      <div className="flex flex-col items-center gap-3">
        <span className={cn('hud-sm text-steel [writing-mode:vertical-rl] rotate-180')}>Scroll</span>
        <span className="relative h-12 w-px overflow-hidden bg-hairline">
          <span className="anim-pulse-line absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-transparent via-crimson to-transparent" />
        </span>
      </div>
    </motion.aside>
  );
}

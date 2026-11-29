import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, X } from 'lucide-react';
import { profile, sections, socials } from '../data/portfolioData';
import { lockScroll, scrollToSection, unlockScroll } from '../lib/scroll';
import { EASE, cn } from '../lib/utils';
import { SocialIcon } from './Icons';
import { useCopy } from './Toast';
import GlassButton from './GlassButton';

export default function FullScreenMenu({ open, onClose, active }) {
  const [hovered, setHovered] = useState(null);
  const closeRef = useRef(null);
  const copy = useCopy();

  useEffect(() => {
    if (!open) return undefined;
    lockScroll();
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const t = window.setTimeout(() => closeRef.current?.focus(), 50);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.clearTimeout(t);
      unlockScroll();
    };
  }, [open, onClose]);

  const go = (id) => {
    onClose();
    // wait one frame so the scroll lock releases before Lenis animates
    window.setTimeout(() => scrollToSection(id), 60);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="menu"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          data-lenis-prevent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: EASE, delay: 0.1 } }}
          transition={{ duration: 0.5, ease: EASE }}
          className="fixed inset-0 z-[80] overflow-y-auto liquid-sheet"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-40 top-1/3 h-[60vmin] w-[60vmin] rounded-full bg-[radial-gradient(circle,rgba(138,63,252,0.14),transparent_65%)]"
          />

          <div className="section-pad relative flex min-h-full flex-col py-5 lg:pl-28">
            <div className="flex items-center justify-between">
              <span className="hud text-steel">
                <span className="text-iris">Menu</span> · {profile.studio}
              </span>
              <GlassButton ref={closeRef} variant="secondary" size="md" icon={X} dir="ne" onClick={onClose} aria-label="Close menu" />
            </div>

            <nav className="my-auto py-12" onMouseLeave={() => setHovered(null)}>
              <ul className="flex flex-col">
                {sections.map((s, i) => {
                  const dim = hovered !== null && hovered !== s.id;
                  const isActive = s.id === active;
                  return (
                    <motion.li
                      key={s.id}
                      initial={{ opacity: 0, y: 40 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20, transition: { duration: 0.3, delay: 0.02 * i } }}
                      transition={{ duration: 0.8, ease: EASE, delay: 0.08 + i * 0.05 }}
                      className="border-b border-hairline first:border-t"
                    >
                      <button
                        type="button"
                        onClick={() => go(s.id)}
                        onMouseEnter={() => setHovered(s.id)}
                        onFocus={() => setHovered(s.id)}
                        className="group flex w-full items-center gap-4 py-3 text-left sm:gap-8 sm:py-4"
                      >
                        <span className={cn('hud w-10 shrink-0', isActive ? 'text-iris' : 'text-steel')}>
                          {s.index}
                        </span>
                        <span
                          className={cn(
                            'display text-[clamp(2.4rem,8vw,7rem)] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]',
                            dim ? 'opacity-20' : 'opacity-100',
                            'group-hover:translate-x-3 group-hover:text-iris sm:group-hover:translate-x-6'
                          )}
                        >
                          {s.label}
                        </span>
                        <ArrowUpRight
                          size={28}
                          strokeWidth={1.25}
                          className="ml-auto shrink-0 -translate-x-4 text-iris opacity-0 transition-all duration-500 group-hover:translate-x-0 group-hover:opacity-100"
                        />
                      </button>
                    </motion.li>
                  );
                })}
              </ul>
            </nav>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: EASE, delay: 0.4 }}
              className="flex flex-col gap-6 border-t border-hairline pt-6 sm:flex-row sm:items-end sm:justify-between"
            >
              <div className="flex flex-col gap-2">
                <a href={`mailto:${profile.email}`} className="text-alabaster transition-colors hover:text-iris">
                  {profile.email}
                </a>
                <span className="hud-sm text-steel">
                  {profile.location} — {profile.coords}
                </span>
              </div>
              <ul className="flex flex-wrap gap-2">
                {socials.map((s) => (
                  <li key={s.id}>
                    {s.href ? (
                      <a
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${s.label} — ${s.handle}`}
                        className="grid h-11 w-11 place-items-center rounded-full border border-hairline text-ash transition-colors duration-300 hover:border-iris hover:text-iris"
                      >
                        <SocialIcon id={s.id} size={16} />
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => copy(s.copy, s.toast)}
                        aria-label={`Copy ${s.label} handle ${s.handle}`}
                        className="grid h-11 w-11 place-items-center rounded-full border border-hairline text-ash transition-colors duration-300 hover:border-iris hover:text-iris"
                      >
                        <SocialIcon id={s.id} size={16} />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

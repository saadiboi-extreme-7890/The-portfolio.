import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { lockScroll, unlockScroll } from '../lib/scroll';
import { EASE } from '../lib/utils';
import ProjectVisual from './ProjectVisual';
import GlassPanel from './GlassPanel';
import GlassButton from './GlassButton';

export default function ProjectDrawer({ project, onClose }) {
  const closeRef = useRef(null);
  const lastFocus = useRef(null);
  const open = Boolean(project);

  useEffect(() => {
    if (!open) return undefined;
    lastFocus.current = document.activeElement;
    lockScroll();
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const t = window.setTimeout(() => closeRef.current?.focus({ preventScroll: true }), 80);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.clearTimeout(t);
      unlockScroll();
      lastFocus.current?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div key="drawer-root" className="fixed inset-0 z-[85]" initial="hidden" animate="show" exit="hidden">
          <motion.button
            type="button"
            aria-label="Close project details"
            onClick={onClose}
            variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }}
            transition={{ duration: 0.5, ease: EASE }}
            className="absolute inset-0 h-full w-full cursor-default bg-[rgba(5,5,7,0.6)] backdrop-blur-md"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer-title"
            data-lenis-prevent
            variants={{ hidden: { x: '100%' }, show: { x: '0%' } }}
            transition={{ duration: 0.75, ease: EASE }}
            className="absolute inset-2 flex flex-col overflow-y-auto overflow-x-hidden overscroll-contain rounded-[28px] liquid-sheet ![-webkit-backdrop-filter:none] ![backdrop-filter:none] sm:inset-y-3 sm:left-auto sm:right-3 sm:w-[min(640px,92vw)]"
          >
            {/* Header */}
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-white/10 bg-[rgba(14,14,22,0.9)] px-5 py-4 sm:px-8">
              <div className="hud flex min-w-0 flex-1 items-center gap-x-3 text-steel">
                <span className="text-iris">Build {project.index}</span>
                <span className="hidden truncate sm:inline">{project.category}</span>
              </div>
              <GlassButton ref={closeRef} variant="secondary" size="sm" icon={X} dir="ne" onClick={onClose} aria-label="Close" wrapClassName="shrink-0">
                Esc
              </GlassButton>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: EASE, delay: 0.2 }}
              className="flex min-w-0 flex-col gap-10 px-5 pb-16 pt-8 sm:px-8"
            >
              <div>
                <span className="hud text-steel sm:hidden">{project.category}</span>
                <h3 id="drawer-title" className="display mt-3 max-w-full break-words text-[clamp(1.5rem,6.2vw,2.5rem)] !leading-[1.05] sm:mt-0">
                  {project.title}
                </h3>
                {project.status && (
                  <span className="hud-sm mt-4 inline-flex items-center gap-2 rounded-full border border-iris/40 px-3 py-1.5 text-iris">
                    <span className="h-1.5 w-1.5 rounded-full bg-iris" />
                    {project.status}
                  </span>
                )}
              </div>

              <div className="relative aspect-[400/220] overflow-hidden rounded-md border border-hairline bg-void/60">
                <ProjectVisual id={project.id} />
              </div>

              <section>
                <h4 className="hud mb-4 text-iris">Overview</h4>
                <div className="flex flex-col gap-4 text-[15.5px] leading-relaxed text-ash">
                  {project.overview.map((p) => (
                    <p key={p.slice(0, 24)}>{p}</p>
                  ))}
                </div>
              </section>

              <section>
                <h4 className="hud mb-4 text-iris">Technical Highlights</h4>
                <ul className="flex flex-col">
                  {project.highlights.map((h, i) => (
                    <li key={h} className="flex gap-4 border-t border-hairline py-3.5 text-[15px] text-alabaster/90 last:border-b">
                      <span className="hud-sm mt-1 shrink-0 text-steel">{String(i + 1).padStart(2, '0')}</span>
                      {h}
                    </li>
                  ))}
                </ul>
              </section>

              <GlassPanel as="section" className="p-5">
                <h4 className="hud mb-2 text-steel">Role · 628 Studio</h4>
                <p className="text-[15px] text-alabaster/90">{project.role}</p>
              </GlassPanel>

              <section>
                <h4 className="hud mb-4 text-iris">Stack</h4>
                <ul className="flex flex-wrap gap-2">
                  {project.stack.map((s) => (
                    <li key={s} className="chip chip-live">
                      {s}
                    </li>
                  ))}
                </ul>
              </section>

              {project.links.length > 0 ? (
                <div className="flex flex-wrap gap-3">
                  {project.links.map((l) => (
                    <GlassButton
                      key={l.href}
                      as="a"
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="primary"
                      dir="ne"
                    >
                      {l.label}
                    </GlassButton>
                  ))}
                </div>
              ) : (
                project.note && <p className="hud-sm border-t border-hairline pt-5 text-steel">{project.note}</p>
              )}
            </motion.div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

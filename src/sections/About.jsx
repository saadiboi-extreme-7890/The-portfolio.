import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { about, profile } from '../data/portfolioData';
import { EASE, cn, reveal } from '../lib/utils';
import SectionHeader from '../components/SectionHeader';
import GlassPanel from '../components/GlassPanel';

function useLocalTime(timeZone) {
  const fmt = () =>
    new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(
      new Date()
    );
  const [time, setTime] = useState(fmt);
  useEffect(() => {
    const id = window.setInterval(() => setTime(fmt()), 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeZone]);
  return time;
}

const MODES = [
  { id: 'builder', label: 'Builder Mode' },
  { id: 'hardware', label: 'Hardware Mode' },
];

function TelemetryCard() {
  const [mode, setMode] = useState('builder');
  const time = useLocalTime(profile.timezone);
  const rows = about.modes[mode].rows;

  return (
    <GlassPanel dense className="p-5 sm:p-7">
      <div className="flex items-center justify-between gap-4">
        <span className="text-[13px] font-semibold text-alabaster">Spec Card</span>
        <span className="hud-sm flex items-center gap-2 text-steel">
          <span className="h-1.5 w-1.5 rounded-full bg-iris shadow-[0_0_10px_rgba(214,166,255,0.85)]" />
          Live
        </span>
      </div>

      {/* Segmented toggle */}
      <div role="tablist" aria-label="Spec mode" className="mt-6 grid grid-cols-2 rounded-full bg-white/[0.05] p-1 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)]">
        {MODES.map((m) => {
          const active = mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setMode(m.id)}
              className={cn(
                'relative rounded-full px-3 py-2.5 text-[12.5px] font-medium transition-colors duration-500 sm:text-[13px]',
                active ? 'text-white' : 'text-steel hover:text-alabaster'
              )}
            >
              {active && (
                <motion.span
                  layoutId="mode-pill"
                  transition={{ duration: 0.6, ease: EASE }}
                  className="absolute inset-0 rounded-full bg-white/[0.16] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.3),inset_0_1px_1.5px_rgba(255,255,255,0.5),0_6px_18px_rgba(0,0,0,0.25)]"
                />
              )}
              <span className="relative">{m.label}</span>
            </button>
          );
        })}
      </div>

      {/* Rows */}
      <div role="tabpanel" className="relative mt-6 min-h-[300px] sm:min-h-[260px]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.dl
            key={mode}
            initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
            transition={{ duration: 0.45, ease: EASE }}
            className="flex flex-col"
          >
            {rows.map((r, i) => (
              <motion.div
                key={r.key}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, ease: EASE, delay: 0.05 * i }}
                className="grid grid-cols-[110px_1fr] gap-4 border-t border-hairline py-4 sm:grid-cols-[130px_1fr]"
              >
                <dt className="hud-sm pt-0.5 text-steel">{r.key}</dt>
                <dd className={cn('text-[15px] leading-snug', r.live ? 'text-iris' : 'text-alabaster')}>{r.value}</dd>
              </motion.div>
            ))}
          </motion.dl>
        </AnimatePresence>
      </div>

      <div className="hud-sm mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4 text-steel">
        <span>{profile.coords}</span>
        <span>
          Local <span className="tabular-nums text-alabaster">{time}</span> IST
        </span>
      </div>
    </GlassPanel>
  );
}

export default function About() {
  return (
    <section id="about" className="section-pad relative py-24 lg:py-36">
      <div className="container-x">
        <SectionHeader index="02" kicker={about.kicker} title={about.title} />

        <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6 xl:col-span-6">
            <motion.p {...reveal(0)} className="mb-8 max-w-2xl text-[clamp(1.35rem,2.2vw,1.85rem)] font-medium leading-snug text-alabaster">
              Builder, designer and hardware tinkerer — one of the core members of{' '}
              <span className="text-iris">628 Studio</span>.
            </motion.p>
            <div className="flex max-w-2xl flex-col gap-5 text-[16px] leading-relaxed">
              {about.paragraphs.map((p, i) => (
                <motion.p key={p.slice(0, 20)} {...reveal(0.06 * (i + 1))}>
                  {p}
                </motion.p>
              ))}
            </div>
          </div>

          <motion.div {...reveal(0.1)} className="lg:col-span-6 lg:pl-6 xl:col-span-5 xl:col-start-8 xl:pl-0">
            <TelemetryCard />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

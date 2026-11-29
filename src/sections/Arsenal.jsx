import { motion } from 'framer-motion';
import { arsenal } from '../data/portfolioData';
import { EASE } from '../lib/utils';
import SectionHeader from '../components/SectionHeader';
import GlassPanel from '../components/GlassPanel';

export default function Arsenal() {
  return (
    <section id="stack" className="section-pad relative py-24 lg:py-36">
      <div className="container-x">
        <SectionHeader
          index="04"
          kicker={arsenal.kicker}
          title={arsenal.title}
          intro="Four pillars, one workbench. Whatever the project needs, I'll pick up the tool — these are the ones already on the desk."
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-5">
          {arsenal.pillars.map((p, i) => (
            <motion.div
              key={p.index}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.7, ease: EASE, delay: (i % 2) * 0.06 }}
            >
              <GlassPanel className="group flex h-full flex-col p-6 sm:p-8">
                <div className="flex items-start justify-between gap-6">
                  <span className="hud text-steel">
                    <span className="text-iris">{p.index}</span> · {p.title}
                  </span>
                  <span className="hud-sm text-steel/70">{String(p.skills.length).padStart(2, '0')} Tools</span>
                </div>
                <h3 className="mt-8 font-display text-[clamp(2rem,4vw,3.4rem)] font-extrabold uppercase leading-[0.92] tracking-[-0.03em] text-alabaster transition-colors duration-700 group-hover:text-white">
                  {p.title}
                </h3>
                <p className="mt-3 text-[15px] text-ash">{p.text}</p>
                <div className="hairline-x my-7" />
                <ul className="mt-auto flex flex-wrap gap-2">
                  {p.skills.map((s) => (
                    <li key={s} className="chip chip-live" tabIndex={0}>
                      {s}
                    </li>
                  ))}
                </ul>
              </GlassPanel>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

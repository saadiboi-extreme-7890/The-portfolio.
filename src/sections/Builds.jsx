import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { projects } from '../data/portfolioData';
import { EASE, cn } from '../lib/utils';
import SectionHeader from '../components/SectionHeader';
import GlassPanel from '../components/GlassPanel';
import ProjectVisual from '../components/ProjectVisual';

// 12-col bento: two wide on top, three across below.
const SPANS = {
  flare: 'md:col-span-2 lg:col-span-7',
  aura: 'md:col-span-2 lg:col-span-5',
  three: 'md:col-span-1 lg:col-span-4',
  flask: 'md:col-span-1 lg:col-span-4',
  hardware: 'md:col-span-2 lg:col-span-4',
};

function BuildCard({ project, onOpen, index }) {
  const big = project.id === 'flare';
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 1.1, ease: EASE, delay: (index % 3) * 0.08 }}
      className={SPANS[project.id]}
    >
      <GlassPanel
        as="button"
        type="button"
        onClick={() => onOpen(project)}
        aria-label={`Open details for ${project.title}`}
        className="group flex h-full w-full flex-col text-left transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5"
      >
        <div className="flex items-center justify-between gap-3 px-5 pt-5 sm:px-6 sm:pt-6">
          <span className="hud text-steel">
            <span className="text-iris">Build</span> {project.index}
          </span>
          <span className="hud-sm rounded-full border border-hairline px-3 py-1 text-ash transition-colors duration-500 group-hover:border-iris/50 group-hover:text-alabaster">
            {project.pill}
          </span>
        </div>

        <div
          className={cn(
            'relative mx-5 mt-5 overflow-hidden rounded-[18px] border border-white/10 bg-[rgba(4,4,8,0.45)] sm:mx-6',
            big ? 'h-56 sm:h-64 lg:h-72' : 'h-48 sm:h-52'
          )}
        >
          <ProjectVisual id={project.id} />
          <div className="absolute inset-0 bg-gradient-to-t from-void/60 via-transparent to-transparent" />
        </div>

        <div className="flex flex-1 flex-col px-5 pb-5 pt-6 sm:px-6 sm:pb-6">
          <span className="hud-sm text-steel">{project.category}</span>
          <h3
            className={cn(
              'mt-2 font-display font-extrabold uppercase leading-[0.95] tracking-[-0.02em] text-alabaster',
              big ? 'text-[clamp(2rem,4vw,3.25rem)]' : 'text-[clamp(1.5rem,2.2vw,1.9rem)]'
            )}
          >
            {project.shortTitle ?? project.title}
          </h3>
          <p className={cn('mt-3 text-[14.5px] leading-relaxed text-ash', big && 'max-w-xl')}>{project.summary}</p>

          <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-6">
            <ul className="flex flex-wrap gap-1.5">
              {project.stack.slice(0, big ? 4 : 3).map((s) => (
                <li key={s} className="chip">
                  {s}
                </li>
              ))}
            </ul>
            <span className="hud flex items-center gap-2 text-alabaster">
              Inspect
              <span className="grid h-8 w-8 place-items-center rounded-full border border-hairline transition-all duration-500 group-hover:border-iris group-hover:bg-iris/20 group-hover:shadow-[0_0_18px_-2px_rgba(255,42,84,0.6)]">
                <ArrowUpRight size={14} className="transition-transform duration-500 group-hover:rotate-45" />
              </span>
            </span>
          </div>
        </div>
      </GlassPanel>
    </motion.div>
  );
}

export default function Builds({ onOpen }) {
  return (
    <section id="builds" className="section-pad relative py-24 lg:py-36">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-1/3 h-[50vmin] w-[50vmin] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(138,63,252,0.08),transparent_65%)]"
      />
      <div className="container-x">
        <SectionHeader
          index="03"
          kicker="Builds · Tech & Hardware"
          title={['Featured', 'Builds']}
          intro="Five things I've built or keep building — from competition AI to cooling rigs. Tap any card to open the full breakdown."
        />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12 lg:gap-5">
          {projects.map((p, i) => (
            <BuildCard key={p.id} project={p} onOpen={onOpen} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

import { motion } from 'framer-motion';
import { EASE } from '../lib/utils';
import { SECTION_TOTAL } from '../data/portfolioData';

// Section index rail + monumental display title that rises from a clip mask.
export default function SectionHeader({ index, kicker, title, intro, aside }) {
  const lines = Array.isArray(title) ? title : [title];
  return (
    <header className="mb-14 lg:mb-20">
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.8, ease: EASE }}
        className="hud flex items-center gap-4 text-steel"
      >
        <span className="text-iris">{index} / {SECTION_TOTAL}</span>
        <motion.span
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: EASE, delay: 0.1 }}
          className="hairline-x flex-1 origin-left"
        />
        <span className="hidden sm:inline">{kicker}</span>
      </motion.div>

      <div className="mt-8 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <motion.h2
          className="display text-[clamp(2.6rem,7vw,6.5rem)]"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
        >
          {lines.map((line, i) => (
            <span key={line} className="block pb-[0.06em]">
              <motion.span
                className="block"
                variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }}
                transition={{ duration: 0.7, ease: EASE, delay: 0.06 * i }}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </motion.h2>
        {(intro || aside) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.2 }}
            className="max-w-md lg:pb-3"
          >
            {intro && <p className="text-[15px] leading-relaxed text-ash">{intro}</p>}
            {aside}
          </motion.div>
        )}
      </div>
    </header>
  );
}

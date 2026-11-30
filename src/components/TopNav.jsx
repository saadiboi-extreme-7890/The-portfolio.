import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { scrollToSection } from '../lib/scroll';
import { EASE, cn } from '../lib/utils';
import useEyeAwake, { UI_STAGGER } from '../hooks/useEyeAwake';
import NavigationGuider from './NavigationGuider';
import GlassButton from './GlassButton';
import Magnetic from './Magnetic';

/**
 * Fixed header, clean 3-zone balance:
 *   left   empty (brand lives in the sidebar; mobile menu trigger sits here)
 *   center Liquid Glass Navigation Guider island
 *   right  single Liquid Glass "Say Hi" pill
 */
export default function TopNav({ active }) {
  const [scrolled, setScrolled] = useState(false);
  const awake = useEyeAwake();

  // Zero work per scroll frame: an IntersectionObserver on a 1px sentinel 40px
  // down the page flips state only when that threshold is actually crossed.
  useEffect(() => {
    const sentinel = document.createElement('div');
    sentinel.setAttribute('aria-hidden', 'true');
    sentinel.style.cssText = 'position:absolute;top:40px;left:0;width:1px;height:1px;pointer-events:none;';
    document.body.prepend(sentinel);
    const io = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting));
    io.observe(sentinel);
    return () => {
      io.disconnect();
      sentinel.remove();
    };
  }, []);

  return (
    <motion.header
      initial={{ opacity: 0, y: -14 }}
      animate={awake ? { opacity: 1, y: 0 } : { opacity: 0, y: -14 }}
      transition={{ duration: 0.9, ease: EASE, delay: awake ? UI_STAGGER : 0 }}
      className="fixed inset-x-0 top-0 z-50 md:left-[calc(var(--sb-w)+16px)]"
    >
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[rgba(4,4,8,0.55)] to-transparent transition-opacity duration-700',
          scrolled ? 'opacity-100' : 'opacity-0'
        )}
      />
      <div className="section-pad relative grid grid-cols-[1fr_auto_1fr] items-start gap-2 pt-3 sm:gap-4 sm:pt-4">
        {/* Left — kept empty so the guider stays centred */}
        <div aria-hidden="true" />

        {/* Center — Navigation Guider island */}
        <NavigationGuider active={active} />

        {/* Right — single Say Hi pill */}
        <div className="justify-self-end pt-0.5">
          <Magnetic strength={0.25}>
            <GlassButton variant="primary" size="sm" dir="ne" onClick={() => scrollToSection('contact')}>
              Say Hi
            </GlassButton>
          </Magnetic>
        </div>
      </div>
    </motion.header>
  );
}

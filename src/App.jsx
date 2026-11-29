import { useCallback, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import useActiveSection from './hooks/useActiveSection';
import { sections } from './data/portfolioData';
import { EASE } from './lib/utils';
import { scrollToSection } from './lib/scroll';
import SmoothScrollProvider from './components/SmoothScrollProvider';
import CyberneticEyeBackground from './components/CyberneticEyeBackground';
import { ToastProvider } from './components/Toast';
import Cursor from './components/Cursor';
import Grain from './components/Grain';
import LeftRail from './components/LeftRail';
import TopNav from './components/TopNav';
import FullScreenMenu from './components/FullScreenMenu';
import ProjectDrawer from './components/ProjectDrawer';
import Hero from './sections/Hero';
import About from './sections/About';
import Builds from './sections/Builds';
import Arsenal from './sections/Arsenal';
import Contact from './sections/Contact';

const SECTION_IDS = sections.map((s) => s.id);

export default function App() {
  const active = useActiveSection(SECTION_IDS);
  const [menuOpen, setMenuOpen] = useState(false);
  const [project, setProject] = useState(null);

  const openMenu = useCallback(() => setMenuOpen(true), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const closeProject = useCallback(() => setProject(null), []);

  return (
    <MotionConfig reducedMotion="user" transition={{ ease: EASE, duration: 0.8 }}>
      <SmoothScrollProvider>
        <ToastProvider>
          <a
            href="#about"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('about');
            }}
            className="hud sr-only z-[120] rounded-full bg-white/15 px-4 py-2 text-white backdrop-blur-xl focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
          >
            Skip to content
          </a>

          {/* Persistent full-viewport V2 Cybernetic Eye behind every section */}
          <CyberneticEyeBackground />
          <Grain />

          {/* Liquid-glass lens: referenced by stationary .is-refract glass layers only */}
          <svg width="0" height="0" aria-hidden="true" focusable="false" className="pointer-events-none absolute">
            <filter id="liquid-glass-refract" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
              <feTurbulence type="fractalNoise" baseFrequency="0.009 0.015" numOctaves="2" seed="7" result="noise" />
              <feGaussianBlur in="noise" stdDeviation="2.2" result="soft" />
              <feDisplacementMap in="SourceGraphic" in2="soft" scale="14" xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </svg>

          <Cursor />
          <LeftRail active={active} onMenu={openMenu} />
          <TopNav active={active} />
          <FullScreenMenu open={menuOpen} onClose={closeMenu} active={active} />

          {/* Transparent sections layered over the eye */}
          <main className="relative z-[1] bg-transparent lg:pl-16">
            <Hero />
            <About />
            <Builds onOpen={setProject} />
            <Arsenal />
            <Contact />
          </main>

          <ProjectDrawer project={project} onClose={closeProject} />
        </ToastProvider>
      </SmoothScrollProvider>
    </MotionConfig>
  );
}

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
import TopNav from './components/TopNav';
import Sidebar from './components/Sidebar';
import ProjectDrawer from './components/ProjectDrawer';
import Hero from './sections/Hero';
import About from './sections/About';
import Builds from './sections/Builds';
import Arsenal from './sections/Arsenal';
import Contact from './sections/Contact';

const SECTION_IDS = sections.map((s) => s.id);

export default function App() {
  const active = useActiveSection(SECTION_IDS);
  const [project, setProject] = useState(null);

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

          <Cursor />
          <Sidebar active={active} onOpenProject={setProject} />
          <TopNav active={active} />

          {/* Transparent sections layered over the eye */}
          <main className="relative z-[1] bg-transparent md:pl-[calc(var(--sb-w)+16px)]">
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

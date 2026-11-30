import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Box, ChevronLeft, ChevronRight, Fan, Flame, HeartPulse, Home, Layers, LayoutGrid, Mail, Menu, Search, Server, User, X } from 'lucide-react';
import { guide, profile, projects, sections, socials } from '../data/portfolioData';
import { lockScroll, scrollToSection, unlockScroll } from '../lib/scroll';
import { EASE, cn } from '../lib/utils';
import useMediaQuery from '../hooks/useMediaQuery';
import { SocialIcon } from './Icons';
import GlassButton from './GlassButton';

const SECTION_ICON = { home: Home, about: User, builds: LayoutGrid, stack: Layers, contact: Mail };
const PROJECT_ICON = { flare: Flame, aura: HeartPulse, three: Box, flask: Server, hardware: Fan };
const CONNECT = ['github', 'instagram', 'x'].map((id) => socials.find((s) => s.id === id));
const SEARCHABLE = [
  ...sections.map((s) => ({ key: `s-${s.id}`, label: guide[s.id].title, icon: SECTION_ICON[s.id], section: s.id })),
  ...projects.map((p) => ({ key: `p-${p.id}`, label: p.shortTitle ?? p.title, icon: PROJECT_ICON[p.id], project: p })),
];

/**
 * Collapsible floating dark-glass sidebar (desktop ≥ 768px) / slide-over
 * drawer behind a top-left trigger (mobile). One top-level backdrop-filter on
 * the container; nothing inside it blurs again. Publishes its width as
 * --sb-w so <main> and the header offset themselves with no React plumbing.
 */
export default function Sidebar({ active, onOpenProject }) {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const [collapsed, setCollapsed] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeRef = useRef(null);

  useEffect(() => {
    document.documentElement.style.setProperty('--sb-w', collapsed ? '68px' : '248px');
  }, [collapsed]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    lockScroll();
    const onKey = (e) => e.key === 'Escape' && setMobileOpen(false);
    window.addEventListener('keydown', onKey);
    const t = window.setTimeout(() => closeRef.current?.focus(), 50);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
      unlockScroll();
    };
  }, [mobileOpen]);

  // Navigation runs after the mobile drawer has released the scroll lock.
  const go = (fn) => {
    if (isDesktop) return fn();
    setMobileOpen(false);
    window.setTimeout(fn, 60);
  };

  if (isDesktop) {
    return (
      <aside
        aria-label="Site sidebar"
        style={{ width: collapsed ? 68 : 248 }}
        className="sidebar-glass fixed bottom-4 left-4 top-4 z-[55] flex flex-col rounded-[22px] transition-[width] duration-[280ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
      >
        <SidebarBody
          expanded={!collapsed}
          active={active}
          go={go}
          onOpenProject={onOpenProject}
          onExpand={() => setCollapsed(false)}
        />
        {/* Edge toggle straddling the right border */}
        <div className="group absolute -right-[13px] top-[58px] z-10">
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand menu' : 'Collapse menu'}
            aria-expanded={!collapsed}
            className="gbtn gbtn-ghost h-[26px] w-[26px]"
          >
            {collapsed ? <ChevronRight size={14} strokeWidth={2.2} /> : <ChevronLeft size={14} strokeWidth={2.2} />}
          </button>
          <span className="pointer-events-none absolute left-[34px] top-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-[rgba(14,14,20,0.92)] px-3 py-1.5 text-[12px] text-white opacity-0 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.14)] transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100">
            {collapsed ? 'Expand menu' : 'Collapse menu'}
          </span>
        </div>
      </aside>
    );
  }

  return (
    <>
      <div className="fixed left-4 top-3 z-[55]">
        <GlassButton variant="cool" size="md" icon={Menu} aria-label="Open menu" aria-expanded={mobileOpen} onClick={() => setMobileOpen(true)} />
      </div>
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.button
              key="sb-backdrop"
              type="button"
              aria-label="Close menu"
              onClick={() => setMobileOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[90] cursor-default bg-[rgba(4,4,8,0.6)]"
            />
            <motion.aside
              key="sb-drawer"
              aria-label="Site sidebar"
              initial={{ x: '-105%' }}
              animate={{ x: 0 }}
              exit={{ x: '-105%' }}
              transition={{ duration: 0.45, ease: EASE }}
              className="sidebar-glass fixed bottom-3 left-3 top-3 z-[91] flex w-[min(248px,calc(100vw-24px))] flex-col rounded-[22px]"
            >
              <SidebarBody expanded active={active} go={go} onOpenProject={onOpenProject} onExpand={() => {}} />
              <GlassButton
                ref={closeRef}
                variant="ghost"
                size="sm"
                icon={X}
                aria-label="Close menu"
                onClick={() => setMobileOpen(false)}
                wrapClassName="absolute right-3 top-3"
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

function SidebarBody({ expanded, active, go, onOpenProject, onExpand }) {
  const [query, setQuery] = useState('');
  const [focusSearch, setFocusSearch] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (expanded && focusSearch) {
      inputRef.current?.focus();
      setFocusSearch(false);
    }
  }, [expanded, focusSearch]);

  const q = query.trim().toLowerCase();
  const results = q ? SEARCHABLE.filter((r) => r.label.toLowerCase().includes(q)) : [];
  const run = (r) => {
    setQuery('');
    go(() => (r.section ? scrollToSection(r.section) : onOpenProject(r.project)));
  };

  return (
    <>
      {/* Window header */}
      <div className={cn('flex gap-[5px] pt-4', expanded ? 'px-4' : 'justify-center')} aria-hidden="true">
        <span className="h-[7px] w-[7px] rounded-full bg-[#ff5f57]" />
        <span className="h-[7px] w-[7px] rounded-full bg-[#febc2e]" />
        <span className="h-[7px] w-[7px] rounded-full bg-[#28c840]" />
      </div>
      <button
        type="button"
        onClick={() => go(() => scrollToSection('home'))}
        className={cn('mt-3 flex items-center gap-2.5 text-left', expanded ? 'px-4' : 'justify-center')}
        aria-label={`${profile.name} — back to top`}
      >
        <span className="bg-gradient-to-br from-[#e879f9] to-[#7c3aed] bg-clip-text font-display text-[22px] font-extrabold leading-none text-transparent">S</span>
        {expanded && <span className="whitespace-nowrap text-[13px] font-semibold text-white">Portfolio</span>}
      </button>

      {/* Profile row */}
      <div className={cn('mt-3 flex items-center gap-3 border-y border-white/[0.08] py-3', expanded ? 'px-4' : 'justify-center')}>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#a82dff] to-[#d72682] text-[12px] font-bold text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.5)]">
          SS
        </span>
        {expanded && (
          <span className="min-w-0">
            <span className="block truncate text-[13.5px] font-semibold text-white">{profile.name}</span>
            <span className="block truncate text-[11.5px] text-ash">
              {profile.role} · {profile.studio}
            </span>
          </span>
        )}
      </div>

      {/* Quick-jump search */}
      <div className={cn('py-3', expanded ? 'px-3' : 'flex justify-center')}>
        {expanded ? (
          <label className="glass-input flex items-center gap-2 px-3.5 py-2">
            <Search size={14} className="shrink-0 text-ash" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && results[0]) run(results[0]);
                if (e.key === 'Escape') setQuery('');
              }}
              placeholder="Search..."
              aria-label="Search sections and builds"
              className="w-full bg-transparent text-[13px] text-white placeholder:text-ash/70 focus:outline-none"
            />
          </label>
        ) : (
          <button
            type="button"
            aria-label="Search"
            title="Search"
            onClick={() => {
              onExpand();
              setFocusSearch(true);
            }}
            className="glass-input grid h-9 w-9 place-items-center text-ash hover:text-white"
          >
            <Search size={15} />
          </button>
        )}
      </div>

      <nav data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-3">
        {q ? (
          <Group label="Results" expanded={expanded}>
            {results.length ? (
              results.map((r) => <Row key={r.key} icon={r.icon} label={r.label} expanded={expanded} onClick={() => run(r)} />)
            ) : (
              <p className="px-4 py-2 text-[12.5px] text-ash">No matches</p>
            )}
          </Group>
        ) : (
          <>
            <Group label="Menu" expanded={expanded}>
              {sections.map((s) => (
                <Row
                  key={s.id}
                  icon={SECTION_ICON[s.id]}
                  label={guide[s.id].title}
                  expanded={expanded}
                  active={active === s.id}
                  badge={s.id === 'builds' ? projects.length : undefined}
                  onClick={() => go(() => scrollToSection(s.id))}
                />
              ))}
            </Group>
            <Group label="Work" expanded={expanded}>
              {projects.map((p) => (
                <Row
                  key={p.id}
                  icon={PROJECT_ICON[p.id]}
                  label={p.shortTitle ?? p.title}
                  expanded={expanded}
                  onClick={() => go(() => onOpenProject(p))}
                />
              ))}
            </Group>
            <Group label="General" expanded={expanded}>
              {CONNECT.map((s) => (
                <Row key={s.id} label={s.label} expanded={expanded} href={s.href} iconNode={<SocialIcon id={s.id} size={16} />} />
              ))}
              <Row icon={Mail} label="Email" expanded={expanded} href={`mailto:${profile.email}`} />
            </Group>
          </>
        )}
      </nav>
    </>
  );
}

function Group({ label, expanded, children }) {
  return (
    <div className="mt-2 border-t border-white/[0.08] pt-2 first:mt-0 first:border-t-0">
      <p
        className={cn(
          'pb-1.5 font-mono uppercase text-ash/70',
          expanded ? 'px-4 text-[10px] tracking-[0.14em]' : 'text-center text-[8px] tracking-[0.08em]'
        )}
      >
        {label}
      </p>
      {children}
    </div>
  );
}

function Row({ icon: Icon, iconNode, label, expanded, active, badge, onClick, href }) {
  const Tag = href ? 'a' : 'button';
  const linkProps = href ? { href, target: href.startsWith('mailto:') ? undefined : '_blank', rel: 'noopener noreferrer' } : { type: 'button', onClick };
  return (
    <Tag
      {...linkProps}
      aria-label={label}
      aria-current={active ? 'true' : undefined}
      title={expanded ? undefined : label}
      className={cn(
        'relative flex h-10 w-full items-center gap-3 overflow-hidden whitespace-nowrap pl-[23px] text-[13.5px] transition-colors duration-200',
        active ? 'text-white' : 'text-ash hover:bg-white/[0.05] hover:text-white'
      )}
    >
      {/* full-bleed active strip */}
      {active && <motion.span layoutId="sb-active" transition={{ duration: 0.45, ease: EASE }} className="nav-active absolute inset-0" />}
      <span className="relative grid h-[22px] w-[22px] shrink-0 place-items-center">
        {iconNode ?? <Icon size={17} strokeWidth={1.9} />}
        {badge && !expanded && <span className="absolute -right-1.5 -top-1 h-2 w-2 rounded-full bg-[#e879f9]" aria-hidden="true" />}
      </span>
      <span className={cn('relative transition-opacity duration-200', expanded ? 'opacity-100' : 'opacity-0')}>{label}</span>
      {badge && expanded && (
        <span className="relative ml-auto mr-4 grid h-5 min-w-5 place-items-center rounded-full bg-white/15 px-1.5 text-[11px] font-semibold text-white">
          {badge}
        </span>
      )}
    </Tag>
  );
}

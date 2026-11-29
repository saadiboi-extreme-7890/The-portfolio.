import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import { SECTION_TOTAL, contact, profile, socials } from '../data/portfolioData';
import { scrollToSection } from '../lib/scroll';
import { EASE, reveal } from '../lib/utils';
import GlassPanel from '../components/GlassPanel';
import Magnetic from '../components/Magnetic';
import GlassButton from '../components/GlassButton';
import { SocialIcon } from '../components/Icons';
import { useCopy } from '../components/Toast';

function SocialTile({ s, onCopy }) {
  const inner = (
    <>
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-hairline text-alabaster transition-colors duration-500 group-hover:border-iris group-hover:text-iris">
        <SocialIcon id={s.id} size={16} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="hud-sm text-steel">
          {s.label}
          {!s.href && <span className="text-iris"> · Click to copy</span>}
        </span>
        <span className="mt-0.5 break-all text-[14.5px] leading-snug text-alabaster">{s.handle}</span>
      </span>
      {s.href ? (
        <ArrowUpRight size={15} className="shrink-0 text-steel transition-all duration-500 group-hover:rotate-45 group-hover:text-iris" />
      ) : (
        <Copy size={14} className="shrink-0 text-steel transition-colors duration-500 group-hover:text-iris" />
      )}
    </>
  );
  const cls =
    'group flex h-full w-full items-center gap-4 p-4 text-left transition-shadow duration-500 hover:shadow-[0_0_0_1px_rgba(255,42,84,0.25),0_20px_50px_-20px_rgba(255,42,84,0.45)]';

  return s.href ? (
    <GlassPanel as="a" href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`${s.label} — ${s.handle}`} className={cls}>
      {inner}
    </GlassPanel>
  ) : (
    <GlassPanel as="button" type="button" onClick={onCopy} aria-label={`Copy ${s.label} handle ${s.handle}`} className={cls}>
      {inner}
    </GlassPanel>
  );
}

export default function Contact() {
  const copy = useCopy();
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    const ok = await copy(profile.email, 'EMAIL COPIED TO CLIPBOARD');
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section id="contact" className="section-pad relative overflow-hidden pb-6 pt-24 lg:pt-36">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/2 h-[70vmin] w-[110vmin] -translate-x-1/2 translate-y-1/3 rounded-full bg-[radial-gradient(ellipse,rgba(138,63,252,0.12),rgba(255,42,84,0.05)_40%,transparent_70%)]"
      />
      <div className="container-x relative">
        <motion.div {...reveal(0)} className="hud mb-8 flex items-center gap-4 text-steel">
          <span className="text-iris">05 / {SECTION_TOTAL}</span>
          <span className="hairline-x flex-1" />
          <span className="hidden sm:inline">{contact.kicker}</span>
        </motion.div>

        <motion.h2
          className="display text-[clamp(1.9rem,7.8vw,9rem)]"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
        >
          {contact.title.map((line, i) => (
            <span key={line} className="block overflow-hidden pb-[0.05em]">
              <motion.span
                className={i === 1 ? 'block text-iris' : 'block'}
                variants={{ hidden: { y: '105%' }, show: { y: '0%' } }}
                transition={{ duration: 1.05, ease: EASE, delay: i * 0.08 }}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </motion.h2>

        {/* Terminal */}
        <motion.div {...reveal(0.1)} className="mt-14 lg:mt-20">
          <GlassPanel dense className="overflow-hidden">
            <div className="flex items-center justify-between gap-4 border-b border-hairline px-5 py-3.5 sm:px-7">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]/80" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]/70" />
                </span>
                <span className="hud-sm truncate whitespace-nowrap text-steel">~/628-studio/contact</span>
              </div>
              <span className="hud-sm flex shrink-0 items-center gap-2 whitespace-nowrap text-steel">
                Session <span className="text-iris">Open</span>
                <span className="anim-blink h-3 w-1.5 rounded-sm bg-iris" aria-hidden="true" />
              </span>
            </div>

            <div className="grid gap-10 p-5 sm:p-7 lg:grid-cols-12 lg:gap-8 lg:p-10">
              <div className="lg:col-span-5">
                <p className="font-mono text-[13px] text-iris">
                  &gt; <span className="text-alabaster">{contact.prompt}</span>
                </p>
                <p className="mt-4 text-[16px] leading-relaxed text-ash">{contact.text}</p>
                <p className="hud-sm mt-6 text-steel">
                  {profile.location} — {profile.coords}
                </p>
              </div>

              <div className="flex flex-col gap-4 lg:col-span-7">
                {/* Email module */}
                <div className="rounded-[22px] bg-white/[0.04] p-4 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12),inset_0_1px_1px_rgba(255,255,255,0.12)] sm:p-5">
                  <span className="text-[12.5px] font-medium text-ash">Email · best way to reach me</span>
                  <a
                    href={`mailto:${profile.email}`}
                    className="mt-3 block break-all font-mono text-[clamp(1.05rem,2.4vw,1.9rem)] leading-tight text-alabaster transition-colors duration-500 hover:text-iris"
                  >
                    {profile.email}
                  </a>
                  <div className="mt-5 flex flex-wrap gap-2.5">
                    <GlassButton variant="secondary" dir="n" icon={copied ? Check : Copy} onClick={copyEmail}>
                      {copied ? 'Copied' : 'Copy Email'}
                    </GlassButton>
                    <Magnetic strength={0.3}>
                      <GlassButton as="a" href={`mailto:${profile.email}`} variant="primary" dir="ne">
                        Send Email
                      </GlassButton>
                    </Magnetic>
                  </div>
                </div>

                {/* Social grid */}
                <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {socials.map((s) => (
                    <li key={s.id} className={s.id === 'discord' ? 'sm:col-span-2' : ''}>
                      <SocialTile s={s} onCopy={() => copy(s.copy, s.toast)} />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </GlassPanel>
        </motion.div>

        {/* Footer */}
        <footer className="mt-20 flex flex-col-reverse items-start gap-6 border-t border-hairline pb-10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <span className="hud-sm text-steel">{contact.footer}</span>
          <Magnetic strength={0.4}>
            <GlassButton variant="secondary" size="sm" dir="n" onClick={() => scrollToSection('top')}>
              Back to top
            </GlassButton>
          </Magnetic>
        </footer>
      </div>
    </section>
  );
}

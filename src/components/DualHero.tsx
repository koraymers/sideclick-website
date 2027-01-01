import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Check, Copy, Download, ShieldCheck, Terminal } from 'lucide-react';
import type { SiteTranslations } from '../i18n/types';
import { getLocalizedPath, type LocaleCode } from '../i18n/config';
import { SITE_BRAND } from '../lib/constants';
import {
  SlotCmdTabIcon,
  SlotMouseIcon,
  SlotScrollIcon,
  SlotWindowsIcon,
} from './EditorialIcons';

interface DualHeroProps {
  locale: LocaleCode;
  light: SiteTranslations['heroLight'];
  dark: SiteTranslations['heroDark'];
}

const DOT_COLORS = ['#28c840', '#febc2e', '#8b6eff'];

const CUTOUT_STYLES = [
  { bg: '#1b1d24', fg: '#f2f3f7', rot: -4, serif: false },
  { bg: '#f2f3f7', fg: '#111216', rot: 3, serif: true },
  { bg: '#c8c0ff', fg: '#111216', rot: -2, serif: false },
  { bg: '#4ade80', fg: '#111216', rot: 4, serif: false },
  { bg: '#f3ebdd', fg: '#111216', rot: -3, serif: true },
  { bg: '#8b6eff', fg: '#ffffff', rot: 2.5, serif: false },
  { bg: '#febc2e', fg: '#111216', rot: -3.5, serif: false },
  { bg: '#f2f3f7', fg: '#111216', rot: 2, serif: true },
];

export const DualHero: React.FC<DualHeroProps> = ({ locale, light, dark }) => {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [slotIdx, setSlotIdx] = useState<number[]>([0, 0, 0, 0]);
  const [copiedBrew, setCopiedBrew] = useState(false);
  const [darkCardActive, setDarkCardActive] = useState(false);
  const [releaseVersion, setReleaseVersion] = useState('v2.3.0');

  useEffect(() => {
    setTheme(document.documentElement.classList.contains('ld-th-dark') ? 'dark' : 'light');
    const handler = (ev: Event) => {
      const detail = (ev as CustomEvent<'light' | 'dark'>).detail;
      if (detail === 'light' || detail === 'dark') setTheme(detail);
    };
    window.addEventListener('sideclick-theme-change', handler);

    fetch('/api/release')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { tagName?: string } | null) => {
        if (data?.tagName) setReleaseVersion(data.tagName);
      })
      .catch(() => {});

    return () => window.removeEventListener('sideclick-theme-change', handler);
  }, []);

  const cycleSlot = (i: number) => {
    setSlotIdx((prev) => prev.map((val, idx) => (idx === i ? (val + 1) % 3 : val)));
  };

  const copyBrew = async () => {
    try {
      await navigator.clipboard.writeText(SITE_BRAND.brewInstallCmd);
      setCopiedBrew(true);
      window.posthog?.capture('command_copied', { command_type: 'brew_install', placement: 'hero' });
      setTimeout(() => setCopiedBrew(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const renderSlotIcon = (id: 'mouse' | 'scroll' | 'windows' | 'cmdtab') => {
    if (id === 'mouse') return <SlotMouseIcon />;
    if (id === 'scroll') return <SlotScrollIcon />;
    if (id === 'windows') return <SlotWindowsIcon />;
    return <SlotCmdTabIcon />;
  };

  const featuresUrl = getLocalizedPath(locale, 'features');
  const darkChars = [...dark.cutoutWords[0], ' ', ...dark.cutoutWords[1]];

  return (
    <section id="top" data-ph-placement="hero" className="relative pt-[132px] pb-16 sm:pt-[152px] sm:pb-20 px-4 sm:px-6 overflow-x-clip">
      <AnimatePresence mode="wait" initial={false}>
        {theme === 'light' ? (
          <motion.div
            key="hero-light"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="max-w-[1200px] mx-auto text-center"
          >
            {/* Interactive 4-slot H1 (Graphyn 1-1 composition) */}
            <h1 className="ld-h1 max-w-[1040px] mx-auto text-[var(--ink)]">
              <span>{light.h1Start}</span>{' '}
              <span className="ld-hero-slots-grid inline">
                {light.slots.map((slot, i) => {
                  const stateText = slot.states[slotIdx[i]];
                  const dotColor = DOT_COLORS[slotIdx[i]];
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => cycleSlot(i)}
                      className="ld-slot"
                      title={`${slot.label}: ${stateText}`}
                      aria-label={`${slot.label}: ${stateText}`}
                    >
                      {renderSlotIcon(slot.id)}
                      <span
                        className="ld-slot-dot"
                        style={{ backgroundColor: dotColor }}
                        aria-hidden="true"
                      />
                      <span className="ld-tipcap">{stateText}</span>
                    </button>
                  );
                })}
              </span>{' '}
              <br className="hidden sm:block" />
              <span>{light.h1EndRegular}</span>{' '}
              <span className="serif text-[var(--accent)]">{light.h1EndSerif}</span>
            </h1>

            <p className="mt-7 text-[18px] sm:text-[21px] leading-[1.5] text-[var(--t2)] max-w-[650px] mx-auto [text-wrap:balance]">
              {light.subtitle}
            </p>

            {/* Primary CTAs */}
            <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <a
                href="/api/download"
                data-hero-cta
                className="ld-btn-primary h-[54px] px-7 text-[17px] w-full sm:w-auto"
              >
                <Download className="w-[18px] h-[18px]" aria-hidden="true" />
                <span>{light.primaryCta}</span>
                <span className="mono text-xs opacity-70 ml-1">{releaseVersion}</span>
              </a>
              <a
                href={featuresUrl}
                className="ld-btn-secondary h-[54px] px-6 text-[16px] w-full sm:w-auto"
              >
                <span>{light.secondaryCta}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>

            {/* Brutalist Green MIT Badge + Copyable Brew Pill */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <span className="ld-rt">{light.badgeText}</span>
              <button
                type="button"
                onClick={copyBrew}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-[var(--line2)] bg-[var(--card)] text-xs font-medium text-[var(--t2)] hover:text-[var(--ink)] hover:border-[var(--accent)] transition-colors"
                title={SITE_BRAND.brewInstallCmd}
              >
                <Terminal className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                <code className="mono text-[11px]">{copiedBrew ? light.copied : 'brew install --cask sideclick'}</code>
                {copiedBrew ? (
                  <Check className="w-3.5 h-3.5 text-[#0f6f3c]" aria-hidden="true" />
                ) : (
                  <Copy className="w-3 h-3 opacity-60" aria-hidden="true" />
                )}
              </button>
            </div>
            <p className="mt-3 mono text-[12px] text-[var(--t3)]">{light.badgeSub}</p>

            {/* Bottom 3-Column Overview Strip (Graphyn 1-1) */}
            <div className="mt-16 pt-10 border-t border-[var(--line)] grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-10 text-left max-w-[1160px] mx-auto">
              {/* Step 1 */}
              <div className="ld-card sm:border-0 sm:bg-transparent sm:shadow-none rounded-[22px] p-5 sm:p-0">
                <div className="flex items-center gap-2.5 mb-3">
                  <div className="w-11 h-11 rounded-2xl bg-[var(--slot)] border border-[var(--line)] flex items-center justify-center">
                    <SlotMouseIcon className="w-7 h-7" />
                  </div>
                  <div className="w-11 h-11 rounded-2xl bg-[var(--slot)] border border-[var(--line)] flex items-center justify-center">
                    <SlotScrollIcon className="w-7 h-7" />
                  </div>
                  <div className="w-11 h-11 rounded-2xl border border-dashed border-[var(--slotb)] flex items-center justify-center mono text-sm text-[var(--t3)]">
                    +
                  </div>
                </div>
                <h2 className="text-[17px] font-semibold text-[var(--ink)]">{light.steps[0].title}</h2>
                <p className="mt-1 text-[14px] leading-relaxed text-[var(--t2)]">{light.steps[0].desc}</p>
              </div>

              {/* Step 2 */}
              <div className="ld-card sm:border-0 sm:bg-transparent sm:shadow-none rounded-[22px] p-5 sm:p-0">
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {light.steps[1].chips.map((chip) => (
                    <span
                      key={chip}
                      className="px-2.5 py-1 rounded-full bg-[var(--card)] border border-[var(--line2)] text-[12px] font-medium text-[var(--ink)]"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
                <h2 className="text-[17px] font-semibold text-[var(--ink)]">{light.steps[1].title}</h2>
                <p className="mt-1 text-[14px] leading-relaxed text-[var(--t2)]">{light.steps[1].desc}</p>
              </div>

              {/* Step 3 */}
              <div className="ld-card sm:border-0 sm:bg-transparent sm:shadow-none rounded-[22px] p-5 sm:p-0">
                <div className="flex items-center justify-between gap-2 mb-3 px-3 py-2 rounded-2xl bg-[var(--card)] border border-[var(--line2)]">
                  <div className="flex items-center gap-2 min-w-0">
                    <ShieldCheck className="w-4 h-4 text-[#0f6f3c] shrink-0" aria-hidden="true" />
                    <span className="text-xs font-medium text-[var(--ink)] truncate">{light.steps[2].promptTitle}</span>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[var(--lavw)] text-[var(--lavt)] text-[11px] font-semibold shrink-0">
                    {light.steps[2].promptAction}
                  </span>
                </div>
                <h2 className="text-[17px] font-semibold text-[var(--ink)]">{light.steps[2].title}</h2>
                <p className="mt-1 text-[14px] leading-relaxed text-[var(--t2)]">{light.steps[2].desc}</p>
              </div>
            </div>
          </motion.div>
        ) : (
          /* ---------- DARK HERO (Graphyn Cutout Ransom-Note Letters + 3D Mechanical Key) ---------- */
          <motion.div
            key="hero-dark"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="max-w-[1180px] mx-auto"
          >
            <div className="text-center">
              <p className="mono text-[12px] tracking-[0.22em] uppercase text-[var(--t3)] mb-6">
                {dark.eyebrow}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3" aria-label={`${dark.cutoutWords[0]} ${dark.cutoutWords[1]}`}>
                {darkChars.map((ch, idx) => {
                  if (ch === ' ') {
                    return <span key={`sp-${idx}`} className="w-4 sm:w-8" aria-hidden="true" />;
                  }
                  const st = CUTOUT_STYLES[idx % CUTOUT_STYLES.length];
                  return (
                    <span
                      key={`ch-${idx}`}
                      className={`ld-cutout ${st.serif ? 'serif' : 'font-bold'}`}
                      style={{
                        backgroundColor: st.bg,
                        color: st.fg,
                        transform: `rotate(${st.rot}deg)`,
                      }}
                    >
                      {ch}
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              {/* Left Split */}
              <div className="lg:col-span-7 text-left">
                <h1 className="text-[clamp(34px,4.4vw,58px)] font-medium leading-[1.05] tracking-[-0.04em] text-[var(--ink)]">
                  {dark.h2Line1}
                  <br />
                  <span className="text-[var(--t3)]">{dark.h2Line2}</span>
                </h1>
                <p className="mt-5 text-[18px] leading-[1.55] text-[var(--t2)] max-w-[560px]">
                  {dark.subtitle}
                </p>

                <div className="mt-6 flex flex-wrap gap-2">
                  {dark.chips.map((chip) => (
                    <span
                      key={chip}
                      className="px-3.5 py-1.5 rounded-full bg-[var(--card)] border border-[var(--line2)] text-[13px] font-medium text-[var(--ink)]"
                    >
                      {chip}
                    </span>
                  ))}
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a
                    href="/api/download"
                    data-hero-cta
                    className="ld-btn-primary h-[54px] px-7 text-[17px]"
                  >
                    <Download className="w-[18px] h-[18px]" aria-hidden="true" />
                    <span>{dark.primaryCta}</span>
                    <span className="mono text-xs opacity-65">{releaseVersion}</span>
                  </a>
                  <span className="ld-rt">{dark.badgeText}</span>
                </div>
              </div>

              {/* Right Split: Interactive Approval / Profile Card + 3D Cream Mechanical Keycap */}
              <div className="lg:col-span-5">
                <div className="ld-card rounded-[32px] p-6 sm:p-7 relative overflow-hidden">
                  <div className="flex items-center justify-between mb-4">
                    <span className="mono text-[11px] tracking-wider uppercase text-[var(--lavt)]">
                      {dark.cardEyebrow}
                    </span>
                    <span className="w-2.5 h-2.5 rounded-full bg-[#4ade80] ld-breath" aria-hidden="true" />
                  </div>

                  <div className="flex items-center gap-3.5 mb-5">
                    <img
                      src="/brand/app-icon-128.webp"
                      alt="SideClick App Icon"
                      width={52}
                      height={52}
                      className="rounded-2xl shadow-lg"
                    />
                    <div>
                      <h2 className="text-[20px] font-semibold tracking-tight text-[var(--ink)]">
                        {dark.cardTitle}
                      </h2>
                      <p className="mono text-[12px] text-[var(--t3)] mt-0.5">
                        {dark.cardSubtitle}
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-[var(--slot)] border border-[var(--line)] mb-5 flex items-center justify-between gap-4">
                    <span className="text-sm text-[var(--t2)]">
                      {darkCardActive ? dark.cardConfirmed : 'M4 → Back · M5 → F12 · M3 → Wheel'}
                    </span>
                    {darkCardActive && (
                      <button
                        type="button"
                        onClick={() => setDarkCardActive(false)}
                        className="mono text-[11px] underline text-[var(--lavt)] shrink-0"
                      >
                        {dark.cardReset}
                      </button>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => setDarkCardActive(true)}
                      data-pressed={darkCardActive ? 'true' : undefined}
                      className={`ld-key h-14 px-8 text-[17px] ${darkCardActive ? 'ld-key-ok' : ''}`}
                      style={{ backgroundColor: darkCardActive ? '#4ade80' : '#f3ebdd' }}
                    >
                      {darkCardActive ? dark.cardButtonActive : dark.cardButtonIdle}
                    </button>
                    <button
                      type="button"
                      onClick={copyBrew}
                      className="mono text-[11px] text-[var(--t3)] hover:text-[var(--ink)] flex items-center gap-1.5 transition-colors"
                    >
                      <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{copiedBrew ? light.copied : 'brew cask'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Check, Copy, Download, ShieldCheck, Terminal } from 'lucide-react';
import type { SiteTranslations } from '../i18n/types';
import { getLocalizedPath, type LocaleCode } from '../i18n/config';
import { SITE_BRAND } from '../lib/constants';
import { trackEvent } from '../lib/analytics';
import { PerAppProfileDemo, renderAppIcon } from './PerAppProfileDemo';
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
  automations: SiteTranslations['automations'];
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

export const DualHero: React.FC<DualHeroProps> = ({ locale, light, dark, automations }) => {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [slotIdx, setSlotIdx] = useState<number[]>([0, 0, 0, 0]);
  const [copiedBrew, setCopiedBrew] = useState(false);
  const [previewAppIdx, setPreviewAppIdx] = useState(0);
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
    const nextStateIdx = (slotIdx[i] + 1) % 3;
    setSlotIdx((prev) => prev.map((val, idx) => (idx === i ? nextStateIdx : val)));
    const slot = light.slots[i];
    if (slot) {
      trackEvent('hero_slot_cycled', {
        slot_id: slot.id,
        state: slot.states[nextStateIdx],
        locale,
      });
    }
  };

  const cyclePreviewApp = () => {
    const nextIdx = (previewAppIdx + 1) % automations.profiles.length;
    setPreviewAppIdx(nextIdx);
    const nextApp = automations.profiles[nextIdx];
    if (nextApp) {
      trackEvent('profile_app_switched', { app: nextApp.id, surface: 'hero_light_strip' });
    }
  };

  const copyBrew = async (source: 'hero_light' | 'hero_dark') => {
    try {
      await navigator.clipboard.writeText(SITE_BRAND.brewInstallCmd);
      setCopiedBrew(true);
      trackEvent('brew_command_copied', { surface: source, locale });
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
  const activePreviewApp = automations.profiles[previewAppIdx] ?? automations.profiles[0];

  return (
    <section id="top" className="relative pt-[132px] pb-16 sm:pt-[152px] sm:pb-20 px-4 sm:px-6 overflow-x-clip">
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
                data-track-download="hero_light"
                className="ld-btn-primary h-[54px] px-7 text-[17px] w-full sm:w-auto"
              >
                <Download className="w-[18px] h-[18px]" aria-hidden="true" />
                <span>{light.primaryCta}</span>
                <span className="mono text-xs opacity-70 ml-1">{releaseVersion}</span>
              </a>
              <a
                href={featuresUrl}
                onClick={() => trackEvent('explore_features_click', { surface: 'hero_light', locale })}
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
                onClick={() => copyBrew('hero_light')}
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

              {/* Step 3: Interactive 3-App Profile Cycle Chip */}
              <div className="ld-card sm:border-0 sm:bg-transparent sm:shadow-none rounded-[22px] p-5 sm:p-0">
                <button
                  type="button"
                  onClick={cyclePreviewApp}
                  className="w-full flex items-center justify-between gap-2 mb-3 px-3 py-2 rounded-2xl bg-[var(--card)] border border-[var(--line2)] hover:border-[var(--accent)] transition-colors text-left"
                  title={activePreviewApp.rules[0].action}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <ShieldCheck className="w-4 h-4 text-[#0f6f3c] shrink-0" aria-hidden="true" />
                    <span className="text-xs font-medium text-[var(--ink)] truncate">
                      {light.steps[2].promptTitle}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--lavw)] text-[var(--lavt)] text-[11px] font-semibold shrink-0">
                    {renderAppIcon(activePreviewApp.id, 'w-3.5 h-3.5 shrink-0')}
                    <span>
                      {activePreviewApp.name} · {activePreviewApp.rules[0].key}
                    </span>
                  </span>
                </button>
                <h2 className="text-[17px] font-semibold text-[var(--ink)]">{light.steps[2].title}</h2>
                <p className="mt-1 text-[14px] leading-relaxed text-[var(--t2)]">{light.steps[2].desc}</p>
              </div>
            </div>
          </motion.div>
        ) : (
          /* ---------- DARK HERO (Graphyn Cutout Ransom-Note Letters + 3-App Per-App Profile Demo) ---------- */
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
              <div
                className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2.5 sm:gap-x-7"
                aria-label={`${dark.cutoutWords[0]} ${dark.cutoutWords[1]}`}
              >
                {dark.cutoutWords.map((word, wordIdx) => {
                  const charOffset = dark.cutoutWords
                    .slice(0, wordIdx)
                    .reduce((sum, w) => sum + w.length + 1, 0);
                  return (
                    <span
                      key={`${word}-${wordIdx}`}
                      className="inline-flex flex-nowrap items-center gap-1 sm:gap-2.5"
                    >
                      {[...word].map((ch, localIdx) => {
                        const st = CUTOUT_STYLES[(charOffset + localIdx) % CUTOUT_STYLES.length];
                        return (
                          <span
                            key={`ch-${wordIdx}-${localIdx}`}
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
                    data-track-download="hero_dark"
                    className="ld-btn-primary h-[54px] px-7 text-[17px]"
                  >
                    <Download className="w-[18px] h-[18px]" aria-hidden="true" />
                    <span>{dark.primaryCta}</span>
                    <span className="mono text-xs opacity-65">{releaseVersion}</span>
                  </a>
                  <span className="ld-rt">{dark.badgeText}</span>
                </div>
              </div>

              {/* Right Split: Shared Interactive 3-App Per-App Profile & Live Remapping Demo */}
              <div className="lg:col-span-5">
                <PerAppProfileDemo
                  t={automations}
                  variant="hero"
                  brewFooter={{
                    onCopy: () => copyBrew('hero_dark'),
                    copied: copiedBrew,
                    label: copiedBrew ? light.copied : 'brew cask',
                  }}
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

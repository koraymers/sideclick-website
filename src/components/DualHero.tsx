import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Pause, Play, Terminal } from 'lucide-react';
import type { LocaleCode } from '../i18n/config';
import { getLocalizedPath } from '../i18n/config';
import type { SiteTranslations } from '../i18n/types';
import { FALLBACK_RELEASE, SITE_BRAND, getWorkspaceScreenshotPath } from '../lib/constants';
import { trackDemoEngaged, trackEvent, trackInstallIntent } from '../lib/analytics';
import { AppleGlyph } from './Navbar';

interface DualHeroProps {
  locale: LocaleCode;
  light: SiteTranslations['heroLight'];
  dark: SiteTranslations['heroDark'];
  automations: SiteTranslations['automations'];
}

const GithubGlyph: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55 0-.27-.01-1.17-.02-2.12-3.2.69-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.76 2.69 1.25 3.34.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a10.97 10.97 0 0 1 5.76 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.24 2.76.12 3.05.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.25 5.67.41.35.78 1.05.78 2.13 0 1.54-.01 2.77-.01 3.15 0 .3.2.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
  </svg>
);

const SLOT_SHOTS: Record<SiteTranslations['heroLight']['slots'][number]['id'], string> = {
  mouse: '01_buttons.webp',
  scroll: '02_point_and_scroll.webp',
  windows: '04_window_manager.webp',
  cmdtab: '05_cmd_tab.webp',
};

const SLOT_DOT_COLORS: Record<SiteTranslations['heroLight']['slots'][number]['id'], string> = {
  mouse: '#8b6eff',
  scroll: '#34d399',
  windows: '#60a5fa',
  cmdtab: '#fbbf24',
};

const CHANGELOG_NEW_IN: Record<LocaleCode, string> = {
  en: 'New in',
  tr: 'Yeni sürüm',
  es: 'Novedades en',
  'zh-hans': '新版本',
  de: 'Neu in',
  fr: 'Nouveau dans',
  it: 'Novità in',
  ru: 'Новое в',
};

const CHANGELOG_DEFAULT_TOPIC: Record<LocaleCode, string> = {
  en: 'Window Manager, Cmd+Tab & Dock Preview',
  tr: 'Pencere Yöneticisi, Cmd+Tab & Dock Önizleme',
  es: 'Gestor de ventanas, Cmd+Tab y Dock Preview',
  'zh-hans': '窗口管理、Cmd+Tab 与程序坞预览',
  de: 'Fenstermanager, Cmd+Tab & Dock-Vorschau',
  fr: 'Gestionnaire de fenêtres, Cmd+Tab & Dock',
  it: 'Window Manager, Cmd+Tab e Anteprima Dock',
  ru: 'Менеджер окон, Cmd+Tab и превью Dock',
};

function extractReleaseTopic(name: string, tagName: string, fallback: string): string {
  const cleaned = name
    .replace(new RegExp(`^SideClick\\s*`, 'i'), '')
    .replace(new RegExp(`^${tagName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*[—–:-]?\\s*`, 'i'), '')
    .trim();
  return cleaned.length >= 4 ? cleaned : fallback;
}

export const DualHero: React.FC<DualHeroProps> = ({ locale, light, dark, automations }) => {
  const [activeSlotIdx, setActiveSlotIdx] = useState(0);
  const [activeStateIdx, setActiveStateIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [copiedBrew, setCopiedBrew] = useState(false);
  const fallbackTopic = CHANGELOG_DEFAULT_TOPIC[locale] ?? CHANGELOG_DEFAULT_TOPIC.en;
  const [latestTag, setLatestTag] = useState(FALLBACK_RELEASE.tagName);
  const [latestTopic, setLatestTopic] = useState(fallbackTopic);

  const activeSlot = light.slots[activeSlotIdx] ?? light.slots[0];

  useEffect(() => {
    let active = true;
    fetch('/api/release')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { tagName?: string; name?: string } | null) => {
        if (!active || !data?.tagName) return;
        setLatestTag(data.tagName);
        if (data.name) {
          setLatestTopic(extractReleaseTopic(data.name, data.tagName, fallbackTopic));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [fallbackTopic]);

  useEffect(() => {
    if (paused) return;
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches) return;
    const id = window.setInterval(() => {
      setActiveSlotIdx((i) => (i + 1) % light.slots.length);
      setActiveStateIdx(0);
    }, 5200);
    return () => window.clearInterval(id);
  }, [paused, light.slots.length]);

  const selectSlot = (idx: number) => {
    const slotId = light.slots[idx]?.id ?? 'mouse';
    setActiveSlotIdx(idx);
    setActiveStateIdx(0);
    trackEvent('hero_slot_cycled', {
      slot_id: slotId,
      locale,
    });
    trackDemoEngaged('hero_showcase', 'slot_selected', { slot_id: slotId });
  };

  const selectState = (idx: number, label: string) => {
    setActiveStateIdx(idx);
    trackEvent('hero_state_selected', {
      slot_id: activeSlot.id,
      state_index: idx,
      state_label: label,
      locale,
    });
    trackDemoEngaged('hero_showcase', 'state_selected', { slot_id: activeSlot.id, state_index: idx });
  };

  const togglePause = () => {
    const next = !paused;
    setPaused(next);
    trackEvent('hero_animation_toggled', { paused: next, locale });
  };

  const copyBrew = async () => {
    try {
      await navigator.clipboard.writeText(SITE_BRAND.brewInstallCmd);
      setCopiedBrew(true);
      trackEvent('brew_command_copied', { surface: 'hero', locale });
      trackInstallIntent('homebrew', 'hero_brew', locale);
      setTimeout(() => setCopiedBrew(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <section id="hero" className="pt-24 sm:pt-32 pb-8 sm:pb-12">
      {/* Exact Clove 2-Column Split Hero Header */}
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] items-end">
          {/* Left: Exact Clove borderless top live-GitHub Changelog link + massive tight display H1 */}
          <div data-rise style={{ ['--n' as string]: 0 }}>
            <a
              href={getLocalizedPath(locale, 'changelog')}
              data-track-nav="changelog"
              data-track-surface="hero_changelog"
              className="group inline-flex items-center gap-2 text-sm/6 text-ink-secondary transition-colors duration-150 ease-out hover:text-ink"
            >
              <span className="font-medium text-ink">
                {CHANGELOG_NEW_IN[locale]} {latestTag}
              </span>
              <span className="truncate max-w-[28ch] sm:max-w-[44ch]">{latestTopic}</span>
              <span
                aria-hidden="true"
                className="transition-transform duration-150 ease-out group-hover:translate-x-0.5"
              >
                →
              </span>
            </a>

            <h1 className="mt-4 max-w-[18ch] text-[2.45rem]/[1.02] sm:text-[3.5rem]/[1] lg:text-[4.25rem]/[0.98] display tracking-[-0.048em] text-balance text-ink">
              <span className="block">{dark.h2Line1}</span>
              <span className="block">{dark.h2Line2}</span>
            </h1>
          </div>

          {/* Right: Intro paragraph + Primary/Secondary CTAs + caption */}
          <div data-rise style={{ ['--n' as string]: 1 }} className="pb-1">
            <p className="max-w-[46ch] text-[1.0625rem]/7 text-pretty text-ink-secondary">
              {light.subtitle}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <a
                href="/api/download"
                data-hero-cta
                data-track-download="hero_primary"
                className="btn-solid h-11 rounded-[12px] px-5 pl-4 text-[0.9375rem]"
              >
                <AppleGlyph className="w-4 h-4 -mt-0.5" />
                <span>{light.primaryCta}</span>
              </a>

              <a
                href={SITE_BRAND.repoUrl}
                target="_blank"
                rel="noopener noreferrer nofollow"
                data-track-outbound="github_hero"
                className="btn-panel h-11 rounded-[12px] px-5 pl-4 text-[0.9375rem]"
              >
                <GithubGlyph className="w-4 h-4" />
                <span>GitHub</span>
              </a>
            </div>

            <div className="mt-3 flex flex-col items-start gap-1 text-[0.8125rem] text-ink-tertiary">
              <span>{light.badgeSub}</span>
              <button
                type="button"
                onClick={copyBrew}
                className="inline-flex items-center gap-1.5 hover:text-ink transition-colors"
              >
                {copiedBrew ? (
                  <Check className="w-3 h-3 text-[#28c840]" aria-hidden="true" />
                ) : (
                  <Terminal className="w-3 h-3" aria-hidden="true" />
                )}
                <span>{copiedBrew ? light.copied : light.brewHint}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Exact Clove Wide 1360x640 macOS Wallpaper Interactive Stage */}
      <div
        data-rise
        style={{ ['--n' as string]: 2 }}
        className="mx-auto mt-10 sm:mt-14 max-w-[88rem] px-4 sm:px-6"
      >
        <div
          className={`wallpaper rounded-panel shadow-card relative flex flex-col justify-between min-h-[420px] sm:min-h-[540px] lg:min-h-[620px] px-4 sm:px-8 lg:px-12 pb-5 sm:pb-7 pt-0 ${
            paused ? 'anim-paused' : ''
          }`}
          role="region"
          aria-label="SideClick macOS app live showcase"
        >
          {/* Clove-style macOS Notch anchored to top edge with animated expand */}
          <div className="flex items-start justify-center relative z-10">
            <div className="clove-notch-anim bg-[#0b0b0e] text-white rounded-b-[18px] px-4 sm:px-5 h-8 sm:h-9 inline-flex items-center gap-2.5 shadow-lg border-x border-b border-white/10">
              <span
                className="clove-pulse-anim w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: SLOT_DOT_COLORS[activeSlot.id] }}
                aria-hidden="true"
              />
              <span className="font-app text-[12px] font-medium tracking-[-0.01em] text-white/95">
                {activeSlot.label}
              </span>
              <span className="hidden sm:inline text-white/30">·</span>
              <span className="hidden sm:inline mono text-[11px] text-white/70">
                {activeSlot.states[activeStateIdx]}
              </span>
              <span className="ml-1 px-1.5 py-0.5 rounded-full bg-white/10 mono text-[10px] text-[#4ade80]">
                {activeSlot.statusLabel}
              </span>
            </div>

            {/* Top-right Pause/Play Animation Toggle (exact Clove control) */}
            <button
              type="button"
              onClick={togglePause}
              aria-label={paused ? 'Play animations' : 'Pause animations'}
              title={paused ? 'Play animations' : 'Pause animations'}
              className="absolute right-0 top-4 sm:top-5 size-9 rounded-full bg-black/25 hover:bg-black/40 text-white backdrop-blur-md inline-flex items-center justify-center transition-colors border border-white/15"
            >
              {paused ? (
                <Play className="w-3.5 h-3.5 translate-x-[0.5px]" fill="currentColor" aria-hidden="true" />
              ) : (
                <Pause className="w-3.5 h-3.5" fill="currentColor" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Animated macOS Pointer (Clove signature floating cursor gliding over stage) */}
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="hidden lg:block clove-cursor-anim pointer-events-none absolute right-[24%] bottom-[26%] z-20 w-6 h-6 drop-shadow-[0_4px_8px_rgba(0,0,0,0.45)]"
          >
            <path
              d="M5.5 3.2v16.1l4.3-4.2 2.7 5.6 2.1-1-2.7-5.5 5.6-.1L5.5 3.2Z"
              fill="#0b0b0e"
              stroke="#ffffff"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </svg>

          {/* Center Stage: Floating Real SideClick macOS Window + Companion Dark Glass HUD */}
          <div className="my-auto py-5 sm:py-7 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px] xl:grid-cols-[minmax(0,1fr)_310px] gap-6 items-center">
            {/* Real Transparent SideClick macOS App Screenshot */}
            <div className="relative flex items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeSlot.id}
                  initial={{ opacity: 0, y: 12, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.99 }}
                  transition={{ duration: 0.34, ease: [0.32, 0.72, 0, 1] }}
                  className="w-full max-w-[780px] mx-auto clove-float-anim"
                >
                  <img
                    src={getWorkspaceScreenshotPath(SLOT_SHOTS[activeSlot.id])}
                    alt={`SideClick ${activeSlot.label}`}
                    width={1400}
                    height={917}
                    className="w-full h-auto max-h-[340px] sm:max-h-[430px] lg:max-h-[465px] object-contain mx-auto drop-shadow-[0_24px_48px_rgba(0,0,0,0.34)]"
                  />
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Companion Floating Dark Glass HUD (matches Clove's secondary floating macOS panel) */}
            <div className="hidden lg:flex flex-col gap-3">
              <div className="black-glass rounded-[20px] p-4 font-app">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
                  <div className="flex items-center gap-2 min-w-0">
                    <img
                      src="/brand/app-icon-128.webp"
                      alt=""
                      width={22}
                      height={22}
                      className="w-[22px] h-[22px] rounded-[6px] shrink-0"
                    />
                    <span className="text-[13px] font-medium text-white truncate">
                      {activeSlot.label}
                    </span>
                  </div>
                  <span className="mono text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-[#4ade80]">
                    {activeSlot.statusLabel}
                  </span>
                </div>

                {/* Clickable State Chips */}
                <div className="mt-3 space-y-1.5">
                  {activeSlot.states.map((st, idx) => {
                    const selected = activeStateIdx === idx;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => selectState(idx, st)}
                        className={`w-full text-left px-3 py-2 rounded-[11px] text-[12.5px] flex items-center justify-between gap-2 transition-colors ${
                          selected
                            ? 'bg-white/15 text-white font-medium'
                            : 'bg-white/[0.04] text-white/70 hover:bg-white/[0.08] hover:text-white'
                        }`}
                      >
                        <span className="truncate">{st}</span>
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                            selected ? 'bg-[#4ade80]' : 'bg-white/25'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Active Per-App Profiles Pill Card */}
              <div className="black-glass rounded-[18px] px-4 py-3 font-app">
                <p className="mono text-[10px] uppercase tracking-[0.12em] text-white/50 mb-2">
                  {automations.jobLabel}
                </p>
                <div className="flex items-center justify-between gap-1.5">
                  {automations.profiles.map((p) => (
                    <span
                      key={p.id}
                      className="flex-1 text-center py-1.5 px-2 rounded-[9px] bg-white/[0.07] text-[11.5px] font-medium text-white/90 truncate"
                    >
                      {p.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom-Center Floating 4-Slot Switcher (Crisp, Zero Overlap, All 8 Locales) */}
          <div className="flex justify-center relative z-10">
            <div
              className="black-glass rounded-full p-1 inline-flex flex-wrap justify-center gap-1 max-w-full"
              role="tablist"
              aria-label="Core SideClick workspaces"
            >
              {light.slots.map((slot, idx) => {
                const isActive = idx === activeSlotIdx;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => selectSlot(idx)}
                    className={`px-3 sm:px-4 py-1.5 rounded-full text-[12px] sm:text-[13px] font-medium transition-all inline-flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-white text-[#111216] shadow-sm'
                        : 'text-white/75 hover:text-white'
                    }`}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: SLOT_DOT_COLORS[slot.id] }}
                      aria-hidden="true"
                    />
                    <span>{slot.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

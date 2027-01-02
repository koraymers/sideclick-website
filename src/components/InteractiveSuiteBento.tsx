import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy, EyeOff, Flashlight, Pause, Play, Sun } from 'lucide-react';
import type { SiteTranslations } from '../i18n/types';
import { trackDemoEngaged, trackEvent } from '../lib/analytics';
import { PerAppProfileDemo } from './PerAppProfileDemo';

interface InteractiveSuiteBentoProps {
  t: SiteTranslations['suite'];
  automations: SiteTranslations['automations'];
  steps: SiteTranslations['heroLight']['steps'];
}

type LayoutKey = 'halves' | 'thirds' | 'todo' | 'stage';
type TextSampleKey = 'color' | 'currency' | 'words';

const KEYCAPS = ['M3', 'M4', 'M5', 'Fn', 'Esc', '120Hz'] as const;
const LAYOUT_ORDER: LayoutKey[] = ['halves', 'thirds', 'todo', 'stage'];

export const InteractiveSuiteBento: React.FC<InteractiveSuiteBentoProps> = ({
  t,
  automations,
  steps,
}) => {
  /* Card 1: Input & Keycap preview */
  const [clickSlot, setClickSlot] = useState<'single' | 'double' | 'hold'>('single');
  const [activeKey, setActiveKey] = useState<string>('M4');

  /* Card 3: Text Bar live selection */
  const [selectedSample, setSelectedSample] = useState<TextSampleKey>('color');
  const [copiedText, setCopiedText] = useState(false);

  /* Card 4: Quick system toggles */
  const [sysToggles, setSysToggles] = useState({ awake: true, dock: false, light: false });

  /* Section 2: Full-width Window Manager Stage (auto-animated like Clove, pausable) */
  const [layout, setLayout] = useState<LayoutKey>('halves');
  const [winPaused, setWinPaused] = useState(false);

  useEffect(() => {
    if (winPaused) return;
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches) return;
    const id = window.setInterval(() => {
      setLayout((curr) => {
        const idx = LAYOUT_ORDER.indexOf(curr);
        return LAYOUT_ORDER[(idx + 1) % LAYOUT_ORDER.length];
      });
    }, 4600);
    return () => window.clearInterval(id);
  }, [winPaused]);

  const sampleMeta: Record<
    TextSampleKey,
    { label: string; copyValue: string; accent: string }
  > = {
    color: {
      label: t.pillars.text.colorChip,
      copyValue: t.pillars.text.colorCopyValue,
      accent: '#6D4AFF',
    },
    currency: {
      label: t.pillars.text.currencyChip,
      copyValue: t.pillars.text.currencyCopyValue,
      accent: '#28c840',
    },
    words: {
      label: t.pillars.text.wordsChip,
      copyValue: t.pillars.text.wordsCopyValue,
      accent: '#3b82f6',
    },
  };

  const handleSelectTextSample = (sample: TextSampleKey) => {
    setSelectedSample(sample);
    trackEvent('text_bar_sample_selected', { sample });
    trackDemoEngaged('text_bar_notes', 'sample_selected', { sample });
  };

  const handleCopyTextSample = async () => {
    try {
      await navigator.clipboard.writeText(sampleMeta[selectedSample].copyValue);
      setCopiedText(true);
      trackEvent('text_bar_demo_copied', { sample: selectedSample });
      trackDemoEngaged('text_bar_notes', 'value_copied', { sample: selectedSample });
      setTimeout(() => setCopiedText(false), 1600);
    } catch {
      // ignore
    }
  };

  const handleSlotChange = (slot: 'single' | 'double' | 'hold') => {
    setClickSlot(slot);
    trackEvent('suite_click_slot_changed', { slot, active_key: activeKey });
    trackDemoEngaged('input_keycaps', 'slot_changed', { slot });
  };

  const handleKeyPress = (k: string) => {
    setActiveKey(k);
    trackEvent('suite_keycap_pressed', { key: k, slot: clickSlot });
    trackDemoEngaged('input_keycaps', 'keycap_pressed', { key: k, slot: clickSlot });
  };

  const handleSystemToggle = (tool: 'awake' | 'dock' | 'light') => {
    const nextVal = !sysToggles[tool];
    setSysToggles((s) => ({ ...s, [tool]: nextVal }));
    const toolName =
      tool === 'awake' ? 'keep_awake' : tool === 'dock' ? 'hide_dock' : 'flashlight';
    trackEvent('system_tool_toggled', { tool: toolName, enabled: nextVal });
    trackDemoEngaged('system_toggles', 'toggled', { tool: toolName, enabled: nextVal });
  };

  const layouts: Array<{ key: LayoutKey; label: string }> = [
    { key: 'halves', label: t.pillars.windows.layouts.halves },
    { key: 'thirds', label: t.pillars.windows.layouts.thirds },
    { key: 'todo', label: t.pillars.windows.layouts.todo },
    { key: 'stage', label: t.pillars.windows.layouts.stage },
  ];

  return (
    <>
      {/* =================================================================
          SECTION 1: Exact Clove Asymmetric 6-Column Bento (#agents style)
         ================================================================= */}
      <section id="suite" className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="max-w-2xl">
          <h2 className="max-w-[22ch] text-[2rem]/[1.12] sm:text-[3rem]/[1.06] display tracking-[-0.042em] text-balance text-ink">
            {t.h2}
          </h2>
          <p className="mt-3 text-[1.0625rem]/7 text-pretty text-ink-secondary">
            {t.subtitle}
          </p>
        </div>

        <div className="mt-8 sm:mt-10 grid grid-cols-1 lg:grid-cols-6 gap-6">
          {/* Row 1 Left (col-span-4): Lilac Wallpaper + Dark macOS Button Remapper Window */}
          <div className="lg:col-span-4 wallpaper wall-lilac rounded-panel shadow-card p-6 sm:p-8 flex flex-col justify-between min-h-[450px] sm:min-h-[500px]">
            {/* Floating dark macOS window (mirrors Clove's Welcome.tsx code card) */}
            <div className="w-full max-w-[540px] mx-auto my-auto py-3">
              <div className="rounded-[16px] bg-[#16171d] text-white shadow-window border border-white/10 overflow-hidden font-app">
                {/* Window titlebar */}
                <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10 bg-[#1d1f27]">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#febc2e]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
                  </div>
                  <span className="mono text-[11px] text-white/60">{t.pillars.input.eyebrow}</span>
                  <div className="inline-flex rounded-[7px] bg-white/10 p-0.5 text-[10px]">
                    {(['single', 'double', 'hold'] as const).map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => handleSlotChange(slot)}
                        className={`px-2 py-0.5 rounded-[5px] font-medium transition-colors ${
                          clickSlot === slot ? 'bg-white text-[#111216]' : 'text-white/65 hover:text-white'
                        }`}
                      >
                        {slot === 'single'
                          ? t.pillars.input.slotSingle
                          : slot === 'double'
                            ? t.pillars.input.slotDouble
                            : t.pillars.input.slotHold}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Interactive keycaps inside window */}
                <div className="p-4 sm:p-5">
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                    {KEYCAPS.map((key) => {
                      const pressed = activeKey === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => handleKeyPress(key)}
                          className={`h-12 rounded-[11px] mono text-[12px] font-semibold border transition-all ${
                            pressed
                              ? 'bg-[#6d4aff] border-[#9d85ff] text-white shadow-[0_0_20px_-4px_rgba(109,74,255,0.8)] scale-[0.98]'
                              : 'bg-white/[0.06] border-white/12 text-white/85 hover:bg-white/[0.12]'
                          }`}
                        >
                          {key}
                        </button>
                      );
                    })}
                  </div>

                  {/* Active binding readout */}
                  <div className="mt-4 rounded-[11px] bg-white/[0.05] border border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <span className="mono text-[10px] uppercase tracking-wider text-white/45 block">
                        {activeKey} ·{' '}
                        {clickSlot === 'single'
                          ? t.pillars.input.slotSingle
                          : clickSlot === 'double'
                            ? t.pillars.input.slotDouble
                            : t.pillars.input.slotHold}
                      </span>
                      <p className="text-[13px] text-white/95 truncate mt-0.5">
                        {t.pillars.input.keyBindings[activeKey]}
                      </p>
                    </div>
                    <span className="mono text-[10.5px] text-[#4ade80] shrink-0">
                      {t.pillars.input.actionDone}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Clove Card Caption */}
            <div className="pt-4">
              <h3 className="text-[1.3125rem]/7 font-semibold tracking-[-0.022em] text-[var(--wall-ink)]">
                {t.pillars.input.panelTitle}
              </h3>
              <p className="mt-1.5 text-[0.9375rem]/6 text-[var(--wall-ink-secondary)] max-w-[54ch]">
                {t.pillars.input.panelBody}
              </p>
            </div>
          </div>

          {/* Row 1 Right (col-span-2): Rose Wallpaper + Floating Dark Glass Per-App Profiles HUD */}
          <div className="lg:col-span-2 wallpaper wall-rose rounded-panel shadow-card p-6 sm:p-7 flex flex-col justify-between min-h-[430px] sm:min-h-[500px]">
            <div className="my-auto py-2">
              <PerAppProfileDemo t={automations} variant="compact" />
            </div>

            <div className="pt-4">
              <h3 className="text-[1.3125rem]/7 font-semibold tracking-[-0.022em] text-[var(--wall-ink)]">
                {automations.h2Line1} {automations.h2Line2}
              </h3>
              <p className="mt-1.5 text-[0.9375rem]/6 text-[var(--wall-ink-secondary)]">
                {automations.description}
              </p>
            </div>
          </div>

          {/* Row 2 Left (col-span-2): Mint Wallpaper + Floating Notes & Liquid Glass Text Bar */}
          <div className="lg:col-span-2 wallpaper wall-mint rounded-panel shadow-card p-6 sm:p-7 flex flex-col justify-between min-h-[410px]">
            <div className="my-auto space-y-3">
              {/* Floating Liquid Glass Text Bar Popover */}
              <div className="black-glass rounded-[14px] px-3 py-2 flex items-center justify-between gap-2 font-app">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: sampleMeta[selectedSample].accent }}
                    aria-hidden="true"
                  />
                  <span className="text-[11.5px] font-medium text-white truncate">
                    {sampleMeta[selectedSample].label}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyTextSample}
                  className="px-2 py-0.5 rounded-[7px] bg-white/15 hover:bg-white/25 text-[11px] font-medium text-white inline-flex items-center gap-1 shrink-0 transition-colors"
                >
                  {copiedText ? (
                    <Check className="w-3 h-3 text-[#4ade80]" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3 h-3" aria-hidden="true" />
                  )}
                  <span>{copiedText ? t.pillars.text.copiedAction : t.pillars.text.copyAction}</span>
                </button>
              </div>

              {/* Crisp macOS Notes Window */}
              <div className="rounded-[15px] bg-white text-[#18181b] shadow-window p-3.5 font-app">
                <div className="flex items-center gap-1.5 mb-2.5">
                  <span className="w-2 h-2 rounded-full bg-[#ff5f57]" />
                  <span className="w-2 h-2 rounded-full bg-[#febc2e]" />
                  <span className="w-2 h-2 rounded-full bg-[#28c840]" />
                  <span className="ml-1.5 text-[11px] text-[#71717a] truncate">
                    {t.pillars.text.editorHeader}
                  </span>
                </div>
                <p className="text-[13px]/6 text-[#27272a]">
                  {t.pillars.text.sentenceParts.beforeColor}
                  <button
                    type="button"
                    onClick={() => handleSelectTextSample('color')}
                    className={`px-1.5 py-0.5 rounded-[5px] mono text-[11.5px] font-semibold transition-colors ${
                      selectedSample === 'color'
                        ? 'bg-[#6d4aff] text-white'
                        : 'bg-[#6d4aff]/15 text-[#5b38ee] hover:bg-[#6d4aff]/25'
                    }`}
                  >
                    {t.pillars.text.sampleColor}
                  </button>
                  {t.pillars.text.sentenceParts.betweenColorAndCurrency}
                  <button
                    type="button"
                    onClick={() => handleSelectTextSample('currency')}
                    className={`px-1.5 py-0.5 rounded-[5px] font-semibold transition-colors ${
                      selectedSample === 'currency'
                        ? 'bg-[#16a34a] text-white'
                        : 'bg-[#16a34a]/15 text-[#15803d] hover:bg-[#16a34a]/25'
                    }`}
                  >
                    {t.pillars.text.sampleCurrency}
                  </button>
                  {t.pillars.text.sentenceParts.betweenCurrencyAndWords}
                  <button
                    type="button"
                    onClick={() => handleSelectTextSample('words')}
                    className={`px-1.5 py-0.5 rounded-[5px] font-semibold transition-colors ${
                      selectedSample === 'words'
                        ? 'bg-[#2563eb] text-white'
                        : 'bg-[#2563eb]/15 text-[#1d4ed8] hover:bg-[#2563eb]/25'
                    }`}
                  >
                    {t.pillars.text.sampleWords}
                  </button>
                  {t.pillars.text.sentenceParts.afterWords}
                </p>
              </div>
            </div>

            <div className="pt-4">
              <h3 className="text-[1.3125rem]/7 font-semibold tracking-[-0.022em] text-[var(--wall-ink)]">
                {t.pillars.text.title}
              </h3>
              <p className="mt-1.5 text-[0.9375rem]/6 text-[var(--wall-ink-secondary)]">
                {t.pillars.text.panelTitle}
              </p>
            </div>
          </div>

          {/* Row 2 Right (col-span-4): Clove Soft Violet Surface Card (mirrors Notch or no notch) */}
          <div className="lg:col-span-4 wall-card-surface rounded-panel p-6 sm:p-8 flex flex-col justify-between min-h-[410px]">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div>
                <h3 className="text-[1.3125rem]/7 font-semibold tracking-[-0.022em] text-ink">
                  {t.hubTitle} · {t.hubSubtitle}
                </h3>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {t.leftChips.map((chip) => (
                    <span
                      key={chip}
                      className="px-2.5 py-1 rounded-full bg-surface text-ink-secondary text-[12px] font-medium shadow-card"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              </div>

              {/* Interactive System Tools Mini Toggles */}
              <div className="inline-flex flex-wrap gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleSystemToggle('awake')}
                  className={`h-8 px-2.5 rounded-[10px] text-[12px] font-medium inline-flex items-center gap-1.5 transition-colors ${
                    sysToggles.awake ? 'bg-solid text-on-solid' : 'panel text-ink-secondary'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.pillars.text.keepAwake}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSystemToggle('dock')}
                  className={`h-8 px-2.5 rounded-[10px] text-[12px] font-medium inline-flex items-center gap-1.5 transition-colors ${
                    sysToggles.dock ? 'bg-solid text-on-solid' : 'panel text-ink-secondary'
                  }`}
                >
                  <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.pillars.text.hideDock}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSystemToggle('light')}
                  className={`h-8 px-2.5 rounded-[10px] text-[12px] font-medium inline-flex items-center gap-1.5 transition-colors ${
                    sysToggles.light ? 'bg-solid text-on-solid' : 'panel text-ink-secondary'
                  }`}
                >
                  <Flashlight className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.pillars.text.flashlight}</span>
                </button>
              </div>
            </div>

            {/* 3-Step Native Onboarding Mini-Screens */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {steps.map((step, idx) => (
                <div
                  key={step.title}
                  className="panel rounded-[18px] p-4 flex flex-col justify-between gap-2"
                >
                  <span className="mono text-[11px] font-semibold text-[var(--accent)]">
                    0{idx + 1}
                  </span>
                  <div>
                    <p className="text-[0.9375rem]/5 font-semibold text-ink">{step.title}</p>
                    <p className="mt-1 text-[0.8125rem]/5 text-ink-secondary">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          SECTION 2: Exact Clove Full-Width Window Manager Stage (#windows)
         ================================================================= */}
      <section id="windows" className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
        <div className="max-w-2xl">
          <h2 className="max-w-[22ch] text-[2rem]/[1.12] sm:text-[3rem]/[1.06] display tracking-[-0.042em] text-balance text-ink">
            {t.pillars.windows.panelTitle}
          </h2>
          <p className="mt-3 text-[1.0625rem]/7 text-pretty text-ink-secondary">
            <kbd className="kbd mr-1">⌃</kbd>
            <kbd className="kbd mr-1">⌥</kbd>
            <kbd className="kbd mr-2">←</kbd>
            {t.pillars.windows.panelBody}
          </p>
        </div>

        {/* Full-Width Interactive Tiling Stage */}
        <div className="mt-8 wallpaper rounded-panel shadow-card p-5 sm:p-8 lg:p-10">
          {/* Top-center Clove Layout Selector Pills */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div className="black-glass rounded-full p-1 inline-flex flex-wrap gap-1">
              {layouts.map((item) => {
                const active = layout === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      setLayout(item.key);
                      trackEvent('window_layout_previewed', { layout: item.key });
                      trackDemoEngaged('window_manager', 'layout_selected', { layout: item.key });
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-medium transition-colors ${
                      active
                        ? 'bg-white text-[#111216] shadow-sm'
                        : 'text-white/75 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/25 text-white/90 mono text-[11px] backdrop-blur-md">
                <span>{t.pillars.windows.eyebrow}</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  const next = !winPaused;
                  setWinPaused(next);
                  trackEvent('window_animation_toggled', { paused: next });
                }}
                aria-label={winPaused ? 'Play window layout cycle' : 'Pause window layout cycle'}
                title={winPaused ? 'Play' : 'Pause'}
                className="size-8 rounded-full bg-black/25 hover:bg-black/40 text-white backdrop-blur-md inline-flex items-center justify-center transition-colors border border-white/15"
              >
                {winPaused ? (
                  <Play className="w-3 h-3 translate-x-[0.5px]" fill="currentColor" aria-hidden="true" />
                ) : (
                  <Pause className="w-3 h-3" fill="currentColor" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* Animated macOS Windows Simulation (exact Clove multi-window style) */}
          <div className="min-h-[280px] sm:min-h-[340px] flex items-center justify-center font-app">
            <AnimatePresence mode="wait">
              {layout === 'halves' && (
                <motion.div
                  key="halves"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
                  className="w-full grid grid-cols-1 sm:grid-cols-2 gap-4"
                >
                  <div className="rounded-[15px] bg-white text-[#18181b] shadow-window overflow-hidden h-[250px] sm:h-[310px] flex flex-col">
                    <div className="flex items-center gap-1.5 px-3.5 py-2.5 border-b border-black/5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
                      <span className="w-2.5 h-2.5 rounded-full bg-[#febc2e]" />
                      <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
                      <span className="mx-auto text-[11px] text-[#71717a] mono">localhost:4321</span>
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-lg font-semibold tracking-tight">SideClick Studio</p>
                        <p className="text-xs text-[#71717a] mt-1">Left Half · 50% width</p>
                      </div>
                      <div className="grid grid-cols-3 gap-2.5">
                        <div className="h-24 rounded-[10px] bg-gradient-to-br from-[#f6a9d6] to-[#c4b5fd]" />
                        <div className="h-24 rounded-[10px] bg-gradient-to-br from-[#7ea3ff] to-[#60a5fa]" />
                        <div className="h-24 rounded-[10px] bg-gradient-to-br from-[#6ee7b7] to-[#60a5fa]" />
                      </div>
                    </div>
                  </div>

                  <div className="rounded-[15px] bg-[#16171d] text-white shadow-window overflow-hidden h-[250px] sm:h-[310px] flex flex-col border border-white/10">
                    <div className="flex items-center gap-1.5 px-3.5 py-2.5 border-b border-white/10">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
                      <span className="w-2.5 h-2.5 rounded-full bg-[#febc2e]" />
                      <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
                      <span className="mx-auto text-[11px] text-white/55 mono">WindowSnap.swift</span>
                    </div>
                    <pre className="p-5 mono text-[12px]/6 text-white/80 overflow-hidden">
{`struct SnapZone {
  let edge: ScreenEdge
  let ratio: CGFloat = 0.5
  let gap: CGFloat = 10

  func apply(to window: AXWindow) {
    window.animate(frame, curve: .spring)
  }
}`}
                    </pre>
                  </div>
                </motion.div>
              )}

              {layout === 'thirds' && (
                <motion.div
                  key="thirds"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
                  className="w-full grid grid-cols-1 sm:grid-cols-3 gap-4"
                >
                  {[
                    { title: 'Browser', sub: 'Left Third · 33%', dark: false },
                    { title: 'Xcode / Editor', sub: 'Center Third · 33%', dark: true },
                    { title: 'Notes', sub: 'Right Third · 33%', dark: false },
                  ].map((win) => (
                    <div
                      key={win.title}
                      className={`rounded-[15px] shadow-window overflow-hidden h-[220px] sm:h-[310px] flex flex-col ${
                        win.dark
                          ? 'bg-[#16171d] text-white border border-white/10'
                          : 'bg-white text-[#18181b]'
                      }`}
                    >
                      <div
                        className={`flex items-center gap-1.5 px-3.5 py-2.5 border-b ${
                          win.dark ? 'border-white/10' : 'border-black/5'
                        }`}
                      >
                        <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
                        <span className="w-2.5 h-2.5 rounded-full bg-[#febc2e]" />
                        <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
                        <span className="ml-auto text-[11px] opacity-60 mono">{win.title}</span>
                      </div>
                      <div className="p-4 flex-1 flex flex-col justify-between">
                        <span className="mono text-[11px] opacity-60">{win.sub}</span>
                        <div className="space-y-2">
                          <div className={`h-3 w-3/4 rounded-full ${win.dark ? 'bg-white/15' : 'bg-black/8'}`} />
                          <div className={`h-3 w-1/2 rounded-full ${win.dark ? 'bg-white/10' : 'bg-black/5'}`} />
                          <div className={`h-20 w-full rounded-[10px] mt-3 ${win.dark ? 'bg-white/[0.06]' : 'bg-black/[0.04]'}`} />
                        </div>
                      </div>
                    </div>
                  ))}
                </motion.div>
              )}

              {layout === 'todo' && (
                <motion.div
                  key="todo"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
                  className="w-full grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_260px] gap-4"
                >
                  <div className="rounded-[15px] bg-[#16171d] text-white shadow-window border border-white/10 h-[250px] sm:h-[310px] flex flex-col overflow-hidden">
                    <div className="flex items-center gap-1.5 px-3.5 py-2.5 border-b border-white/10">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
                      <span className="w-2.5 h-2.5 rounded-full bg-[#febc2e]" />
                      <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
                      <span className="mx-auto text-[11px] text-white/55 mono">Main Workspace · 75%</span>
                    </div>
                    <div className="p-5 flex-1 flex items-center justify-center">
                      <div className="w-full max-w-md space-y-2.5">
                        <div className="h-3.5 w-2/3 rounded-full bg-white/20" />
                        <div className="h-3 w-1/2 rounded-full bg-white/12" />
                        <div className="h-28 rounded-[12px] bg-white/[0.06] border border-white/10 mt-4" />
                      </div>
                    </div>
                  </div>
                  <div className="rounded-[15px] bg-white text-[#18181b] shadow-window h-[250px] sm:h-[310px] flex flex-col overflow-hidden">
                    <div className="flex items-center gap-1.5 px-3.5 py-2.5 border-b border-black/5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
                      <span className="w-2.5 h-2.5 rounded-full bg-[#febc2e]" />
                      <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
                      <span className="ml-auto text-[11px] text-[#71717a] mono">Todo Lane</span>
                    </div>
                    <div className="p-4 space-y-2.5 text-[13px]">
                      {['Buttons M3–M31', '120 Hz ProMotion', 'App Wheel haptics', 'Local-only .json'].map(
                        (item, i) => (
                          <div key={item} className="flex items-center gap-2">
                            <span
                              className={`w-4 h-4 rounded-full inline-flex items-center justify-center text-[10px] ${
                                i < 3 ? 'bg-[#28c840] text-white' : 'border border-black/20'
                              }`}
                            >
                              {i < 3 ? '✓' : ''}
                            </span>
                            <span className={i < 3 ? 'text-[#18181b]' : 'text-[#71717a]'}>{item}</span>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                </motion.div>
              )}

              {layout === 'stage' && (
                <motion.div
                  key="stage"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
                  className="w-full max-w-3xl mx-auto"
                >
                  <div className="black-glass rounded-[22px] p-5 sm:p-6">
                    <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/10">
                      <span className="text-[13px] font-medium text-white">⌘ Tab · Stage Layout</span>
                      <span className="mono text-[11px] px-2.5 py-1 rounded-full bg-white/10 text-white/75">
                        Fuzzy Search · 4 windows
                      </span>
                    </div>
                    <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {['Figma', 'Chrome', 'Xcode', 'Spotify'].map((app, i) => (
                        <div
                          key={app}
                          className={`rounded-[14px] p-3 border transition-all ${
                            i === 0
                              ? 'bg-white/15 border-[#8c98ff] shadow-lg'
                              : 'bg-white/[0.05] border-white/10'
                          }`}
                        >
                          <div className="h-20 rounded-[9px] bg-gradient-to-br from-white/15 to-white/[0.04] mb-2.5" />
                          <p className="text-[12.5px] font-medium text-white">{app}</p>
                          <p className="mono text-[10px] text-white/50">Desktop {i + 1}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>
    </>
  );
};

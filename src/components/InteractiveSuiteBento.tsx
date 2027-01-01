import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AppWindow,
  ArrowLeftRight,
  Check,
  Copy,
  Cpu,
  HardDrive,
  Keyboard,
  LayoutGrid,
  MousePointerClick,
  Sparkles,
  SunMedium,
  Type,
} from 'lucide-react';
import type { SiteTranslations } from '../i18n/types';
import { trackEvent } from '../lib/analytics';

interface InteractiveSuiteBentoProps {
  t: SiteTranslations['suite'];
}

type PillarKey = 'input' | 'windows' | 'text';
type WindowLayoutKey = 'halves' | 'thirds' | 'todo' | 'stage';

const KEY_ORDER: Array<{ id: string; colorClass: string; span?: string }> = [
  { id: 'Esc', colorClass: 'ld-key-coral' },
  { id: 'M4', colorClass: '' },
  { id: 'M5', colorClass: '' },
  { id: 'Fn', colorClass: 'ld-key-lav' },
  { id: 'M3', colorClass: 'ld-key-amber', span: 'col-span-2' },
  { id: '120Hz', colorClass: 'ld-key-ok', span: 'col-span-2' },
];

export const InteractiveSuiteBento: React.FC<InteractiveSuiteBentoProps> = ({ t }) => {
  const [activeChip, setActiveChip] = useState(0);
  const [activePillar, setActivePillar] = useState<PillarKey>('input');
  const [activeKey, setActiveKey] = useState<string>('M3');
  const [winLayout, setWinLayout] = useState<WindowLayoutKey>('halves');
  const [activeToken, setActiveToken] = useState<'color' | 'currency' | 'words'>('color');
  const [copiedTextBar, setCopiedTextBar] = useState(false);
  const [toggles, setToggles] = useState({ awake: true, dock: false, flash: false });

  const copyTextBarOutput = async (val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedTextBar(true);
      trackEvent('suite_text_bar_copied', { token: activeToken });
      setTimeout(() => setCopiedTextBar(false), 1600);
    } catch {
      // ignore
    }
  };

  const pillarKeys: PillarKey[] = ['input', 'windows', 'text'];

  const renderPillarIcon = (key: PillarKey) => {
    if (key === 'input') return <MousePointerClick className="w-6 h-6" />;
    if (key === 'windows') return <LayoutGrid className="w-6 h-6" />;
    return <Type className="w-6 h-6" />;
  };

  return (
    <section id="suite" className="py-10">
      <div className="ld-fit ld-dark-scope px-4 sm:px-8 py-20 sm:py-28">
        <div className="text-center max-w-[780px] mx-auto mb-14">
          <h2 className="ld-h2 text-[#f2f3f7]">{t.h2}</h2>
          <p className="mt-5 text-[17px] sm:text-[19px] leading-relaxed text-[rgba(242,243,247,0.72)]">
            {t.subtitle}
          </p>
        </div>

        {/* 5-Column Flow Diagram (Graphyn 1-1 with marching-ants bezier wires) */}
        <div className="ld-stage mb-12">
          {/* Left clickable chips */}
          <div className="flex flex-wrap lg:flex-col gap-2.5 justify-center">
            {t.leftChips.map((label, idx) => {
              const selected = activeChip === idx;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    setActiveChip(idx);
                    trackEvent('suite_chip_selected', { chip_index: idx, chip_label: label });
                  }}
                  className={`ld-glass h-[54px] px-4 rounded-full flex items-center gap-3 text-left text-[14px] font-medium transition-all ${
                    selected
                      ? 'border-[rgba(200,192,255,0.5)] bg-[rgba(139,110,255,0.16)] text-white'
                      : 'text-[rgba(242,243,247,0.8)] hover:text-white'
                  }`}
                >
                  <span
                    className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                    style={{ background: selected ? '#8b6eff' : 'rgba(255,255,255,0.1)' }}
                    aria-hidden="true"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-white" />
                  </span>
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </div>

          {/* Left Bezier Wires */}
          <svg
            viewBox="0 0 120 260"
            preserveAspectRatio="none"
            className="ld-wires w-full h-[250px]"
            aria-hidden="true"
          >
            {[35, 98, 162, 225].map((y, idx) => (
              <path
                key={y}
                d={`M0 ${y} C60 ${y}, 60 130, 120 130`}
                fill="none"
                stroke={activeChip === idx ? '#c8c0ff' : 'rgba(255,255,255,0.14)'}
                strokeWidth={activeChip === idx ? 2.2 : 1.2}
                className={activeChip === idx ? 'ld-ants' : undefined}
              />
            ))}
          </svg>

          {/* Center Hub (Official SideClick AppIcon — NO custom mascot) */}
          <div className="flex flex-col items-center justify-center text-center mx-auto">
            <div className="relative w-[176px] h-[176px] rounded-full border border-dashed border-[rgba(200,192,255,0.4)] flex items-center justify-center bg-[rgba(109,74,255,0.08)]">
              <div
                className="w-[144px] h-[144px] rounded-full border border-[rgba(255,255,255,0.08)] absolute ld-spin"
                style={{ borderTopColor: 'rgba(139,110,255,0.75)' }}
                aria-hidden="true"
              />
              <img
                src="/brand/app-icon-256.webp"
                alt="SideClick Engine"
                width={88}
                height={88}
                className="rounded-[22px] shadow-2xl ld-floaty"
              />
            </div>
            <p className="mt-4 text-[16px] font-semibold text-white">{t.hubTitle}</p>
            <p className="mono text-[11px] text-[#8f96a6] mt-0.5">{t.hubSubtitle}</p>
          </div>

          {/* Right Bezier Wires */}
          <svg
            viewBox="0 0 120 260"
            preserveAspectRatio="none"
            className="ld-wires w-full h-[250px]"
            aria-hidden="true"
          >
            {pillarKeys.map((key, idx) => {
              const ys = [46, 130, 214];
              const y = ys[idx];
              const active = activePillar === key;
              return (
                <path
                  key={key}
                  d={`M0 130 C60 130, 60 ${y}, 120 ${y}`}
                  fill="none"
                  stroke={active ? '#c8c0ff' : 'rgba(255,255,255,0.14)'}
                  strokeWidth={active ? 2.4 : 1.2}
                  className={active ? 'ld-ants' : undefined}
                />
              );
            })}
          </svg>

          {/* Right Pillar Tabs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3">
            {pillarKeys.map((key) => {
              const p = t.pillars[key];
              const active = activePillar === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setActivePillar(key);
                    trackEvent('suite_pillar_selected', { pillar: key });
                  }}
                  className={`rounded-[24px] p-4 min-h-[92px] text-left flex items-start gap-3.5 transition-all border ${
                    active
                      ? 'bg-[rgba(139,110,255,0.14)] border-[rgba(200,192,255,0.48)] shadow-[0_12px_30px_-14px_rgba(109,74,255,0.45)]'
                      : 'bg-[rgba(255,255,255,0.03)] border-[rgba(255,255,255,0.08)] hover:border-[rgba(255,255,255,0.2)]'
                  }`}
                >
                  <span
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                      active ? 'bg-[#8b6eff] text-white' : 'bg-[rgba(255,255,255,0.08)] text-[#c8c0ff]'
                    }`}
                  >
                    {renderPillarIcon(key)}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[16px] font-semibold text-white">{p.title}</span>
                    <span className="block text-[13px] text-[#a6adbd] mt-0.5 leading-snug">{p.desc}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Detail Panel */}
        <div className="ld-glass ld-fit-panel">
          <AnimatePresence mode="wait" initial={false}>
            {activePillar === 'input' && (
              <motion.div
                key="pillar-input"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
              >
                <div className="lg:col-span-6">
                  <span className="mono text-[11px] uppercase tracking-[0.18em] text-[#c8c0ff]">
                    {t.pillars.input.eyebrow}
                  </span>
                  <h3 className="ld-h3 text-white mt-3">{t.pillars.input.panelTitle}</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-[#b2b7c4]">
                    {t.pillars.input.panelBody}
                  </p>

                  {/* Live Binding Card */}
                  <div className="mt-6 rounded-[24px] bg-[#1b1d24] border border-[rgba(255,255,255,0.1)] p-5">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="inline-flex items-center gap-2 mono text-xs text-[#4ade80]">
                        <span className="w-2 h-2 rounded-full bg-[#4ade80] ld-breath" />
                        {activeKey}
                      </span>
                      <div className="flex gap-1.5">
                        {[t.pillars.input.slotSingle, t.pillars.input.slotDouble, t.pillars.input.slotHold].map(
                          (slot, i) => (
                            <span
                              key={slot}
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                                i === 0
                                  ? 'bg-[rgba(139,110,255,0.22)] text-[#c8c0ff]'
                                  : 'bg-[rgba(255,255,255,0.06)] text-[#8f96a6]'
                              }`}
                            >
                              {slot}
                            </span>
                          )
                        )}
                      </div>
                    </div>
                    <p className="text-[16px] font-medium text-white">
                      {t.pillars.input.keyBindings[activeKey] ?? ''}
                    </p>
                    <p className="mono text-[11px] text-[#8f96a6] mt-2">{t.pillars.input.keysHint}</p>
                  </div>
                </div>

                {/* -3deg Tilted Cream 3D Mechanical Keycap Board */}
                <div className="lg:col-span-6 flex justify-center">
                  <div className="ld-kbd-board w-full max-w-[390px]">
                    <div className="flex items-center justify-between mb-3 px-1">
                      <span className="mono text-[11px] font-semibold uppercase tracking-wider text-[#555]">
                        SideClick Deck
                      </span>
                      <Keyboard className="w-4 h-4 text-[#14161b]" aria-hidden="true" />
                    </div>
                    <div className="grid grid-cols-4 gap-3">
                      {KEY_ORDER.map((k) => (
                        <button
                          key={k.id}
                          type="button"
                          onClick={() => {
                            setActiveKey(k.id);
                            trackEvent('suite_keycap_clicked', { key: k.id });
                          }}
                          data-pressed={activeKey === k.id ? 'true' : undefined}
                          className={`ld-key h-[74px] text-[15px] ${k.colorClass} ${k.span ?? ''}`}
                        >
                          <span>{k.id}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activePillar === 'windows' && (
              <motion.div
                key="pillar-windows"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
              >
                <div className="lg:col-span-5">
                  <span className="mono text-[11px] uppercase tracking-[0.18em] text-[#c8c0ff]">
                    {t.pillars.windows.eyebrow}
                  </span>
                  <h3 className="ld-h3 text-white mt-3">{t.pillars.windows.panelTitle}</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-[#b2b7c4]">
                    {t.pillars.windows.panelBody}
                  </p>
                  <div className="mt-6 flex flex-wrap gap-2">
                    {(['halves', 'thirds', 'todo', 'stage'] as WindowLayoutKey[]).map((lk) => (
                      <button
                        key={lk}
                        type="button"
                        onClick={() => {
                          setWinLayout(lk);
                          trackEvent('suite_window_layout_selected', { layout: lk });
                        }}
                        className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
                          winLayout === lk
                            ? 'bg-[#8b6eff] border-[#c8c0ff] text-white'
                            : 'bg-[rgba(255,255,255,0.05)] border-[rgba(255,255,255,0.12)] text-[#d5d9e2] hover:bg-[rgba(255,255,255,0.1)]'
                        }`}
                      >
                        {t.pillars.windows.layouts[lk]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Live Desktop Window Simulator */}
                <div className="lg:col-span-7">
                  <div className="rounded-[24px] bg-[#0d0e12] border border-[rgba(255,255,255,0.14)] p-4 h-[290px] flex flex-col">
                    <div className="flex items-center gap-1.5 mb-3 px-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" />
                      <span className="w-2.5 h-2.5 rounded-full bg-[#febc2e]" />
                      <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]" />
                      <span className="mono text-[10px] text-[#8f96a6] ml-auto">macOS Studio Preview</span>
                    </div>
                    <div className="flex-1 relative">
                      {winLayout === 'halves' && (
                        <div className="grid grid-cols-2 gap-3 h-full">
                          <motion.div layout className="rounded-2xl bg-[rgba(139,110,255,0.22)] border border-[rgba(200,192,255,0.45)] p-4 flex flex-col justify-between">
                            <span className="mono text-xs text-[#c8c0ff]">Figma</span>
                            <AppWindow className="w-6 h-6 text-[#c8c0ff]/70" />
                          </motion.div>
                          <motion.div layout className="rounded-2xl bg-[rgba(74,222,128,0.16)] border border-[rgba(74,222,128,0.4)] p-4 flex flex-col justify-between">
                            <span className="mono text-xs text-[#4ade80]">Browser</span>
                            <AppWindow className="w-6 h-6 text-[#4ade80]/70" />
                          </motion.div>
                        </div>
                      )}
                      {winLayout === 'thirds' && (
                        <div className="grid grid-cols-3 gap-3 h-full">
                          <motion.div layout className="rounded-2xl bg-[rgba(139,110,255,0.22)] border border-[rgba(200,192,255,0.45)] p-3 mono text-xs text-[#c8c0ff]">1/3</motion.div>
                          <motion.div layout className="rounded-2xl bg-[rgba(245,184,65,0.18)] border border-[rgba(245,184,65,0.4)] p-3 mono text-xs text-[#f5b841]">1/3</motion.div>
                          <motion.div layout className="rounded-2xl bg-[rgba(74,222,128,0.16)] border border-[rgba(74,222,128,0.4)] p-3 mono text-xs text-[#4ade80]">1/3</motion.div>
                        </div>
                      )}
                      {winLayout === 'todo' && (
                        <div className="grid grid-cols-12 gap-3 h-full">
                          <motion.div layout className="col-span-9 rounded-2xl bg-[rgba(139,110,255,0.18)] border border-[rgba(200,192,255,0.4)] p-4 mono text-xs text-[#c8c0ff]">Main Workspace</motion.div>
                          <motion.div layout className="col-span-3 rounded-2xl bg-[#f3ebdd] text-[#14161b] border-2 border-[#14161b] p-3 mono text-[11px] font-bold">Todo<br />Pinned</motion.div>
                        </div>
                      )}
                      {winLayout === 'stage' && (
                        <div className="flex flex-col gap-3 h-full">
                          <motion.div layout className="flex-1 rounded-2xl bg-[rgba(139,110,255,0.22)] border border-[rgba(200,192,255,0.5)] p-4 flex items-center justify-center mono text-sm text-white">
                            Active Hero Preview · Cmd+Tab Stage
                          </motion.div>
                          <div className="grid grid-cols-4 gap-2 h-14">
                            {['Xcode', 'Arc', 'Figma', 'Finder'].map((app, i) => (
                              <div
                                key={app}
                                className={`rounded-xl border flex items-center justify-center mono text-[11px] ${
                                  i === 0
                                    ? 'bg-[#8b6eff] border-white text-white'
                                    : 'bg-[rgba(255,255,255,0.06)] border-[rgba(255,255,255,0.1)] text-[#b2b7c4]'
                                }`}
                              >
                                {app}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activePillar === 'text' && (
              <motion.div
                key="pillar-text"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
              >
                <div className="lg:col-span-6">
                  <span className="mono text-[11px] uppercase tracking-[0.18em] text-[#c8c0ff]">
                    {t.pillars.text.eyebrow}
                  </span>
                  <h3 className="ld-h3 text-white mt-3">{t.pillars.text.panelTitle}</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-[#b2b7c4]">
                    {t.pillars.text.panelBody}
                  </p>

                  {/* Realistic Mini macOS Notes Box + Floating Text Bar Popover */}
                  <div className="mt-6">
                    <div className="rounded-[20px] bg-[#0d0e12] border border-[rgba(255,255,255,0.14)] overflow-hidden shadow-lg">
                      {/* Notes Title Bar */}
                      <div className="flex items-center gap-1.5 px-4 py-2.5 bg-[rgba(255,255,255,0.03)] border-b border-[rgba(255,255,255,0.08)]">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f57]" aria-hidden="true" />
                        <span className="w-2.5 h-2.5 rounded-full bg-[#febc2e]" aria-hidden="true" />
                        <span className="w-2.5 h-2.5 rounded-full bg-[#28c840]" aria-hidden="true" />
                        <span className="mono text-[11px] text-[#8f96a6] ml-2 truncate">
                          {t.pillars.text.editorHeader}
                        </span>
                      </div>

                      {/* Note Body with Inline Clickable Selections */}
                      <div className="px-4 py-4 sm:px-5 sm:py-5 text-[15px] sm:text-[16px] leading-[1.8] text-[#d5d9e2]">
                        {t.pillars.text.sentenceParts.beforeColor}
                        <button
                          type="button"
                          onClick={() => {
                            setActiveToken('color');
                            setCopiedTextBar(false);
                            trackEvent('suite_text_token_clicked', { token: 'color' });
                          }}
                          className={`inline-flex items-center gap-1.5 px-1.5 py-0.5 rounded-md mono text-[13px] sm:text-[14px] transition-all align-baseline ${
                            activeToken === 'color'
                              ? 'bg-[rgba(109,74,255,0.34)] ring-1 ring-[#c8c0ff] text-white'
                              : 'bg-[rgba(109,74,255,0.16)] text-[#d9d4ff] underline decoration-dotted decoration-[#8b6eff] underline-offset-4 hover:bg-[rgba(109,74,255,0.26)]'
                          }`}
                        >
                          <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#6D4AFF] shrink-0" aria-hidden="true" />
                          <span>{t.pillars.text.sampleColor}</span>
                        </button>
                        {t.pillars.text.sentenceParts.betweenColorAndCurrency}
                        <button
                          type="button"
                          onClick={() => {
                            setActiveToken('currency');
                            setCopiedTextBar(false);
                            trackEvent('suite_text_token_clicked', { token: 'currency' });
                          }}
                          className={`inline px-1.5 py-0.5 rounded-md mono text-[13px] sm:text-[14px] transition-all ${
                            activeToken === 'currency'
                              ? 'bg-[rgba(74,222,128,0.26)] ring-1 ring-[#4ade80] text-white'
                              : 'bg-[rgba(74,222,128,0.12)] text-[#bef2cc] underline decoration-dotted decoration-[#4ade80] underline-offset-4 hover:bg-[rgba(74,222,128,0.2)]'
                          }`}
                        >
                          {t.pillars.text.sampleCurrency}
                        </button>
                        {t.pillars.text.sentenceParts.betweenCurrencyAndWords}
                        <button
                          type="button"
                          onClick={() => {
                            setActiveToken('words');
                            setCopiedTextBar(false);
                            trackEvent('suite_text_token_clicked', { token: 'words' });
                          }}
                          className={`inline px-1.5 py-0.5 rounded-md text-[14px] sm:text-[15px] font-medium transition-all ${
                            activeToken === 'words'
                              ? 'bg-[rgba(245,184,65,0.28)] ring-1 ring-[#f5b841] text-white'
                              : 'bg-[rgba(245,184,65,0.12)] text-[#fde6a2] underline decoration-dotted decoration-[#f5b841] underline-offset-4 hover:bg-[rgba(245,184,65,0.2)]'
                          }`}
                        >
                          “{t.pillars.text.sampleWords}”
                        </button>
                        {t.pillars.text.sentenceParts.afterWords}
                      </div>
                    </div>

                    {/* Floating Connected Liquid Glass Text Bar Popover */}
                    <div className="relative pt-2 pl-3 sm:pl-5">
                      <span
                        className="absolute top-[3px] left-8 sm:left-11 w-3 h-3 rotate-45 bg-[#1b1d24] border-l border-t border-[rgba(200,192,255,0.4)] z-10"
                        aria-hidden="true"
                      />
                      <div className="relative inline-flex flex-wrap items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-[#1b1d24] border border-[rgba(200,192,255,0.38)] shadow-[0_14px_34px_-12px_rgba(0,0,0,0.8)] max-w-full">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[rgba(139,110,255,0.2)] text-[#c8c0ff] mono text-[10px] font-semibold uppercase tracking-wider shrink-0">
                          <Sparkles className="w-3 h-3" aria-hidden="true" />
                          {t.pillars.text.barLabel}
                        </span>

                        <span className="inline-flex items-center gap-1.5 text-[12px] sm:text-[13px] mono text-white min-w-0">
                          {activeToken === 'color' && (
                            <>
                              <span className="w-3 h-3 rounded-full bg-[#6D4AFF] ring-1 ring-white/40 shrink-0" aria-hidden="true" />
                              <span className="break-words">{t.pillars.text.colorChip}</span>
                            </>
                          )}
                          {activeToken === 'currency' && (
                            <>
                              <ArrowLeftRight className="w-3.5 h-3.5 text-[#4ade80] shrink-0" aria-hidden="true" />
                              <span className="break-words">{t.pillars.text.currencyChip}</span>
                            </>
                          )}
                          {activeToken === 'words' && (
                            <>
                              <span className="text-[11px] font-bold px-1 rounded bg-[rgba(245,184,65,0.2)] text-[#f5b841] shrink-0">
                                Aa
                              </span>
                              <span className="break-words">{t.pillars.text.wordsChip}</span>
                            </>
                          )}
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            copyTextBarOutput(
                              activeToken === 'color'
                                ? t.pillars.text.colorCopyValue
                                : activeToken === 'currency'
                                  ? t.pillars.text.currencyCopyValue
                                  : t.pillars.text.wordsCopyValue
                            )
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[rgba(255,255,255,0.09)] hover:bg-[rgba(255,255,255,0.16)] border border-[rgba(255,255,255,0.14)] text-[11px] font-semibold text-white transition-colors shrink-0"
                        >
                          {copiedTextBar ? (
                            <Check className="w-3 h-3 text-[#4ade80]" aria-hidden="true" />
                          ) : (
                            <Copy className="w-3 h-3 opacity-80" aria-hidden="true" />
                          )}
                          <span>{copiedTextBar ? t.pillars.text.copiedAction : t.pillars.text.copyAction}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Live System Tools Mini Card */}
                <div className="lg:col-span-6">
                  <div className="rounded-[24px] bg-[#1b1d24] border border-[rgba(255,255,255,0.1)] p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="mono text-[11px] tracking-wider uppercase text-[#c8c0ff]">
                        {t.pillars.text.telemetryLabel}
                      </span>
                      <span className="mono text-[11px] text-[#4ade80]">Local Only</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2.5">
                      <div className="rounded-2xl bg-[#23262f] p-3 border border-[rgba(255,255,255,0.06)]">
                        <Cpu className="w-4 h-4 text-[#c8c0ff] mb-1.5" />
                        <p className="mono text-lg font-semibold text-white">12%</p>
                        <p className="text-[11px] text-[#8f96a6]">CPU</p>
                      </div>
                      <div className="rounded-2xl bg-[#23262f] p-3 border border-[rgba(255,255,255,0.06)]">
                        <AppWindow className="w-4 h-4 text-[#4ade80] mb-1.5" />
                        <p className="mono text-lg font-semibold text-white">9.4 GB</p>
                        <p className="text-[11px] text-[#8f96a6]">Memory</p>
                      </div>
                      <div className="rounded-2xl bg-[#23262f] p-3 border border-[rgba(255,255,255,0.06)]">
                        <HardDrive className="w-4 h-4 text-[#f5b841] mb-1.5" />
                        <p className="mono text-lg font-semibold text-white">412 GB</p>
                        <p className="text-[11px] text-[#8f96a6]">Disk Free</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2.5">
                      {(
                        [
                          { key: 'awake', label: t.pillars.text.keepAwake },
                          { key: 'dock', label: t.pillars.text.hideDock },
                          { key: 'flash', label: t.pillars.text.flashlight },
                        ] as const
                      ).map((btn) => (
                        <button
                          key={btn.key}
                          type="button"
                          onClick={() => {
                            const nextVal = !toggles[btn.key];
                            setToggles((prev) => ({ ...prev, [btn.key]: nextVal }));
                            trackEvent('suite_system_toggled', { toggle: btn.key, enabled: nextVal });
                          }}
                          className={`rounded-2xl py-2.5 px-2 text-xs font-medium flex flex-col items-center gap-1 border transition-colors ${
                            toggles[btn.key]
                              ? 'bg-[rgba(139,110,255,0.22)] border-[#c8c0ff] text-white'
                              : 'bg-[#23262f] border-[rgba(255,255,255,0.08)] text-[#b2b7c4]'
                          }`}
                        >
                          <SunMedium className="w-3.5 h-3.5" />
                          <span>{btn.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

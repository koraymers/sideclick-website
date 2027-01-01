import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Plus, RotateCcw, Sparkles } from 'lucide-react';
import type { SiteTranslations } from '../i18n/types';
import { SUPPORTED_LOCALES } from '../i18n/config';
import {
  PerkBackupIcon,
  PerkMacrosIcon,
  PerkRamIcon,
  PerkTemplatesIcon,
} from './EditorialIcons';

interface AutomationsSectionProps {
  t: SiteTranslations['automations'];
}

export const AutomationsSection: React.FC<AutomationsSectionProps> = ({ t }) => {
  const [hasDraft, setHasDraft] = useState(false);
  const [tested, setTested] = useState(false);

  const perkIcons = [
    <PerkTemplatesIcon key="tpl" />,
    <PerkMacrosIcon key="mac" />,
    <PerkRamIcon key="ram" />,
    <PerkBackupIcon key="bkp" />,
  ];

  const resetDemo = () => {
    setHasDraft(false);
    setTested(false);
  };

  return (
    <section id="automations" className="py-20 sm:py-28 px-4 sm:px-6">
      <div className="max-w-[1240px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-12">
          <div className="lg:col-span-6">
            <h2 className="ld-h2 text-[var(--ink)]">
              {t.h2Line1}
              <br />
              <span className="text-[var(--t3)]">{t.h2Line2}</span>
            </h2>
          </div>
          <div className="lg:col-span-6 lg:justify-self-end max-w-[490px]">
            <p className="text-[17px] sm:text-[18px] leading-relaxed text-[var(--t2)]">
              {t.description}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Interactive Profile Card (Graphyn #repeat Bookkeeper 1-1) */}
          <div className="lg:col-span-6">
            <div className="ld-card rounded-[32px] p-6 sm:p-7 h-full flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-[var(--lavw)] border border-[var(--lavr)] flex items-center justify-center mono text-sm font-bold text-[var(--lavt)]">
                      VS
                    </div>
                    <h3 className="text-[22px] font-semibold tracking-tight text-[var(--ink)]">
                      {t.cardTitle}
                    </h3>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full mono text-[11px] font-semibold ${
                      hasDraft && !tested
                        ? 'bg-[var(--waitw)] text-[var(--waitt)]'
                        : 'bg-[var(--okw)] text-[var(--okt)]'
                    }`}
                  >
                    {hasDraft ? t.cardBadgeWithDraft : t.cardBadge}
                  </span>
                </div>

                {/* Shaded Job Box */}
                <div className="rounded-2xl bg-[var(--slot)] border border-[var(--line)] p-4 mb-6">
                  <p className="mono text-[10px] tracking-[0.14em] uppercase text-[var(--t3)] mb-1">
                    {t.jobLabel}
                  </p>
                  <p className="text-[14px] leading-relaxed text-[var(--t2)]">{t.jobText}</p>
                </div>

                {/* Timeline */}
                <p className="mono text-[10px] tracking-[0.14em] uppercase text-[var(--t3)] mb-3">
                  {t.timelineLabel}
                </p>
                <div className="space-y-2.5">
                  {t.rules.map((rule, idx) => (
                    <div
                      key={rule.key}
                      className={`rounded-2xl px-4 py-3 flex items-center justify-between gap-3 border ${
                        idx === t.rules.length - 1 && !hasDraft
                          ? 'bg-[var(--okw)] border-[rgba(40,200,64,0.3)]'
                          : 'bg-[var(--bg)] border-[var(--line)]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="mono text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-[var(--card)] border border-[var(--line2)] text-[var(--ink)] shrink-0">
                          {rule.key}
                        </span>
                        <span className="text-[14px] text-[var(--ink)] truncate">{rule.action}</span>
                      </div>
                      <span className="mono text-[11px] font-medium text-[var(--okt)] shrink-0">
                        {rule.status}
                      </span>
                    </div>
                  ))}

                  <AnimatePresence>
                    {hasDraft && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.24 }}
                        className={`rounded-2xl px-4 py-3 flex items-center justify-between gap-3 border ${
                          tested
                            ? 'bg-[var(--okw)] border-[rgba(40,200,64,0.35)]'
                            : 'bg-[var(--waitw)] border-[rgba(254,188,46,0.4)]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="mono text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-[var(--card)] border border-[var(--line2)] text-[var(--ink)] shrink-0">
                            {t.draftRule.key}
                          </span>
                          <span className="text-[14px] text-[var(--ink)] truncate">
                            {t.draftRule.action}
                          </span>
                        </div>
                        <span
                          className={`mono text-[11px] font-semibold shrink-0 ${
                            tested ? 'text-[var(--okt)]' : 'text-[var(--waitt)]'
                          }`}
                        >
                          {tested ? t.rules[0].status : t.draftRule.status}
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Action Bar */}
              <div className="mt-6 pt-5 border-t border-[var(--line)]">
                {!hasDraft ? (
                  <button
                    type="button"
                    onClick={() => setHasDraft(true)}
                    className="w-full ld-btn-secondary h-12 text-sm justify-center gap-2"
                  >
                    <Plus className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                    <span>{t.draftRule.addPrompt}</span>
                  </button>
                ) : (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <p className="text-xs text-[var(--t2)]">
                      {tested ? t.draftRule.testedNotice : t.draftRule.draftNotice}
                    </p>
                    <div className="flex items-center gap-2 shrink-0">
                      {!tested && (
                        <button
                          type="button"
                          onClick={() => setTested(true)}
                          className="ld-btn-primary h-9 px-4 text-xs"
                        >
                          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.draftRule.testButton}</span>
                        </button>
                      )}
                      {tested && (
                        <span className="inline-flex items-center gap-1 mono text-xs font-semibold text-[var(--okt)]">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={resetDemo}
                        className="ld-btn-secondary h-9 px-3 text-xs"
                        title={t.draftRule.resetButton}
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{t.draftRule.resetButton}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right 2x2 Perks Grid (horizontal scroll-snap on <=600px mobile) */}
          <div className="lg:col-span-6 ld-scroll-snap sm:grid-cols-2 gap-4">
            {t.perks.map((perk, idx) => (
              <div
                key={perk.title}
                className="ld-card rounded-[28px] p-6 flex flex-col justify-between min-h-[210px]"
              >
                <div className="w-14 h-14 rounded-2xl bg-[var(--slot)] border border-[var(--line)] flex items-center justify-center mb-5 ico-sticker">
                  {perkIcons[idx]}
                </div>
                <div>
                  <h3 className="text-[18px] font-semibold tracking-tight text-[var(--ink)]">
                    {perk.title}
                  </h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-[var(--t2)]">{perk.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 8 Languages Strip */}
        <div className="mt-12 text-center">
          <p className="text-sm text-[var(--t3)] mb-3.5">{t.languagesCaption}</p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {SUPPORTED_LOCALES.map((loc) => (
              <span
                key={loc.code}
                className="px-3 py-1 rounded-full bg-[var(--card)] border border-[var(--line)] text-xs font-medium text-[var(--t2)]"
              >
                {loc.nativeName}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

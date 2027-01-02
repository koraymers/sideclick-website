import React, { useState } from 'react';
import { motion } from 'motion/react';
import type { SiteTranslations } from '../i18n/types';
import { trackDemoEngaged, trackEvent } from '../lib/analytics';

interface ComparisonGridProps {
  t: SiteTranslations['comparison'];
}

const CARD_WALLS = ['wall-lilac', 'wallpaper', 'wall-rose', 'wall-mint'] as const;

export const ComparisonGrid: React.FC<ComparisonGridProps> = ({ t }) => {
  const [mode, setMode] = useState<'after' | 'before'>('after');
  const isAfter = mode === 'after';

  const switchMode = (next: 'before' | 'after') => {
    setMode(next);
    trackEvent('comparison_toggled', { mode: next });
    trackDemoEngaged('comparison_toggle', 'toggled', { mode: next });
  };

  return (
    <section id="comparison" className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      {/* Header + Clove Pill Mode Toggle */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="max-w-[22ch] text-[2rem]/[1.12] sm:text-[3rem]/[1.06] display tracking-[-0.042em] text-balance text-ink">
            {t.h2Line1}
          </h2>
          <p className="mt-2 text-[1.0625rem]/7 text-ink-secondary">{t.h2Line2}</p>
        </div>

        <div
          className="inline-flex items-center gap-1 p-1 rounded-full bg-surface-muted self-start md:self-auto shrink-0 shadow-card"
          role="tablist"
          aria-label="Before and after SideClick"
        >
          <button
            type="button"
            role="tab"
            aria-selected={!isAfter}
            onClick={() => switchMode('before')}
            className={`px-4 py-1.5 rounded-full text-[0.875rem] font-medium transition-colors ${
              !isAfter ? 'bg-solid text-on-solid' : 'text-ink-secondary hover:text-ink'
            }`}
          >
            {t.toggleBefore}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isAfter}
            onClick={() => switchMode('after')}
            className={`px-4 py-1.5 rounded-full text-[0.875rem] font-medium transition-colors ${
              isAfter ? 'bg-solid text-on-solid' : 'text-ink-secondary hover:text-ink'
            }`}
          >
            {t.toggleAfter}
          </button>
        </div>
      </div>

      {/* Clove Wallpaper Cards — Horizontal Snap Carousel on Mobile, 4-Up Grid on Desktop */}
      <div className="mt-8 grid grid-flow-col auto-cols-[min(84%,20.5rem)] overflow-x-auto snap-x snap-mandatory no-scrollbar gap-4 pb-2 lg:grid-flow-row lg:grid-cols-4 lg:auto-cols-auto lg:overflow-visible lg:gap-5">
        {t.cards.map((card, idx) => (
          <motion.article
            key={card.id}
            layout
            className={`snap-start wallpaper ${CARD_WALLS[idx]} rounded-panel shadow-card p-5 sm:p-6 flex flex-col justify-between min-h-[300px] sm:min-h-[320px]`}
          >
            {/* Floating Mini macOS Status Card (mirrors Clove's 3-up mini windows) */}
            <div className="rounded-[15px] bg-white/95 dark:bg-[#16171d]/95 text-[#18181b] dark:text-white shadow-window p-3.5 font-app mb-6">
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-1" aria-hidden="true">
                  <span className="w-2 h-2 rounded-full bg-[#ff5f57]" />
                  <span className="w-2 h-2 rounded-full bg-[#febc2e]" />
                  <span className="w-2 h-2 rounded-full bg-[#28c840]" />
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full mono text-[10px] font-semibold ${
                    isAfter
                      ? 'bg-[#28c840]/15 text-[#15803d] dark:text-[#4ade80]'
                      : 'bg-[#ff5f57]/15 text-[#dc2626] dark:text-[#f87171]'
                  }`}
                >
                  {isAfter ? card.afterBadge : card.beforeBadge}
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="h-2 rounded-full bg-black/8 dark:bg-white/12 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: isAfter ? '92%' : '36%',
                      backgroundColor: isAfter ? '#28c840' : '#ff5f57',
                    }}
                  />
                </div>
                <div className="flex items-center justify-between mono text-[10px] text-black/45 dark:text-white/45">
                  <span>{card.id}</span>
                  <span>{isAfter ? '100% local' : '10x apps'}</span>
                </div>
              </div>
            </div>

            {/* Bottom Caption */}
            <div>
              <h3 className="text-[1.125rem]/6 font-semibold tracking-[-0.02em] text-[var(--wall-ink)]">
                {card.title}
              </h3>
              <p className="mt-1.5 text-[0.875rem]/5 text-[var(--wall-ink-secondary)]">
                {isAfter ? card.afterDesc : card.beforeDesc}
              </p>
            </div>
          </motion.article>
        ))}
      </div>

      <p className="mt-4 text-[0.9375rem] text-ink-secondary">
        {isAfter ? t.punchlineAfter : t.punchlineBefore}
      </p>
    </section>
  );
};

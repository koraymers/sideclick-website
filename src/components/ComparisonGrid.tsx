import React, { useState } from 'react';
import { motion } from 'motion/react';
import type { SiteTranslations } from '../i18n/types';
import { trackEvent } from '../lib/analytics';
import {
  ComparePrivacyArt,
  CompareScrollArt,
  CompareUtilitiesArt,
  CompareWindowsArt,
} from './EditorialIcons';

interface ComparisonGridProps {
  t: SiteTranslations['comparison'];
}

export const ComparisonGrid: React.FC<ComparisonGridProps> = ({ t }) => {
  const [withSideClick, setWithSideClick] = useState(true);

  const setMode = (next: boolean) => {
    setWithSideClick(next);
    trackEvent('comparison_toggled', { mode: next ? 'with_sideclick' : 'without_sideclick' });
  };

  const renderArt = (id: 'utilities' | 'scroll' | 'windows' | 'privacy') => {
    if (id === 'utilities') return <CompareUtilitiesArt active={withSideClick} />;
    if (id === 'scroll') return <CompareScrollArt active={withSideClick} />;
    if (id === 'windows') return <CompareWindowsArt active={withSideClick} />;
    return <ComparePrivacyArt active={withSideClick} />;
  };

  return (
    <section className="py-20 sm:py-28 px-4 sm:px-6">
      <div className="max-w-[1240px] mx-auto">
        <div className="text-center max-w-[820px] mx-auto">
          <h2 className="ld-h2 text-[var(--ink)]">
            {t.h2Line1}
            <br />
            <span className="text-[var(--t3)]">{t.h2Line2}</span>
          </h2>

          {/* Segmented Pill Toggle (Graphyn 1-1 with spring thumb) */}
          <div
            className="mt-9 inline-grid grid-cols-2 p-1.5 rounded-full ld-glass relative w-full max-w-[380px] h-[56px]"
            role="tablist"
            aria-label="Compare before and after SideClick"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!withSideClick}
              onClick={() => setMode(false)}
              className={`relative z-10 rounded-full text-[14px] font-medium transition-colors ${
                !withSideClick ? 'text-[var(--invt)]' : 'text-[var(--t2)] hover:text-[var(--ink)]'
              }`}
            >
              {!withSideClick && (
                <motion.span
                  layoutId="comparison-thumb"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-[var(--inv)] -z-10"
                />
              )}
              {t.toggleBefore}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={withSideClick}
              onClick={() => setMode(true)}
              className={`relative z-10 rounded-full text-[14px] font-medium transition-colors ${
                withSideClick ? 'text-[var(--invt)]' : 'text-[var(--t2)] hover:text-[var(--ink)]'
              }`}
            >
              {withSideClick && (
                <motion.span
                  layoutId="comparison-thumb"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-[var(--inv)] -z-10"
                />
              )}
              {t.toggleAfter}
            </button>
          </div>
        </div>

        {/* 4-Card Grid (horizontal scroll-snap carousel on <=600px mobile) */}
        <div className="mt-12 ld-scroll-snap sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {t.cards.map((card) => (
            <motion.article
              key={card.id}
              layout
              className="ld-card rounded-[28px] p-5 flex flex-col justify-between min-h-[296px]"
            >
              <div className="rounded-[20px] bg-[var(--slot)] border border-[var(--line)] p-3 flex items-center justify-center mb-5">
                {renderArt(card.id)}
              </div>

              <div>
                <div className="mb-3">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full mono text-[11px] font-semibold ${
                      withSideClick
                        ? 'bg-[var(--okw)] text-[var(--okt)]'
                        : 'bg-[var(--lavw)] text-[var(--lavt)]'
                    }`}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: withSideClick ? '#28c840' : '#8b6eff' }}
                      aria-hidden="true"
                    />
                    {withSideClick ? card.afterBadge : card.beforeBadge}
                  </span>
                </div>
                <h3 className="text-[18px] font-semibold tracking-tight text-[var(--ink)] leading-snug">
                  {card.title}
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[var(--t2)]">
                  {withSideClick ? card.afterDesc : card.beforeDesc}
                </p>
              </div>
            </motion.article>
          ))}
        </div>

        <p className="mt-10 text-center text-[16px] sm:text-[18px] font-medium text-[var(--t2)] ld-swapin" key={String(withSideClick)}>
          {withSideClick ? t.punchlineAfter : t.punchlineBefore}
        </p>
      </div>
    </section>
  );
};

import React from 'react';
import { SUPPORTED_LOCALES } from '../i18n/config';
import type { SiteTranslations } from '../i18n/types';
import { PerAppProfileDemo } from './PerAppProfileDemo';

interface AutomationsSectionProps {
  t: SiteTranslations['automations'];
}

export const AutomationsSection: React.FC<AutomationsSectionProps> = ({ t }) => (
  <section id="automations" className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
    <div className="max-w-2xl mb-8 sm:mb-10">
      <h2 className="max-w-[22ch] text-[2rem]/[1.12] sm:text-[3rem]/[1.06] display tracking-[-0.042em] text-balance text-ink">
        {t.h2Line1} {t.h2Line2}
      </h2>
      <p className="mt-3 text-[1.0625rem]/7 text-pretty text-ink-secondary">{t.description}</p>
    </div>

    {/* Exact Clove 2-Up Bento Layout */}
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
      {/* Left: Live Interactive Per-App Profile Studio (Figma / Chrome / Spotify) */}
      <PerAppProfileDemo t={t} variant="section" />

      {/* Right: 4-Card Perk Stack + Native 8 Languages Card */}
      <div className="flex flex-col gap-4 justify-between">
        <div className="stack grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
          {t.perks.map((perk, idx) => (
            <div
              key={perk.title}
              className="lift panel rounded-card p-5 sm:p-6 flex flex-col justify-between gap-3"
            >
              <span className="mono text-[11px] font-semibold text-[var(--accent)]">
                0{idx + 1}
              </span>
              <div>
                <h3 className="text-[1.0625rem]/6 font-semibold tracking-[-0.02em] text-ink">
                  {perk.title}
                </h3>
                <p className="mt-1.5 text-[0.875rem]/5 text-ink-secondary">{perk.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="panel rounded-card p-5 sm:p-6">
          <p className="text-[0.875rem] text-ink-secondary mb-3">{t.languagesCaption}</p>
          <div className="flex flex-wrap gap-1.5">
            {SUPPORTED_LOCALES.map((loc) => (
              <span
                key={loc.code}
                className="px-2.5 py-1 rounded-full bg-surface-muted text-ink text-[12px] font-medium"
              >
                {loc.nativeName}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  </section>
);

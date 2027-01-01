import React from 'react';
import type { SiteTranslations } from '../i18n/types';
import { SUPPORTED_LOCALES } from '../i18n/config';
import { PerAppProfileDemo } from './PerAppProfileDemo';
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
  const perkIcons = [
    <PerkTemplatesIcon key="tpl" />,
    <PerkMacrosIcon key="mac" />,
    <PerkRamIcon key="ram" />,
    <PerkBackupIcon key="bkp" />,
  ];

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
          {/* Left Interactive 3-App Profile Card (Figma / Chrome / Spotify — Light & Dark themes) */}
          <div className="lg:col-span-6">
            <PerAppProfileDemo t={t} variant="section" />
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

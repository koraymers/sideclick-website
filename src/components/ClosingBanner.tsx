import React from 'react';
import { Download, Star } from 'lucide-react';
import type { SiteTranslations } from '../i18n/types';
import { SITE_BRAND } from '../lib/constants';

interface ClosingBannerProps {
  t: SiteTranslations['closing'];
}

export const ClosingBanner: React.FC<ClosingBannerProps> = ({ t }) => (
  <section className="py-10">
    <div className="ld-fit ld-dark-scope px-6 sm:px-14 py-16 sm:py-24">
      <div className="max-w-[1140px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 text-center lg:text-left">
          <h2 className="text-[clamp(34px,4.8vw,64px)] font-medium leading-[1.03] tracking-[-0.04em]">
            <span className="block text-white">{t.line1}</span>
            <span className="block text-[#8f96a6]">{t.line2}</span>
            <span className="block text-[#c8c0ff] serif">{t.line3}</span>
          </h2>
        </div>

        <div className="lg:col-span-5 flex flex-col items-center lg:items-end text-center lg:text-right">
          <img
            src="/brand/app-icon-256.webp"
            alt="SideClick"
            width={84}
            height={84}
            className="rounded-[22px] shadow-2xl mb-6 ld-floaty"
          />
          <div className="flex flex-wrap items-center justify-center lg:justify-end gap-3">
            <a href="/api/download" data-track-download="closing_banner" className="ld-btn-primary h-[52px] px-6 text-[16px]">
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>{t.primaryCta}</span>
            </a>
            <a
              href={SITE_BRAND.repoUrl}
              target="_blank"
              rel="noopener noreferrer nofollow"
              data-track-outbound="github_star"
              className="ld-btn-secondary h-[52px] px-5 text-[15px]"
            >
              <Star className="w-4 h-4 text-[#f5b841]" aria-hidden="true" />
              <span>{t.secondaryCta}</span>
            </a>
          </div>
          <p className="mt-4 mono text-[11px] text-[#8f96a6]">{t.microcopy}</p>
        </div>
      </div>
    </div>
  </section>
);

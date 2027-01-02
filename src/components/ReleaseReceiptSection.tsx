import React, { useEffect, useState } from 'react';
import {
  Check,
  Code2,
  Coffee,
  Copy,
  EyeOff,
  Gift,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import type { LocaleCode } from '../i18n/config';
import { getLocalizedPath } from '../i18n/config';
import type { SiteTranslations } from '../i18n/types';
import { FALLBACK_RELEASE, SITE_BRAND, formatBytes, type ReleaseInfo } from '../lib/constants';
import { trackEvent, trackInstallIntent } from '../lib/analytics';
import { AppleGlyph } from './Navbar';

interface ReleaseReceiptSectionProps {
  locale: LocaleCode;
  t: SiteTranslations['receipt'];
  privacyPillars: SiteTranslations['privacyPage']['pillars'];
  privacyLinkLabel: string;
}

const PILLAR_ICONS = [
  { icon: Gift, color: 'var(--vivid-pink)' },
  { icon: EyeOff, color: 'var(--vivid-blue)' },
  { icon: Code2, color: 'var(--vivid-violet)' },
  { icon: ShieldCheck, color: 'var(--vivid-green)' },
] as const;

export const ReleaseReceiptSection: React.FC<ReleaseReceiptSectionProps> = ({
  locale,
  t,
  privacyPillars,
  privacyLinkLabel,
}) => {
  const [release, setRelease] = useState<ReleaseInfo>(FALLBACK_RELEASE);
  const [copiedKey, setCopiedKey] = useState<'brew' | 'gk' | null>(null);
  const [showGatekeeper, setShowGatekeeper] = useState(false);

  useEffect(() => {
    fetch('/api/release')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: ReleaseInfo | null) => {
        if (data?.tagName) setRelease(data);
      })
      .catch(() => {});
  }, []);

  const copyCmd = async (key: 'brew' | 'gk', cmd: string) => {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedKey(key);
      trackEvent(
        key === 'brew' ? 'brew_command_copied' : 'gatekeeper_command_copied',
        { surface: 'home_trust_card', locale }
      );
      if (key === 'brew') {
        trackInstallIntent('homebrew', 'trust_card_brew', locale);
      }
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <section id="privacy" className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <div className="max-w-2xl">
        <h2 className="max-w-[22ch] text-[2rem]/[1.12] sm:text-[3rem]/[1.06] display tracking-[-0.042em] text-balance text-ink">
          {t.h2Line1}{' '}
          {t.h2Line1.trim().endsWith('.') && t.h2Line2.length > 0
            ? t.h2Line2.charAt(0).toLocaleUpperCase() + t.h2Line2.slice(1)
            : t.h2Line2}
        </h2>
        <p className="mt-3 text-[1.0625rem]/7 text-ink-secondary">{t.summary}</p>
      </div>

      {/* Exact Clove 4-Column Trust Grid with Focus-Dimming .stack/.lift & Spring .mark Icons */}
      <div className="stack mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
        {privacyPillars.map((pillar, idx) => {
          const meta = PILLAR_ICONS[idx % PILLAR_ICONS.length];
          const IconComp = meta.icon;
          return (
            <div
              key={pillar.title}
              className="lift panel rounded-panel p-5 sm:p-6 flex flex-col gap-3.5"
            >
              <span className="mark w-fit" style={{ color: meta.color }}>
                <IconComp className="w-6 h-6" strokeWidth={1.8} aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-[1rem]/6 font-semibold tracking-[-0.015em] text-ink">
                  {pillar.title}
                </h3>
                <p className="mt-1.5 text-[0.875rem]/5 text-ink-secondary">{pillar.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Clove Dotted-Underline Link to Full Permissions Breakdown */}
      <div className="mt-5">
        <a
          href={getLocalizedPath(locale, 'privacy')}
          data-track-nav="privacy"
          data-track-surface="trust_grid"
          className="clove-link text-[0.9375rem]"
        >
          {privacyLinkLabel}
        </a>
      </div>

      {/* Clove Horizontal Companion-Style Live Release & Install Card */}
      <div className="mt-8 panel rounded-panel p-6 sm:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr_auto] gap-6 items-center">
          <img
            src="/brand/app-icon-256.webp"
            alt="SideClick"
            width={60}
            height={60}
            className="w-[60px] h-[60px] rounded-[15px] shadow-card shrink-0"
          />

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <h3 className="text-[1.25rem]/7 font-semibold tracking-[-0.02em] text-ink">
                {release.dmgName}
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-surface-muted mono text-[11px] font-medium text-ink-secondary">
                {release.tagName} · {formatBytes(release.dmgSizeBytes)}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[color-mix(in_oklch,var(--vivid-green)_14%,transparent)] text-[var(--vivid-green)] mono text-[11px] font-medium">
                {t.stamp}
              </span>
            </div>

            <p className="text-[0.9375rem]/6 text-ink-secondary">
              {t.rows.platformValue} · {t.rows.telemetry}: {t.rows.telemetryValue}
            </p>

            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[0.8125rem] text-ink-secondary">
              {t.guarantees.map((g) => (
                <li key={g} className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[var(--vivid-green)] shrink-0" aria-hidden="true" />
                  <span>{g}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href="/api/download"
              data-track-download="trust_card"
              className="btn-solid h-11 rounded-[12px] px-5 text-[0.9375rem]"
            >
              <AppleGlyph className="w-4 h-4 -mt-0.5" />
              <span>{t.downloadBtn}</span>
            </a>

            <button
              type="button"
              onClick={() => copyCmd('brew', SITE_BRAND.brewInstallCmd)}
              className="btn-panel h-11 rounded-[12px] px-4 text-[0.875rem]"
            >
              {copiedKey === 'brew' ? (
                <Check className="w-4 h-4 text-[var(--vivid-green)]" aria-hidden="true" />
              ) : (
                <Terminal className="w-4 h-4 text-ink-secondary" aria-hidden="true" />
              )}
              <span>{copiedKey === 'brew' ? t.copied : t.brewBtn}</span>
            </button>
          </div>
        </div>

        {/* Footer links inside card: Gatekeeper toggle + Full download guide + Coffee */}
        <div className="mt-5 pt-4 border-t border-hairline flex flex-wrap items-center justify-between gap-3 text-[0.8125rem]">
          <button
            type="button"
            onClick={() => {
              const next = !showGatekeeper;
              setShowGatekeeper(next);
              trackEvent('gatekeeper_panel_toggled', { opened: next, surface: 'home_trust_card' });
            }}
            className="text-ink-secondary hover:text-ink font-medium transition-colors"
          >
            {t.gatekeeperToggle} {showGatekeeper ? '↑' : '↓'}
          </button>

          <div className="flex flex-wrap items-center gap-4">
            <a href={getLocalizedPath(locale, 'download')} className="clove-link">
              {t.seeDownload}
            </a>
            <a
              href={SITE_BRAND.coffeeUrl}
              target="_blank"
              rel="noopener noreferrer nofollow"
              data-track-outbound="buymeacoffee"
              className="inline-flex items-center gap-1.5 text-ink-secondary hover:text-ink transition-colors"
            >
              <Coffee className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.coffeeLink}</span>
            </a>
          </div>
        </div>

        {showGatekeeper && (
          <div className="mt-4 rounded-[14px] bg-surface-muted p-4 border border-hairline">
            <p className="text-xs text-ink-secondary mb-2.5">{t.gatekeeperNote}</p>
            <div className="flex items-center justify-between gap-2 rounded-[10px] bg-surface px-3.5 py-2.5 border border-hairline">
              <code className="mono text-xs text-ink break-all">{SITE_BRAND.gatekeeperCmd}</code>
              <button
                type="button"
                onClick={() => copyCmd('gk', SITE_BRAND.gatekeeperCmd)}
                className="p-1.5 rounded-lg hover:bg-surface-muted shrink-0"
                aria-label="Copy Gatekeeper command"
              >
                {copiedKey === 'gk' ? (
                  <Check className="w-3.5 h-3.5 text-[var(--vivid-green)]" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-ink-secondary" />
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

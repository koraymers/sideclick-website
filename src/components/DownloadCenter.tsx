import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  ExternalLink,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import type { SiteTranslations } from '../i18n/types';
import {
  FALLBACK_RELEASE,
  FALLBACK_RELEASES,
  SITE_BRAND,
  formatBytes,
  type ReleaseInfo,
  type ReleaseSummary,
} from '../lib/constants';
import { trackEvent, trackInstallIntent } from '../lib/analytics';
import { AppleGlyph } from './Navbar';

interface DownloadCenterProps {
  t: SiteTranslations['downloadPage'];
}

export const DownloadCenter: React.FC<DownloadCenterProps> = ({ t }) => {
  const [release, setRelease] = useState<ReleaseInfo>(FALLBACK_RELEASE);
  const [releases, setReleases] = useState<ReleaseSummary[]>(FALLBACK_RELEASES);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/release')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: ReleaseInfo | null) => {
        if (data?.tagName) setRelease(data);
      })
      .catch(() => {});

    fetch('/api/releases')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: ReleaseSummary[] | null) => {
        if (Array.isArray(data) && data.length > 0) setReleases(data);
      })
      .catch(() => {});
  }, []);

  const copy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      if (key === 'sha') {
        trackEvent('sha256_copied', { surface: 'download_page' });
      } else if (key === 'brew-install' || key === 'brew-upgrade') {
        trackEvent('brew_command_copied', { surface: 'download_page', command_type: key });
        if (key === 'brew-install') {
          trackInstallIntent('homebrew', 'download_page_brew');
        }
      } else if (key === 'gk') {
        trackEvent('gatekeeper_command_copied', { surface: 'download_page' });
      }
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-8">
      {/* Live Release Card */}
      <div className="panel rounded-panel p-6 sm:p-9">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <img
              src="/brand/app-icon-256.webp"
              alt="SideClick"
              width={64}
              height={64}
              className="w-16 h-16 rounded-[16px] shadow-card shrink-0"
            />
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[color-mix(in_oklch,var(--vivid-green)_14%,transparent)] text-[var(--vivid-green)] mono text-[11px] font-semibold mb-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--vivid-green)] clove-pulse-anim" />
                {t.latestLabel} · {release.tagName}
              </span>
              <h2 className="text-[1.5rem]/8 font-semibold tracking-[-0.025em] text-ink">
                {release.dmgName}
              </h2>
              <p className="mono text-xs text-ink-tertiary mt-1">
                {formatBytes(release.dmgSizeBytes)} · MIT License · macOS 13.0+ Apple Silicon
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <a
              href="/api/download"
              data-hero-cta
              data-track-download="download_page"
              className="btn-solid h-11 rounded-[12px] px-5 text-[0.9375rem]"
            >
              <AppleGlyph className="w-4 h-4 -mt-0.5" />
              <span>{t.dmgBtn}</span>
            </a>
            {release.sha256Url && (
              <a
                href={release.sha256Url}
                target="_blank"
                rel="noopener noreferrer nofollow"
                data-track-outbound="sha256_file"
                className="btn-panel h-11 rounded-[12px] px-4 text-[0.875rem]"
              >
                <span>{t.shaBtn}</span>
              </a>
            )}
          </div>
        </div>

        {/* SHA-256 Checksum */}
        {release.sha256 && (
          <div className="mt-6 pt-6 border-t border-hairline">
            <p className="mono text-[11px] uppercase tracking-wider text-ink-tertiary mb-2">
              {t.shaTitle}
            </p>
            <div className="flex items-center justify-between gap-3 rounded-[12px] bg-surface-muted border border-hairline px-3.5 py-2.5">
              <code className="mono text-xs text-ink break-all">{release.sha256}</code>
              <button
                type="button"
                onClick={() => copy('sha', release.sha256!)}
                className="p-1.5 rounded-lg bg-surface shadow-card shrink-0 hover:opacity-80"
                aria-label="Copy SHA-256 checksum"
              >
                {copiedKey === 'sha' ? (
                  <Check className="w-3.5 h-3.5 text-[var(--vivid-green)]" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-ink-secondary" />
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Homebrew & Gatekeeper Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="panel rounded-panel p-6 sm:p-7 space-y-5">
          <div className="flex items-center gap-2.5">
            <Terminal className="w-5 h-5 text-[var(--accent)]" aria-hidden="true" />
            <h2 className="text-[1.25rem]/7 font-semibold tracking-[-0.02em] text-ink">
              {t.brewTitle}
            </h2>
          </div>

          <div>
            <p className="text-xs text-ink-secondary mb-2">{t.brewInstallLabel}</p>
            <div className="flex items-center justify-between gap-2 rounded-[12px] bg-surface-muted border border-hairline px-3.5 py-2.5">
              <code className="mono text-xs text-ink break-all">{SITE_BRAND.brewInstallCmd}</code>
              <button
                type="button"
                onClick={() => copy('brew-install', SITE_BRAND.brewInstallCmd)}
                className="p-1.5 rounded-lg bg-surface shadow-card shrink-0"
                aria-label="Copy Homebrew install command"
              >
                {copiedKey === 'brew-install' ? (
                  <Check className="w-3.5 h-3.5 text-[var(--vivid-green)]" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-ink-secondary" />
                )}
              </button>
            </div>
          </div>

          <div>
            <p className="text-xs text-ink-secondary mb-2">{t.brewUpgradeLabel}</p>
            <div className="flex items-center justify-between gap-2 rounded-[12px] bg-surface-muted border border-hairline px-3.5 py-2.5">
              <code className="mono text-xs text-ink">{SITE_BRAND.brewUpgradeCmd}</code>
              <button
                type="button"
                onClick={() => copy('brew-upgrade', SITE_BRAND.brewUpgradeCmd)}
                className="p-1.5 rounded-lg bg-surface shadow-card shrink-0"
                aria-label="Copy Homebrew upgrade command"
              >
                {copiedKey === 'brew-upgrade' ? (
                  <Check className="w-3.5 h-3.5 text-[var(--vivid-green)]" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-ink-secondary" />
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="panel rounded-panel p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center gap-2.5 mb-2.5">
              <ShieldCheck className="w-5 h-5 text-[var(--vivid-green)]" aria-hidden="true" />
              <h2 className="text-[1.25rem]/7 font-semibold tracking-[-0.02em] text-ink">
                {t.gatekeeperTitle}
              </h2>
            </div>
            <p className="text-[0.875rem]/6 text-ink-secondary mb-4">{t.gatekeeperBody}</p>
            <div className="flex items-center justify-between gap-2 rounded-[12px] bg-surface-muted border border-hairline px-3.5 py-2.5">
              <code className="mono text-xs text-ink break-all">{SITE_BRAND.gatekeeperCmd}</code>
              <button
                type="button"
                onClick={() => copy('gk', SITE_BRAND.gatekeeperCmd)}
                className="p-1.5 rounded-lg bg-surface shadow-card shrink-0"
                aria-label="Copy Gatekeeper fix command"
              >
                {copiedKey === 'gk' ? (
                  <Check className="w-3.5 h-3.5 text-[var(--vivid-green)]" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-ink-secondary" />
                )}
              </button>
            </div>
          </div>

          <div className="rounded-[14px] bg-[color-mix(in_oklch,var(--vivid-red)_10%,var(--surface))] border border-[color-mix(in_oklch,var(--vivid-red)_28%,transparent)] p-3.5 flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-[var(--vivid-red)] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-[0.8125rem] font-medium text-[var(--vivid-red)]">{t.intelWarning}</p>
          </div>
        </div>
      </div>

      {/* Requirements */}
      <div className="panel rounded-panel p-6 sm:p-8">
        <h2 className="text-[1.25rem]/7 font-semibold tracking-[-0.02em] text-ink mb-4">
          {t.requirementsTitle}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {t.requirementsItems.map((req) => (
            <div
              key={req}
              className="flex items-center gap-2.5 rounded-[14px] bg-surface-muted border border-hairline px-4 py-3 text-[0.875rem] text-ink"
            >
              <Check className="w-4 h-4 text-[var(--vivid-green)] shrink-0" aria-hidden="true" />
              <span>{req}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Live Changelog */}
      <div>
        <div className="flex items-center justify-between gap-4 mb-5">
          <h2 className="text-[1.5rem]/8 sm:text-[2rem]/9 display tracking-[-0.03em] text-ink">
            {t.changelogTitle}
          </h2>
          <a
            href={SITE_BRAND.allReleasesUrl}
            target="_blank"
            rel="noopener noreferrer nofollow"
            data-track-outbound="github_releases"
            className="clove-link inline-flex items-center gap-1.5 text-sm"
          >
            <span>{t.viewOnGithub}</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="space-y-4">
          {releases.map((rel) => (
            <article key={rel.tagName} className="panel rounded-card p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-2.5">
                  <span className="px-2.5 py-0.5 rounded-full bg-solid text-on-solid mono text-xs font-medium">
                    {rel.tagName}
                  </span>
                  <h3 className="text-[1rem] font-semibold text-ink">{rel.name}</h3>
                </div>
                <div className="flex items-center gap-3">
                  <span className="mono text-[11px] text-ink-tertiary">
                    {rel.publishedAt.slice(0, 10)}
                  </span>
                  <a
                    href={rel.htmlUrl}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    data-track-outbound="github_releases"
                    className="clove-link text-xs inline-flex items-center gap-1"
                  >
                    <span>GitHub</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>
              </div>
              <p className="text-[0.875rem]/6 text-ink-secondary whitespace-pre-line">
                {rel.body.replace(/\*\*/g, '').replace(/##\s*/g, '') || t.changelogEmpty}
              </p>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};

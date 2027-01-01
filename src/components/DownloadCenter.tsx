import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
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
        if (data?.tagName) {
          setRelease(data);
          window.posthog?.captureLog({
            body: 'latest release loaded',
            level: 'info',
            attributes: { release_tag: data.tagName },
          });
        } else {
          window.posthog?.captureLog({ body: 'latest release unavailable, showing fallback', level: 'warn' });
        }
      })
      .catch(() => {
        window.posthog?.captureLog({ body: 'latest release request failed, showing fallback', level: 'warn' });
      });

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
        window.posthog?.capture('checksum_copied', { release_tag: release.tagName });
      } else {
        const commandTypes: Record<string, string> = {
          'brew-install': 'brew_install',
          'brew-upgrade': 'brew_upgrade',
          gk: 'gatekeeper_fix',
        };
        window.posthog?.capture('command_copied', { command_type: commandTypes[key], placement: 'download_page' });
      }
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      window.posthog?.captureLog({ body: 'clipboard copy failed', level: 'warn', attributes: { copy_target: key } });
    }
  };

  return (
    <div className="space-y-10" data-ph-placement="download_page">
      {/* Live Release Card */}
      <div className="ld-card rounded-[32px] p-6 sm:p-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <img
              src="/brand/app-icon-256.webp"
              alt="SideClick"
              width={72}
              height={72}
              className="rounded-2xl shadow-lg shrink-0"
            />
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--okw)] text-[var(--okt)] mono text-[11px] font-semibold mb-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#28c840] ld-breath" />
                {t.latestLabel} · {release.tagName}
              </span>
              <h2 className="text-[26px] font-semibold tracking-tight text-[var(--ink)]">
                {release.dmgName}
              </h2>
              <p className="mono text-xs text-[var(--t3)] mt-1">
                {formatBytes(release.dmgSizeBytes)} · MIT License · macOS 13.0+ Apple Silicon
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <a href="/api/download" data-hero-cta className="ld-btn-primary h-[52px] px-7 text-[16px]">
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>{t.dmgBtn}</span>
            </a>
            {release.sha256Url && (
              <a
                href={release.sha256Url}
                target="_blank"
                rel="noopener noreferrer"
                className="ld-btn-secondary h-[52px] px-5 text-[14px]"
              >
                <span>{t.shaBtn}</span>
              </a>
            )}
          </div>
        </div>

        {/* SHA-256 Checksum */}
        {release.sha256 && (
          <div className="mt-7 pt-6 border-t border-[var(--line)]">
            <p className="mono text-[11px] uppercase tracking-wider text-[var(--t3)] mb-2">
              {t.shaTitle}
            </p>
            <div className="flex items-center justify-between gap-3 rounded-2xl bg-[var(--slot)] border border-[var(--line)] px-4 py-3">
              <code className="mono text-xs text-[var(--ink)] break-all">{release.sha256}</code>
              <button
                type="button"
                onClick={() => copy('sha', release.sha256!)}
                className="p-2 rounded-xl bg-[var(--card)] border border-[var(--line)] hover:border-[var(--accent)] shrink-0"
                aria-label="Copy SHA-256 checksum"
              >
                {copiedKey === 'sha' ? (
                  <Check className="w-4 h-4 text-[var(--okt)]" />
                ) : (
                  <Copy className="w-4 h-4 text-[var(--t2)]" />
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Homebrew & Gatekeeper Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="ld-card rounded-[28px] p-6 sm:p-7 space-y-5">
          <div className="flex items-center gap-2.5">
            <Terminal className="w-5 h-5 text-[var(--accent)]" aria-hidden="true" />
            <h2 className="text-[20px] font-semibold text-[var(--ink)]">{t.brewTitle}</h2>
          </div>

          <div>
            <p className="text-xs text-[var(--t2)] mb-2">{t.brewInstallLabel}</p>
            <div className="flex items-center justify-between gap-2 rounded-2xl bg-[var(--slot)] border border-[var(--line2)] px-4 py-3">
              <code className="mono text-xs text-[var(--ink)] break-all">
                {SITE_BRAND.brewInstallCmd}
              </code>
              <button
                type="button"
                onClick={() => copy('brew-install', SITE_BRAND.brewInstallCmd)}
                className="p-2 rounded-xl bg-[var(--card)] border border-[var(--line)] shrink-0"
                aria-label="Copy Homebrew install command"
              >
                {copiedKey === 'brew-install' ? (
                  <Check className="w-3.5 h-3.5 text-[var(--okt)]" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-[var(--t2)]" />
                )}
              </button>
            </div>
          </div>

          <div>
            <p className="text-xs text-[var(--t2)] mb-2">{t.brewUpgradeLabel}</p>
            <div className="flex items-center justify-between gap-2 rounded-2xl bg-[var(--slot)] border border-[var(--line2)] px-4 py-3">
              <code className="mono text-xs text-[var(--ink)]">{SITE_BRAND.brewUpgradeCmd}</code>
              <button
                type="button"
                onClick={() => copy('brew-upgrade', SITE_BRAND.brewUpgradeCmd)}
                className="p-2 rounded-xl bg-[var(--card)] border border-[var(--line)] shrink-0"
                aria-label="Copy Homebrew upgrade command"
              >
                {copiedKey === 'brew-upgrade' ? (
                  <Check className="w-3.5 h-3.5 text-[var(--okt)]" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-[var(--t2)]" />
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="ld-card rounded-[28px] p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <ShieldCheck className="w-5 h-5 text-[var(--okt)]" aria-hidden="true" />
              <h2 className="text-[20px] font-semibold text-[var(--ink)]">{t.gatekeeperTitle}</h2>
            </div>
            <p className="text-[14px] leading-relaxed text-[var(--t2)] mb-4">
              {t.gatekeeperBody}
            </p>
            <div className="flex items-center justify-between gap-2 rounded-2xl bg-[var(--slot)] border border-[var(--line2)] px-4 py-3">
              <code className="mono text-xs text-[var(--ink)] break-all">
                {SITE_BRAND.gatekeeperCmd}
              </code>
              <button
                type="button"
                onClick={() => copy('gk', SITE_BRAND.gatekeeperCmd)}
                className="p-2 rounded-xl bg-[var(--card)] border border-[var(--line)] shrink-0"
                aria-label="Copy Gatekeeper fix command"
              >
                {copiedKey === 'gk' ? (
                  <Check className="w-3.5 h-3.5 text-[var(--okt)]" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-[var(--t2)]" />
                )}
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-[var(--failw)] border border-[rgba(255,95,87,0.3)] p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[var(--failt)] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-[13px] font-semibold text-[var(--failt)]">{t.intelWarning}</p>
          </div>
        </div>
      </div>

      {/* Requirements */}
      <div className="ld-card rounded-[28px] p-6 sm:p-8">
        <h2 className="text-[22px] font-semibold text-[var(--ink)] mb-4">
          {t.requirementsTitle}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {t.requirementsItems.map((req) => (
            <div
              key={req}
              className="flex items-center gap-3 rounded-2xl bg-[var(--slot)] border border-[var(--line)] px-4 py-3.5 text-[14px] text-[var(--ink)]"
            >
              <Check className="w-4 h-4 text-[var(--okt)] shrink-0" aria-hidden="true" />
              <span>{req}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Live Changelog */}
      <div>
        <div className="flex items-center justify-between gap-4 mb-6">
          <h2 className="text-[26px] font-semibold tracking-tight text-[var(--ink)]">
            {t.changelogTitle}
          </h2>
          <a
            href={SITE_BRAND.allReleasesUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--lavt)] hover:underline"
          >
            <span>{t.viewOnGithub}</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="space-y-4">
          {releases.map((rel) => (
            <article key={rel.tagName} className="ld-card rounded-[24px] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2.5">
                  <span className="px-2.5 py-0.5 rounded-full bg-[var(--lavw)] text-[var(--lavt)] mono text-xs font-semibold">
                    {rel.tagName}
                  </span>
                  <h3 className="text-[17px] font-semibold text-[var(--ink)]">{rel.name}</h3>
                </div>
                <div className="flex items-center gap-3">
                  <span className="mono text-[11px] text-[var(--t3)]">
                    {rel.publishedAt.slice(0, 10)}
                  </span>
                  <a
                    href={rel.htmlUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-[var(--lavt)] hover:underline inline-flex items-center gap-1"
                  >
                    <span>GitHub</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>
              </div>
              <p className="text-[14px] leading-relaxed text-[var(--t2)] whitespace-pre-line">
                {rel.body.replace(/\*\*/g, '').replace(/##\s*/g, '') || t.changelogEmpty}
              </p>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};

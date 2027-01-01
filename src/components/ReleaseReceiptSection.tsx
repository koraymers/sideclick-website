import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Coffee,
  Copy,
  Download,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import type { SiteTranslations } from '../i18n/types';
import { getLocalizedPath, type LocaleCode } from '../i18n/config';
import { FALLBACK_RELEASE, SITE_BRAND, formatBytes, type ReleaseInfo } from '../lib/constants';
import { trackEvent } from '../lib/analytics';

interface ReleaseReceiptSectionProps {
  locale: LocaleCode;
  t: SiteTranslations['receipt'];
}

export const ReleaseReceiptSection: React.FC<ReleaseReceiptSectionProps> = ({ locale, t }) => {
  const [release, setRelease] = useState<ReleaseInfo>(FALLBACK_RELEASE);
  const [copiedBrew, setCopiedBrew] = useState(false);
  const [copiedGk, setCopiedGk] = useState(false);
  const [gkOpen, setGkOpen] = useState(false);

  useEffect(() => {
    fetch('/api/release')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: ReleaseInfo | null) => {
        if (data?.tagName) setRelease(data);
      })
      .catch(() => {});
  }, []);

  const copyText = async (text: string, which: 'brew' | 'gk') => {
    try {
      await navigator.clipboard.writeText(text);
      if (which === 'brew') {
        setCopiedBrew(true);
        trackEvent('brew_command_copied', { surface: 'receipt', locale });
        setTimeout(() => setCopiedBrew(false), 1800);
      } else {
        setCopiedGk(true);
        trackEvent('gatekeeper_command_copied', { surface: 'receipt', locale });
        setTimeout(() => setCopiedGk(false), 1800);
      }
    } catch {
      // ignore
    }
  };

  return (
    <section id="download" className="ld-plan-bg py-24 sm:py-32 px-4 sm:px-6 overflow-x-clip">
      <div className="max-w-[900px] mx-auto text-center mb-12">
        <h2 className="ld-h2 text-[var(--ink)]">
          {t.h2Line1}
          <br />
          <span className="serif text-[var(--accent)]">{t.h2Line2}</span>
        </h2>
      </div>

      {/* Serrated Glassmorphic Release Receipt (Graphyn #plan 1-1) */}
      <div className="ld-rcpt ld-print">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <img
              src="/brand/app-icon-128.webp"
              alt="SideClick"
              width={40}
              height={40}
              className="rounded-xl shadow-md"
            />
            <div className="text-left">
              <p className="text-[18px] font-semibold tracking-tight text-[var(--ink)] leading-tight">
                SideClick
              </p>
              <p className="mono text-[10px] tracking-[0.14em] uppercase text-[var(--t3)]">
                {t.eyebrow}
              </p>
            </div>
          </div>

          <span className="ld-rt shrink-0 text-[11px]">{t.stamp}</span>
        </div>

        <p className="mt-5 text-[14px] leading-relaxed text-[var(--t2)] text-left">{t.summary}</p>

        <div className="ld-perf" aria-hidden="true" />

        {/* Monospace Receipt Rows */}
        <dl className="space-y-3 text-left mono text-[12px]">
          <div className="flex items-center justify-between gap-4">
            <dt className="text-[var(--t3)]">{t.rows.version}</dt>
            <dd className="font-semibold text-[var(--ink)]">{release.tagName}</dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-[var(--t3)]">{t.rows.platform}</dt>
            <dd className="font-semibold text-[var(--ink)]">{t.rows.platformValue}</dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-[var(--t3)]">{t.rows.installer}</dt>
            <dd className="font-semibold text-[var(--ink)]">
              {formatBytes(release.dmgSizeBytes)} DMG + SHA-256
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-[var(--t3)]">{t.rows.telemetry}</dt>
            <dd className="font-semibold text-[var(--okt)]">{t.rows.telemetryValue}</dd>
          </div>
        </dl>

        <div className="ld-perf" aria-hidden="true" />

        {/* 3 Guarantee Rows */}
        <ul className="space-y-2.5 text-left mb-6">
          {t.guarantees.map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-[13px] leading-snug text-[var(--t2)]">
              <ShieldCheck className="w-4 h-4 text-[var(--okt)] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        {/* Actions */}
        <div className="flex flex-col gap-2.5">
          <a
            href="/api/download"
            data-track-download="receipt"
            className="ld-btn-primary h-12 w-full text-[15px]"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>
              {t.downloadBtn} ({release.tagName})
            </span>
          </a>

          <button
            type="button"
            onClick={() => copyText(SITE_BRAND.brewInstallCmd, 'brew')}
            className="ld-btn-secondary h-11 w-full text-[13px]"
          >
            {copiedBrew ? (
              <Check className="w-4 h-4 text-[var(--okt)]" aria-hidden="true" />
            ) : (
              <Terminal className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{copiedBrew ? t.copied : t.brewBtn}</span>
          </button>
        </div>

        {/* Collapsible Gatekeeper Snippet */}
        <div className="mt-4 pt-3 border-t border-[var(--line)] text-left">
          <button
            type="button"
            onClick={() => {
              const next = !gkOpen;
              setGkOpen(next);
              trackEvent('gatekeeper_toggled', { open: next, surface: 'receipt', locale });
            }}
            className="w-full flex items-center justify-between text-xs font-medium text-[var(--t2)] hover:text-[var(--ink)] py-1"
            aria-expanded={gkOpen}
          >
            <span>{t.gatekeeperToggle}</span>
            <ChevronDown
              className={`w-4 h-4 transition-transform ${gkOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
          {gkOpen && (
            <div className="mt-2 rounded-xl bg-[var(--slot)] border border-[var(--line)] p-3 ld-swapin">
              <p className="text-[11px] text-[var(--t2)] mb-2">{t.gatekeeperNote}</p>
              <div className="flex items-center justify-between gap-2 bg-[var(--card)] rounded-lg px-2.5 py-2 border border-[var(--line)]">
                <code className="mono text-[10px] text-[var(--ink)] break-all">
                  {SITE_BRAND.gatekeeperCmd}
                </code>
                <button
                  type="button"
                  onClick={() => copyText(SITE_BRAND.gatekeeperCmd, 'gk')}
                  className="p-1.5 rounded-md hover:bg-[var(--b2)] shrink-0"
                  aria-label="Copy Gatekeeper command"
                >
                  {copiedGk ? (
                    <Check className="w-3.5 h-3.5 text-[var(--okt)]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-[var(--t2)]" />
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs">
          <a
            href={getLocalizedPath(locale, 'download')}
            className="inline-flex items-center gap-1 font-medium text-[var(--lavt)] hover:underline"
          >
            <span>{t.seeDownload}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
          <a
            href={SITE_BRAND.coffeeUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-track-outbound="buymeacoffee"
            className="inline-flex items-center gap-1.5 text-[var(--t2)] hover:text-[var(--ink)]"
          >
            <Coffee className="w-3.5 h-3.5 text-[#f5b841]" aria-hidden="true" />
            <span>{t.coffeeLink}</span>
          </a>
        </div>
      </div>
    </section>
  );
};

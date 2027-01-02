import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Plus, RotateCcw, Sparkles, Terminal } from 'lucide-react';
import type { AppProfileDemoItem, SiteTranslations } from '../i18n/types';
import { trackDemoEngaged, trackEvent } from '../lib/analytics';

type AppId = AppProfileDemoItem['id'];

interface PerAppProfileDemoProps {
  t: SiteTranslations['automations'];
  variant?: 'hero' | 'section' | 'compact';
  brewFooter?: {
    onCopy: () => void;
    copied: boolean;
    label: string;
  };
}

const FigmaIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
    <path d="M8.5 3h3.5v6H8.5a3 3 0 1 1 0-6Z" fill="#F24E1E" />
    <path d="M12 3h3.5a3 3 0 1 1 0 6H12V3Z" fill="#FF7262" />
    <path d="M8.5 9H12v6H8.5a3 3 0 1 1 0-6Z" fill="#A259FF" />
    <path d="M15.5 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z" fill="#1ABCFE" />
    <path d="M8.5 15H12v3a3 3 0 1 1-3.5-3Z" fill="#0ACF83" />
  </svg>
);

const ChromeIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="9.5" fill="#4285F4" />
    <path d="M12 2.5a9.5 9.5 0 0 1 8.23 4.75H12A4.75 4.75 0 0 0 7.89 9.6L4.23 3.26A9.47 9.47 0 0 1 12 2.5Z" fill="#EA4335" />
    <path d="M3.77 7.25A9.5 9.5 0 0 0 12 21.5l3.7-6.4a4.75 4.75 0 0 1-7.8-1.48L3.77 7.25Z" fill="#34A853" />
    <path d="M20.23 7.25H12a4.75 4.75 0 0 1 3.7 7.85L12 21.5a9.5 9.5 0 0 0 8.23-14.25Z" fill="#FBBC05" />
    <circle cx="12" cy="12" r="4.1" fill="#ffffff" />
    <circle cx="12" cy="12" r="3.1" fill="#4285F4" />
  </svg>
);

const SpotifyIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="9.5" fill="#1DB954" />
    <path d="M7.1 9.6c3.2-.9 6.8-.6 9.8 1" stroke="#111216" strokeWidth="1.9" strokeLinecap="round" />
    <path d="M7.8 12.8c2.6-.7 5.5-.5 7.9.9" stroke="#111216" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M8.5 15.8c2-.5 4.2-.3 6 .7" stroke="#111216" strokeWidth="1.35" strokeLinecap="round" />
  </svg>
);

export const renderAppIcon = (id: AppId, className = 'w-4 h-4') => {
  if (id === 'figma') return <FigmaIcon className={className} />;
  if (id === 'chrome') return <ChromeIcon className={className} />;
  return <SpotifyIcon className={className} />;
};

export const PerAppProfileDemo: React.FC<PerAppProfileDemoProps> = ({
  t,
  variant = 'section',
  brewFooter,
}) => {
  const [activeApp, setActiveApp] = useState<AppId>('figma');
  const [drafts, setDrafts] = useState<Record<AppId, boolean>>({
    figma: false,
    chrome: false,
    spotify: false,
  });
  const [tested, setTested] = useState<Record<AppId, boolean>>({
    figma: false,
    chrome: false,
    spotify: false,
  });
  const [triggered, setTriggered] = useState<{
    app: AppId;
    key: string;
    feedback: string;
  } | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const profile = t.profiles.find((p) => p.id === activeApp) ?? t.profiles[0];
  const hasDraft = drafts[activeApp];
  const isTested = tested[activeApp];

  const switchApp = (appId: AppId) => {
    if (appId === activeApp) return;
    setActiveApp(appId);
    setTriggered(null);
    trackEvent('profile_app_switched', { app: appId, surface: variant });
    trackDemoEngaged('per_app_profile', 'app_switched', { app: appId, surface: variant });
  };

  const triggerRule = (key: string, feedback: string) => {
    setTriggered({ app: activeApp, key, feedback });
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setTriggered((curr) => (curr && curr.app === activeApp && curr.key === key ? null : curr));
    }, 2400);
    trackEvent('profile_rule_triggered', { app: activeApp, rule_key: key, surface: variant });
    trackDemoEngaged('per_app_profile', 'rule_triggered', { app: activeApp, rule_key: key, surface: variant });
  };

  const addDraft = () => {
    setDrafts((prev) => ({ ...prev, [activeApp]: true }));
    trackEvent('profile_draft_added', { app: activeApp, surface: variant });
    trackDemoEngaged('per_app_profile', 'draft_added', { app: activeApp, surface: variant });
  };

  const testDraft = () => {
    setTested((prev) => ({ ...prev, [activeApp]: true }));
    triggerRule(profile.draftRule.key, profile.draftRule.feedback);
    trackEvent('profile_draft_tested', { app: activeApp, surface: variant });
    trackDemoEngaged('per_app_profile', 'draft_tested', { app: activeApp, surface: variant });
  };

  const resetDemo = () => {
    setDrafts((prev) => ({ ...prev, [activeApp]: false }));
    setTested((prev) => ({ ...prev, [activeApp]: false }));
    setTriggered((curr) => (curr?.app === activeApp ? null : curr));
  };

  /* Clove-style floating dark-glass compact HUD variant (for bento card) */
  if (variant === 'compact') {
    return (
      <div className="black-glass rounded-[20px] p-4 font-app text-white">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="inline-flex items-center gap-1 p-0.5 rounded-[10px] bg-white/10">
            {t.profiles.map((app) => {
              const selected = app.id === activeApp;
              return (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => switchApp(app.id)}
                  className={`px-2 py-1 rounded-[8px] text-[11px] font-medium inline-flex items-center gap-1 transition-colors ${
                    selected ? 'bg-white text-[#111216]' : 'text-white/75 hover:text-white'
                  }`}
                >
                  {renderAppIcon(app.id, 'w-3 h-3 shrink-0')}
                  <span>{app.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2.5">
          {profile.rules.map((rule, idx) => {
            const isFired = triggered?.app === profile.id && triggered.key === rule.key;
            const barWidth = idx === 0 ? '82%' : idx === 1 ? '64%' : '48%';
            return (
              <button
                key={rule.key}
                type="button"
                onClick={() => triggerRule(rule.key, rule.feedback)}
                className="w-full text-left group"
              >
                <div className="flex items-center justify-between gap-2 text-[12px] mb-1">
                  <span className="text-white/95 font-medium truncate">
                    <span className="mono text-[10.5px] text-white/60 mr-1.5">{rule.key}</span>
                    {rule.action}
                  </span>
                  <span
                    className={`mono text-[10.5px] shrink-0 ${
                      isFired ? 'text-[#4ade80]' : 'text-white/55 group-hover:text-white/85'
                    }`}
                  >
                    {isFired ? '10 ms' : rule.status}
                  </span>
                </div>
                <div className="h-[3px] w-full rounded-full bg-white/12 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: isFired ? '100%' : barWidth,
                      backgroundColor: isFired ? '#4ade80' : profile.accent,
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-3 pt-2.5 border-t border-white/10 min-h-[22px] flex items-center justify-between">
          {triggered && triggered.app === profile.id ? (
            <span className="mono text-[10.5px] text-[#4ade80] truncate">{triggered.feedback}</span>
          ) : (
            <span className="mono text-[10px] text-white/45 truncate">{t.liveClickHint}</span>
          )}
        </div>
      </div>
    );
  }

  /* Full Interactive Clove Panel Variant */
  return (
    <div className="panel rounded-panel p-6 sm:p-7 h-full flex flex-col justify-between">
      <div>
        {/* 3-App Clove Pill Switcher */}
        <div
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-full bg-surface-muted mb-5"
          role="tablist"
          aria-label="Per-app profile switcher"
        >
          {t.profiles.map((app) => {
            const selected = app.id === activeApp;
            return (
              <button
                key={app.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => switchApp(app.id)}
                className={`h-8 px-3.5 rounded-full inline-flex items-center gap-1.5 text-[13px] font-medium transition-colors ${
                  selected
                    ? 'bg-solid text-on-solid'
                    : 'text-ink-secondary hover:text-ink'
                }`}
              >
                {renderAppIcon(app.id, 'w-3.5 h-3.5 shrink-0')}
                <span>{app.name}</span>
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={profile.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
          >
            {/* Active App Header */}
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-[11px] bg-surface-muted border border-hairline flex items-center justify-center shrink-0">
                  {renderAppIcon(profile.id, 'w-4 h-4')}
                </span>
                <h3 className="text-[1.25rem]/7 font-semibold tracking-[-0.02em] text-ink truncate">
                  {profile.name}
                </h3>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full mono text-[11px] font-medium shrink-0 ${
                  hasDraft && !isTested
                    ? 'bg-[color-mix(in_oklch,var(--vivid-orange)_16%,transparent)] text-[var(--vivid-orange)]'
                    : 'bg-[color-mix(in_oklch,var(--vivid-green)_15%,transparent)] text-[var(--vivid-green)]'
                }`}
              >
                {hasDraft ? t.cardBadgeWithDraft : t.cardBadge}
              </span>
            </div>

            <p className="text-[0.875rem]/6 text-ink-secondary mb-4">{profile.jobText}</p>

            {/* Hairline Rules List */}
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="mono text-[10px] uppercase tracking-[0.12em] text-ink-tertiary">
                {t.timelineLabel}
              </span>
              <span className="mono text-[10px] text-ink-tertiary hidden sm:inline">
                {t.liveClickHint}
              </span>
            </div>

            <div className="space-y-1.5">
              {profile.rules.map((rule) => {
                const isFired = triggered?.app === profile.id && triggered.key === rule.key;
                return (
                  <button
                    key={rule.key}
                    type="button"
                    onClick={() => triggerRule(rule.key, rule.feedback)}
                    className={`w-full text-left rounded-[12px] px-3 py-2.5 flex items-center justify-between gap-2.5 border transition-colors ${
                      isFired
                        ? 'bg-[color-mix(in_oklch,var(--vivid-green)_12%,var(--surface))] border-[var(--vivid-green)]'
                        : 'bg-surface-muted/70 border-hairline hover:bg-surface-muted'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <kbd className="kbd shrink-0">{rule.key}</kbd>
                      <span className="text-[0.875rem] text-ink truncate">{rule.action}</span>
                    </div>
                    <span className="mono text-[11px] font-medium text-[var(--vivid-green)] shrink-0">
                      {rule.status}
                    </span>
                  </button>
                );
              })}

              <AnimatePresence initial={false}>
                {hasDraft && (
                  <motion.button
                    type="button"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                    onClick={() => triggerRule(profile.draftRule.key, profile.draftRule.feedback)}
                    className={`w-full text-left rounded-[12px] px-3 py-2.5 flex items-center justify-between gap-2.5 border transition-colors ${
                      isTested
                        ? 'bg-[color-mix(in_oklch,var(--vivid-green)_12%,var(--surface))] border-[var(--vivid-green)]'
                        : 'bg-[color-mix(in_oklch,var(--vivid-orange)_12%,var(--surface))] border-[var(--vivid-orange)]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <kbd className="kbd shrink-0">{profile.draftRule.key}</kbd>
                      <span className="text-[0.875rem] text-ink truncate">{profile.draftRule.action}</span>
                    </div>
                    <span
                      className="mono text-[11px] font-medium shrink-0"
                      style={{ color: isTested ? 'var(--vivid-green)' : 'var(--vivid-orange)' }}
                    >
                      {isTested ? profile.rules[0].status : profile.draftRule.status}
                    </span>
                  </motion.button>
                )}
              </AnimatePresence>
            </div>

            {/* Live Dispatch Feedback */}
            <div className="mt-2.5 min-h-[26px] flex items-center">
              <AnimatePresence mode="wait">
                {triggered && triggered.app === profile.id && (
                  <motion.span
                    key={`${triggered.app}-${triggered.key}`}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="inline-flex items-center gap-1.5 mono text-[11px] text-[var(--vivid-green)]"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--vivid-green)]" aria-hidden="true" />
                    <span className="truncate">{triggered.feedback}</span>
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Action Footer */}
      <div className="mt-4 pt-4 border-t border-hairline space-y-2.5">
        {!hasDraft ? (
          <button
            type="button"
            onClick={addDraft}
            className="btn-panel w-full h-10 rounded-[12px] px-4 text-[0.875rem]"
          >
            <Plus className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
            <span className="truncate">{profile.draftRule.addPrompt}</span>
          </button>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <p className="text-xs text-ink-secondary leading-snug">
              {isTested ? profile.draftRule.testedNotice : profile.draftRule.draftNotice}
            </p>
            <div className="flex items-center gap-2 shrink-0">
              {!isTested ? (
                <button
                  type="button"
                  onClick={testDraft}
                  className="btn-solid h-8 rounded-[9px] px-3 text-xs"
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.testButton}</span>
                </button>
              ) : (
                <Check className="w-4 h-4 text-[var(--vivid-green)]" aria-hidden="true" />
              )}
              <button
                type="button"
                onClick={resetDemo}
                className="btn-panel h-8 rounded-[9px] px-3 text-xs"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.resetButton}</span>
              </button>
            </div>
          </div>
        )}

        {brewFooter && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={brewFooter.onCopy}
              className="mono text-[11px] text-ink-tertiary hover:text-ink inline-flex items-center gap-1.5 transition-colors"
            >
              <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{brewFooter.label}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

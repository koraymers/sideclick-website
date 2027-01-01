import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Plus, RotateCcw, Sparkles, Terminal } from 'lucide-react';
import type { AppProfileDemoItem, SiteTranslations } from '../i18n/types';
import { trackEvent } from '../lib/analytics';

type AppId = AppProfileDemoItem['id'];

interface PerAppProfileDemoProps {
  t: SiteTranslations['automations'];
  variant?: 'hero' | 'section';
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
    <path
      d="M7.1 9.6c3.2-.9 6.8-.6 9.8 1"
      stroke="#111216"
      strokeWidth="1.9"
      strokeLinecap="round"
    />
    <path
      d="M7.8 12.8c2.6-.7 5.5-.5 7.9.9"
      stroke="#111216"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <path
      d="M8.5 15.8c2-.5 4.2-.3 6 .7"
      stroke="#111216"
      strokeWidth="1.35"
      strokeLinecap="round"
    />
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
  const isHero = variant === 'hero';

  const switchApp = (appId: AppId) => {
    if (appId === activeApp) return;
    setActiveApp(appId);
    setTriggered(null);
    trackEvent('profile_app_switched', { app: appId, surface: variant });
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
  };

  const addDraft = () => {
    setDrafts((prev) => ({ ...prev, [activeApp]: true }));
    trackEvent('profile_draft_added', { app: activeApp, surface: variant });
  };

  const testDraft = () => {
    setTested((prev) => ({ ...prev, [activeApp]: true }));
    triggerRule(profile.draftRule.key, profile.draftRule.feedback);
    trackEvent('profile_draft_tested', { app: activeApp, surface: variant });
  };

  const resetDemo = () => {
    setDrafts((prev) => ({ ...prev, [activeApp]: false }));
    setTested((prev) => ({ ...prev, [activeApp]: false }));
    setTriggered((curr) => (curr?.app === activeApp ? null : curr));
  };

  return (
    <div
      className={`ld-card rounded-[32px] flex flex-col justify-between ${
        isHero ? 'p-5 sm:p-6' : 'p-6 sm:p-7 h-full'
      }`}
    >
      <div>
        {/* 3-App Segmented Selector */}
        <div
          className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-[var(--slot)] border border-[var(--line)] mb-5"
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
                className={`relative h-9 px-2 rounded-xl flex items-center justify-center gap-1.5 text-[12px] sm:text-[13px] font-semibold transition-colors min-w-0 ${
                  selected
                    ? 'bg-[var(--card)] text-[var(--ink)] border border-[var(--line2)] shadow-sm'
                    : 'text-[var(--t2)] hover:text-[var(--ink)] border border-transparent'
                }`}
              >
                {renderAppIcon(app.id, 'w-4 h-4 shrink-0')}
                <span className="truncate">{app.name}</span>
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={profile.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.18 }}
          >
            {/* Active App Header */}
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 border"
                  style={{
                    backgroundColor: `${profile.accent}18`,
                    borderColor: `${profile.accent}45`,
                  }}
                >
                  {renderAppIcon(profile.id, 'w-5 h-5')}
                </div>
                <h3
                  className={`font-semibold tracking-tight text-[var(--ink)] truncate ${
                    isHero ? 'text-[19px]' : 'text-[22px]'
                  }`}
                >
                  {profile.name}
                </h3>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full mono text-[10px] sm:text-[11px] font-semibold shrink-0 ${
                  hasDraft && !isTested
                    ? 'bg-[var(--waitw)] text-[var(--waitt)]'
                    : 'bg-[var(--okw)] text-[var(--okt)]'
                }`}
              >
                {hasDraft ? t.cardBadgeWithDraft : t.cardBadge}
              </span>
            </div>

            {/* Shaded Profile Job Box */}
            <div className={`rounded-2xl bg-[var(--slot)] border border-[var(--line)] mb-4 ${isHero ? 'p-3.5' : 'p-4 mb-5'}`}>
              <p className="mono text-[10px] tracking-[0.14em] uppercase text-[var(--t3)] mb-1">
                {t.jobLabel}
              </p>
              <p className={`${isHero ? 'text-[13px]' : 'text-[14px]'} leading-relaxed text-[var(--t2)]`}>
                {profile.jobText}
              </p>
            </div>

            {/* Interactive Rules List */}
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <p className="mono text-[10px] tracking-[0.14em] uppercase text-[var(--t3)]">
                {t.timelineLabel}
              </p>
              <span className="mono text-[10px] text-[var(--t3)] truncate hidden sm:inline">
                {t.liveClickHint}
              </span>
            </div>

            <div className="space-y-2">
              {profile.rules.map((rule) => {
                const isFired = triggered?.app === profile.id && triggered.key === rule.key;
                return (
                  <button
                    key={rule.key}
                    type="button"
                    onClick={() => triggerRule(rule.key, rule.feedback)}
                    className={`w-full text-left rounded-2xl px-3.5 ${
                      isHero ? 'py-2.5' : 'py-3'
                    } flex items-center justify-between gap-2.5 border transition-all ${
                      isFired
                        ? 'bg-[var(--okw)] border-[rgba(40,200,64,0.45)] scale-[1.01]'
                        : 'bg-[var(--bg)] border-[var(--line)] hover:border-[var(--lavr)]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="mono text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-[var(--card)] border border-[var(--line2)] text-[var(--ink)] shrink-0"
                        style={isFired ? { borderColor: profile.accent } : undefined}
                      >
                        {rule.key}
                      </span>
                      <span
                        className={`${
                          isHero ? 'text-[13px]' : 'text-[14px]'
                        } text-[var(--ink)] truncate`}
                      >
                        {rule.action}
                      </span>
                    </div>
                    <span className="mono text-[11px] font-medium text-[var(--okt)] shrink-0 flex items-center gap-1">
                      {isFired && <span className="w-1.5 h-1.5 rounded-full bg-[#28c840]" aria-hidden="true" />}
                      {rule.status}
                    </span>
                  </button>
                );
              })}

              <AnimatePresence initial={false}>
                {hasDraft && (
                  <motion.button
                    type="button"
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    onClick={() => triggerRule(profile.draftRule.key, profile.draftRule.feedback)}
                    className={`w-full text-left rounded-2xl px-3.5 ${
                      isHero ? 'py-2.5' : 'py-3'
                    } flex items-center justify-between gap-2.5 border transition-all ${
                      isTested
                        ? 'bg-[var(--okw)] border-[rgba(40,200,64,0.38)]'
                        : 'bg-[var(--waitw)] border-[rgba(254,188,46,0.42)]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="mono text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-[var(--card)] border border-[var(--line2)] text-[var(--ink)] shrink-0">
                        {profile.draftRule.key}
                      </span>
                      <span
                        className={`${
                          isHero ? 'text-[13px]' : 'text-[14px]'
                        } text-[var(--ink)] truncate`}
                      >
                        {profile.draftRule.action}
                      </span>
                    </div>
                    <span
                      className={`mono text-[11px] font-semibold shrink-0 ${
                        isTested ? 'text-[var(--okt)]' : 'text-[var(--waitt)]'
                      }`}
                    >
                      {isTested ? profile.rules[0].status : profile.draftRule.status}
                    </span>
                  </motion.button>
                )}
              </AnimatePresence>
            </div>

            {/* Live Dispatch Feedback Banner */}
            <div className="mt-3 min-h-[30px] flex items-center">
              <AnimatePresence mode="wait">
                {triggered && triggered.app === profile.id ? (
                  <motion.div
                    key={`${triggered.app}-${triggered.key}`}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.16 }}
                    className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--okw)] border border-[rgba(40,200,64,0.3)] mono text-[11px] text-[var(--okt)] max-w-full"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#28c840] shrink-0" aria-hidden="true" />
                    <span className="truncate">{triggered.feedback}</span>
                  </motion.div>
                ) : (
                  <span className="mono text-[10px] text-[var(--t3)] truncate sm:hidden">
                    {t.liveClickHint}
                  </span>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Action Bar */}
      <div className="mt-4 pt-4 border-t border-[var(--line)] space-y-3">
        {!hasDraft ? (
          <button
            type="button"
            onClick={addDraft}
            className={`w-full ld-btn-secondary ${isHero ? 'h-10 text-xs' : 'h-12 text-sm'} justify-center gap-2`}
          >
            <Plus className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
            <span className="truncate">{profile.draftRule.addPrompt}</span>
          </button>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <p className="text-xs text-[var(--t2)] leading-snug">
              {isTested ? profile.draftRule.testedNotice : profile.draftRule.draftNotice}
            </p>
            <div className="flex items-center gap-2 shrink-0">
              {!isTested ? (
                <button
                  type="button"
                  onClick={testDraft}
                  className="ld-btn-primary h-9 px-3.5 text-xs"
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.testButton}</span>
                </button>
              ) : (
                <span className="inline-flex items-center gap-1 mono text-xs font-semibold text-[var(--okt)]">
                  <Check className="w-3.5 h-3.5" />
                </span>
              )}
              <button
                type="button"
                onClick={resetDemo}
                className="ld-btn-secondary h-9 px-3 text-xs"
                title={t.resetButton}
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.resetButton}</span>
              </button>
            </div>
          </div>
        )}

        {brewFooter && (
          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={brewFooter.onCopy}
              className="mono text-[11px] text-[var(--t3)] hover:text-[var(--ink)] flex items-center gap-1.5 transition-colors"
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

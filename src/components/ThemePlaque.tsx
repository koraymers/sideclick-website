import React, { useEffect, useState } from 'react';
import { Check, Copy, Monitor, Moon, Sun } from 'lucide-react';
import { SITE_BRAND } from '../lib/constants';
import { trackEvent, trackInstallIntent } from '../lib/analytics';

type ThemeMode = 'system' | 'light' | 'dark';

export const ThemePlaque: React.FC = () => {
  const [mode, setMode] = useState<ThemeMode>('light');

  useEffect(() => {
    const saved = document.documentElement.dataset.themeMode as ThemeMode | undefined;
    if (saved === 'system' || saved === 'light' || saved === 'dark') {
      setMode(saved);
    }

    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    const onSystemChange = () => {
      const current = document.documentElement.dataset.themeMode;
      if (current === 'system' && mq) {
        document.documentElement.classList.toggle('dark', mq.matches);
        document
          .querySelector('meta[name="theme-color"]')
          ?.setAttribute('content', mq.matches ? '#121216' : '#f7f7f9');
      }
    };
    mq?.addEventListener?.('change', onSystemChange);
    return () => mq?.removeEventListener?.('change', onSystemChange);
  }, []);

  const applyTheme = (next: ThemeMode) => {
    const prev = mode;
    setMode(next);
    const applyDom = () => {
      const isDark =
        next === 'dark' ||
        (next === 'system' && window.matchMedia?.('(prefers-color-scheme: dark)').matches);
      document.documentElement.classList.toggle('dark', isDark);
      document.documentElement.dataset.themeMode = next;
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute('content', isDark ? '#121216' : '#f7f7f9');
      try {
        localStorage.setItem('sideclick-theme-v2', next);
      } catch {
        // ignore
      }
      window.dispatchEvent(new CustomEvent('sideclick-theme-change', { detail: isDark ? 'dark' : 'light' }));
    };

    const docWithVT = document as Document & {
      startViewTransition?: (cb: () => void) => void;
    };
    if (docWithVT.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      docWithVT.startViewTransition(applyDom);
    } else {
      applyDom();
    }
    trackEvent('theme_toggled', { from: prev, to: next });
  };

  const options: Array<{ id: ThemeMode; label: string; icon: React.ReactNode }> = [
    { id: 'system', label: 'Match the system', icon: <Monitor className="w-3.5 h-3.5" aria-hidden="true" /> },
    { id: 'light', label: 'Light', icon: <Sun className="w-3.5 h-3.5" aria-hidden="true" /> },
    { id: 'dark', label: 'Dark', icon: <Moon className="w-3.5 h-3.5" aria-hidden="true" /> },
  ];

  return (
    <div
      className="plaque inline-flex items-center gap-0.5 rounded-[12px] p-1"
      role="radiogroup"
      aria-label="Color theme"
    >
      {options.map((opt) => {
        const active = mode === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={opt.label}
            title={opt.label}
            onClick={() => applyTheme(opt.id)}
            className={`w-8 h-7 rounded-[8px] inline-flex items-center justify-center transition-colors ${
              active
                ? 'bg-white/15 text-[#8c98ff]'
                : 'text-white/55 hover:text-white/90'
            }`}
          >
            {opt.icon}
          </button>
        );
      })}
    </div>
  );
};

export const FooterBrewCopy: React.FC<{ copiedLabel: string }> = ({ copiedLabel }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(SITE_BRAND.brewInstallCmd);
      setCopied(true);
      trackEvent('brew_command_copied', { surface: 'footer' });
      trackInstallIntent('homebrew', 'footer_brew');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="mt-5 w-full max-w-md flex items-center justify-between gap-3 rounded-[12px] bg-white/[0.05] hover:bg-white/[0.08] border border-white/10 px-3.5 py-2.5 text-left transition-colors group"
      aria-label="Copy Homebrew install command"
    >
      <code className="mono text-[12px] text-white/75 truncate">
        <span className="text-white/40 select-none mr-1.5">$</span>
        {SITE_BRAND.brewInstallCmd}
      </code>
      <span className="inline-flex items-center gap-1 text-white/60 group-hover:text-white shrink-0 text-[11px] mono">
        {copied ? (
          <>
            <Check className="w-3.5 h-3.5 text-[#4ade80]" aria-hidden="true" />
            <span className="text-[#4ade80]">{copiedLabel}</span>
          </>
        ) : (
          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
        )}
      </span>
    </button>
  );
};

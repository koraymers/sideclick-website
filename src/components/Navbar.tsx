import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Download, Globe, Menu, Moon, Sun, X } from 'lucide-react';
import {
  LOCALE_COOKIE_NAME,
  SUPPORTED_LOCALES,
  getLocalizedPath,
  type LocaleCode,
  type SiteRoute,
} from '../i18n/config';
import type { SiteTranslations } from '../i18n/types';
import { trackEvent } from '../lib/analytics';

interface NavbarProps {
  locale: LocaleCode;
  route: SiteRoute;
  t: SiteTranslations['nav'];
}

export const Navbar: React.FC<NavbarProps> = ({ locale, route, t }) => {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [langOpen, setLangOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const isDark = document.documentElement.classList.contains('ld-th-dark');
    setTheme(isDark ? 'dark' : 'light');

    const handleExternal = (ev: Event) => {
      const detail = (ev as CustomEvent<'light' | 'dark'>).detail;
      if (detail === 'light' || detail === 'dark') {
        setTheme(detail);
      }
    };
    window.addEventListener('sideclick-theme-change', handleExternal);
    return () => window.removeEventListener('sideclick-theme-change', handleExternal);
  }, []);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    document.documentElement.classList.remove('ld-th-light', 'ld-th-dark');
    document.documentElement.classList.add(next === 'dark' ? 'ld-th-dark' : 'ld-th-light');
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', next === 'dark' ? '#111216' : '#fbfbfa');
    try {
      localStorage.setItem('sideclick-theme', next);
    } catch {
      // ignore storage failure
    }
    window.dispatchEvent(new CustomEvent('sideclick-theme-change', { detail: next }));
    trackEvent('theme_toggled', { from: theme, to: next, locale });
  };

  const selectLanguage = (code: LocaleCode) => {
    document.cookie = `${LOCALE_COOKIE_NAME}=${encodeURIComponent(code)}; Path=/; Max-Age=31536000; SameSite=Lax`;
    trackEvent('locale_switched', { from: locale, to: code, route, placement: 'navbar' }, { sendBeacon: true });
    setLangOpen(false);
    setMobileOpen(false);
    window.location.href = getLocalizedPath(code, route);
  };

  const homePath = getLocalizedPath(locale, '');
  const currentLang = SUPPORTED_LOCALES.find((l) => l.code === locale) ?? SUPPORTED_LOCALES[0];

  const navItems: Array<{ href: string; label: string; active: boolean }> = [
    { href: route === '' ? '#suite' : `${homePath}#suite`, label: t.howItWorks, active: false },
    { href: getLocalizedPath(locale, 'features'), label: t.features, active: route === 'features' },
    { href: getLocalizedPath(locale, 'download'), label: t.download, active: route === 'download' },
    { href: getLocalizedPath(locale, 'privacy'), label: t.privacy, active: route === 'privacy' },
    { href: getLocalizedPath(locale, 'support'), label: t.support, active: route === 'support' },
  ];

  return (
    <header className="ld-nav-wrap">
      <nav className="ld-glass ld-nav" aria-label="Primary navigation">
        <a
          href={homePath}
          className="flex items-center gap-2 mr-auto shrink-0 rounded-full focus-visible:outline-2"
          aria-label="SideClick"
        >
          <img
            src="/brand/wordmark-light.webp"
            alt="SideClick"
            width={112}
            height={28}
            className="sc-wordmark-light h-7 w-auto"
          />
          <img
            src="/brand/wordmark-dark.webp"
            alt="SideClick"
            width={112}
            height={28}
            className="sc-wordmark-dark h-7 w-auto"
          />
        </a>

        <div className="hidden md:flex items-center gap-0.5">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="ld-nav-link"
              data-active={item.active ? 'true' : undefined}
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-1.5 ml-1">
          {/* Language Switcher */}
          <div className="relative hidden sm:block" ref={langRef}>
            <button
              type="button"
              onClick={() => setLangOpen((o) => !o)}
              className="h-9 px-2.5 rounded-full flex items-center gap-1 text-xs font-medium text-[var(--t2)] hover:text-[var(--ink)] hover:bg-[var(--b2)] transition-colors"
              aria-expanded={langOpen}
              aria-label={t.languageLabel}
            >
              <Globe className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="mono uppercase text-[11px]">{locale === 'zh-hans' ? 'ZH' : locale}</span>
              <ChevronDown className="w-3 h-3 opacity-70" aria-hidden="true" />
            </button>
            {langOpen && (
              <div
                className="ld-card absolute right-0 top-12 w-44 rounded-2xl p-1.5 z-50"
                role="menu"
                aria-label={t.languageLabel}
              >
                {SUPPORTED_LOCALES.map((loc) => (
                  <button
                    key={loc.code}
                    type="button"
                    role="menuitem"
                    onClick={() => selectLanguage(loc.code)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-sm flex items-center justify-between transition-colors ${
                      loc.code === locale
                        ? 'bg-[var(--lavw)] text-[var(--lavt)] font-semibold'
                        : 'text-[var(--ink)] hover:bg-[var(--b2)]'
                    }`}
                  >
                    <span>{loc.nativeName}</span>
                    <span className="mono text-[10px] uppercase opacity-60">
                      {loc.code === 'zh-hans' ? 'zh' : loc.code}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--t2)] hover:text-[var(--ink)] hover:bg-[var(--b2)] transition-colors"
            aria-label={theme === 'light' ? t.switchToDark : t.switchToLight}
            title={theme === 'light' ? t.switchToDark : t.switchToLight}
          >
            {theme === 'light' ? (
              <Moon className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Sun className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          {/* Primary Auto-Download CTA */}
          <a
            href="/api/download"
            data-track-download="navbar"
            className="ld-btn-primary h-10 px-4 text-sm"
          >
            <Download className="w-3.5 h-3.5 hidden sm:block" aria-hidden="true" />
            <span>{t.downloadCta}</span>
          </a>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="md:hidden w-9 h-9 rounded-full flex items-center justify-center text-[var(--ink)] hover:bg-[var(--b2)] transition-colors"
            aria-label={mobileOpen ? t.closeMenu : t.openMenu}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown Drawer */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-x-4 top-[82px] ld-card rounded-3xl p-4 z-50 ld-swapin"
          style={{ pointerEvents: 'auto' }}
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`px-4 py-3 rounded-2xl text-base font-medium transition-colors ${
                  item.active
                    ? 'bg-[var(--lavw)] text-[var(--lavt)]'
                    : 'text-[var(--ink)] hover:bg-[var(--b2)]'
                }`}
              >
                {item.label}
              </a>
            ))}
          </div>
          <div className="mt-3 pt-3 border-t border-[var(--line)]">
            <p className="mono text-[11px] uppercase tracking-wider text-[var(--t3)] px-2 mb-2">
              {t.languageLabel} — {currentLang.nativeName}
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {SUPPORTED_LOCALES.map((loc) => (
                <button
                  key={loc.code}
                  type="button"
                  onClick={() => selectLanguage(loc.code)}
                  className={`px-3 py-2 rounded-xl text-xs font-medium text-left transition-colors ${
                    loc.code === locale
                      ? 'bg-[var(--lavw)] text-[var(--lavt)] font-semibold'
                      : 'bg-[var(--b2)] text-[var(--b2t)]'
                  }`}
                >
                  {loc.nativeName}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

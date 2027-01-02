import React, { useEffect, useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import {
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

export const AppleGlyph: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.33c.67-.81 1.12-1.94 1-3.08-.96.04-2.13.64-2.82 1.45-.61.71-1.15 1.87-1.01 2.98 1.08.08 2.17-.54 2.83-1.35Z" />
  </svg>
);

export const Navbar: React.FC<NavbarProps> = ({ locale, route, t }) => {
  const [isDark, setIsDark] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'));

    const onThemeChange = (ev: Event) => {
      const detail = (ev as CustomEvent<'light' | 'dark'>).detail;
      if (detail === 'dark' || detail === 'light') {
        setIsDark(detail === 'dark');
      } else {
        setIsDark(document.documentElement.classList.contains('dark'));
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };

    window.addEventListener('sideclick-theme-change', onThemeChange);
    document.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('sideclick-theme-change', onThemeChange);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const toggleTheme = () => {
    const next = isDark ? 'light' : 'dark';
    const applyDom = () => {
      setIsDark(next === 'dark');
      document.documentElement.classList.toggle('dark', next === 'dark');
      document.documentElement.dataset.themeMode = next;
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute('content', next === 'dark' ? '#121216' : '#f7f7f9');
      try {
        localStorage.setItem('sideclick-theme-v2', next);
      } catch {
        // ignore
      }
      window.dispatchEvent(new CustomEvent('sideclick-theme-change', { detail: next }));
    };

    const docWithVT = document as Document & {
      startViewTransition?: (cb: () => void) => void;
    };
    if (docWithVT.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      docWithVT.startViewTransition(applyDom);
    } else {
      applyDom();
    }
    trackEvent('theme_toggled', { from: isDark ? 'dark' : 'light', to: next, locale });
  };

  const homePath = getLocalizedPath(locale, '');
  const changelogLabel: Record<LocaleCode, string> = {
    en: 'Changelog',
    tr: 'Sürümler',
    es: 'Cambios',
    'zh-hans': '更新日志',
    de: 'Änderungen',
    fr: 'Nouveautés',
    it: 'Novità',
    ru: 'Обновления',
  };

  const navItems: Array<{ id: string; href: string; label: string; active: boolean }> = [
    { id: 'changelog', href: getLocalizedPath(locale, 'changelog'), label: changelogLabel[locale], active: route === 'changelog' },
    { id: 'features', href: getLocalizedPath(locale, 'features'), label: t.features, active: route === 'features' },
    { id: 'download', href: getLocalizedPath(locale, 'download'), label: t.download, active: route === 'download' },
    { id: 'privacy', href: getLocalizedPath(locale, 'privacy'), label: t.privacy, active: route === 'privacy' },
    { id: 'support', href: getLocalizedPath(locale, 'support'), label: t.support, active: route === 'support' },
  ];

  const toggleMobileMenu = () => {
    const next = !mobileOpen;
    setMobileOpen(next);
    trackEvent('mobile_menu_toggled', { opened: next, locale });
  };

  return (
    <>
      {/* Clove 4-layer progressive top scroll blur behind floating pill */}
      <div className="header-blur" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>
      <header className="sc-nav-wrap">
        {/* SideClick Floating Frosted-Glass Pill Menubar */}
        <nav className="sc-nav-pill" aria-label="Primary navigation">
          {/* App Icon Only (no "SideClick" text next to icon) */}
          <a
            href={homePath}
            aria-label="SideClick"
            data-track-nav="home"
            data-track-surface="navbar_logo"
            className="flex items-center mr-auto shrink-0 rounded-full transition-transform hover:scale-[1.04] active:scale-[0.96]"
          >
          <img
            src="/brand/app-icon-128.webp"
            alt="SideClick"
            width={36}
            height={36}
            className="w-9 h-9 rounded-[10px] shadow-card"
          />
        </a>

        {/* Desktop Nav Links */}
        <div className="hidden md:flex items-center gap-0.5">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              data-track-nav={item.id}
              data-track-surface="navbar"
              className="sc-nav-link"
              data-active={item.active ? 'true' : undefined}
              aria-current={item.active ? 'page' : undefined}
            >
              {item.label}
            </a>
          ))}
        </div>

        {/* Right Controls: Theme Toggle + Download Pill (Language selector moved to Footer) */}
        <div className="flex items-center gap-1.5 ml-1">
          <button
            type="button"
            onClick={toggleTheme}
            className="w-9 h-9 rounded-full inline-flex items-center justify-center text-ink-secondary hover:text-ink hover:bg-surface-muted transition-colors"
            aria-label={isDark ? t.switchToLight : t.switchToDark}
            title={isDark ? t.switchToLight : t.switchToDark}
          >
            {isDark ? (
              <Sun className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Moon className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <a
            href="/api/download"
            data-track-download="navbar"
            className="btn-solid h-10 rounded-full px-4 text-sm"
          >
            <AppleGlyph className="w-3.5 h-3.5 -mt-0.5" />
            <span>{t.downloadCta}</span>
          </a>

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={toggleMobileMenu}
            className="md:hidden w-9 h-9 rounded-full inline-flex items-center justify-center text-ink hover:bg-surface-muted transition-colors"
            aria-label={mobileOpen ? t.closeMenu : t.openMenu}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown Drawer (no language selector — languages live in Footer) */}
      {mobileOpen && (
        <div
          className="pointer-events-auto md:hidden fixed inset-x-4 top-[78px] panel rounded-card p-3 shadow-float z-50"
          role="dialog"
          aria-label="Mobile navigation"
        >
          <div className="flex flex-col gap-0.5">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                data-track-nav={item.id}
                data-track-surface="mobile_menu"
                onClick={() => setMobileOpen(false)}
                className={`px-4 py-2.5 rounded-2xl text-[15px] font-medium transition-colors ${
                  item.active
                    ? 'bg-solid text-on-solid'
                    : 'text-ink hover:bg-surface-muted'
                }`}
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      )}
      </header>
    </>
  );
};

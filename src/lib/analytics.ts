import posthog from 'posthog-js';
import type { LocaleCode } from '../i18n/config';

const POSTHOG_KEY = (import.meta.env.PUBLIC_POSTHOG_KEY || '').trim();
const POSTHOG_HOST = (import.meta.env.PUBLIC_POSTHOG_HOST || 'https://eu.i.posthog.com').trim();
const UTM_STORAGE_KEY = 'sc_utm';
const UTM_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'ref',
] as const;

let initialized = false;
let themeListenerBound = false;

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof document !== 'undefined';
}

function getCurrentTheme(): 'light' | 'dark' {
  if (!isBrowser()) return 'light';
  return document.documentElement.classList.contains('ld-th-dark') ? 'dark' : 'light';
}

export function getStoredUtms(): Record<string, string> {
  if (!isBrowser()) return {};
  const utms: Record<string, string> = {};
  try {
    const raw = window.sessionStorage.getItem(UTM_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      for (const key of UTM_KEYS) {
        if (typeof parsed[key] === 'string' && parsed[key]) {
          utms[key] = parsed[key] as string;
        }
      }
    }
  } catch {
    // ignore storage errors
  }

  try {
    const params = new URLSearchParams(window.location.search);
    let updated = false;
    for (const key of UTM_KEYS) {
      const val = params.get(key)?.trim();
      if (val && !utms[key]) {
        utms[key] = val.slice(0, 128);
        updated = true;
      }
    }
    if (updated) {
      window.sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(utms));
    }
  } catch {
    // ignore
  }

  return utms;
}

export function initAnalytics(locale: LocaleCode): void {
  if (!isBrowser() || !POSTHOG_KEY) return;

  const utms = getStoredUtms();
  const siteTheme = getCurrentTheme();

  if (!initialized) {
    const uiHost = POSTHOG_HOST.includes('us.')
      ? 'https://us.posthog.com'
      : 'https://eu.posthog.com';

    posthog.init(POSTHOG_KEY, {
      api_host: '/sc-relay',
      ui_host: uiHost,
      persistence: 'sessionStorage',
      person_profiles: 'never',
      capture_pageview: true,
      capture_pageleave: true,
      autocapture: true,
      session_recording: {
        maskAllInputs: true,
      },
    });
    initialized = true;
  }

  posthog.register({
    site_locale: locale,
    site_theme: siteTheme,
    ...utms,
  });

  if (!themeListenerBound) {
    window.addEventListener('sideclick-theme-change', (ev: Event) => {
      const detail = (ev as CustomEvent<'light' | 'dark'>).detail;
      if (detail === 'light' || detail === 'dark') {
        posthog.register({ site_theme: detail });
      }
    });
    themeListenerBound = true;
  }
}

export function trackEvent(
  event: string,
  properties?: Record<string, unknown>,
  options?: { sendBeacon?: boolean }
): void {
  if (!isBrowser() || !POSTHOG_KEY || !initialized) return;
  try {
    posthog.capture(
      event,
      properties,
      options?.sendBeacon ? { transport: 'sendBeacon' } : undefined
    );
  } catch {
    // never let analytics break UX
  }
}

export function getDistinctId(): string | undefined {
  if (!isBrowser() || !POSTHOG_KEY || !initialized) return undefined;
  try {
    const id = posthog.get_distinct_id();
    return id && /^[A-Za-z0-9_-]{1,128}$/.test(id) ? id : undefined;
  } catch {
    return undefined;
  }
}

export function buildTrackedDownloadUrl(
  rawHref: string,
  placement: string,
  locale: LocaleCode
): string {
  try {
    const origin = isBrowser() ? window.location.origin : 'https://sideclick.pages.dev';
    const url = new URL(rawHref, origin);
    url.searchParams.set('src', placement);
    url.searchParams.set('locale', locale);

    const distinctId = getDistinctId();
    if (distinctId) {
      url.searchParams.set('ph_did', distinctId);
    }

    const utms = getStoredUtms();
    if (utms.utm_source) url.searchParams.set('utm_source', utms.utm_source);
    if (utms.utm_medium) url.searchParams.set('utm_medium', utms.utm_medium);
    if (utms.utm_campaign) url.searchParams.set('utm_campaign', utms.utm_campaign);

    return `${url.pathname}${url.search}`;
  } catch {
    return rawHref;
  }
}

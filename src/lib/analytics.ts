import posthog from 'posthog-js';
import type { LocaleCode } from '../i18n/config';

const POSTHOG_KEY = (import.meta.env.PUBLIC_POSTHOG_KEY || '').trim();
const POSTHOG_HOST = (import.meta.env.PUBLIC_POSTHOG_HOST || 'https://eu.i.posthog.com').trim();

const UTM_STORAGE_KEY = 'sc_utm_v2';
const SESSION_META_KEY = 'sc_session_meta_v1';
const UTM_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'ref',
  'via',
] as const;

export type PageRouteKey = 'home' | 'features' | 'download' | 'privacy' | 'support' | '404';
export type AcquisitionChannel =
  | 'direct'
  | 'organic_search'
  | 'organic_social'
  | 'community'
  | 'github_referral'
  | 'paid_campaign'
  | 'referral';

interface SessionMeta {
  startedAt: number;
  landingPath: string;
  landingReferrerDomain: string;
  channel: AcquisitionChannel;
  engagedSent: boolean;
  converted: boolean;
  demosInteracted: string[];
  sectionsViewed: string[];
  maxScrollPct: number;
}

let initialized = false;
let themeListenerBound = false;
let currentPageRoute: PageRouteKey = 'home';

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof document !== 'undefined';
}

export function getCurrentTheme(): 'light' | 'dark' {
  if (!isBrowser()) return 'light';
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

export function detectPageRoute(pathname?: string): PageRouteKey {
  const path = (pathname ?? (isBrowser() ? window.location.pathname : '/')).toLowerCase();
  if (path.includes('/features')) return 'features';
  if (path.includes('/download')) return 'download';
  if (path.includes('/privacy')) return 'privacy';
  if (path.includes('/support')) return 'support';
  if (path === '/404' || path === '/404.html') return '404';
  return 'home';
}

export function detectVisitorOs(): {
  visitor_os: 'macOS' | 'iOS' | 'Windows' | 'Android' | 'Linux' | 'Other';
  is_mac_visitor: boolean;
  device_class: 'mobile' | 'tablet' | 'desktop';
  viewport_bucket: string;
} {
  if (!isBrowser()) {
    return {
      visitor_os: 'Other',
      is_mac_visitor: false,
      device_class: 'desktop',
      viewport_bucket: '1281-1920',
    };
  }

  const ua = navigator.userAgent || '';
  const platform =
    (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ||
    navigator.platform ||
    '';

  let visitor_os: 'macOS' | 'iOS' | 'Windows' | 'Android' | 'Linux' | 'Other' = 'Other';
  if (/iPhone|iPad|iPod/i.test(ua) || (platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
    visitor_os = 'iOS';
  } else if (/Mac/i.test(platform) || /Macintosh|Mac OS X/i.test(ua)) {
    visitor_os = 'macOS';
  } else if (/Android/i.test(ua)) {
    visitor_os = 'Android';
  } else if (/Win/i.test(platform) || /Windows/i.test(ua)) {
    visitor_os = 'Windows';
  } else if (/Linux|X11/i.test(platform) || /Linux/i.test(ua)) {
    visitor_os = 'Linux';
  }

  const w = window.innerWidth;
  const device_class: 'mobile' | 'tablet' | 'desktop' =
    w <= 640 ? 'mobile' : w <= 1024 ? 'tablet' : 'desktop';

  const viewport_bucket =
    w <= 480
      ? '<=480'
      : w <= 768
        ? '481-768'
        : w <= 1280
          ? '769-1280'
          : w <= 1920
            ? '1281-1920'
            : '>1920';

  return {
    visitor_os,
    is_mac_visitor: visitor_os === 'macOS',
    device_class,
    viewport_bucket,
  };
}

function parseReferrerDomain(ref: string): string {
  if (!ref) return 'direct';
  try {
    const url = new URL(ref);
    const host = url.hostname.replace(/^www\./, '').toLowerCase();
    if (isBrowser() && host === window.location.hostname.replace(/^www\./, '').toLowerCase()) {
      return 'internal';
    }
    return host || 'direct';
  } catch {
    return 'direct';
  }
}

function classifyAcquisitionChannel(
  refDomain: string,
  utms: Record<string, string>
): AcquisitionChannel {
  const medium = (utms.utm_medium || '').toLowerCase();
  const source = (utms.utm_source || utms.ref || utms.via || '').toLowerCase();

  if (/(cpc|ppc|paid|ads|display|sponsored)/.test(medium)) return 'paid_campaign';
  if (/(github)/.test(source) || refDomain === 'github.com' || refDomain.endsWith('.github.io')) {
    return 'github_referral';
  }
  if (
    /(reddit|hackernews|hn|producthunt|lobste|indiehackers|macrumors)/.test(source) ||
    /(reddit\.com|news\.ycombinator\.com|producthunt\.com|lobste\.rs|indiehackers\.com)/.test(
      refDomain
    )
  ) {
    return 'community';
  }
  if (
    /(twitter|x|linkedin|threads|bluesky|bsky|youtube|tiktok|instagram|mastodon)/.test(source) ||
    /(t\.co|x\.com|twitter\.com|linkedin\.com|threads\.net|bsky\.app|youtube\.com|youtu\.be)/.test(
      refDomain
    )
  ) {
    return 'organic_social';
  }
  if (
    /(google|bing|duckduckgo|kagi|perplexity|chatgpt|claude|search|yahoo|yandex|baidu)/.test(
      refDomain
    ) ||
    medium === 'organic'
  ) {
    return 'organic_search';
  }
  if (refDomain === 'direct' || refDomain === 'internal') {
    return source ? 'referral' : 'direct';
  }
  return 'referral';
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

function loadSessionMeta(utms: Record<string, string>): SessionMeta {
  const fallbackRef = isBrowser() ? parseReferrerDomain(document.referrer) : 'direct';
  const fallback: SessionMeta = {
    startedAt: Date.now(),
    landingPath: isBrowser() ? window.location.pathname : '/',
    landingReferrerDomain: fallbackRef === 'internal' ? 'direct' : fallbackRef,
    channel: classifyAcquisitionChannel(fallbackRef, utms),
    engagedSent: false,
    converted: false,
    demosInteracted: [],
    sectionsViewed: [],
    maxScrollPct: 0,
  };

  if (!isBrowser()) return fallback;
  try {
    const raw = window.sessionStorage.getItem(SESSION_META_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SessionMeta>;
      return {
        startedAt: typeof parsed.startedAt === 'number' ? parsed.startedAt : fallback.startedAt,
        landingPath: parsed.landingPath || fallback.landingPath,
        landingReferrerDomain: parsed.landingReferrerDomain || fallback.landingReferrerDomain,
        channel: (parsed.channel as AcquisitionChannel) || fallback.channel,
        engagedSent: Boolean(parsed.engagedSent),
        converted: Boolean(parsed.converted),
        demosInteracted: Array.isArray(parsed.demosInteracted) ? parsed.demosInteracted : [],
        sectionsViewed: Array.isArray(parsed.sectionsViewed) ? parsed.sectionsViewed : [],
        maxScrollPct: typeof parsed.maxScrollPct === 'number' ? parsed.maxScrollPct : 0,
      };
    }
    window.sessionStorage.setItem(SESSION_META_KEY, JSON.stringify(fallback));
  } catch {
    // ignore
  }
  return fallback;
}

function saveSessionMeta(meta: SessionMeta): void {
  if (!isBrowser()) return;
  try {
    window.sessionStorage.setItem(SESSION_META_KEY, JSON.stringify(meta));
  } catch {
    // ignore
  }
}

export function getSessionSnapshot(): {
  session_age_sec: number;
  demos_interacted_count: number;
  sections_viewed_count: number;
  max_scroll_pct: number;
  converted: boolean;
  acquisition_channel: AcquisitionChannel;
  landing_path: string;
  landing_referrer_domain: string;
} {
  const utms = getStoredUtms();
  const meta = loadSessionMeta(utms);
  return {
    session_age_sec: Math.max(0, Math.round((Date.now() - meta.startedAt) / 1000)),
    demos_interacted_count: meta.demosInteracted.length,
    sections_viewed_count: meta.sectionsViewed.length,
    max_scroll_pct: meta.maxScrollPct,
    converted: meta.converted,
    acquisition_channel: meta.channel,
    landing_path: meta.landingPath,
    landing_referrer_domain: meta.landingReferrerDomain,
  };
}

export function markEngagedSession(trigger: 'active_15s' | 'scroll_50' | 'demo_interaction'): void {
  if (!isBrowser()) return;
  const utms = getStoredUtms();
  const meta = loadSessionMeta(utms);
  if (meta.engagedSent) return;
  meta.engagedSent = true;
  saveSessionMeta(meta);
  trackEvent('engaged_session', {
    trigger,
    page_route: currentPageRoute,
    session_age_sec: Math.max(0, Math.round((Date.now() - meta.startedAt) / 1000)),
    demos_interacted_count: meta.demosInteracted.length,
    max_scroll_pct: meta.maxScrollPct,
  });
}

export function recordMaxScroll(pct: number): void {
  if (!isBrowser()) return;
  const utms = getStoredUtms();
  const meta = loadSessionMeta(utms);
  if (pct > meta.maxScrollPct) {
    meta.maxScrollPct = pct;
    saveSessionMeta(meta);
  }
  if (pct >= 50 && !meta.engagedSent) {
    markEngagedSession('scroll_50');
  }
}

export function recordSectionViewed(sectionId: string, timeToSectionSec: number): void {
  if (!isBrowser()) return;
  const utms = getStoredUtms();
  const meta = loadSessionMeta(utms);
  const isFirstInSession = !meta.sectionsViewed.includes(sectionId);
  if (isFirstInSession) {
    meta.sectionsViewed.push(sectionId);
    saveSessionMeta(meta);
  }
  trackEvent('section_viewed', {
    section_id: sectionId,
    page_route: currentPageRoute,
    time_to_section_sec: timeToSectionSec,
    first_in_session: isFirstInSession,
    sections_viewed_count: meta.sectionsViewed.length,
  });
}

export function trackDemoEngaged(
  demoId:
    | 'hero_showcase'
    | 'input_keycaps'
    | 'per_app_profile'
    | 'text_bar_notes'
    | 'system_toggles'
    | 'window_manager'
    | 'comparison_toggle'
    | 'workspace_carousel',
  action: string,
  extra?: Record<string, unknown>
): void {
  if (!isBrowser()) return;
  const utms = getStoredUtms();
  const meta = loadSessionMeta(utms);
  const firstForDemo = !meta.demosInteracted.includes(demoId);
  if (firstForDemo) {
    meta.demosInteracted.push(demoId);
    saveSessionMeta(meta);
  }
  trackEvent('demo_engaged', {
    demo_id: demoId,
    action,
    first_for_demo: firstForDemo,
    demos_interacted_count: meta.demosInteracted.length,
    page_route: currentPageRoute,
    ...extra,
  });
  if (!meta.engagedSent) {
    markEngagedSession('demo_interaction');
  }
}

export function trackInstallIntent(
  method: 'dmg' | 'homebrew',
  placement: string,
  locale?: LocaleCode,
  extra?: Record<string, unknown>
): void {
  if (!isBrowser()) return;
  const utms = getStoredUtms();
  const meta = loadSessionMeta(utms);
  const firstConversion = !meta.converted;
  meta.converted = true;
  saveSessionMeta(meta);

  const envInfo = detectVisitorOs();
  trackEvent(
    'install_intent',
    {
      method,
      placement,
      locale,
      page_route: currentPageRoute,
      first_conversion_in_session: firstConversion,
      time_to_convert_sec: Math.max(0, Math.round((Date.now() - meta.startedAt) / 1000)),
      demos_interacted_count: meta.demosInteracted.length,
      demos_interacted_list: meta.demosInteracted,
      sections_viewed_count: meta.sectionsViewed.length,
      max_scroll_pct: meta.maxScrollPct,
      is_mac_visitor: envInfo.is_mac_visitor,
      visitor_os: envInfo.visitor_os,
      acquisition_channel: meta.channel,
      ...extra,
    },
    { sendBeacon: true }
  );
}

export function initAnalytics(locale: LocaleCode): void {
  if (!isBrowser() || !POSTHOG_KEY) return;

  currentPageRoute = detectPageRoute();
  const utms = getStoredUtms();
  const meta = loadSessionMeta(utms);
  const siteTheme = getCurrentTheme();
  const envInfo = detectVisitorOs();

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
    page_route: currentPageRoute,
    visitor_os: envInfo.visitor_os,
    is_mac_visitor: envInfo.is_mac_visitor,
    device_class: envInfo.device_class,
    viewport_bucket: envInfo.viewport_bucket,
    landing_path: meta.landingPath,
    landing_referrer_domain: meta.landingReferrerDomain,
    acquisition_channel: meta.channel,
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
      {
        page_route: currentPageRoute,
        ...properties,
      },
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
    const meta = loadSessionMeta(utms);
    url.searchParams.set('ch', meta.channel);
    if (utms.utm_source) url.searchParams.set('utm_source', utms.utm_source);
    if (utms.utm_medium) url.searchParams.set('utm_medium', utms.utm_medium);
    if (utms.utm_campaign) url.searchParams.set('utm_campaign', utms.utm_campaign);
    if (utms.utm_term) url.searchParams.set('utm_term', utms.utm_term);
    if (utms.utm_content) url.searchParams.set('utm_content', utms.utm_content);

    return `${url.pathname}${url.search}`;
  } catch {
    return rawHref;
  }
}

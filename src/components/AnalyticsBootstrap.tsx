import React, { useEffect } from 'react';
import type { LocaleCode } from '../i18n/config';
import {
  buildTrackedDownloadUrl,
  detectPageRoute,
  getSessionSnapshot,
  initAnalytics,
  markEngagedSession,
  recordMaxScroll,
  recordSectionViewed,
  trackEvent,
  trackInstallIntent,
} from '../lib/analytics';

import { registerWebMcpTools } from '../lib/webmcp';

interface AnalyticsBootstrapProps {
  locale: LocaleCode;
}

const SCROLL_MILESTONES = [25, 50, 75, 90, 100] as const;

export const AnalyticsBootstrap: React.FC<AnalyticsBootstrapProps> = ({ locale }) => {
  useEffect(() => {
    initAnalytics(locale);
    const unregisterWebMcp = registerWebMcpTools(locale);

    const pageStartMs = Date.now();
    const pageRoute = detectPageRoute();
    const reachedMilestones = new Set<number>();
    const viewedSections = new Set<string>();
    const sectionTimers = new Map<string, number>();

    /* ---------- 1. Active Reading Time & Engaged Session (15s active) ---------- */
    let activeMs = 0;
    let visibleSince: number | null = document.visibilityState === 'visible' ? Date.now() : null;
    let summarySent = false;

    const flushVisibleTime = () => {
      if (visibleSince !== null) {
        activeMs += Math.max(0, Date.now() - visibleSince);
        visibleSince = document.visibilityState === 'visible' ? Date.now() : null;
      }
    };

    const engagedCheckTimer = window.setInterval(() => {
      flushVisibleTime();
      if (activeMs >= 15000) {
        markEngagedSession('active_15s');
        window.clearInterval(engagedCheckTimer);
      }
    }, 3000);

    const sendEngagementSummary = (reason: 'pagehide' | 'visibility_hidden') => {
      if (summarySent) return;
      flushVisibleTime();
      const activeSec = Math.round(activeMs / 1000);
      if (activeSec < 1 && reachedMilestones.size === 0) return;
      summarySent = true;
      const snap = getSessionSnapshot();
      trackEvent(
        'page_engagement_summary',
        {
          reason,
          page_route: pageRoute,
          locale,
          active_time_sec: activeSec,
          max_scroll_pct: snap.max_scroll_pct,
          sections_viewed_count: snap.sections_viewed_count,
          demos_interacted_count: snap.demos_interacted_count,
          converted: snap.converted,
        },
        { sendBeacon: true }
      );
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushVisibleTime();
        visibleSince = null;
        sendEngagementSummary('visibility_hidden');
      } else {
        visibleSince = Date.now();
        summarySent = false;
      }
    };

    const handlePageHide = () => sendEngagementSummary('pagehide');

    /* ---------- 2. Scroll Depth Milestones (25 / 50 / 75 / 90 / 100%) ---------- */
    let scrollRaf = 0;
    const evaluateScroll = () => {
      scrollRaf = 0;
      const docEl = document.documentElement;
      const scrollable = Math.max(1, docEl.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.round(((window.scrollY + window.innerHeight) / Math.max(1, docEl.scrollHeight)) * 100));
      const travelPct = scrollable <= 40 ? 100 : Math.min(100, Math.round((window.scrollY / scrollable) * 100));
      const effectivePct = Math.max(pct, travelPct);

      recordMaxScroll(effectivePct);

      for (const m of SCROLL_MILESTONES) {
        if (effectivePct >= m && !reachedMilestones.has(m)) {
          reachedMilestones.add(m);
          trackEvent('scroll_depth_reached', {
            depth_pct: m,
            page_route: pageRoute,
            locale,
            time_on_page_sec: Math.round((Date.now() - pageStartMs) / 1000),
          });
        }
      }
    };

    const handleScroll = () => {
      if (!scrollRaf) {
        scrollRaf = window.requestAnimationFrame(evaluateScroll);
      }
    };

    /* ---------- 3. Section Visibility Funnel Observer (dwell >= 600ms) ---------- */
    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      const candidates = document.querySelectorAll<HTMLElement>('[data-track-section], section[id], footer[id]');
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const el = entry.target as HTMLElement;
            const secId = el.getAttribute('data-track-section') || el.id;
            if (!secId || viewedSections.has(secId)) continue;

            if (entry.isIntersecting) {
              if (!sectionTimers.has(secId)) {
                const tid = window.setTimeout(() => {
                  sectionTimers.delete(secId);
                  if (!viewedSections.has(secId)) {
                    viewedSections.add(secId);
                    recordSectionViewed(secId, Math.round((Date.now() - pageStartMs) / 1000));
                  }
                }, 600);
                sectionTimers.set(secId, tid);
              }
            } else {
              const pending = sectionTimers.get(secId);
              if (pending !== undefined) {
                window.clearTimeout(pending);
                sectionTimers.delete(secId);
              }
            }
          }
        },
        { threshold: [0.15, 0.4] }
      );
      candidates.forEach((el) => observer?.observe(el));
    }

    /* ---------- 4. Delegated Click Attribution (Download, Outbound, Nav, Locale) ---------- */
    const handleClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const downloadLink = target.closest('a[data-track-download]') as HTMLAnchorElement | null;
      if (downloadLink) {
        const placement = downloadLink.getAttribute('data-track-download') || 'unknown';
        downloadLink.href = buildTrackedDownloadUrl('/api/download', placement, locale);
        trackEvent('download_cta_click', { placement, locale }, { sendBeacon: true });
        trackInstallIntent('dmg', placement, locale);
        return;
      }

      const outboundLink = target.closest('a[data-track-outbound]') as HTMLAnchorElement | null;
      if (outboundLink) {
        trackEvent(
          'outbound_link_click',
          {
            target: outboundLink.getAttribute('data-track-outbound') || 'external',
            href: outboundLink.href,
            locale,
          },
          { sendBeacon: true }
        );
        return;
      }

      const navLink = target.closest('a[data-track-nav]') as HTMLAnchorElement | null;
      if (navLink) {
        trackEvent(
          'nav_link_clicked',
          {
            destination: navLink.getAttribute('data-track-nav') || navLink.pathname,
            surface: navLink.getAttribute('data-track-surface') || 'navbar',
            locale,
          },
          { sendBeacon: true }
        );
        return;
      }

      const localeLink = target.closest('a[data-locale-link]') as HTMLAnchorElement | null;
      if (localeLink) {
        trackEvent(
          'locale_switched',
          {
            from: locale,
            to: localeLink.getAttribute('data-locale-link') || '',
            placement: 'footer',
          },
          { sendBeacon: true }
        );
      }
    };

    /* ---------- 5. Lightweight Production JS Error Tracking ---------- */
    const handleError = (ev: ErrorEvent) => {
      trackEvent('client_error_captured', {
        kind: 'error',
        message: (ev.message || 'Unknown error').slice(0, 240),
        filename: (ev.filename || '').split('/').pop() || '',
        lineno: ev.lineno || 0,
      });
    };

    const handleRejection = (ev: PromiseRejectionEvent) => {
      const msg =
        ev.reason instanceof Error
          ? ev.reason.message
          : typeof ev.reason === 'string'
            ? ev.reason
            : 'Unhandled promise rejection';
      trackEvent('client_error_captured', {
        kind: 'unhandledrejection',
        message: msg.slice(0, 240),
      });
    };

    document.addEventListener('click', handleClick, true);
    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);
    window.addEventListener('error', handleError);
    window.addEventListener('unhandledrejection', handleRejection);

    return () => {
      unregisterWebMcp();
      window.clearInterval(engagedCheckTimer);
      if (scrollRaf) window.cancelAnimationFrame(scrollRaf);
      sectionTimers.forEach((tid) => window.clearTimeout(tid));
      observer?.disconnect();
      document.removeEventListener('click', handleClick, true);
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
      window.removeEventListener('error', handleError);
      window.removeEventListener('unhandledrejection', handleRejection);
    };
  }, [locale]);

  return null;
};

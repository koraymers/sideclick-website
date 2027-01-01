import React, { useEffect } from 'react';
import type { LocaleCode } from '../i18n/config';
import { buildTrackedDownloadUrl, initAnalytics, trackEvent } from '../lib/analytics';

interface AnalyticsBootstrapProps {
  locale: LocaleCode;
}

export const AnalyticsBootstrap: React.FC<AnalyticsBootstrapProps> = ({ locale }) => {
  useEffect(() => {
    initAnalytics(locale);

    const handleClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const downloadLink = target.closest('a[data-track-download]') as HTMLAnchorElement | null;
      if (downloadLink) {
        const placement = downloadLink.getAttribute('data-track-download') || 'unknown';
        downloadLink.href = buildTrackedDownloadUrl('/api/download', placement, locale);
        trackEvent('download_cta_click', { placement, locale }, { sendBeacon: true });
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

    document.addEventListener('click', handleClick, true);
    return () => document.removeEventListener('click', handleClick, true);
  }, [locale]);

  return null;
};

import { fetchLatestRelease } from '../_lib/github';
import type { PagesHandler } from '../_lib/types';

function sanitizeId(raw: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(trimmed)) return null;
  return trimmed;
}

function sanitizeParam(raw: string | null, maxLen = 128): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  return trimmed ? trimmed.slice(0, maxLen) : undefined;
}

export const onRequest: PagesHandler = async (context) => {
  const { request, env, waitUntil } = context;
  const info = await fetchLatestRelease((p) => waitUntil(p));

  if (request.method === 'GET' && env?.PUBLIC_POSTHOG_KEY) {
    const url = new URL(request.url);
    const isUs = Boolean(env.PUBLIC_POSTHOG_HOST && env.PUBLIC_POSTHOG_HOST.toLowerCase().includes('us.'));
    const apiHost = isUs ? 'us.i.posthog.com' : 'eu.i.posthog.com';
    const distinctId = sanitizeId(url.searchParams.get('ph_did')) || `srv_${crypto.randomUUID()}`;
    const cf = (request as Request & { cf?: { country?: string } }).cf;

    const payload = {
      api_key: env.PUBLIC_POSTHOG_KEY,
      event: 'dmg_download_server',
      distinct_id: distinctId,
      properties: {
        $process_person_profile: false,
        release_tag: info.tagName,
        dmg_name: info.dmgName,
        placement: sanitizeParam(url.searchParams.get('src')) || 'direct',
        locale: sanitizeParam(url.searchParams.get('locale'), 32) || 'unknown',
        referrer: sanitizeParam(request.headers.get('referer'), 512) || '',
        utm_source: sanitizeParam(url.searchParams.get('utm_source')),
        utm_medium: sanitizeParam(url.searchParams.get('utm_medium')),
        utm_campaign: sanitizeParam(url.searchParams.get('utm_campaign')),
        country: cf?.country || '',
        $ip: request.headers.get('CF-Connecting-IP') || '',
      },
    };

    waitUntil(
      fetch(`https://${apiHost}/i/v0/e/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }).catch(() => {
        // never let telemetry failures impact downloads
      })
    );
  }

  return new Response(null, {
    status: 302,
    headers: {
      Location: info.dmgUrl,
      'Cache-Control': 'private, no-store, max-age=0',
      'X-SideClick-Release': info.tagName,
    },
  });
};

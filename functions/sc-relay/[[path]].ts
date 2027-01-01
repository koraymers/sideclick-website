import type { PagesHandler } from '../_lib/types';

const ALLOWED_METHODS = new Set(['GET', 'POST', 'HEAD', 'OPTIONS']);

function getUpstreamHosts(configuredHost?: string): { apiHost: string; assetHost: string } {
  const isUs = Boolean(configuredHost && configuredHost.toLowerCase().includes('us.'));
  return isUs
    ? { apiHost: 'us.i.posthog.com', assetHost: 'us-assets.i.posthog.com' }
    : { apiHost: 'eu.i.posthog.com', assetHost: 'eu-assets.i.posthog.com' };
}

function withCors(response: Response, origin: string | null): Response {
  const headers = new Headers(response.headers);
  headers.set('Access-Control-Allow-Origin', origin || '*');
  headers.set('Access-Control-Allow-Methods', 'GET, POST, HEAD, OPTIONS');
  headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  headers.set('Vary', 'Origin');
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export const onRequest: PagesHandler = async (context) => {
  const { request, env, waitUntil } = context;
  const origin = request.headers.get('origin');

  if (!ALLOWED_METHODS.has(request.method)) {
    return new Response('Method Not Allowed', { status: 405 });
  }

  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': origin || '*',
        'Access-Control-Allow-Methods': 'GET, POST, HEAD, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Max-Age': '86400',
        Vary: 'Origin',
      },
    });
  }

  const url = new URL(request.url);
  const upstreamPath = url.pathname.replace(/^\/sc-relay(?=\/|$)/, '') || '/';
  const pathWithSearch = `${upstreamPath}${url.search}`;
  const { apiHost, assetHost } = getUpstreamHosts(env?.PUBLIC_POSTHOG_HOST);

  if (upstreamPath.startsWith('/static/') || upstreamPath.startsWith('/array/')) {
    const cache = (caches as CacheStorage & { default?: Cache }).default;
    const cacheKey = new Request(`https://${assetHost}${pathWithSearch}`, { method: 'GET' });

    if (request.method === 'GET' && cache) {
      try {
        const cached = await cache.match(cacheKey);
        if (cached) return withCors(cached, origin);
      } catch {
        // ignore cache lookup issues in local dev
      }
    }

    const upstream = await fetch(`https://${assetHost}${pathWithSearch}`, {
      method: request.method,
    });

    if (request.method === 'GET' && upstream.ok && cache) {
      try {
        waitUntil(cache.put(cacheKey, upstream.clone()));
      } catch {
        // ignore cache write issues in local dev
      }
    }

    return withCors(upstream, origin);
  }

  const ip = request.headers.get('CF-Connecting-IP') || '';
  const headers = new Headers(request.headers);
  headers.delete('cookie');
  headers.delete('host');

  if (!/^Bearer ph[csx]_/.test(headers.get('authorization') ?? '')) {
    headers.delete('authorization');
  }
  if (ip) {
    headers.set('X-Forwarded-For', ip);
  }

  const body =
    request.method !== 'GET' && request.method !== 'HEAD' ? await request.arrayBuffer() : null;

  const upstream = await fetch(`https://${apiHost}${pathWithSearch}`, {
    method: request.method,
    headers,
    body,
    redirect: request.redirect,
  });

  return withCors(upstream, origin);
};

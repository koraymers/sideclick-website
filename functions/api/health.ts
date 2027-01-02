import type { PagesHandler } from '../_lib/types';

export const onRequest: PagesHandler = async ({ request }) => {
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
      },
    });
  }

  const body = JSON.stringify({
    status: 'ok',
    service: 'sideclick-website',
    version: '2.3.0',
    platform: 'macOS 13.0+ (Apple Silicon)',
    timestamp: new Date().toISOString(),
  });

  return new Response(request.method === 'HEAD' ? null : body, {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'no-store',
    },
  });
};

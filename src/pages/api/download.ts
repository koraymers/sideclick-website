import type { APIRoute } from 'astro';
import { fetchLatestRelease } from '../../lib/github';

export const prerender = false;

export const GET: APIRoute = async ({ locals }) => {
  const cfCtx = (locals as { cfContext?: { waitUntil: (p: Promise<unknown>) => void } }).cfContext;
  const info = await fetchLatestRelease(cfCtx ? (p) => cfCtx.waitUntil(p) : undefined);

  return new Response(null, {
    status: 302,
    headers: {
      Location: info.dmgUrl,
      'Cache-Control': 'private, no-store, max-age=0',
      'X-SideClick-Release': info.tagName,
    },
  });
};

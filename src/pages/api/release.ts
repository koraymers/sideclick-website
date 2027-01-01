import type { APIRoute } from 'astro';
import { fetchLatestRelease } from '../../lib/github';

export const prerender = false;

export const GET: APIRoute = async ({ locals }) => {
  const cfCtx = (locals as { cfContext?: { waitUntil: (p: Promise<unknown>) => void } }).cfContext;
  const info = await fetchLatestRelease(cfCtx ? (p) => cfCtx.waitUntil(p) : undefined);

  return new Response(JSON.stringify(info), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=600',
    },
  });
};

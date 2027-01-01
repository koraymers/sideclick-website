import { fetchRecentReleases } from '../_lib/github';
import type { PagesHandler } from '../_lib/types';

export const onRequestGet: PagesHandler = async (context) => {
  const list = await fetchRecentReleases((p) => context.waitUntil(p));
  return new Response(JSON.stringify(list), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=600',
    },
  });
};

export const onRequestHead: PagesHandler = onRequestGet;

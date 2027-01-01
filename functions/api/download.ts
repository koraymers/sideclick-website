import { fetchLatestRelease } from '../_lib/github';
import type { PagesHandler } from '../_lib/types';

export const onRequest: PagesHandler = async (context) => {
  const info = await fetchLatestRelease((p) => context.waitUntil(p));
  return new Response(null, {
    status: 302,
    headers: {
      Location: info.dmgUrl,
      'Cache-Control': 'private, no-store, max-age=0',
      'X-SideClick-Release': info.tagName,
    },
  });
};

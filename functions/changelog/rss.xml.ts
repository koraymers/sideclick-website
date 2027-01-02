import { fetchRecentReleases } from '../_lib/github';
import type { PagesHandler } from '../_lib/types';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const onRequest: PagesHandler = async (context) => {
  const url = new URL(context.request.url);
  const origin =
    url.origin.includes('127.0.0.1') || url.origin.includes('localhost')
      ? 'https://sideclick.pages.dev'
      : url.origin;

  const releases = await fetchRecentReleases((p) => context.waitUntil(p));
  const lastBuildDate = releases[0]?.publishedAt
    ? new Date(releases[0].publishedAt).toUTCString()
    : new Date().toUTCString();

  const items = releases
    .map((rel) => {
      const pubDate = new Date(rel.publishedAt).toUTCString();
      const title = rel.name.includes(rel.tagName) ? rel.name : `${rel.tagName} — ${rel.name}`;
      const description = rel.body.trim() || `SideClick ${rel.tagName} release on GitHub.`;
      return [
        '    <item>',
        `      <title>${escapeXml(title)}</title>`,
        `      <link>${escapeXml(rel.htmlUrl)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(rel.htmlUrl)}</guid>`,
        `      <pubDate>${escapeXml(pubDate)}</pubDate>`,
        `      <description>${escapeXml(description)}</description>`,
        '    </item>',
      ].join('\n');
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>SideClick Changelog</title>
    <link>${origin}/en/changelog/</link>
    <description>Release notes and updates for SideClick, the free open-source macOS utility tool for Apple Silicon.</description>
    <language>en</language>
    <lastBuildDate>${escapeXml(lastBuildDate)}</lastBuildDate>
    <atom:link href="${origin}/changelog/rss.xml" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;

  return new Response(context.request.method.toUpperCase() === 'HEAD' ? null : xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=600',
    },
  });
};

import type { APIRoute } from 'astro';
import {
  DEFAULT_LOCALE,
  SITE_ROUTES,
  SUPPORTED_LOCALES,
  getLocalizedPath,
} from '../i18n/config';

export const prerender = true;

export const GET: APIRoute = ({ site }) => {
  const siteUrl = (site?.toString() || 'https://sideclick.misuralo.workers.dev').replace(/\/+$/, '');
  const now = new Date().toISOString().slice(0, 10);

  const urlEntries: string[] = [];
  for (const route of SITE_ROUTES) {
    const alternates = [
      ...SUPPORTED_LOCALES.map(
        (alt) =>
          `    <xhtml:link rel="alternate" hreflang="${alt.bcp47}" href="${siteUrl}${getLocalizedPath(alt.code, route)}" />`
      ),
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${siteUrl}${getLocalizedPath(DEFAULT_LOCALE, route)}" />`,
    ].join('\n');

    for (const loc of SUPPORTED_LOCALES) {
      const priority = route === '' ? '1.0' : route === 'features' || route === 'download' ? '0.9' : '0.8';
      urlEntries.push(
        `  <url>\n    <loc>${siteUrl}${getLocalizedPath(loc.code, route)}</loc>\n    <lastmod>${now}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${priority}</priority>\n${alternates}\n  </url>`
      );
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urlEntries.join('\n')}
</urlset>
`;

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
};

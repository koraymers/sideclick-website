import type { APIRoute } from 'astro';
import { LOCALE_CODES, getTranslations, type LocaleCode } from '../../i18n';
import { buildMarkdownDossier } from '../../lib/seo';

export const prerender = true;

export function getStaticPaths() {
  return LOCALE_CODES.map((locale) => ({ params: { locale } }));
}

export const GET: APIRoute = ({ params, site }) => {
  const locale = params.locale as LocaleCode;
  const t = getTranslations(locale);
  const siteUrl = site?.toString() || 'https://sideclick.misuralo.workers.dev';
  const markdown = buildMarkdownDossier(siteUrl, locale, t);

  return new Response(markdown, {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
    },
  });
};

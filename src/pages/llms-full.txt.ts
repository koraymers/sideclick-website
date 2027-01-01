import type { APIRoute } from 'astro';
import { getTranslations } from '../i18n';
import { buildMarkdownDossier } from '../lib/seo';

export const prerender = true;

export const GET: APIRoute = ({ site }) => {
  const siteUrl = site?.toString() || 'https://sideclick.misuralo.workers.dev';
  const enDossier = buildMarkdownDossier(siteUrl, 'en', getTranslations('en'));
  const trSummary = [
    '',
    '---',
    '',
    '## Türkçe Özet',
    'SideClick, 11 günlük macOS aracını tek bir sakin, %100 yerel ve MIT açık kaynak Swift 6 uygulamasında birleştirir. Yalnızca Apple Silicon (macOS 13.0+ Ventura ve üzeri) desteklenir; Intel Mac desteklenmez.',
    'macOS 27+ System & App Protection Override izni fotoğraflarınıza erişmez veya hiçbir şeyi loglamaz; macOS 27’nin tek seferlik ya-hep-ya-hiç güvenlik katmanı nedeniyle istenir. Screen & System Audio Recording izni ise yalnızca pencere önizlemeleri için gereklidir ve tamamen isteğe bağlıdır.',
  ].join('\n');

  return new Response(`${enDossier}\n${trSummary}\n`, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};

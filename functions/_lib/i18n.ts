const LOCALE_COOKIE_NAME = 'sideclick_lang';
const DEFAULT_LOCALE = 'en';

interface LocaleEntry {
  code: string;
  bcp47: string;
  acceptPrefixes: string[];
}

const SUPPORTED_LOCALES: readonly LocaleEntry[] = [
  { code: 'en', bcp47: 'en', acceptPrefixes: ['en'] },
  { code: 'tr', bcp47: 'tr', acceptPrefixes: ['tr'] },
  { code: 'es', bcp47: 'es', acceptPrefixes: ['es'] },
  { code: 'zh-hans', bcp47: 'zh-Hans', acceptPrefixes: ['zh-hans', 'zh-cn', 'zh-sg', 'zh'] },
  { code: 'de', bcp47: 'de', acceptPrefixes: ['de'] },
  { code: 'fr', bcp47: 'fr', acceptPrefixes: ['fr'] },
  { code: 'it', bcp47: 'it', acceptPrefixes: ['it'] },
  { code: 'ru', bcp47: 'ru', acceptPrefixes: ['ru'] },
];

const LOCALE_CODES = new Set(SUPPORTED_LOCALES.map((l) => l.code));

function readCookie(header: string | null, name: string): string | null {
  if (!header) return null;
  for (const part of header.split(';')) {
    const [rawKey, ...rest] = part.trim().split('=');
    if (rawKey === name) {
      return decodeURIComponent(rest.join('='));
    }
  }
  return null;
}

function matchAcceptLanguage(tag: string): string | null {
  const normalized = tag.trim().toLowerCase();
  if (!normalized || normalized === '*') return null;
  for (const loc of SUPPORTED_LOCALES) {
    if (normalized === loc.code || normalized === loc.bcp47.toLowerCase()) {
      return loc.code;
    }
  }
  for (const loc of SUPPORTED_LOCALES) {
    for (const prefix of loc.acceptPrefixes) {
      if (normalized === prefix || normalized.startsWith(`${prefix}-`)) {
        return loc.code;
      }
    }
  }
  return null;
}

export function detectLocaleFromRequest(request: Request): string {
  const cookieLocale = readCookie(request.headers.get('cookie'), LOCALE_COOKIE_NAME);
  if (cookieLocale && LOCALE_CODES.has(cookieLocale.toLowerCase())) {
    return cookieLocale.toLowerCase();
  }

  const accept = request.headers.get('accept-language');
  if (accept) {
    const candidates = accept
      .split(',')
      .map((entry) => {
        const [rawTag, ...params] = entry.trim().split(';');
        let q = 1;
        for (const p of params) {
          const trimmed = p.trim();
          if (trimmed.startsWith('q=')) {
            const parsed = Number.parseFloat(trimmed.slice(2));
            if (Number.isFinite(parsed)) q = parsed;
          }
        }
        return { tag: rawTag, q };
      })
      .filter((item) => item.q > 0)
      .sort((a, b) => b.q - a.q);

    for (const item of candidates) {
      const matched = matchAcceptLanguage(item.tag);
      if (matched) return matched;
    }
  }

  return DEFAULT_LOCALE;
}

export function buildRedirectResponse(
  request: Request,
  route: '' | 'features' | 'download' | 'changelog' | 'privacy' | 'support'
): Response {
  const locale = detectLocaleFromRequest(request);
  const url = new URL(request.url);
  const path = route ? `/${locale}/${route}/` : `/${locale}/`;
  const target = new URL(`${path}${url.search}`, url.origin);
  return new Response(null, {
    status: 302,
    headers: {
      Location: target.toString(),
      Vary: 'Accept-Language, Cookie',
      'Cache-Control': 'private, no-store, max-age=0',
    },
  });
}

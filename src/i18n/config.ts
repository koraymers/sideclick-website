export interface LocaleDefinition {
  code: string;
  bcp47: string;
  nativeName: string;
  englishName: string;
  ogLocale: string;
  dir: 'ltr' | 'rtl';
  acceptPrefixes: string[];
}

/**
 * Centralized locale registry.
 * To add a new language in the future:
 * 1. Append an entry to SUPPORTED_LOCALES below.
 * 2. Create `src/i18n/locales/<code>.ts` matching `SiteTranslations`.
 * 3. Register it in `src/i18n/index.ts`.
 */
export const SUPPORTED_LOCALES = [
  {
    code: 'en',
    bcp47: 'en',
    nativeName: 'English',
    englishName: 'English',
    ogLocale: 'en_US',
    dir: 'ltr',
    acceptPrefixes: ['en'],
  },
  {
    code: 'tr',
    bcp47: 'tr',
    nativeName: 'Türkçe',
    englishName: 'Turkish',
    ogLocale: 'tr_TR',
    dir: 'ltr',
    acceptPrefixes: ['tr'],
  },
  {
    code: 'es',
    bcp47: 'es',
    nativeName: 'Español',
    englishName: 'Spanish',
    ogLocale: 'es_ES',
    dir: 'ltr',
    acceptPrefixes: ['es'],
  },
  {
    code: 'zh-hans',
    bcp47: 'zh-CN',
    nativeName: '简体中文',
    englishName: 'Simplified Chinese',
    ogLocale: 'zh_CN',
    dir: 'ltr',
    acceptPrefixes: ['zh-hans', 'zh-cn', 'zh-sg', 'zh'],
  },
  {
    code: 'de',
    bcp47: 'de',
    nativeName: 'Deutsch',
    englishName: 'German',
    ogLocale: 'de_DE',
    dir: 'ltr',
    acceptPrefixes: ['de'],
  },
  {
    code: 'fr',
    bcp47: 'fr',
    nativeName: 'Français',
    englishName: 'French',
    ogLocale: 'fr_FR',
    dir: 'ltr',
    acceptPrefixes: ['fr'],
  },
  {
    code: 'it',
    bcp47: 'it',
    nativeName: 'Italiano',
    englishName: 'Italian',
    ogLocale: 'it_IT',
    dir: 'ltr',
    acceptPrefixes: ['it'],
  },
  {
    code: 'ru',
    bcp47: 'ru',
    nativeName: 'Русский',
    englishName: 'Russian',
    ogLocale: 'ru_RU',
    dir: 'ltr',
    acceptPrefixes: ['ru'],
  },
] as const satisfies readonly LocaleDefinition[];

export type LocaleCode = (typeof SUPPORTED_LOCALES)[number]['code'];

export const DEFAULT_LOCALE: LocaleCode = 'en';
export const LOCALE_COOKIE_NAME = 'sideclick_lang';

export const LOCALE_CODES: readonly LocaleCode[] = SUPPORTED_LOCALES.map((l) => l.code);

export const LOCALE_MAP = Object.fromEntries(
  SUPPORTED_LOCALES.map((l) => [l.code, l])
) as unknown as Record<LocaleCode, LocaleDefinition>;

export type SiteRoute = '' | 'features' | 'download' | 'changelog' | 'privacy' | 'support';

export const SITE_ROUTES: readonly SiteRoute[] = [
  '',
  'features',
  'download',
  'changelog',
  'privacy',
  'support',
];

export function isValidLocale(value: string | undefined | null): value is LocaleCode {
  if (!value) return false;
  return (LOCALE_CODES as readonly string[]).includes(value.toLowerCase());
}

export function getLocaleMeta(locale: LocaleCode): LocaleDefinition {
  return LOCALE_MAP[locale] ?? LOCALE_MAP[DEFAULT_LOCALE];
}

export function getLocalizedPath(locale: LocaleCode, route: SiteRoute = ''): string {
  return route ? `/${locale}/${route}/` : `/${locale}/`;
}

export function getAlternateLinks(route: SiteRoute, siteUrl: string) {
  const cleanSite = siteUrl.replace(/\/+$/, '');
  const links: Array<{ hreflang: string; locale: LocaleCode; href: string }> = SUPPORTED_LOCALES.map((loc) => ({
    hreflang: loc.bcp47,
    locale: loc.code,
    href: `${cleanSite}${getLocalizedPath(loc.code, route)}`,
  }));
  links.push({
    hreflang: 'x-default',
    locale: DEFAULT_LOCALE,
    href: `${cleanSite}${getLocalizedPath(DEFAULT_LOCALE, route)}`,
  });
  return links;
}

function readCookie(header: string | null, name: string): string | null {
  if (!header) return null;
  const parts = header.split(';');
  for (const part of parts) {
    const [rawKey, ...rest] = part.trim().split('=');
    if (rawKey === name) {
      return decodeURIComponent(rest.join('='));
    }
  }
  return null;
}

function matchAcceptLanguage(tag: string): LocaleCode | null {
  const normalized = tag.trim().toLowerCase();
  if (!normalized || normalized === '*') return null;
  // Exact match on code or bcp47
  for (const loc of SUPPORTED_LOCALES) {
    if (normalized === loc.code || normalized === loc.bcp47.toLowerCase()) {
      return loc.code;
    }
  }
  // Prefix match (preferring more specific prefixes)
  for (const loc of SUPPORTED_LOCALES) {
    for (const prefix of loc.acceptPrefixes) {
      if (normalized === prefix || normalized.startsWith(`${prefix}-`)) {
        return loc.code;
      }
    }
  }
  return null;
}

/**
 * Detects the best locale for a request:
 * 1. Explicit `sideclick_lang` cookie
 * 2. Weighted `Accept-Language` header
 * 3. `DEFAULT_LOCALE` ('en')
 */
export function detectLocaleFromRequest(request: Request): LocaleCode {
  const cookieLocale = readCookie(request.headers.get('cookie'), LOCALE_COOKIE_NAME);
  if (isValidLocale(cookieLocale)) {
    return cookieLocale.toLowerCase() as LocaleCode;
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

export function buildRedirectResponse(request: Request, route: SiteRoute): Response {
  const locale = detectLocaleFromRequest(request);
  const url = new URL(request.url);
  const target = new URL(`${getLocalizedPath(locale, route)}${url.search}`, url.origin);
  return new Response(null, {
    status: 302,
    headers: {
      Location: target.toString(),
      Vary: 'Accept-Language, Cookie',
      'Cache-Control': 'private, no-store, max-age=0',
    },
  });
}

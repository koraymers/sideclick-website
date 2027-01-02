import {
  getLocaleMeta,
  getLocalizedPath,
  type LocaleCode,
  type SiteRoute,
} from '../i18n/config';
import type { SiteTranslations } from '../i18n/types';
import { FALLBACK_RELEASE, SITE_BRAND } from './constants';

export const CORE_SEO_ASO_KEYWORDS = [
  'utility tool',
  'mac tool',
  'free mac app',
  'all in one mac app',
  'macos productivity app',
  'open source mac utility',
  'mac mouse remapper',
  '120hz smooth scroll mac',
  'mac window manager',
  'apple silicon utility',
  'privacy-first mac app',
  'mac menu bar utility alternative',
] as const;

const LOCALE_EXTRA_KEYWORDS: Record<LocaleCode, readonly string[]> = {
  en: ['BetterMouse alternative', 'Rectangle Pro alternative', 'AltTab alternative', 'PopClip alternative', 'Mos alternative'],
  tr: [
    'mac aracı',
    'ücretsiz mac uygulaması',
    'hepsi bir arada mac uygulaması',
    'macos yardımcı araç',
    'mac fare tuş atama',
    'mac pencere yöneticisi',
    'mac akıcı kaydırma',
    'açık kaynak mac uygulaması',
  ],
  es: ['herramienta mac', 'app mac gratis', 'utilidad macos todo en uno', 'gestor de ventanas mac'],
  'zh-hans': ['免费 Mac 应用', 'Mac 效率工具', 'macOS 一体化工具', 'Mac 鼠标平滑滚动', 'Mac 窗口管理'],
  de: ['kostenlose Mac App', 'Mac Utility Tool', 'All-in-One macOS Werkzeug', 'Mac Fenstermanager'],
  fr: ['application Mac gratuite', 'outil utilitaire macOS', 'tout-en-un Mac', 'gestionnaire de fenêtres Mac'],
  it: ['app Mac gratuita', 'utility macOS tutto in uno', 'strumento Mac', 'gestore finestre Mac'],
  ru: ['бесплатное приложение для Mac', 'утилита macOS всё в одном', 'менеджер окон Mac', 'настройка мыши Mac'],
};

export function getSeoKeywords(locale: LocaleCode): string {
  return [...CORE_SEO_ASO_KEYWORDS, ...(LOCALE_EXTRA_KEYWORDS[locale] || [])].join(', ');
}

export function buildSoftwareApplicationSchema(siteUrl: string, locale: LocaleCode, t: SiteTranslations) {
  const cleanSite = siteUrl.replace(/\/+$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'SideClick',
    alternateName: ['SideClick macOS Utility Tool', 'SideClick All-in-One Free Mac App'],
    applicationCategory: 'UtilitiesApplication',
    applicationSubCategory: 'macOS Productivity, Mouse Remapper & Window Manager Suite',
    operatingSystem: 'macOS 13.0+ (Apple Silicon arm64 only; Intel not supported)',
    softwareRequirements: 'Apple Silicon Mac (M1, M2, M3, M4+ arm64) running macOS 13.0 Ventura or newer',
    softwareVersion: FALLBACK_RELEASE.version,
    releaseNotes: FALLBACK_RELEASE.htmlUrl,
    keywords: getSeoKeywords(locale),
    license: 'https://opensource.org/licenses/MIT',
    isAccessibleForFree: true,
    inLanguage: getLocaleMeta(locale).bcp47,
    url: `${cleanSite}${getLocalizedPath(locale, '')}`,
    downloadUrl: `${cleanSite}/api/download`,
    installUrl: `${cleanSite}${getLocalizedPath(locale, 'download')}`,
    codeRepository: SITE_BRAND.repoUrl,
    image: `${cleanSite}/og-image.png`,
    screenshot: t.featuresPage.workspaces.map((ws) => `${cleanSite}/screenshots/${ws.screenshot}`),
    description: t.meta.home.description,
    featureList: t.featuresPage.workspaces.map((ws) => `${ws.name}: ${ws.tagline}`),
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    author: {
      '@type': 'Person',
      name: SITE_BRAND.author,
      url: SITE_BRAND.repoUrl,
      sameAs: [SITE_BRAND.xUrl, SITE_BRAND.linkedinUrl, SITE_BRAND.repoUrl],
    },
  };
}

export function buildWebSiteSchema(siteUrl: string, locale: LocaleCode, t: SiteTranslations) {
  const cleanSite = siteUrl.replace(/\/+$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'SideClick',
    alternateName: 'SideClick — Free All-in-One Mac Utility Tool',
    url: `${cleanSite}${getLocalizedPath(locale, '')}`,
    description: t.meta.home.description,
    keywords: getSeoKeywords(locale),
    inLanguage: getLocaleMeta(locale).bcp47,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${cleanSite}/.well-known/search?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
    publisher: {
      '@type': 'Person',
      name: SITE_BRAND.author,
      url: SITE_BRAND.repoUrl,
    },
  };
}

export function buildFaqSchema(t: SiteTranslations) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: t.faq.items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.command ? `${item.answer} Command: ${item.command}` : item.answer,
      },
    })),
  };
}

export function buildHowToSchema(siteUrl: string, locale: LocaleCode, t: SiteTranslations) {
  const cleanSite = siteUrl.replace(/\/+$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    name: t.downloadPage.h1,
    description: t.downloadPage.subtitle,
    totalTime: 'PT1M',
    tool: [{ '@type': 'HowToTool', name: 'Apple Silicon Mac running macOS 13.0+' }],
    step: [
      {
        '@type': 'HowToStep',
        position: 1,
        name: 'Download SideClick DMG',
        text: `Download the latest SideClick installer from ${cleanSite}/api/download and drag SideClick.app into Applications.`,
      },
      {
        '@type': 'HowToStep',
        position: 2,
        name: 'Clear Gatekeeper quarantine (one-time)',
        text: `Run once in Terminal: ${SITE_BRAND.gatekeeperCmd}`,
      },
      {
        '@type': 'HowToStep',
        position: 3,
        name: 'Alternative: Install via Homebrew Cask',
        text: `Run: ${SITE_BRAND.brewInstallCmd}`,
      },
    ],
  };
}

export function buildBreadcrumbSchema(
  siteUrl: string,
  locale: LocaleCode,
  route: SiteRoute,
  currentLabel: string
) {
  const cleanSite = siteUrl.replace(/\/+$/, '');
  const items = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'SideClick',
      item: `${cleanSite}${getLocalizedPath(locale, '')}`,
    },
  ];
  if (route) {
    items.push({
      '@type': 'ListItem',
      position: 2,
      name: currentLabel,
      item: `${cleanSite}${getLocalizedPath(locale, route)}`,
    });
  }
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items,
  };
}

export function buildMarkdownDossier(siteUrl: string, locale: LocaleCode, t: SiteTranslations): string {
  const cleanSite = siteUrl.replace(/\/+$/, '');
  const meta = getLocaleMeta(locale);
  const lines: string[] = [
    `# SideClick — ${t.meta.home.title}`,
    '',
    `> Language: ${meta.nativeName} (${meta.bcp47})`,
    `> Canonical URL: ${cleanSite}${getLocalizedPath(locale, '')}`,
    `> Direct Latest DMG Download: ${cleanSite}/api/download`,
    `> Source Code (MIT License): ${SITE_BRAND.repoUrl}`,
    `> Platform: macOS 13.0+ (Ventura or newer) · Apple Silicon (arm64) ONLY · Intel Macs are NOT supported.`,
    `> Price: Free ($0) · MIT Open Source · Zero subscriptions · Zero telemetry · Zero background AI.`,
    '',
    '## Summary',
    t.meta.home.description,
    '',
    '## All 11 Workspaces',
    ...t.featuresPage.workspaces.map(
      (ws) => `- **${ws.number}. ${ws.name}** (replaces ${ws.replaces}): ${ws.tagline} Highlights: ${ws.highlights.join('; ')}.`
    ),
    '',
    '## Installation',
    `- Direct DMG (auto-latest): ${cleanSite}/api/download`,
    `- Homebrew Cask: \`${SITE_BRAND.brewInstallCmd}\``,
    `- Gatekeeper (one-time for ad-hoc signed build): \`${SITE_BRAND.gatekeeperCmd}\``,
    '',
    '## Privacy & Permissions',
    ...t.privacyPage.permissionsRows.map(
      (row) => `- **${row.name}** (${row.required}): ${row.details}`
    ),
    '',
    `### ${t.privacyPage.overrideDeepDiveTitle}`,
    ...t.privacyPage.overrideDeepDiveBody.map((p) => p),
    '',
    `### ${t.privacyPage.audioDeepDiveTitle}`,
    ...t.privacyPage.audioDeepDiveBody.map((p) => p),
    '',
    '## Top 10 FAQ',
    ...t.faq.items.flatMap((item, i) => [
      `### ${i + 1}. ${item.question}`,
      item.answer,
      ...(item.command ? [`\`\`\`bash\n${item.command}\n\`\`\``] : []),
      '',
    ]),
    '## Links & Contact',
    `- Repository: ${SITE_BRAND.repoUrl}`,
    `- Issues / Feature Requests: ${SITE_BRAND.issuesUrl}`,
    `- Pull Requests: ${SITE_BRAND.pullsUrl}`,
    `- Buy Me a Coffee: ${SITE_BRAND.coffeeUrl}`,
    `- X: ${SITE_BRAND.xUrl}`,
    `- LinkedIn: ${SITE_BRAND.linkedinUrl}`,
  ];
  return lines.join('\n');
}

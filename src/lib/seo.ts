import {
  getLocaleMeta,
  getLocalizedPath,
  type LocaleCode,
  type SiteRoute,
} from '../i18n/config';
import type { SiteTranslations } from '../i18n/types';
import { FALLBACK_RELEASE, SITE_BRAND } from './constants';

export function buildSoftwareApplicationSchema(siteUrl: string, locale: LocaleCode, t: SiteTranslations) {
  const cleanSite = siteUrl.replace(/\/+$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'SideClick',
    alternateName: 'SideClick macOS Productivity Suite',
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'macOS 13.0+ (Apple Silicon arm64 only; Intel not supported)',
    softwareVersion: FALLBACK_RELEASE.version,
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
    url: `${cleanSite}${getLocalizedPath(locale, '')}`,
    description: t.meta.home.description,
    inLanguage: getLocaleMeta(locale).bcp47,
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
    `- Email: ${SITE_BRAND.email}`,
    `- Buy Me a Coffee: ${SITE_BRAND.coffeeUrl}`,
    `- X: ${SITE_BRAND.xUrl}`,
    `- LinkedIn: ${SITE_BRAND.linkedinUrl}`,
  ];
  return lines.join('\n');
}

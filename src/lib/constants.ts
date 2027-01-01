export const SITE_BRAND = {
  name: 'SideClick',
  author: 'Koray Mersinli',
  license: 'MIT',
  repoOwner: 'koraymers',
  repoName: 'SideClick',
  repoUrl: 'https://github.com/koraymers/SideClick',
  issuesUrl: 'https://github.com/koraymers/SideClick/issues',
  newIssueUrl: 'https://github.com/koraymers/SideClick/issues/new',
  pullsUrl: 'https://github.com/koraymers/SideClick/pulls',
  releasesUrl: 'https://github.com/koraymers/SideClick/releases/latest',
  allReleasesUrl: 'https://github.com/koraymers/SideClick/releases',
  threatModelUrl: 'https://github.com/koraymers/SideClick/blob/main/THREAT-MODEL.md',
  securityAuditUrl: 'https://github.com/koraymers/SideClick/blob/main/SECURITY_AUDIT.md',
  email: 'koray.mers@outlook.com',
  coffeeUrl: 'https://buymeacoffee.com/koraymers',
  xUrl: 'https://x.com/koraymers',
  linkedinUrl: 'https://www.linkedin.com/in/koraymersinli',
  brewInstallCmd: 'brew install --cask --no-quarantine koraymers/tap/sideclick',
  brewUpgradeCmd: 'brew upgrade --cask sideclick',
  gatekeeperCmd: 'xattr -dr com.apple.quarantine "/Applications/SideClick.app"',
} as const;

export interface ReleaseInfo {
  tagName: string;
  version: string;
  name: string;
  publishedAt: string;
  htmlUrl: string;
  dmgName: string;
  dmgUrl: string;
  dmgSizeBytes: number;
  sha256: string | null;
  sha256Url: string | null;
  body: string;
  stars: number;
  source: 'github-live' | 'fallback';
}

export interface ReleaseSummary {
  tagName: string;
  name: string;
  publishedAt: string;
  htmlUrl: string;
  body: string;
}

export const FALLBACK_RELEASE: ReleaseInfo = {
  tagName: 'v2.3.0',
  version: '2.3.0',
  name: 'SideClick v2.3.0',
  publishedAt: '2027-01-01T14:20:36Z',
  htmlUrl: 'https://github.com/koraymers/SideClick/releases/tag/v2.3.0',
  dmgName: 'SideClick-2.3.0.dmg',
  dmgUrl: 'https://github.com/koraymers/SideClick/releases/download/v2.3.0/SideClick-2.3.0.dmg',
  dmgSizeBytes: 9441742,
  sha256: '2812f0a4b46da74636f90af26a192d145baeffa052788cda469af1f873d0193f',
  sha256Url: 'https://github.com/koraymers/SideClick/releases/download/v2.3.0/SideClick-2.3.0.dmg.sha256',
  body: 'All-in-One v2.3.0 suite with Window Manager, Cmd+Tab 5 layouts, Dock Preview widgets, App Wheel, Text Bar, System Tools, and security hardening.',
  stars: 3,
  source: 'fallback',
};

export const FALLBACK_RELEASES: ReleaseSummary[] = [
  {
    tagName: 'v2.3.0',
    name: 'v2.3.0 — All-in-One Suite & Window Manager',
    publishedAt: '2027-01-01T14:20:36Z',
    htmlUrl: 'https://github.com/koraymers/SideClick/releases/tag/v2.3.0',
    body: 'Added Window Manager workspace with drag-to-snap and live simulators, Cmd+Tab 5 modern layouts, Dock Preview suite, v2.3.0 brand assets, and PR #11 security hardening.',
  },
  {
    tagName: 'v2.1.2',
    name: 'SideClick v2.1.2',
    publishedAt: '2026-12-25T18:42:31Z',
    htmlUrl: 'https://github.com/koraymers/SideClick/releases/tag/v2.1.2',
    body: 'Refined HiDPI DMG installer background layout and simplified Menu Bar Hover Reveal toggle restoration.',
  },
  {
    tagName: 'v2.1.1',
    name: 'SideClick v2.1.1',
    publishedAt: '2026-12-25T13:49:48Z',
    htmlUrl: 'https://github.com/koraymers/SideClick/releases/tag/v2.1.1',
    body: 'Installed app catalog, auto-detect translation inside Text Bar, full 8-language Text Bar localization, and UI contrast fixes.',
  },
  {
    tagName: 'v2.1.0',
    name: 'SideClick v2.1.0',
    publishedAt: '2026-12-24T19:11:52Z',
    htmlUrl: 'https://github.com/koraymers/SideClick/releases/tag/v2.1.0',
    body: 'Introduced Text Bar suite with local Auto Suggestions, custom search engines, and opt-in BYOK AI providers.',
  },
];

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '9.0 MB';
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}

export function getWorkspaceScreenshotPath(file: string): string {
  return `/screenshots/${file}`;
}

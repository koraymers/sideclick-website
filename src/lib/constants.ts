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
    name: 'v2.3.0 — Window Manager, Cmd+Tab & Dock Preview',
    publishedAt: '2027-01-01T14:20:36Z',
    htmlUrl: 'https://github.com/koraymers/SideClick/releases/tag/v2.3.0',
    body: [
      '- **Window Manager Workspace:** Drag-to-snap zones, keyboard shortcuts, and live window layout simulators.',
      '- **Cmd+Tab Switcher (5 Layouts):** Auto-enabled native ⌘Tab mode with fluid motion and reliable live window previews.',
      '- **Dock Preview Suite:** Hover any Dock icon for live window thumbnails and instant controls.',
      '- **v2.3.0 Brand Assets & Security Hardening:** Fresh macOS app icon, menu bar template, and PR #11 hardening.',
    ].join('\n'),
  },
  {
    tagName: 'v2.1.2',
    name: 'SideClick v2.1.2',
    publishedAt: '2026-12-25T18:42:31Z',
    htmlUrl: 'https://github.com/koraymers/SideClick/releases/tag/v2.1.2',
    body: [
      '- **HiDPI DMG Installer Layout:** Packaged multi-resolution HiDPI TIFF background with aligned drag-and-drop icons and automated .DS_Store verification.',
      '- **Menu Bar Hover Reveal:** Simplified ON/OFF switch restoration behavior and removed redundant controls.',
    ].join('\n'),
  },
  {
    tagName: 'v2.1.1',
    name: 'SideClick v2.1.1',
    publishedAt: '2026-12-25T13:49:48Z',
    htmlUrl: 'https://github.com/koraymers/SideClick/releases/tag/v2.1.1',
    body: [
      '- **Installed App Catalog:** Automatically scans standard macOS app folders off the main thread and merges Running + Installed apps in the Add App Profile drawer.',
      '- **Onboarding Skip & Direct Permissions:** Added Skip for Now and direct System Settings permission triggers.',
      '- **Full 8-Language Text Bar Localization:** Auto-detect translation inside Text Bar and UI contrast polish.',
    ].join('\n'),
  },
  {
    tagName: 'v2.1.0',
    name: 'SideClick v2.1.0 — Text Bar Suite',
    publishedAt: '2026-12-24T19:11:52Z',
    htmlUrl: 'https://github.com/koraymers/SideClick/releases/tag/v2.1.0',
    body: [
      '- **Text Bar Suite (Local-First + Opt-In BYOK AI):** Wallpaper-backed live widget preview and 7 instant local auto suggestions (Color, Spelling, Units, Currency, Time, Word & Character Count).',
      '- **Selectable Search Engines:** Choose Google, Perplexity, DuckDuckGo, Bing, Brave, Kagi, Wikipedia, or YouTube directly from the Inspector.',
      '- **5 Floating Themes:** Light, Dark, and Reduce Transparency safe floating surfaces.',
    ].join('\n'),
  },
  {
    tagName: 'v2.0.0',
    name: 'SideClick v2.0.0 — Studio Redesign',
    publishedAt: '2026-12-22T09:35:43Z',
    htmlUrl: 'https://github.com/koraymers/SideClick/releases/tag/v2.0.0',
    body: [
      '- **Studio v2.0 UI/UX Redesign (WCAG 2.1 AA):** Ground-up calm workspace architecture with flat 212 pt sidebar rail and live device status pill.',
      '- **Sculpted Mouse Canvas:** Floating callout cards, inline Customize Popover, and 320 pt Slide-In App Picker Drawer.',
      '- **Targeted Security Hardening:** Hardened local state persistence and strict input sanitization.',
    ].join('\n'),
  },
  {
    tagName: 'v1.2.0',
    name: 'SideClick v1.2.0 — Indicator Shield',
    publishedAt: '2026-12-21T23:06:27Z',
    htmlUrl: 'https://github.com/koraymers/SideClick/releases/tag/v1.2.0',
    body: [
      '- **Indicator Shield Tab:** macOS 27.3+ Protection Override controller (strictly OFF by default) with one-click Restore macOS Defaults.',
      '- **Scoped File Access:** Uses NSOpenPanel with zero Full Disk Access requirement and zero background overhead when disabled.',
    ].join('\n'),
  },
  {
    tagName: 'v1.1.1',
    name: 'SideClick v1.1.1 — Hover-to-Focus & 8 Languages',
    publishedAt: '2026-12-14T20:31:45Z',
    htmlUrl: 'https://github.com/koraymers/SideClick/releases/tag/v1.1.1',
    body: [
      '- **Hover-to-Focus (Auto-Raise):** Raises background windows under your cursor via AXUIElement with fullscreen game & video protection.',
      '- **App Wheel Dynamic Rings:** In-memory Clipboard History ring with automatic password-manager filtering.',
      '- **8 Languages:** Added Italian and Russian alongside English, Turkish, Spanish, Simplified Chinese, German, and French.',
    ].join('\n'),
  },
  {
    tagName: 'v1.0.3',
    name: 'SideClick v1.0.3 — App Wheel',
    publishedAt: '2026-12-13T22:59:21Z',
    htmlUrl: 'https://github.com/koraymers/SideClick/releases/tag/v1.0.3',
    body: [
      '- **App Wheel Radial Launcher:** Frosted-glass radial donut menu right under your cursor triggered by Fn Hold or Middle Click (M3).',
      '- **Launchy JSON Import/Export:** 1-click palette import/export plus Force Touch haptic feedback and keyboard navigation.',
      '- **Native NSStatusItem Controller:** Ultra-light menu bar presence with zero SwiftUI MenuBarExtra CPU loop.',
    ].join('\n'),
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

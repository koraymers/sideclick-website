const REPO_OWNER = 'koraymers';
const REPO_NAME = 'SideClick';
const ALL_RELEASES_URL = 'https://github.com/koraymers/SideClick/releases';
const CACHE_TTL_SECONDS = 600;
const RELEASE_CACHE_KEY = 'https://internal.sideclick.cache/github-latest-release-v1';
const RELEASES_CACHE_KEY = 'https://internal.sideclick.cache/github-releases-list-v1';

const GH_HEADERS = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'sideclick-website-cloudflare-pages/1.0',
};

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

const FALLBACK_RELEASE: ReleaseInfo = {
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

const FALLBACK_RELEASES: ReleaseSummary[] = [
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

interface GitHubAsset {
  name?: string;
  browser_download_url?: string;
  size?: number;
  digest?: string | null;
}

interface GitHubRelease {
  tag_name?: string;
  name?: string;
  published_at?: string;
  html_url?: string;
  body?: string;
  assets?: GitHubAsset[];
}

function getEdgeCache(): Cache | null {
  try {
    const maybeCaches = globalThis.caches as (CacheStorage & { default?: Cache }) | undefined;
    return maybeCaches?.default ?? null;
  } catch {
    return null;
  }
}

export async function fetchLatestRelease(waitUntil?: (p: Promise<unknown>) => void): Promise<ReleaseInfo> {
  const cache = getEdgeCache();
  if (cache) {
    try {
      const hit = await cache.match(RELEASE_CACHE_KEY);
      if (hit) {
        return (await hit.json()) as ReleaseInfo;
      }
    } catch {
      // proceed to origin fetch
    }
  }

  try {
    const [relRes, repoRes] = await Promise.all([
      fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/releases/latest`, {
        headers: GH_HEADERS,
      }),
      fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}`, {
        headers: GH_HEADERS,
      }),
    ]);

    if (!relRes.ok) {
      return FALLBACK_RELEASE;
    }

    const rel = (await relRes.json()) as GitHubRelease;
    const repoJson = repoRes.ok ? ((await repoRes.json()) as { stargazers_count?: number }) : null;

    const assets = Array.isArray(rel.assets) ? rel.assets : [];
    const dmgAsset = assets.find((a) => typeof a.name === 'string' && a.name.toLowerCase().endsWith('.dmg'));
    const shaAsset = assets.find((a) => typeof a.name === 'string' && a.name.toLowerCase().endsWith('.dmg.sha256'));

    const tagName = rel.tag_name || FALLBACK_RELEASE.tagName;
    const version = tagName.replace(/^v/i, '');
    const digestRaw = dmgAsset?.digest ?? null;
    const sha256 = digestRaw && digestRaw.startsWith('sha256:') ? digestRaw.slice(7) : digestRaw;

    const info: ReleaseInfo = {
      tagName,
      version,
      name: rel.name || `SideClick ${tagName}`,
      publishedAt: rel.published_at || FALLBACK_RELEASE.publishedAt,
      htmlUrl: rel.html_url || FALLBACK_RELEASE.htmlUrl,
      dmgName: dmgAsset?.name || FALLBACK_RELEASE.dmgName,
      dmgUrl: dmgAsset?.browser_download_url || FALLBACK_RELEASE.dmgUrl,
      dmgSizeBytes: dmgAsset?.size || FALLBACK_RELEASE.dmgSizeBytes,
      sha256: sha256 || (tagName === FALLBACK_RELEASE.tagName ? FALLBACK_RELEASE.sha256 : null),
      sha256Url: shaAsset?.browser_download_url || null,
      body: (rel.body || FALLBACK_RELEASE.body).slice(0, 2000),
      stars: typeof repoJson?.stargazers_count === 'number' ? repoJson.stargazers_count : FALLBACK_RELEASE.stars,
      source: 'github-live',
    };

    if (cache) {
      const response = new Response(JSON.stringify(info), {
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': `public, max-age=${CACHE_TTL_SECONDS}`,
        },
      });
      const putPromise = cache.put(RELEASE_CACHE_KEY, response).catch(() => {});
      if (waitUntil) waitUntil(putPromise);
      else await putPromise;
    }

    return info;
  } catch {
    return FALLBACK_RELEASE;
  }
}

export async function fetchRecentReleases(waitUntil?: (p: Promise<unknown>) => void): Promise<ReleaseSummary[]> {
  const cache = getEdgeCache();
  if (cache) {
    try {
      const hit = await cache.match(RELEASES_CACHE_KEY);
      if (hit) {
        return (await hit.json()) as ReleaseSummary[];
      }
    } catch {
      // proceed to origin fetch
    }
  }

  try {
    const res = await fetch(`https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/releases?per_page=8`, {
      headers: GH_HEADERS,
    });
    if (!res.ok) {
      return FALLBACK_RELEASES;
    }
    const raw = (await res.json()) as GitHubRelease[];
    if (!Array.isArray(raw) || raw.length === 0) {
      return FALLBACK_RELEASES;
    }
    const list: ReleaseSummary[] = raw.slice(0, 8).map((r) => ({
      tagName: r.tag_name || 'v2.3.0',
      name: r.name || r.tag_name || 'Release',
      publishedAt: r.published_at || FALLBACK_RELEASE.publishedAt,
      htmlUrl: r.html_url || ALL_RELEASES_URL,
      body: (r.body || '').replace(/\r/g, '').slice(0, 900),
    }));

    if (cache) {
      const response = new Response(JSON.stringify(list), {
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': `public, max-age=${CACHE_TTL_SECONDS}`,
        },
      });
      const putPromise = cache.put(RELEASES_CACHE_KEY, response).catch(() => {});
      if (waitUntil) waitUntil(putPromise);
      else await putPromise;
    }

    return list;
  } catch {
    return FALLBACK_RELEASES;
  }
}

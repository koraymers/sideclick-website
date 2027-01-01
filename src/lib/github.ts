import {
  FALLBACK_RELEASE,
  FALLBACK_RELEASES,
  SITE_BRAND,
  type ReleaseInfo,
  type ReleaseSummary,
} from './constants';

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

const CACHE_TTL_SECONDS = 600; // 10 minutes
const RELEASE_CACHE_KEY = 'https://internal.sideclick.cache/github-latest-release-v1';
const RELEASES_CACHE_KEY = 'https://internal.sideclick.cache/github-releases-list-v1';

const GH_HEADERS = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'sideclick-website-cloudflare-worker/1.0',
};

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
      // Proceed to origin fetch
    }
  }

  try {
    const [relRes, repoRes] = await Promise.all([
      fetch(`https://api.github.com/repos/${SITE_BRAND.repoOwner}/${SITE_BRAND.repoName}/releases/latest`, {
        headers: GH_HEADERS,
      }),
      fetch(`https://api.github.com/repos/${SITE_BRAND.repoOwner}/${SITE_BRAND.repoName}`, {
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
      // Proceed to origin fetch
    }
  }

  try {
    const res = await fetch(
      `https://api.github.com/repos/${SITE_BRAND.repoOwner}/${SITE_BRAND.repoName}/releases?per_page=8`,
      { headers: GH_HEADERS }
    );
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
      htmlUrl: r.html_url || SITE_BRAND.allReleasesUrl,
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

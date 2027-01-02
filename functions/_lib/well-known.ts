const BASE_SITE_URL = 'https://sideclick.pages.dev';

function resolveOrigin(request: Request): string {
  const origin = new URL(request.url).origin || BASE_SITE_URL;
  return origin.includes('127.0.0.1') || origin.includes('localhost') ? BASE_SITE_URL : origin;
}

export function handleWellKnownRoute(request: Request): Response | null {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method.toUpperCase();

  if (
    path !== '/.well-known/api-catalog' &&
    path !== '/.well-known/ai-catalog.json' &&
    path !== '/.well-known/ard.json'
  ) {
    return null;
  }

  if (method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
      },
    });
  }

  if (method !== 'GET' && method !== 'HEAD') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  const origin = resolveOrigin(request);

  /* ---------- RFC 9727 API Catalog (application/linkset+json) ---------- */
  if (path === '/.well-known/api-catalog') {
    const catalog = {
      linkset: [
        {
          anchor: `${origin}/api`,
          'service-desc': [
            {
              href: `${origin}/api/openapi.json`,
              type: 'application/openapi+json',
            },
          ],
          'service-doc': [
            {
              href: `${origin}/llms-full.txt`,
              type: 'text/markdown',
            },
          ],
          status: [
            {
              href: `${origin}/api/health`,
              type: 'application/json',
            },
          ],
        },
        {
          anchor: `${origin}/api/mcp`,
          'service-desc': [
            {
              href: `${origin}/api/mcp/server-card`,
              type: 'application/mcp-server-card+json',
            },
          ],
          'service-doc': [
            {
              href: `${origin}/llms.txt`,
              type: 'text/markdown',
            },
          ],
          status: [
            {
              href: `${origin}/api/health`,
              type: 'application/json',
            },
          ],
        },
      ],
    };

    return new Response(method === 'HEAD' ? null : JSON.stringify(catalog, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/linkset+json; charset=utf-8',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'public, max-age=3600',
      },
    });
  }

  /* ---------- ARD / AI Catalog Manifest (application/ai-catalog+json) ---------- */
  const aiCatalog = {
    specVersion: '1.0',
    host: {
      displayName: 'SideClick',
      description:
        'All-in-one, privacy-first native macOS productivity suite (Swift 6, Apple Silicon, MIT open source).',
      url: origin,
    },
    entries: [
      {
        identifier: 'urn:air:sideclick.pages.dev:mcp:sideclick',
        displayName: 'SideClick MCP Server',
        type: 'application/mcp-server-card+json',
        url: `${origin}/api/mcp/server-card`,
        representativeQueries: [
          'What is the latest SideClick macOS release version and DMG download URL?',
          'List all 11 workspaces in SideClick and which macOS apps it replaces',
          'How do I install SideClick with Homebrew and bypass Gatekeeper?',
        ],
      },
      {
        identifier: 'urn:air:sideclick.pages.dev:api:releases',
        displayName: 'SideClick Public Releases & Download API',
        type: 'application/openapi+json',
        url: `${origin}/api/openapi.json`,
        representativeQueries: [
          'Get SideClick latest DMG checksum and GitHub release metadata',
          'Check SideClick website API health status',
          'Download the latest SideClick macOS DMG installer',
        ],
      },
      {
        identifier: 'urn:air:sideclick.pages.dev:skills:catalog',
        displayName: 'SideClick Agent Skills',
        type: 'application/json',
        url: `${origin}/.well-known/agent-skills/index.json`,
        representativeQueries: [
          'Install SideClick on Apple Silicon Mac using Homebrew Cask',
          'Understand SideClick macOS 27 permissions and privacy architecture',
        ],
      },
    ],
  };

  return new Response(method === 'HEAD' ? null : JSON.stringify(aiCatalog, null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/ai-catalog+json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}

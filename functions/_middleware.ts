import { detectLocaleFromRequest } from './_lib/i18n';
import type { PagesHandler } from './_lib/types';
import { handleWellKnownRoute } from './_lib/well-known';

export const AGENT_DISCOVERY_LINK_HEADER = [
  '</.well-known/api-catalog>; rel="api-catalog"',
  '</.well-known/ai-catalog.json>; rel="ai-catalog"',
  '</.well-known/agent-card.json>; rel="describedby"; type="application/json"',
  '</.well-known/agent-skills/index.json>; rel="describedby"; type="application/json"',
  '</.well-known/search?q={query}>; rel="search"; type="text/markdown"',
  '</api/openapi.json>; rel="service-desc"; type="application/openapi+json"',
  '</llms.txt>; rel="service-doc"; type="text/markdown"',
].join(', ');

const SUPPORTED_LOCALE_PREFIXES = new Set([
  'en',
  'tr',
  'es',
  'zh-hans',
  'de',
  'fr',
  'it',
  'ru',
]);

const STATIC_SKIP_PREFIXES = [
  '/_astro/',
  '/brand/',
  '/screenshots/',
  '/api/',
  '/sc-relay/',
  '/.well-known/',
];

const STATIC_FILE_EXT_RE = /\.(?:js|mjs|css|map|png|jpg|jpeg|webp|svg|ico|woff2?|json|xml|txt|md|dmg|sha256)$/i;

function wantsMarkdown(request: Request): boolean {
  const accept = (request.headers.get('accept') || '').toLowerCase();
  if (!accept.includes('text/markdown')) return false;

  // Check quality values if both text/markdown and text/html are present
  let mdQ = 0;
  let htmlQ = 0;
  for (const part of accept.split(',')) {
    const [media, ...params] = part.trim().split(';');
    let q = 1;
    for (const p of params) {
      const trimmed = p.trim();
      if (trimmed.startsWith('q=')) {
        const parsed = Number.parseFloat(trimmed.slice(2));
        if (Number.isFinite(parsed)) q = parsed;
      }
    }
    if (media === 'text/markdown') mdQ = Math.max(mdQ, q);
    if (media === 'text/html') htmlQ = Math.max(htmlQ, q);
  }
  return mdQ > 0 && mdQ >= htmlQ;
}

function isHtmlPageRoute(pathname: string): boolean {
  for (const prefix of STATIC_SKIP_PREFIXES) {
    if (pathname.startsWith(prefix)) return false;
  }
  if (STATIC_FILE_EXT_RE.test(pathname)) return false;
  return true;
}

function extractLocaleFromPath(pathname: string, request: Request): string {
  const firstSeg = pathname.replace(/^\/+/, '').split('/')[0]?.toLowerCase() || '';
  if (SUPPORTED_LOCALE_PREFIXES.has(firstSeg)) {
    return firstSeg;
  }
  return detectLocaleFromRequest(request);
}

function appendVary(existing: string | null, token: string): string {
  if (!existing) return token;
  const parts = existing
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (!parts.some((p) => p.toLowerCase() === token.toLowerCase())) {
    parts.push(token);
  }
  return parts.join(', ');
}

export const onRequest: PagesHandler = async (context) => {
  const { request, env } = context;
  const wellKnown = handleWellKnownRoute(request);
  if (wellKnown) return wellKnown;

  const url = new URL(request.url);
  const method = request.method.toUpperCase();

  if ((method === 'GET' || method === 'HEAD') && isHtmlPageRoute(url.pathname)) {
    // Markdown for Agents content negotiation (Accept: text/markdown)
    if (wantsMarkdown(request)) {
      const locale = extractLocaleFromPath(url.pathname, request);
      const mdAssetPath = `/${locale}/llms.md`;

      let markdownBody = '';
      if (env?.ASSETS) {
        try {
          let assetRes = await env.ASSETS.fetch(new Request(new URL(mdAssetPath, url.origin)));
          if (!assetRes.ok) {
            assetRes = await env.ASSETS.fetch(new Request(new URL('/llms.txt', url.origin)));
          }
          if (assetRes.ok) {
            markdownBody = await assetRes.text();
          }
        } catch {
          // fallback below
        }
      }

      const publicOrigin =
        url.origin.includes('127.0.0.1') || url.origin.includes('localhost')
          ? 'https://sideclick.pages.dev'
          : url.origin;

      if (!markdownBody) {
        markdownBody = `# SideClick — Free All-in-One Native macOS Utility Tool\n\n> 100% free, MIT open-source native Swift 6 macOS app for Apple Silicon (macOS 13.0+ Ventura). Zero telemetry, zero subscriptions, zero background AI.\n\n- **Download DMG:** ${publicOrigin}/api/download\n- **Homebrew:** \`brew install --cask --no-quarantine koraymers/tap/sideclick\`\n- **Full Docs:** ${publicOrigin}/llms-full.txt\n`;
      }

      const agentFrontMatter = [
        '---',
        'agent:',
        `  endpoint: "${publicOrigin}/.well-known/search?q={query}"`,
        '  method: "GET"',
        '  instructions: "Search SideClick documentation, all 11 macOS workspaces, download/Homebrew commands, privacy permissions, and FAQ by passing a URL-encoded query in the q parameter."',
        `  documentation: "${publicOrigin}/llms-full.txt"`,
        '---',
        '',
      ].join('\n');

      const fullMarkdown = `${agentFrontMatter}${markdownBody}`;
      const estimatedTokens = Math.max(1, Math.ceil(fullMarkdown.length / 4));
      return new Response(method === 'HEAD' ? null : fullMarkdown, {
        status: 200,
        headers: {
          'Content-Type': 'text/markdown; charset=utf-8',
          Vary: 'Accept, Accept-Language',
          Link: AGENT_DISCOVERY_LINK_HEADER,
          'x-markdown-tokens': String(estimatedTokens),
          'Cache-Control': 'public, max-age=300',
        },
      });
    }

    // Standard browser / crawler HTML response (or root locale redirect)
    const response = await context.next();
    const contentType = (response.headers.get('content-type') || '').toLowerCase();
    const isHtmlOrRedirect =
      contentType.includes('text/html') || (response.status >= 300 && response.status < 400);

    if (isHtmlOrRedirect) {
      const headers = new Headers(response.headers);
      headers.set('Vary', appendVary(headers.get('Vary'), 'Accept'));
      headers.append('Link', AGENT_DISCOVERY_LINK_HEADER);
      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers,
      });
    }

    return response;
  }

  return context.next();
};

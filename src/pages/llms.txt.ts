import type { APIRoute } from 'astro';
import { SUPPORTED_LOCALES } from '../i18n/config';
import { SITE_BRAND } from '../lib/constants';

export const prerender = true;

export const GET: APIRoute = ({ site }) => {
  const siteUrl = (site?.toString() || 'https://sideclick.pages.dev').replace(/\/+$/, '');
  const body = `# SideClick

> All-in-one, privacy-first native macOS productivity suite (Swift 6). Combines 11 everyday macOS tools in one fast, 100% local, MIT open-source app with zero telemetry, zero subscriptions, and zero background AI.

## Key Facts
- **Platform:** macOS 13.0+ (Ventura or newer), Apple Silicon (\`arm64\`) ONLY. **Intel Macs (x86_64) are NOT supported.**
- **Price & License:** 100% Free ($0), MIT License, open source.
- **Direct Latest DMG Download:** ${siteUrl}/api/download
- **Homebrew Cask:** \`${SITE_BRAND.brewInstallCmd}\`
- **Source Repository:** ${SITE_BRAND.repoUrl}
- **Replaces:** BetterMouse, SteerMouse, Mos, LinearMouse, Launchy, Rectangle Pro, Magnet, AltTab, DockDoor, BetterTouchTool, PopClip, Stats, Amphetamine.

## Core Privacy Facts
- 100% local processing, zero telemetry, zero analytics, zero accounts.
- Zero background AI (optional Text Bar AI is strictly OFF by default and requires user's own API key).
- **macOS 27+ System & App Protection Override:** SideClick NEVER accesses, reads, or logs Photos or personal files anywhere. macOS 27 bundles this as an all-or-nothing security gate without granular opt-in, so it is requested once for local input/window features; the full codebase is open source on GitHub for audit.
- **Screen & System Audio Recording:** Strictly optional for live window thumbnail previews (Cmd+Tab, Dock Preview, Layout Helper).

## Primary Pages (English)
- [Home](${siteUrl}/en/): Overview, interactive demos, latest download receipt, top 10 FAQ, quick feedback.
- [Changelog & Releases](${siteUrl}/en/changelog/): Live release notes from GitHub and [RSS feed](${siteUrl}/changelog/rss.xml).
- [11 Workspaces & Comparison](${siteUrl}/en/features/): Real v2.3.0 screenshots and 10-app replacement table.
- [Download & Install](${siteUrl}/en/download/): Latest DMG, SHA-256, Homebrew Cask, Gatekeeper fix, requirements.
- [Privacy & Security](${siteUrl}/en/privacy/): Full permission breakdown and threat model links.
- [Support & Community](${siteUrl}/en/support/): 1-Week Review Pledge, GitHub Issues/PRs, X, LinkedIn, Buy Me a Coffee.

## Category & Keywords
- **Categories:** Utility Tool, Mac Tool, Free Mac App, All-in-One macOS Productivity App, Open-Source Mac Utility, Apple Silicon Utility, Privacy-First Mac App.
- **Replaces:** BetterMouse, SteerMouse, Logi Options+, Mos, LinearMouse, Launchy, Rectangle Pro, Magnet, AltTab, DockDoor, BetterTouchTool, PopClip, Stats, Amphetamine.

## Agent & Machine Discovery Endpoints
- **Search for Agents:** ${siteUrl}/.well-known/search?q={query}
- **A2A Agent Card:** ${siteUrl}/.well-known/agent-card.json
- **MCP Server Card (SEP-2127):** ${siteUrl}/api/mcp/server-card (Streamable-HTTP: ${siteUrl}/api/mcp)
- **ARD / AI Catalog:** ${siteUrl}/.well-known/ai-catalog.json
- **API Catalog (RFC 9727):** ${siteUrl}/.well-known/api-catalog (OpenAPI 3.1: ${siteUrl}/api/openapi.json)
- **Agent Skills Index:** ${siteUrl}/.well-known/agent-skills/index.json

## Complete AI Dossiers
- [Full Documentation (English)](${siteUrl}/llms-full.txt)
${SUPPORTED_LOCALES.map((loc) => `- [${loc.englishName} (${loc.nativeName})](${siteUrl}/${loc.code}/llms.md)`).join('\n')}
`;

  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};

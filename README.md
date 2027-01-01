# SideClick Website

Official website for **[SideClick](https://github.com/koraymers/SideClick)** — All-in-One, Privacy-First Native macOS Productivity Suite.

Built with **Astro (static)**, **React 19 Islands**, **Tailwind CSS v4**, **Motion**, **Lucide React**, and **Cloudflare Pages + Pages Functions** (`https://sideclick.pages.dev` — 100% free tier, unlimited static bandwidth, zero Firebase, zero cookies).

## Features

- **Design System:** Light & Dark Dual Hero, Studio Violet (`#6D4AFF` / `#8B6EFF`) palette blended with tactile cream mechanical keycaps, marching-ants bezier connectors, and serrated glassmorphic release receipt. Native browser cursor preserved everywhere.
- **Swappable Typography:** Fonts are centralized in [`src/styles/fonts.css`](src/styles/fonts.css) via `--font-sans`, `--font-serif`, and `--font-mono`.
- **8-Language Centralized i18n:** `en`, `tr`, `es`, `zh-hans`, `de`, `fr`, `it`, `ru` with automatic cookie + `Accept-Language` redirection via Cloudflare Pages Functions (`functions/index.ts`, `functions/features.ts`, `functions/download.ts`, `functions/privacy.ts`, `functions/support.ts`).
- **Auto-Download Latest Release:** `/api/download` (`functions/api/download.ts`) redirects straight to the newest `.dmg` on `koraymers/SideClick` GitHub Releases (Edge-cached via `/api/release` and `/api/releases`).
- **SEO & AI Visibility (GEO/AEO):** Pre-rendered HTML, `hreflang` + `x-default`, `SoftwareApplication` / `FAQPage` / `HowTo` / `WebSite` / `BreadcrumbList` JSON-LD, `/sitemap.xml`, AI-friendly `/robots.txt`, `/llms.txt`, `/llms-full.txt`, and `/{locale}/llms.md`.
- **Privacy & Support:** Cookie-free Cloudflare Web Analytics, database-free Quick Feedback composer (pre-filled GitHub Issue, Email, or copy), Top 10 FAQ (including macOS 27+ `System & App Protection Override`, optional `Screen & System Audio Recording`, and Intel unsupported note), and 1-Week Review Pledge.

## Commands

```bash
npm install
npm run dev       # Local Astro dev server
npm run typecheck # TypeScript check
npm run build     # Build pure static site into ./dist
npm run preview   # Run ./dist + ./functions locally via wrangler pages dev
npm run deploy    # Build & deploy to Cloudflare Pages project "sideclick"
```

## Cloudflare Pages Setup

- **Project name:** `sideclick` (`https://sideclick.pages.dev`)
- **Build command:** `npm run build`
- **Build output directory:** `dist`
- **Functions directory:** `functions/`
- **Environment variables:** `NODE_VERSION=22`, `PUBLIC_SITE_URL=https://sideclick.pages.dev`, `PUBLIC_CF_WEB_ANALYTICS_TOKEN`

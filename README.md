# SideClick Website

Official website for **[SideClick](https://github.com/koraymers/SideClick)** — All-in-One, Privacy-First Native macOS Productivity Suite.

Built with **Astro**, **React 19 Islands**, **Tailwind CSS v4**, **Motion**, **Lucide React**, and **Cloudflare Workers + Workers Static Assets** (100% free tier, zero Firebase, zero cookies).

## Features

- **Design System:** Light & Dark Dual Hero, Studio Violet (`#6D4AFF` / `#8B6EFF`) palette blended with tactile cream mechanical keycaps, marching-ants bezier connectors, and serrated glassmorphic release receipt. Native browser cursor preserved everywhere.
- **Swappable Typography:** Fonts are centralized in [`src/styles/fonts.css`](src/styles/fonts.css) via `--font-sans`, `--font-serif`, and `--font-mono`.
- **8-Language Centralized i18n:** `en`, `tr`, `es`, `zh-hans`, `de`, `fr`, `it`, `ru` with automatic cookie + `Accept-Language` redirection on bare routes (`/`, `/features`, `/download`, `/privacy`, `/support`). Add new languages in `src/i18n/config.ts`, `src/i18n/locales/`, and `src/i18n/index.ts`.
- **Auto-Download Latest Release:** `/api/download` redirects straight to the newest `.dmg` on `koraymers/SideClick` GitHub Releases (Edge-cached via `/api/release` and `/api/releases`).
- **SEO & AI Visibility (GEO/AEO):** Pre-rendered HTML, `hreflang` + `x-default`, `SoftwareApplication` / `FAQPage` / `HowTo` / `WebSite` / `BreadcrumbList` JSON-LD, `/sitemap.xml`, AI-friendly `/robots.txt`, `/llms.txt`, `/llms-full.txt`, and `/{locale}/llms.md`.
- **Privacy & Support:** Database-free Quick Feedback composer (pre-filled GitHub Issue, Email, or copy), Top 10 FAQ (including macOS 27+ `System & App Protection Override`, optional `Screen & System Audio Recording`, and Intel unsupported note), and 1-Week Review Pledge.

## Commands

```bash
npm install
npm run dev       # Local development server
npm run typecheck # TypeScript check
npm run build     # Build static assets + Cloudflare Worker bundle
npm run preview   # Preview built site locally
npm run deploy    # Build & deploy to Cloudflare Workers via cf CLI
```

## Deployment (Free Cloudflare Workers Plan)

### Option 1: `cf` CLI
```bash
export CLOUDFLARE_API_TOKEN="your_token_with_workers_scripts_edit"
npm run deploy
```

### Option 2: Cloudflare Workers Builds (GitHub Auto-Deploy)
Connect this repository in Cloudflare Dashboard → **Workers & Pages** → **Create** → **Import a repository**:
- **Build command:** `npm run build`
- **Deploy command:** `npx cf deploy`

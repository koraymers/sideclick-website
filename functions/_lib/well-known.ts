const BASE_SITE_URL = 'https://sideclick.pages.dev';

function resolveOrigin(request: Request): string {
  const origin = new URL(request.url).origin || BASE_SITE_URL;
  return origin.includes('127.0.0.1') || origin.includes('localhost') ? BASE_SITE_URL : origin;
}

interface SearchDoc {
  title: string;
  path: string;
  snippet: string;
  keywords: string;
}

const SEARCH_CORPUS: readonly SearchDoc[] = [
  {
    title: 'SideClick — Free All-in-One Mac Utility Tool (Home)',
    path: '/en/',
    snippet:
      'Replace ten separate Mac utilities with one fast, 100% local Swift 6 app: Mouse Remapper, 120 Hz Smooth Scroll, App Wheel, Window Manager, Cmd+Tab, Dock Preview, Text Bar & System Tools. Free & MIT open source for Apple Silicon.',
    keywords: 'home overview utility tool mac tool free mac app all in one productivity suite swift 6 apple silicon',
  },
  {
    title: '11 Workspaces & App Replacement Comparison',
    path: '/en/features',
    snippet:
      'Explore all 11 native SideClick workspaces with real v2.3.0 screenshots and see how one open-source app replaces BetterMouse, SteerMouse, Mos, LinearMouse, Rectangle Pro, Magnet, AltTab, DockDoor, BetterTouchTool, and PopClip.',
    keywords: 'features workspaces comparison bettermouse mos linearmouse rectangle magnet alttab dockdoor popclip stats amphetamine',
  },
  {
    title: 'Workspace 01: Buttons (Mouse Remapper & Per-App Profiles)',
    path: '/en/features#buttons',
    snippet:
      'Zero-TCC IOHID hardware detection for external mice (M3–M31), independent Single / Double / Hold click slots, 50+ built-in actions, and automatic per-app profiles for Figma, Chrome, Spotify, Xcode, and more.',
    keywords: 'buttons mouse remapper m3 m4 m5 logitech mx master gaming mouse per-app profile figma chrome spotify zero-tcc',
  },
  {
    title: 'Workspace 02: Point & Scroll (120 Hz Smooth Scroll)',
    path: '/en/features#scroll',
    snippet:
      '120 Hz ProMotion smooth scrolling for external USB and Bluetooth mice (iPhone Feel, Balanced, Trackpad Smooth, Sniper 30–70%) while MacBook Trackpad and Apple Magic Mouse keep native inertia and direction.',
    keywords: 'scroll smooth scroll 120hz promotion sniper trackpad magic mouse external mouse wheel mos linearmouse',
  },
  {
    title: 'Workspace 03: App Wheel (Radial Launcher)',
    path: '/en/features#wheel',
    snippet:
      'Frosted-glass radial launcher triggered by Hold Fn, double-Fn, hotkey, or Middle Click with up to 2-level nested sub-wheels and optional RAM-only Running Apps, Clipboard, and Downloads rings.',
    keywords: 'app wheel radial launcher pie menu fn middle click clipboard downloads launchy',
  },
  {
    title: 'Workspace 04: Window Manager (Drag-to-Snap & Layouts)',
    path: '/en/features#windows',
    snippet:
      'Starts OFF by default with zero hijacked shortcuts. 11 compound drag-to-snap zones with cutout preview, Halves, Thirds, Todo Lane, and 1-click Standard (⌃⌥) and Classic (⌥⌘) keyboard presets.',
    keywords: 'window manager snap tiling halves thirds todo lane drag-to-snap rectangle magnet bettersnaptool',
  },
  {
    title: 'Workspace 05 & 06: Cmd+Tab Switcher & Dock Preview',
    path: '/en/features#cmdtab',
    snippet:
      '5 modern Cmd+Tab switcher layouts (Thumbnails, Stage, List + Preview, Icons, Titles) with Pinyin/Turkish fuzzy search, plus live Dock hover previews, Folder Pop, Media controls, and Calendar Agenda.',
    keywords: 'cmd+tab switcher alttab stage thumbnails fuzzy search dock preview dockdoor hyperdock calendar media',
  },
  {
    title: 'Workspace 07 & 08: Automations (Gestures & Macros) & Focus & Shield',
    path: '/en/features#automations',
    snippet:
      '4/8-way directional mouse gestures with Compass HUD, Auto-Scroll, up to 50-step async macros with <=50ms Esc abort, Hover-to-Focus, Menu Bar Hover Reveal, and opt-in Protection Indicator Shield.',
    keywords: 'automations gestures macros compass hud esc abort hover focus menu bar bartender autoraise bettertouchtool',
  },
  {
    title: 'Workspace 09 & 10: Text Bar & System Tools',
    path: '/en/features#textbar',
    snippet:
      'Liquid Glass contextual floating bar for selected text (Color Preview, Units, Currency, Spelling, Word Count; AI strictly OFF by default) plus live CPU/RAM/Disk telemetry, Keep Awake, Hide Dock, Mirror, Flashlight, and safe cache cleanup.',
    keywords: 'text bar popclip color preview currency unit converter system tools keep awake amphetamine hide dock flashlight mirror cleanup',
  },
  {
    title: 'Download SideClick — DMG, Homebrew Cask, SHA-256 & Gatekeeper Fix',
    path: '/en/download',
    snippet:
      'Download latest SideClick Apple Silicon DMG directly via /api/download or install via Homebrew: `brew install --cask --no-quarantine koraymers/tap/sideclick`. One-time Gatekeeper command: `xattr -dr com.apple.quarantine "/Applications/SideClick.app"`. macOS 13.0+ Apple Silicon only (Intel NOT supported).',
    keywords: 'download dmg homebrew brew cask sha256 gatekeeper quarantine xattr apple silicon intel compatibility changelog release',
  },
  {
    title: 'Privacy, Security & macOS 27 Permissions Architecture',
    path: '/en/privacy',
    snippet:
      '100% local processing, zero telemetry, zero accounts, zero background AI. Explains macOS 27 System & App Protection Override (never accesses/logs Photos; all-or-nothing OS gate; 100% open source) and optional Screen & System Audio Recording.',
    keywords: 'privacy security permissions macos 27 system app protection override photos screen audio recording accessibility audit threat model',
  },
  {
    title: 'Support, Top 10 FAQ & 1-Week Review Pledge',
    path: '/en/support',
    snippet:
      'Answers to the top 10 questions about free MIT license, Gatekeeper, Apple Silicon vs Intel, permissions, Trackpad isolation, Logitech mice, and uninstalling. Every GitHub issue and PR is reviewed within 1 week.',
    keywords: 'support faq help questions github issues pull requests feedback uninstall pause global pause',
  },
  {
    title: 'SideClick Agent APIs, MCP Server & Agent Skills',
    path: '/api/openapi.json',
    snippet:
      'Machine-readable endpoints: OpenAPI 3.1 (/api/openapi.json), API Catalog (/.well-known/api-catalog), ARD AI Catalog (/.well-known/ai-catalog.json), MCP Streamable-HTTP (/api/mcp & /api/mcp/server-card), A2A Agent Card (/.well-known/agent-card.json), and Agent Skills (/.well-known/agent-skills/index.json).',
    keywords: 'api openapi mcp server card a2a agent card skills llms.txt json rpc endpoints',
  },
];

function scoreDoc(doc: SearchDoc, terms: string[]): number {
  const titleL = doc.title.toLowerCase();
  const snipL = doc.snippet.toLowerCase();
  const kwL = doc.keywords.toLowerCase();
  let score = 0;
  for (const term of terms) {
    if (titleL.includes(term)) score += 6;
    if (kwL.includes(term)) score += 4;
    if (snipL.includes(term)) score += 2;
  }
  return score;
}

export function handleWellKnownRoute(request: Request): Response | null {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method.toUpperCase();

  if (
    path !== '/.well-known/api-catalog' &&
    path !== '/.well-known/ai-catalog.json' &&
    path !== '/.well-known/ard.json' &&
    path !== '/.well-known/agent-card.json' &&
    path !== '/.well-known/search'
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

  /* ---------- Search for Agents (GET /.well-known/search?q={query}) ---------- */
  if (path === '/.well-known/search') {
    const rawQuery = (url.searchParams.get('q') || '').trim().slice(0, 200);
    const terms = rawQuery
      .toLowerCase()
      .split(/[\s,+/]+/)
      .filter((t) => t.length >= 2);

    const ranked =
      terms.length === 0
        ? SEARCH_CORPUS.slice(0, 8)
        : SEARCH_CORPUS.map((doc) => ({ doc, score: scoreDoc(doc, terms) }))
            .filter((item) => item.score > 0)
            .sort((a, b) => b.score - a.score)
            .slice(0, 8)
            .map((item) => item.doc);

    const heading = rawQuery ? `# Search results for "${rawQuery}"` : '# Search results';
    const lines: string[] = [
      heading,
      '',
      `> Site: ${origin} · SideClick — Free All-in-One macOS Utility Tool (Apple Silicon, MIT Open Source)`,
      `> Matches: ${ranked.length}`,
      '',
    ];

    if (ranked.length === 0) {
      lines.push(
        `No exact matches found for "${rawQuery}". Browse the full documentation at ${origin}/llms-full.txt or explore all 11 workspaces at ${origin}/en/features.`
      );
    } else {
      for (const doc of ranked) {
        lines.push(`## [${doc.title}](${origin}${doc.path})`, '', doc.snippet, '');
      }
    }

    const md = lines.join('\n');
    return new Response(method === 'HEAD' ? null : md, {
      status: 200,
      headers: {
        'Content-Type': 'text/markdown; charset=utf-8',
        'Accept-Query': 'q',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'public, max-age=300',
      },
    });
  }

  /* ---------- A2A Agent Card (/.well-known/agent-card.json) ---------- */
  if (path === '/.well-known/agent-card.json') {
    const agentCard = {
      name: 'SideClick Assistant Agent',
      description:
        'Official A2A agent for SideClick — the free, open-source, 100% local all-in-one macOS utility tool for Apple Silicon.',
      version: '2.3.0',
      provider: {
        organization: 'Koray Mersinli',
        url: origin,
      },
      documentationUrl: `${origin}/llms-full.txt`,
      supportedInterfaces: [
        {
          url: `${origin}/api/a2a`,
          protocolBinding: 'JSONRPC',
          protocolVersion: '1.0',
        },
      ],
      capabilities: {
        streaming: false,
        pushNotifications: false,
        stateTransitionHistory: false,
      },
      defaultInputModes: ['text/plain', 'application/json'],
      defaultOutputModes: ['text/plain', 'text/markdown', 'application/json'],
      skills: [
        {
          id: 'release-lookup',
          name: 'Latest Release & Download Info',
          description:
            'Look up the latest SideClick macOS release version, direct DMG URL, SHA-256 checksum, Homebrew Cask command, and Gatekeeper fix.',
          tags: ['macos', 'download', 'homebrew', 'release', 'free-mac-app'],
          examples: [
            'What is the latest SideClick DMG version and Homebrew install command?',
            'How do I clear the Gatekeeper warning for SideClick on Apple Silicon?',
          ],
        },
        {
          id: 'workspace-advisor',
          name: '11 macOS Workspaces & App Replacement Advisor',
          description:
            'Explain SideClick’s 11 native Swift 6 workspaces (Buttons, 120 Hz Scroll, App Wheel, Window Manager, Cmd+Tab, Dock Preview, Automations, Focus & Shield, Text Bar, System Tools, Settings) and which paid Mac tools it replaces.',
          tags: ['utility-tool', 'mac-tool', 'all-in-one', 'mouse-remapper', 'window-manager'],
          examples: [
            'Which Mac utilities does SideClick replace?',
            'Does SideClick support per-app mouse remapping and 120 Hz smooth scrolling?',
          ],
        },
        {
          id: 'privacy-permissions',
          name: 'Privacy & macOS Permissions Explainer',
          description:
            'Answer questions about SideClick’s zero-telemetry local-first design, macOS 27 System & App Protection Override, and optional Screen & System Audio Recording permission.',
          tags: ['privacy', 'security', 'macos-permissions', 'open-source', 'mit'],
          examples: [
            'Why does SideClick ask for System & App Protection Override on macOS 27?',
            'Does SideClick send telemetry or run background AI?',
          ],
        },
      ],
    };

    return new Response(method === 'HEAD' ? null : JSON.stringify(agentCard, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'public, max-age=3600',
      },
    });
  }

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
        'Free all-in-one, privacy-first native macOS utility tool (Swift 6, Apple Silicon, MIT open source).',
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
        identifier: 'urn:air:sideclick.pages.dev:a2a:assistant',
        displayName: 'SideClick A2A Assistant Agent',
        type: 'application/json',
        url: `${origin}/.well-known/agent-card.json`,
        representativeQueries: [
          'Ask SideClick agent about macOS 27 permissions and local privacy',
          'Get SideClick Apple Silicon installation steps and workspace details',
          'Compare SideClick against BetterMouse, Mos, Rectangle, AltTab, and PopClip',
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

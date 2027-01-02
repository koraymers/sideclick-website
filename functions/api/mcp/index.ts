import { fetchLatestRelease } from '../../_lib/github';
import type { PagesHandler } from '../../_lib/types';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, MCP-Protocol-Version, Mcp-Session-Id',
};

const WORKSPACES_SUMMARY = [
  { number: '01', id: 'buttons', name: 'Buttons', replaces: 'BetterMouse, SteerMouse, Logi Options+', summary: 'Zero-TCC mouse button remapping (M3–M31) with Single, Double, Hold slots and per-app profiles.' },
  { number: '02', id: 'scroll', name: 'Point & Scroll', replaces: 'Mos, LinearMouse, Smooze Pro', summary: '120 Hz ProMotion smooth scrolling for external mice while Trackpad and Magic Mouse stay native.' },
  { number: '03', id: 'wheel', name: 'App Wheel', replaces: 'Launchy, Pie Menu launchers', summary: 'Frosted-glass radial launcher with nested sub-wheels and RAM-only dynamic rings.' },
  { number: '04', id: 'windows', name: 'Window Manager', replaces: 'Rectangle Pro, Magnet', summary: 'Default-off keyboard snapping, 11 drag-to-snap zones, halves/thirds/Todo lane.' },
  { number: '05', id: 'cmdtab', name: 'Cmd+Tab', replaces: 'AltTab, Witch, Contexts', summary: '5 modern switcher layouts with fuzzy search and optional browser tabs.' },
  { number: '06', id: 'preview', name: 'Preview', replaces: 'DockDoor, HyperDock', summary: 'Live Dock window previews, Folder Pop, Media & Calendar Agenda widgets.' },
  { number: '07', id: 'automations', name: 'Automations', replaces: 'BetterTouchTool macros & gestures', summary: '4/8-way directional mouse gestures, Compass HUD, and 50-step async macros with <=50ms Esc abort.' },
  { number: '08', id: 'focus', name: 'Focus & Shield', replaces: 'AutoRaise, Bartender helpers', summary: 'Hover-to-Focus, Menu Bar Hover Reveal, and opt-in Protection Indicator Shield.' },
  { number: '09', id: 'textbar', name: 'Text Bar', replaces: 'PopClip + extensions', summary: 'Liquid Glass floating text selection bar with local color/unit/currency/word actions (AI strictly OFF by default).' },
  { number: '10', id: 'system', name: 'System Tools', replaces: 'Stats, Amphetamine, Clean utilities', summary: 'Live CPU/RAM/Disk telemetry, Keep Awake, Hide Dock, Mirror, Flashlight, safe cache cleanup.' },
  { number: '11', id: 'settings', name: 'Settings', replaces: 'Scattered preference tools', summary: '8 languages, 8 accents, Global Pause (⌃⌥⌘P), and consent-resetting .sideclick.json backups.' },
];

const TOOLS = [
  {
    name: 'get_latest_release',
    description: 'Fetch the latest SideClick macOS (Apple Silicon) release version, DMG URL, size, and SHA-256 checksum.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'list_workspaces',
    description: 'List SideClick macOS workspaces, optionally filtered by keyword.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Optional keyword to filter workspaces (e.g. scroll, window, text).' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'get_install_instructions',
    description: 'Get Homebrew Cask, direct DMG, and first-launch Gatekeeper instructions plus macOS compatibility facts.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
];

function jsonRpc(id: unknown, result: unknown): Response {
  return new Response(JSON.stringify({ jsonrpc: '2.0', id, result }), {
    status: 200,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS_HEADERS },
  });
}

function jsonRpcError(id: unknown, code: number, message: string, status = 200): Response {
  return new Response(JSON.stringify({ jsonrpc: '2.0', id, error: { code, message } }), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS_HEADERS },
  });
}

export const onRequest: PagesHandler = async ({ request, waitUntil }) => {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  if (request.method === 'GET' || request.method === 'HEAD') {
    const info = JSON.stringify({
      name: 'dev.pages.sideclick/mcp',
      protocol: 'mcp-streamable-http',
      serverCard: 'https://sideclick.pages.dev/api/mcp/server-card',
      methods: ['POST (JSON-RPC 2.0)'],
    });
    return new Response(request.method === 'HEAD' ? null : info, {
      status: 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS_HEADERS },
    });
  }

  if (request.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405, headers: CORS_HEADERS });
  }

  let body: { jsonrpc?: string; id?: unknown; method?: string; params?: Record<string, unknown> };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return jsonRpcError(null, -32700, 'Parse error', 400);
  }

  const id = body.id ?? null;
  const method = body.method || '';

  if (method === 'notifications/initialized') {
    return new Response(null, { status: 202, headers: CORS_HEADERS });
  }

  if (method === 'ping') {
    return jsonRpc(id, {});
  }

  if (method === 'initialize') {
    return jsonRpc(id, {
      protocolVersion: '2025-03-26',
      capabilities: { tools: {} },
      serverInfo: {
        name: 'dev.pages.sideclick/mcp',
        version: '2.3.0',
      },
    });
  }

  if (method === 'tools/list') {
    return jsonRpc(id, { tools: TOOLS });
  }

  if (method === 'tools/call') {
    const toolName = String(body.params?.name || '');
    const args = (body.params?.arguments as Record<string, unknown>) || {};

    if (toolName === 'get_latest_release') {
      const release = await fetchLatestRelease((p) => waitUntil(p));
      return jsonRpc(id, {
        content: [{ type: 'text', text: JSON.stringify(release, null, 2) }],
      });
    }

    if (toolName === 'list_workspaces') {
      const q = String(args.query || '').trim().toLowerCase();
      const items = q
        ? WORKSPACES_SUMMARY.filter(
            (w) =>
              w.name.toLowerCase().includes(q) ||
              w.summary.toLowerCase().includes(q) ||
              w.replaces.toLowerCase().includes(q)
          )
        : WORKSPACES_SUMMARY;
      return jsonRpc(id, {
        content: [{ type: 'text', text: JSON.stringify(items, null, 2) }],
      });
    }

    if (toolName === 'get_install_instructions') {
      return jsonRpc(id, {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                requirements: 'macOS 13.0+ (Ventura) on Apple Silicon (M1/M2/M3/M4 arm64). Intel Macs are NOT supported.',
                price: '100% Free (MIT License)',
                directDmg: 'https://sideclick.pages.dev/api/download',
                homebrewInstall: 'brew install --cask --no-quarantine koraymers/tap/sideclick',
                homebrewUpgrade: 'brew upgrade --cask sideclick',
                gatekeeperFix: 'xattr -dr com.apple.quarantine "/Applications/SideClick.app"',
              },
              null,
              2
            ),
          },
        ],
      });
    }

    return jsonRpcError(id, -32602, `Unknown tool: ${toolName}`);
  }

  return jsonRpcError(id, -32601, `Method not found: ${method}`);
};

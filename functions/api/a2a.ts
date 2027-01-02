import { fetchLatestRelease } from '../_lib/github';
import type { PagesHandler } from '../_lib/types';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Authorization',
};

function rpcResult(id: unknown, result: unknown): Response {
  return new Response(JSON.stringify({ jsonrpc: '2.0', id, result }), {
    status: 200,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS_HEADERS },
  });
}

function rpcError(id: unknown, code: number, message: string, status = 200): Response {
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
      protocol: 'a2a',
      protocolVersion: '1.0',
      agentCard: 'https://sideclick.pages.dev/.well-known/agent-card.json',
      transport: 'JSONRPC',
    });
    return new Response(request.method === 'HEAD' ? null : info, {
      status: 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS_HEADERS },
    });
  }

  if (request.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405, headers: CORS_HEADERS });
  }

  let body: {
    jsonrpc?: string;
    id?: unknown;
    method?: string;
    params?: {
      message?: {
        parts?: Array<{ text?: string; kind?: string }>;
      };
    };
  };

  try {
    body = (await request.json()) as typeof body;
  } catch {
    return rpcError(null, -32700, 'Parse error', 400);
  }

  const id = body.id ?? null;
  const method = body.method || '';

  if (method === 'message/send' || method === 'tasks/send') {
    const userText = (body.params?.message?.parts || [])
      .map((p) => p.text || '')
      .join(' ')
      .trim()
      .toLowerCase();

    const release = await fetchLatestRelease((p) => waitUntil(p));

    let answer = `SideClick (${release.tagName}) is a 100% free, MIT open-source all-in-one macOS utility tool for Apple Silicon (macOS 13.0+ Ventura; Intel Macs are not supported). Download latest DMG: https://sideclick.pages.dev/api/download or install via Homebrew: \`brew install --cask --no-quarantine koraymers/tap/sideclick\`. Full docs: https://sideclick.pages.dev/llms-full.txt`;

    if (/privacy|permission|photo|override|macos 27|screen|audio|telemetry/.test(userText)) {
      answer =
        'SideClick runs 100% locally with zero telemetry, zero accounts, and zero background AI. On macOS 27+, System & App Protection Override is an all-or-nothing OS security gate requested once for local input/window features — SideClick NEVER accesses, reads, or logs Photos or personal files, and the full codebase is open source on GitHub. Screen & System Audio Recording is strictly optional for live window thumbnails.';
    } else if (/install|brew|homebrew|gatekeeper|quarantine|dmg|sha/.test(userText)) {
      answer = `Latest release: ${release.tagName} (${release.dmgName}). Direct DMG: https://sideclick.pages.dev/api/download | Homebrew Cask: \`brew install --cask --no-quarantine koraymers/tap/sideclick\` | First-launch Gatekeeper fix: \`xattr -dr com.apple.quarantine "/Applications/SideClick.app"\`.`;
    } else if (/workspace|feature|replace|scroll|window|mouse|button|text bar|wheel/.test(userText)) {
      answer =
        'SideClick unifies 11 native macOS workspaces: 01 Buttons (M3–M31 + per-app profiles), 02 Point & Scroll (120 Hz external mouse smooth scroll), 03 App Wheel, 04 Window Manager, 05 Cmd+Tab (5 layouts), 06 Dock Preview, 07 Automations (gestures & 50-step macros), 08 Focus & Shield, 09 Text Bar (local selection actions), 10 System Tools, and 11 Settings. Replaces BetterMouse, Mos, Rectangle Pro, AltTab, DockDoor, PopClip, and more.';
    }

    return rpcResult(id, {
      kind: 'message',
      role: 'agent',
      messageId: crypto.randomUUID(),
      parts: [{ kind: 'text', text: answer }],
    });
  }

  return rpcError(id, -32601, `Method not found: ${method}`);
};

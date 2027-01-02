import type { PagesHandler } from '../../_lib/types';

export const onRequest: PagesHandler = async ({ request }) => {
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
      },
    });
  }

  const origin = new URL(request.url).origin || 'https://sideclick.pages.dev';
  const baseOrigin = origin.includes('127.0.0.1') || origin.includes('localhost')
    ? 'https://sideclick.pages.dev'
    : origin;

  const card = {
    $schema: 'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json',
    name: 'dev.pages.sideclick/mcp',
    title: 'SideClick macOS Suite MCP',
    version: '2.3.0',
    description: 'Query SideClick macOS releases, 11 workspaces, install commands, and privacy docs.',
    websiteUrl: baseOrigin,
    repository: {
      url: 'https://github.com/koraymers/SideClick',
      source: 'github',
    },
    remotes: [
      {
        type: 'streamable-http',
        url: `${baseOrigin}/api/mcp`,
      },
    ],
  };

  return new Response(request.method === 'HEAD' ? null : JSON.stringify(card, null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/mcp-server-card+json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};

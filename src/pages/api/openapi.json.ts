import type { APIRoute } from 'astro';

export const prerender = true;

export const GET: APIRoute = ({ site }) => {
  const siteUrl = (site?.toString() || 'https://sideclick.pages.dev').replace(/\/+$/, '');

  const spec = {
    openapi: '3.1.0',
    info: {
      title: 'SideClick Public Releases & Agent API',
      version: '2.3.0',
      summary: 'Public metadata, download redirect, health, and MCP endpoints for SideClick for macOS.',
      description:
        'Open-source, privacy-first API for querying the latest SideClick macOS (Apple Silicon) GitHub release, downloading the DMG installer, checking service health, and connecting via Streamable-HTTP MCP.',
      license: {
        name: 'MIT',
        url: 'https://github.com/koraymers/SideClick/blob/main/LICENSE',
      },
    },
    servers: [
      {
        url: siteUrl,
        description: 'Production Cloudflare Pages edge',
      },
    ],
    paths: {
      '/api/health': {
        get: {
          operationId: 'getHealth',
          summary: 'Service health check',
          responses: {
            '200': {
              description: 'Service is healthy',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      status: { type: 'string', example: 'ok' },
                      service: { type: 'string', example: 'sideclick-website' },
                      version: { type: 'string', example: '2.3.0' },
                      timestamp: { type: 'string', format: 'date-time' },
                    },
                    required: ['status', 'service', 'version'],
                  },
                },
              },
            },
          },
        },
      },
      '/api/release': {
        get: {
          operationId: 'getLatestRelease',
          summary: 'Get latest SideClick macOS release metadata and SHA-256 checksum',
          responses: {
            '200': {
              description: 'Latest release metadata',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      tagName: { type: 'string', example: 'v2.3.0' },
                      version: { type: 'string', example: '2.3.0' },
                      dmgName: { type: 'string', example: 'SideClick-2.3.0.dmg' },
                      dmgUrl: { type: 'string', format: 'uri' },
                      dmgSizeBytes: { type: 'integer' },
                      sha256: { type: ['string', 'null'] },
                      sha256Url: { type: ['string', 'null'], format: 'uri' },
                      publishedAt: { type: 'string', format: 'date-time' },
                      htmlUrl: { type: 'string', format: 'uri' },
                    },
                  },
                },
              },
            },
          },
        },
      },
      '/api/releases': {
        get: {
          operationId: 'listReleases',
          summary: 'List recent SideClick macOS releases from GitHub',
          responses: {
            '200': {
              description: 'Array of recent release summaries',
              content: {
                'application/json': {
                  schema: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        tagName: { type: 'string' },
                        name: { type: 'string' },
                        publishedAt: { type: 'string', format: 'date-time' },
                        htmlUrl: { type: 'string', format: 'uri' },
                        body: { type: 'string' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      '/api/download': {
        get: {
          operationId: 'downloadLatestDmg',
          summary: 'Redirect (302) directly to the latest SideClick Apple Silicon DMG asset',
          responses: {
            '302': {
              description: 'Redirect to GitHub Releases DMG download URL',
            },
          },
        },
      },
      '/api/mcp': {
        post: {
          operationId: 'mcpRpc',
          summary: 'Streamable-HTTP Model Context Protocol (MCP) JSON-RPC 2.0 endpoint',
          responses: {
            '200': {
              description: 'JSON-RPC 2.0 response',
              content: {
                'application/json': {
                  schema: { type: 'object' },
                },
              },
            },
          },
        },
      },
      '/api/mcp/server-card': {
        get: {
          operationId: 'getMcpServerCard',
          summary: 'SEP-2127 MCP Server Card metadata document',
          responses: {
            '200': {
              description: 'MCP Server Card JSON',
              content: {
                'application/mcp-server-card+json': {
                  schema: { type: 'object' },
                },
              },
            },
          },
        },
      },
    },
  };

  return new Response(JSON.stringify(spec, null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/openapi+json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
    },
  });
};

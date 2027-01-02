import {
  SUPPORTED_LOCALES,
  getLocalizedPath,
  type LocaleCode,
  type SiteRoute,
} from '../i18n/config';
import { FALLBACK_RELEASE, SITE_BRAND } from './constants';

interface JsonSchema {
  type: string;
  properties?: Record<string, unknown>;
  required?: string[];
  additionalProperties?: boolean;
}

interface ToolAnnotations {
  readOnlyHint?: boolean;
  idempotentHint?: boolean;
  destructiveHint?: boolean;
  openWorldHint?: boolean;
}

interface SideClickWebMcpTool {
  name: string;
  title: string;
  description: string;
  inputSchema: JsonSchema;
  outputSchema: JsonSchema;
  annotations: ToolAnnotations;
  execute: (args: Record<string, unknown>) => Promise<Record<string, unknown>>;
}

interface WindowToolManager {
  registerTool: (
    tool: {
      name: string;
      naturalLanguageProperties: {
        title: string;
        description: string;
        inputSchema: JsonSchema;
        outputSchema?: JsonSchema;
        annotations?: ToolAnnotations;
      };
      execute: (args: Record<string, unknown>) => Promise<unknown>;
    },
    options?: { signal?: AbortSignal }
  ) => Promise<void> | void;
}

interface DocumentModelContext {
  registerTool: (
    tool: {
      name: string;
      title?: string;
      description: string;
      inputSchema: JsonSchema;
      outputSchema?: JsonSchema;
      annotations?: ToolAnnotations;
      execute: (args: Record<string, unknown>) => Promise<unknown>;
    },
    options?: { signal?: AbortSignal }
  ) => Promise<void> | void;
}

const VALID_LOCALES = new Set<string>(SUPPORTED_LOCALES.map((l) => l.code));
const VALID_ROUTES = new Set<string>(['', 'features', 'download', 'privacy', 'support']);

function buildTools(currentLocale: LocaleCode): SideClickWebMcpTool[] {
  return [
    {
      name: 'get_latest_sideclick_release',
      title: 'Get Latest SideClick Release',
      description:
        'Fetch the latest SideClick macOS (Apple Silicon) release version, DMG download URL, file size, and SHA-256 checksum.',
      inputSchema: {
        type: 'object',
        properties: {},
        additionalProperties: false,
      },
      outputSchema: {
        type: 'object',
        properties: {
          tagName: { type: 'string' },
          version: { type: 'string' },
          dmgName: { type: 'string' },
          dmgUrl: { type: 'string' },
          dmgSizeBytes: { type: 'number' },
          sha256: { type: ['string', 'null'] },
          directDownloadEndpoint: { type: 'string' },
        },
        required: ['tagName', 'dmgName', 'dmgUrl'],
      },
      annotations: {
        readOnlyHint: true,
        idempotentHint: true,
        destructiveHint: false,
      },
      execute: async () => {
        try {
          const res = await fetch('/api/release');
          if (res.ok) {
            const data = (await res.json()) as Record<string, unknown>;
            return {
              ...data,
              directDownloadEndpoint: `${window.location.origin}/api/download`,
            };
          }
        } catch {
          // fallback below
        }
        return {
          ...FALLBACK_RELEASE,
          directDownloadEndpoint: `${window.location.origin}/api/download`,
        };
      },
    },
    {
      name: 'get_sideclick_install_commands',
      title: 'Get SideClick Install Commands',
      description:
        'Return Homebrew Cask install/upgrade commands, first-launch Gatekeeper command, direct DMG URL, and Apple Silicon compatibility requirements.',
      inputSchema: {
        type: 'object',
        properties: {},
        additionalProperties: false,
      },
      outputSchema: {
        type: 'object',
        properties: {
          homebrewInstall: { type: 'string' },
          homebrewUpgrade: { type: 'string' },
          gatekeeperFix: { type: 'string' },
          directDmgUrl: { type: 'string' },
          requirements: { type: 'string' },
        },
        required: ['homebrewInstall', 'gatekeeperFix', 'directDmgUrl', 'requirements'],
      },
      annotations: {
        readOnlyHint: true,
        idempotentHint: true,
        destructiveHint: false,
      },
      execute: async () => ({
        homebrewInstall: SITE_BRAND.brewInstallCmd,
        homebrewUpgrade: SITE_BRAND.brewUpgradeCmd,
        gatekeeperFix: SITE_BRAND.gatekeeperCmd,
        directDmgUrl: `${window.location.origin}/api/download`,
        requirements:
          'macOS 13.0+ (Ventura) on Apple Silicon (M1/M2/M3/M4 arm64). Intel Macs (x86_64) are NOT supported.',
      }),
    },
    {
      name: 'navigate_sideclick_page',
      title: 'Navigate SideClick Page',
      description:
        'Navigate to a SideClick documentation page (home, features, download, privacy, support) in any of the 8 supported languages.',
      inputSchema: {
        type: 'object',
        properties: {
          page: {
            type: 'string',
            enum: ['home', 'features', 'download', 'privacy', 'support'],
            description: 'Destination page section.',
          },
          locale: {
            type: 'string',
            enum: ['en', 'tr', 'es', 'zh-hans', 'de', 'fr', 'it', 'ru'],
            description: 'Optional language code. Defaults to the active page locale.',
          },
        },
        required: ['page'],
        additionalProperties: false,
      },
      outputSchema: {
        type: 'object',
        properties: {
          url: { type: 'string' },
          navigated: { type: 'boolean' },
        },
        required: ['url', 'navigated'],
      },
      annotations: {
        readOnlyHint: false,
        idempotentHint: true,
        destructiveHint: false,
      },
      execute: async (args) => {
        const rawPage = String(args?.page || 'home').toLowerCase();
        const route: SiteRoute =
          rawPage === 'home'
            ? ''
            : VALID_ROUTES.has(rawPage)
              ? (rawPage as SiteRoute)
              : '';
        const rawLocale = String(args?.locale || currentLocale).toLowerCase();
        const targetLocale: LocaleCode = VALID_LOCALES.has(rawLocale)
          ? (rawLocale as LocaleCode)
          : currentLocale;
        const targetPath = getLocalizedPath(targetLocale, route);
        window.location.assign(targetPath);
        return { url: `${window.location.origin}${targetPath}`, navigated: true };
      },
    },
    {
      name: 'set_sideclick_theme',
      title: 'Set SideClick Theme',
      description: 'Switch the SideClick website color theme between light, dark, or system.',
      inputSchema: {
        type: 'object',
        properties: {
          mode: {
            type: 'string',
            enum: ['light', 'dark', 'system'],
            description: 'Desired color theme mode.',
          },
        },
        required: ['mode'],
        additionalProperties: false,
      },
      outputSchema: {
        type: 'object',
        properties: {
          mode: { type: 'string' },
          isDark: { type: 'boolean' },
        },
        required: ['mode', 'isDark'],
      },
      annotations: {
        readOnlyHint: false,
        idempotentHint: true,
        destructiveHint: false,
      },
      execute: async (args) => {
        const raw = String(args?.mode || 'light').toLowerCase();
        const mode = raw === 'dark' || raw === 'system' ? raw : 'light';
        const isDark =
          mode === 'dark' ||
          (mode === 'system' &&
            Boolean(window.matchMedia?.('(prefers-color-scheme: dark)').matches));
        document.documentElement.classList.toggle('dark', isDark);
        document.documentElement.dataset.themeMode = mode;
        document
          .querySelector('meta[name="theme-color"]')
          ?.setAttribute('content', isDark ? '#121216' : '#f7f7f9');
        try {
          localStorage.setItem('sideclick-theme-v2', mode);
        } catch {
          // ignore
        }
        window.dispatchEvent(
          new CustomEvent('sideclick-theme-change', { detail: isDark ? 'dark' : 'light' })
        );
        return { mode, isDark };
      },
    },
  ];
}

export function registerWebMcpTools(locale: LocaleCode): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  const win = window as Window & { toolManager?: WindowToolManager };
  const doc = document as Document & { modelContext?: DocumentModelContext };
  const nav = navigator as Navigator & { modelContext?: DocumentModelContext };

  const controller = new AbortController();
  const tools = buildTools(locale);

  const registerAll = async () => {
    for (const tool of tools) {
      try {
        if (win.toolManager && typeof win.toolManager.registerTool === 'function') {
          await win.toolManager.registerTool(
            {
              name: tool.name,
              naturalLanguageProperties: {
                title: tool.title,
                description: tool.description,
                inputSchema: tool.inputSchema,
                outputSchema: tool.outputSchema,
                annotations: tool.annotations,
              },
              execute: tool.execute,
            },
            { signal: controller.signal }
          );
        } else if (doc.modelContext && typeof doc.modelContext.registerTool === 'function') {
          await doc.modelContext.registerTool(
            {
              name: tool.name,
              title: tool.title,
              description: tool.description,
              inputSchema: tool.inputSchema,
              outputSchema: tool.outputSchema,
              annotations: tool.annotations,
              execute: tool.execute,
            },
            { signal: controller.signal }
          );
        } else if (nav.modelContext && typeof nav.modelContext.registerTool === 'function') {
          await nav.modelContext.registerTool(
            {
              name: tool.name,
              title: tool.title,
              description: tool.description,
              inputSchema: tool.inputSchema,
              outputSchema: tool.outputSchema,
              annotations: tool.annotations,
              execute: tool.execute,
            },
            { signal: controller.signal }
          );
        }
      } catch {
        // Ignore if browser rejects duplicate registration or lacks WebMCP support
      }
    }
  };

  void registerAll();

  return () => {
    controller.abort();
  };
}

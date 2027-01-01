import { defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'sideclick',
    compatibilityDate: '2026-12-31',
    compatibilityFlags: ['global_fetch_strictly_public'],
    assets: {
      htmlHandling: 'auto-trailing-slash',
      notFoundHandling: '404-page',
    },
    observability: {
      enabled: true,
      logs: { enabled: true },
      traces: { enabled: true, headSamplingRate: 0.1 },
      issues: { enabled: true },
    },
  },
});

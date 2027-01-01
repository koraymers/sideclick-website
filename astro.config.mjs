import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: process.env.PUBLIC_SITE_URL || 'https://sideclick.misuralo.workers.dev',
  output: 'static',
  session: false,
  adapter: cloudflare({
    imageService: 'passthrough',
  }),
  integrations: [react()],
  trailingSlash: 'ignore',
  vite: {
    plugins: [tailwindcss()],
  },
});

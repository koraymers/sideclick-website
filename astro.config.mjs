import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: process.env.PUBLIC_SITE_URL || 'https://sideclick.pages.dev',
  output: 'static',
  integrations: [react()],
  trailingSlash: 'ignore',
  vite: {
    plugins: [tailwindcss()],
  },
});

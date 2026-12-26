import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import vercel from '@astrojs/vercel';

const fallbackSite = 'https://burn.ditorifki.my.id';
const site = process.env.SITE_URL ?? fallbackSite;

export default defineConfig({
  site,
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [
    react(),
    sitemap({
      filter: (page) => !new URL(page).pathname.startsWith('/api/'),
    }),
  ],
  adapter: vercel(),
  output: 'server',
});

import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { web } from './src/config.mjs';
export default defineConfig({
  site: process.env.SITIO || web.url,
  base: process.env.BASE || '/',
  trailingSlash: 'always',
  integrations: web.visibleEnGoogle ? [sitemap({ filter: (p) => !p.includes('/404') })] : [],
  devToolbar: { enabled: false },
});

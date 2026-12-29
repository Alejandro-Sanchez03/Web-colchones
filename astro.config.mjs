// Configuración de Astro. El ajuste para ocultar la web a Google está en src/datos/sitio.json.
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readFileSync } from 'node:fs';

const sitio = JSON.parse(readFileSync(new URL('./src/datos/sitio.json', import.meta.url), 'utf8'));

export default defineConfig({
  site: process.env.URL_SITIO || sitio.urlPublica || 'http://127.0.0.1:4321',
  trailingSlash: 'always',
  integrations: sitio.ocultarDeGoogle ? [] : [sitemap()],
  build: { format: 'directory' },
});

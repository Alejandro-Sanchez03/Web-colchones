import { web } from '../config.mjs';
// Mientras la web está oculta se deja leer: así los buscadores ven la orden «noindex» de cada página.
export const GET = ({ site }) => new Response(`User-agent: *\nAllow: /\n${web.visibleEnGoogle ? `\nSitemap: ${new URL(import.meta.env.BASE_URL.replace(/\/?$/, '/') + 'sitemap-index.xml', site)}\n` : ''}`);

import type { APIRoute } from 'astro';
import sitio from '../datos/sitio.json';

// Mismo ajuste que la metaetiqueta noindex: si ocultarDeGoogle es true, no se permite rastrear nada.
export const GET: APIRoute = ({ site }) => {
  const cuerpo = sitio.ocultarDeGoogle
    ? 'User-agent: *\nDisallow: /\n'
    : `User-agent: *\nAllow: /\n\nSitemap: ${new URL('sitemap-index.xml', site)}\n`;
  return new Response(cuerpo, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};

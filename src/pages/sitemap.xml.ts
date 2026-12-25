import type { APIRoute } from 'astro';
import { rotas } from '../lib/site';

export const GET: APIRoute = ({ site }) => {
  const abs = (p: string) => new URL(p, site).href;
  const urls = Object.values(rotas).flatMap(r => {
    const irmas = Object.entries({ 'pt-BR': r.pt, en: r.en, 'x-default': r.en }).map(([h, p]) => `<xhtml:link rel="alternate" hreflang="${h}" href="${abs(p)}"/>`).join('');
    return [r.pt, r.en].map(p => `<url><loc>${abs(p)}</loc>${irmas}</url>`);
  });
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`, { headers: { 'Content-Type': 'application/xml' } });
};

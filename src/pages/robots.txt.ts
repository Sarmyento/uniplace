import type { APIRoute } from 'astro';
import { site } from '../config/site';

/**
 * robots.txt gerado no build.
 * Fechado para buscadores até o lançamento; PUBLIC_ALLOW_INDEX=true libera e aponta o sitemap do domínio real.
 */
const isPreview = import.meta.env.PUBLIC_ALLOW_INDEX !== 'true';

export const GET: APIRoute = () => {
  const body = isPreview
    ? 'User-agent: *\nDisallow: /\n'
    : `User-agent: *\nAllow: /\n\nSitemap: ${site.domain}/sitemap-index.xml\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};

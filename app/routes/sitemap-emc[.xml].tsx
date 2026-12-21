import type {Route} from './+types/sitemap-emc[.xml]';
import {CATEGORIES, PRODUCTS, renderOf} from '~/lib/catalog';

/**
 * Sitemap of EMC's own pages: the catalog pieces, categories and the
 * hand-built routes. Shopify's sitemaps only list what exists in the store,
 * so without this the catalog would be invisible to crawlers until every
 * piece is in Shopify. Linked from /sitemap.xml.
 */
export function loader({request}: Route.LoaderArgs) {
  const origin = new URL(request.url).origin;
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const urls: {path: string; priority: string; image?: string; imageTitle?: string}[] = [
    {path: '/', priority: '1.0', image: '/renders/zdesk.webp', imageTitle: 'Birou Zenit'},
    {path: '/collections/all', priority: '0.8'},
    ...CATEGORIES.filter((c) => c.handle !== 'la-comanda').map((c) => ({
      path: `/collections/${c.handle}`,
      priority: '0.8',
    })),
    ...PRODUCTS.map((p) => ({
      path: `/products/${p.handle}`,
      priority: '0.9',
      image: renderOf(p.art),
      imageTitle: `${p.title} – ${p.subtitle}`,
    })),
    {path: '/la-comanda', priority: '0.7'},
    {path: '/despre', priority: '0.6'},
  ];

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls
  .map(
    (u) => `  <url>
    <loc>${esc(origin + u.path)}</loc>
    <priority>${u.priority}</priority>${
      u.image
        ? `
    <image:image><image:loc>${esc(origin + u.image)}</image:loc><image:title>${esc(u.imageTitle ?? '')}</image:title></image:image>`
        : ''
    }
  </url>`,
  )
  .join('\n')}
</urlset>`;

  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': `max-age=${60 * 60 * 24}`,
    },
  });
}

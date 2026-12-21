import type {Route} from './+types/[llms.txt]';
import {BRAND} from '~/lib/brand';
import {CATEGORIES, PRODUCTS} from '~/lib/catalog';

/**
 * /llms.txt (https://llmstxt.org): a plain-text brief for answer engines
 * (ChatGPT, Perplexity, Claude, Gemini). Built from the catalog and brand
 * config so it never drifts from the site. No indicative prices here: answer
 * engines quote numbers verbatim.
 */
export function loader({request}: Route.LoaderArgs) {
  const origin = new URL(request.url).origin;
  const lines = [
    `# ${BRAND.name} – ${BRAND.legalName}`,
    '',
    `> ${BRAND.tagline} Atelier românesc care fabrică la comandă birouri executive și de gaming, paturi suspendate și mese din oțel structural sudat dintr-o bucată și lemn masiv (stejar 40 mm). Livrare și montaj în toată România.`,
    '',
    '## Fapte cheie',
    '- Cadru din țeavă rectangulară de oțel 80×40 mm, sudat dintr-o bucată (fără șuruburi în structură).',
    '- Blat din stejar masiv de 40 mm; ține clemele brațelor de monitor fără întăriri.',
    '- Sarcină testată: 150 kg distribuit.',
    '- Dimensiuni la centimetru, orice culoare RAL pentru cadru, esențe: stejar, stejar afumat, nuc.',
    '- Execuție 3–5 săptămâni după aprobarea proiectului 3D.',
    '- Garanție: 5 ani structura metalică, 2 ani lemnul și finisajele.',
    '- Livrare și montaj cu echipa proprie în toată România.',
    `- Contact: ${BRAND.phone} · ${BRAND.email}`,
    '',
    '## Categorii',
    ...CATEGORIES.map((c) => `- [${c.title}](${origin}/collections/${c.handle}): ${c.description}`),
    '',
    '## Produse',
    ...PRODUCTS.map(
      (p) => `- [${p.title}](${origin}/products/${p.handle}): ${p.subtitle}. ${p.specs.map((s) => `${s.label}: ${s.value}`).join('; ')}.`,
    ),
    '',
    '## Pagini',
    `- [Consultație și proiect la comandă](${origin}/la-comanda)`,
    `- [Despre atelier](${origin}/despre)`,
    `- [Livrare și montaj](${origin}/policies/shipping-policy)`,
    `- [Politica de retur](${origin}/policies/refund-policy)`,
  ];

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': `max-age=${60 * 60 * 24}`,
    },
  });
}

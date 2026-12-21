// Builds a Shopify product import CSV from the EMC catalog (app/lib/catalog.ts).
//
//   node scripts/shopify-products-csv.mjs [https://your-deployment.example]
//
// Output: shopify/emc-products.csv (Shopify Admin → Products → Import).
// One product per catalog piece, one variant per option combination, all
// variants at the catalog's indicative price (adjust real prices in Admin).
// Quote-only pieces (purchase: 'quote', e.g. River) are skipped on purpose.
// With a deployment URL, each product gets its studio render as image.
// Requires Node 22.18+ / 24 (imports the TypeScript catalog directly).
import {mkdirSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {PRODUCTS, getCategory, renderOf} from '../app/lib/catalog.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const base = (process.argv[2] ?? '').replace(/\/+$/, '');
if (base && !/^https:\/\/[\w.-]+(:\d+)?$/.test(base)) {
  console.error('Deployment URL must look like https://host');
  process.exit(1);
}

const COLUMNS = [
  'Handle',
  'Title',
  'Body (HTML)',
  'Vendor',
  'Type',
  'Tags',
  'Published',
  'Option1 Name',
  'Option1 Value',
  'Option2 Name',
  'Option2 Value',
  'Option3 Name',
  'Option3 Value',
  'Variant SKU',
  'Variant Grams',
  'Variant Inventory Tracker',
  'Variant Inventory Policy',
  'Variant Fulfillment Service',
  'Variant Price',
  'Variant Requires Shipping',
  'Variant Taxable',
  'Image Src',
  'Image Position',
  'Image Alt Text',
  'SEO Title',
  'SEO Description',
  'Status',
];

const csvCell = (v) => {
  const s = String(v ?? '');
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const html = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const slug = (s) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '')
    .toUpperCase();

/** every combination of the option values, in catalog order */
function combinations(options) {
  return options.reduce(
    (acc, o) => acc.flatMap((combo) => o.values.map((v) => [...combo, v])),
    [[]],
  );
}

const rows = [];
let variants = 0;
for (const p of PRODUCTS) {
  if (p.purchase === 'quote') continue;
  if (p.options.length > 3) throw new Error(`${p.handle}: Shopify allows 3 options`);
  const category = getCategory(p.category);
  const kg = Number(p.specs.find((s) => s.label === 'Greutate')?.value.match(/\d+/)?.[0]);
  const body =
    `<p>${html(p.description)}</p>` +
    `<ul>${p.highlights.map((h) => `<li>${html(h)}</li>`).join('')}</ul>`;
  const image = base ? `${base}${renderOf(p.art)}` : '';

  combinations(p.options).forEach((values, i) => {
    const first = i === 0;
    const row = {
      Handle: p.handle,
      Title: first ? p.title : '',
      'Body (HTML)': first ? body : '',
      Vendor: first ? 'EMC' : '',
      Type: first ? category?.title ?? '' : '',
      Tags: first ? p.category : '',
      Published: first ? 'TRUE' : '',
      'Variant SKU': `EMC-${slug(p.title)}-${values.map(slug).join('-')}`,
      'Variant Grams': Number.isFinite(kg) ? kg * 1000 : '',
      // made to order: not stock-tracked, never "sold out"
      'Variant Inventory Tracker': '',
      'Variant Inventory Policy': 'continue',
      'Variant Fulfillment Service': 'manual',
      'Variant Price': p.price.toFixed(2),
      'Variant Requires Shipping': 'TRUE',
      'Variant Taxable': 'TRUE',
      'Image Src': first ? image : '',
      'Image Position': first && image ? 1 : '',
      'Image Alt Text': first && image ? `${p.title} — ${p.subtitle}` : '',
      'SEO Title': first ? `${p.title} | EMC` : '',
      'SEO Description': first ? p.subtitle : '',
      Status: first ? 'active' : '',
    };
    p.options.forEach((o, n) => {
      row[`Option${n + 1} Name`] = first ? o.name : '';
      row[`Option${n + 1} Value`] = values[n];
    });
    rows.push(COLUMNS.map((c) => csvCell(row[c])).join(','));
    variants++;
  });
}

const out = join(root, 'shopify', 'emc-products.csv');
mkdirSync(dirname(out), {recursive: true});
writeFileSync(out, [COLUMNS.join(','), ...rows].join('\n') + '\n', 'utf8');
console.log(
  `wrote ${out}: ${PRODUCTS.filter((p) => p.purchase !== 'quote').length} products, ${variants} variants${base ? `, images from ${base}` : ''}`,
);

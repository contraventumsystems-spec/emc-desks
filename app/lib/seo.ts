import {BRAND} from '~/lib/brand';
import {renderOf, type DemoProduct} from '~/lib/catalog';
import type {CommerceSummary} from '~/lib/commerce';

/**
 * SEO + AEO (answer-engine) helpers.
 *
 * Every indexable page gets: an absolute canonical, Open Graph + Twitter
 * cards, and JSON-LD that answer engines (Google AI Overviews, ChatGPT,
 * Perplexity) can quote: Organization, WebSite, Product, BreadcrumbList,
 * FAQPage. Facts come from the catalog and brand config only; nothing here
 * invents prices, ratings or reviews.
 */

export const SITE_NAME = 'EMC – Electro Metal Construct';
export const DEFAULT_OG_IMAGE = '/renders/zdesk.webp';

type MatchLike = {id: string; data?: unknown} | undefined;
type MetaDescriptor = Record<string, unknown>;

/** Absolute origin of the current request, provided by the root loader. */
export function siteUrlFrom(matches: MatchLike[] | undefined): string {
  const root = matches?.find((m) => m?.id === 'root');
  const url = (root?.data as {siteUrl?: string} | undefined)?.siteUrl;
  return url ?? '';
}

const abs = (origin: string, path: string) =>
  /^https?:\/\//.test(path) ? path : `${origin}${path.startsWith('/') ? '' : '/'}${path}`;

/** Trims a description to the ~155 characters search results show. */
export function clampDescription(text: string, max = 158) {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).replace(/[\s,.;:–-]+\S*$/, '')}…`;
}

export function seoMeta({
  origin,
  title,
  description,
  path,
  image,
  imageAlt,
  type = 'website',
  noindex = false,
  jsonLd = [],
}: {
  origin: string;
  title: string;
  description: string;
  path: string;
  image?: string | null;
  imageAlt?: string;
  type?: 'website' | 'product' | 'article';
  noindex?: boolean;
  jsonLd?: object[];
}): MetaDescriptor[] {
  const url = abs(origin, path.split('?')[0] || '/');
  const img = abs(origin, image || DEFAULT_OG_IMAGE);
  const desc = clampDescription(description);
  return [
    {title},
    {name: 'description', content: desc},
    {tagName: 'link', rel: 'canonical', href: url},
    ...(noindex ? [{name: 'robots', content: 'noindex, follow'}] : []),
    {property: 'og:site_name', content: SITE_NAME},
    {property: 'og:locale', content: 'ro_RO'},
    {property: 'og:type', content: type},
    {property: 'og:title', content: title},
    {property: 'og:description', content: desc},
    {property: 'og:url', content: url},
    {property: 'og:image', content: img},
    {property: 'og:image:alt', content: imageAlt ?? title},
    {name: 'twitter:card', content: 'summary_large_image'},
    {name: 'twitter:title', content: title},
    {name: 'twitter:description', content: desc},
    {name: 'twitter:image', content: img},
    ...jsonLd.map((ld) => ({'script:ld+json': ld})),
  ];
}

/* ------------------------------ JSON-LD ------------------------------ */

export function organizationLd(origin: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FurnitureStore',
    '@id': `${origin}/#organization`,
    name: BRAND.legalName,
    alternateName: BRAND.name,
    url: `${origin}/`,
    logo: `${origin}/apple-touch-icon.png`,
    image: `${origin}${DEFAULT_OG_IMAGE}`,
    description:
      'Atelier românesc care fabrică la comandă birouri executive și de gaming, paturi și mese din oțel structural sudat și lemn masiv.',
    slogan: BRAND.tagline,
    telephone: '+40785903478',
    email: BRAND.email,
    areaServed: {'@type': 'Country', name: 'România'},
    address: {'@type': 'PostalAddress', addressCountry: 'RO'},
    sameAs: [BRAND.facebook],
    priceRange: '6000 RON+',
    knowsAbout: [
      'birouri din metal și lemn masiv',
      'birouri executive',
      'birouri de gaming',
      'mobilier la comandă',
      'construcții metalice sudate',
    ],
  };
}

export function websiteLd(origin: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${origin}/#website`,
    url: `${origin}/`,
    name: SITE_NAME,
    inLanguage: 'ro-RO',
    publisher: {'@id': `${origin}/#organization`},
    potentialAction: {
      '@type': 'SearchAction',
      target: {'@type': 'EntryPoint', urlTemplate: `${origin}/search?q={search_term_string}`},
      'query-input': 'required name=search_term_string',
    },
  };
}

export function breadcrumbLd(origin: string, items: {name: string; path: string}[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: abs(origin, it.path),
    })),
  };
}

export function faqLd(faq: [string, string][]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map(([q, a]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: {'@type': 'Answer', text: a},
    })),
  };
}

/**
 * Product schema for a catalog piece. Offers are emitted only from Shopify
 * prices (the source of truth); indicative catalog prices never become
 * structured data.
 */
export function productLd(
  origin: string,
  product: DemoProduct,
  commerce: CommerceSummary | null,
) {
  const url = `${origin}/products/${product.handle}`;
  const ld: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${url}#product`,
    name: `${product.title} – ${product.subtitle}`,
    description: product.description,
    url,
    image: [renderOf(product.art), renderOf(product.art, 'front')]
      .filter((src): src is string => Boolean(src))
      .map((src) => abs(origin, src)),
    brand: {'@type': 'Brand', name: BRAND.name},
    manufacturer: {'@id': `${origin}/#organization`},
    category: product.category,
    countryOfOrigin: 'RO',
    additionalProperty: product.specs.map((s) => ({
      '@type': 'PropertyValue',
      name: s.label,
      value: s.value,
    })),
  };
  if (commerce) {
    const low = commerce.minPrice;
    const high = commerce.maxPrice;
    ld.offers = {
      '@type': 'AggregateOffer',
      url,
      priceCurrency: low.currencyCode,
      lowPrice: low.amount,
      highPrice: high.amount,
      availability: commerce.availableForSale
        ? 'https://schema.org/InStock'
        : 'https://schema.org/PreOrder',
      seller: {'@id': `${origin}/#organization`},
    };
  }
  return ld;
}

export function itemListLd(origin: string, name: string, products: DemoProduct[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    itemListElement: products.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: `${origin}/products/${p.handle}`,
      name: p.title,
    })),
  };
}

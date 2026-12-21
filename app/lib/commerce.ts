import type {Storefront} from '@shopify/hydrogen';
import type {CurrencyCode} from '@shopify/hydrogen/storefront-api-types';
import {PRODUCTS, type DemoProduct} from '~/lib/catalog';

/**
 * Commerce adapter.
 *
 * The EMC catalog (app/lib/catalog.ts) is the presentation layer: copy,
 * renders, specifications. Shopify is the only source of truth for what can
 * be bought: variant IDs, prices, availability. A piece is purchasable online
 * only when a Shopify product with the same handle exists, the selected
 * option combination maps to a real variant, and that variant is for sale.
 * Everything else stays quote-only. Nothing here simulates a checkout.
 */

export type Money = {amount: string; currencyCode: CurrencyCode};

export type CommerceSummary = {
  handle: string;
  availableForSale: boolean;
  minPrice: Money;
  maxPrice: Money;
};

export type CommerceIndex = Record<string, CommerceSummary>;

/** Price and availability of every Shopify product, keyed by handle (cards). */
export async function getCommerceIndex(
  storefront: Storefront,
): Promise<CommerceIndex> {
  try {
    const {products} = await storefront.query(COMMERCE_INDEX_QUERY, {
      cache: storefront.CacheShort(),
    });
    const index: CommerceIndex = {};
    for (const p of products.nodes) {
      index[p.handle] = {
        handle: p.handle,
        availableForSale: p.availableForSale,
        minPrice: p.priceRange.minVariantPrice,
        maxPrice: p.priceRange.maxVariantPrice,
      };
    }
    return index;
  } catch (error) {
    // Cards fall back to the indicative catalog price; never break the page.
    console.error(error);
    return {};
  }
}

/** Shopify summary for a catalog piece, unless that piece is quote-only. */
export function commerceFor(
  product: DemoProduct,
  index: CommerceIndex | null | undefined,
): CommerceSummary | null {
  if (product.purchase === 'quote') return null;
  return index?.[product.handle] ?? null;
}

const lei = new Intl.NumberFormat('ro-RO', {maximumFractionDigits: 2});

/** "6.490 lei" for RON; other currencies through Intl. */
export function formatMoney(money: Money) {
  const amount = Number(money.amount);
  if (money.currencyCode === 'RON') return `${lei.format(amount)} lei`;
  return new Intl.NumberFormat('ro-RO', {
    style: 'currency',
    currency: money.currencyCode,
  }).format(amount);
}

export const CATALOG_HANDLES = new Set(PRODUCTS.map((p) => p.handle));

export const VARIANT_GID = /^gid:\/\/shopify\/ProductVariant\/\d{1,20}$/;
export const MAX_LINE_QUANTITY = 10;

/** Positive whole quantity within the per-line limit, otherwise null. */
export function parseQuantity(value: unknown): number | null {
  const n = typeof value === 'number' ? value : Number(String(value ?? ''));
  if (!Number.isInteger(n) || n < 1 || n > MAX_LINE_QUANTITY) return null;
  return n;
}

const COMMERCE_INDEX_QUERY = `#graphql
  query CommerceIndex($country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    products(first: 100) {
      nodes {
        handle
        availableForSale
        priceRange {
          minVariantPrice {
            amount
            currencyCode
          }
          maxVariantPrice {
            amount
            currencyCode
          }
        }
      }
    }
  }
` as const;

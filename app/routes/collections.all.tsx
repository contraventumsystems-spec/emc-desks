import type {Route} from './+types/collections.all';
import {useLoaderData} from 'react-router';
import {getPaginationVariables} from '@shopify/hydrogen';
import {CollectionHero} from '~/components/CollectionHero';
import {DemoProductCard, ShopifyProductCard} from '~/components/ProductCard';
import {PRODUCTS} from '~/lib/catalog';
import {itemListLd, seoMeta, siteUrlFrom} from '~/lib/seo';
import {CATALOG_HANDLES, commerceFor, getCommerceIndex} from '~/lib/commerce';

export const meta: Route.MetaFunction = ({matches}) => {
  const origin = siteUrlFrom(matches);
  return seoMeta({
    origin,
    title: 'Toate piesele – birouri, paturi și mese din metal și lemn | EMC',
    description:
      'Toată gama EMC: birouri executive și de gaming, paturi suspendate și mese din oțel sudat și lemn masiv, fabricate la comandă în România.',
    path: '/collections/all',
    jsonLd: [itemListLd(origin, 'Toate piesele EMC', PRODUCTS)],
  });
};

export async function loader(args: Route.LoaderArgs) {
  // Start fetching non-critical data without blocking time to first byte
  const deferredData = loadDeferredData(args);

  // Await the critical data required to render initial state of the page
  const criticalData = await loadCriticalData(args);

  return {...deferredData, ...criticalData};
}

/**
 * Load data necessary for rendering content above the fold. This is the critical data
 * needed to render the page. If it's unavailable, the whole page should 400 or 500 error.
 */
async function loadCriticalData({context, request}: Route.LoaderArgs) {
  const {storefront} = context;
  const paginationVariables = getPaginationVariables(request, {
    pageBy: 48,
  });

  const [{products}, commerceIndex] = await Promise.all([
    storefront.query(CATALOG_QUERY, {
      variables: {...paginationVariables},
    }),
    getCommerceIndex(storefront),
  ]);
  // The EMC catalog is always the presentation; Shopify supplies prices for
  // the same handles. Products that exist only in Shopify are listed after
  // it, except on mock.shop (no store linked), whose demo goods are not EMC's.
  const storeLinked = Boolean(context.env.PUBLIC_STORE_DOMAIN);
  const extra = storeLinked
    ? products.nodes.filter((p) => !CATALOG_HANDLES.has(p.handle))
    : [];
  return {commerceIndex: storeLinked ? commerceIndex : {}, extra};
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 */
function loadDeferredData({context}: Route.LoaderArgs) {
  return {};
}

export default function Collection() {
  const {commerceIndex, extra} = useLoaderData<typeof loader>();

  return (
    <>
      <CollectionHero
        title="Toate piesele"
        kicker="Atelierul EMC"
        description="Birouri, paturi suspendate și mese din oțel sudat și lemn masiv."
      />
      <section className="collection-body">
        <div className="container">
          <div className="products-grid">
            {PRODUCTS.map((p, i) => (
              <DemoProductCard
                key={p.handle}
                product={p}
                eager={i < 3}
                commerce={commerceFor(p, commerceIndex)}
              />
            ))}
            {extra.map((p) => (
              <ShopifyProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

const COLLECTION_ITEM_FRAGMENT = `#graphql
  fragment MoneyCollectionItem on MoneyV2 {
    amount
    currencyCode
  }
  fragment CollectionItem on Product {
    id
    handle
    title
    featuredImage {
      id
      altText
      url
      width
      height
    }
    priceRange {
      minVariantPrice {
        ...MoneyCollectionItem
      }
      maxVariantPrice {
        ...MoneyCollectionItem
      }
    }
  }
` as const;

// NOTE: https://shopify.dev/docs/api/storefront/latest/objects/product
const CATALOG_QUERY = `#graphql
  query Catalog(
    $country: CountryCode
    $language: LanguageCode
    $first: Int
    $last: Int
    $startCursor: String
    $endCursor: String
  ) @inContext(country: $country, language: $language) {
    products(first: $first, last: $last, before: $startCursor, after: $endCursor) {
      nodes {
        ...CollectionItem
      }
      pageInfo {
        hasPreviousPage
        hasNextPage
        startCursor
        endCursor
      }
    }
  }
  ${COLLECTION_ITEM_FRAGMENT}
` as const;

import {redirect, useLoaderData} from 'react-router';
import type {Route} from './+types/collections.$handle';
import {getPaginationVariables, Analytics} from '@shopify/hydrogen';
import {PaginatedResourceSection} from '~/components/PaginatedResourceSection';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';
import type {ProductItemFragment} from 'storefrontapi.generated';
import {CollectionHero} from '~/components/CollectionHero';
import {DemoProductCard, ShopifyProductCard} from '~/components/ProductCard';
import {getCategory, getProductsByCategory, renderOf} from '~/lib/catalog';
import {breadcrumbLd, itemListLd, seoMeta, siteUrlFrom} from '~/lib/seo';
import {CATALOG_HANDLES, commerceFor, getCommerceIndex} from '~/lib/commerce';

export const meta: Route.MetaFunction = ({data, matches}) => {
  const origin = siteUrlFrom(matches);
  const demo = data?.demo;
  const collection = data?.collection;
  const handle = demo?.handle ?? collection?.handle ?? '';
  const title = demo?.title ?? collection?.title ?? '';
  return seoMeta({
    origin,
    title: `${title}${demo ? ` din oțel și lemn masiv` : ''} | EMC`,
    description: demo?.description ?? collection?.description ?? '',
    path: `/collections/${handle}`,
    image: demo ? renderOf(demo.art) : undefined,
    jsonLd: [
      breadcrumbLd(origin, [
        {name: 'Acasă', path: '/'},
        {name: title, path: `/collections/${handle}`},
      ]),
      ...(demo ? [itemListLd(origin, title, getProductsByCategory(demo.handle))] : []),
    ],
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
async function loadCriticalData({context, params, request}: Route.LoaderArgs) {
  const {handle} = params;
  const {storefront} = context;
  const paginationVariables = getPaginationVariables(request, {
    pageBy: 8,
  });

  // Shopify's default "Home page" collection and the bespoke service are not
  // shop categories: send them where the shopper expects to land.
  if (!handle || handle === 'frontpage') throw redirect('/collections/all');
  if (handle === 'la-comanda') throw redirect('/la-comanda');

  const demo = getCategory(handle);
  const [{collection}, commerceIndex] = await Promise.all([
    storefront.query(COLLECTION_QUERY, {
      variables: {handle, ...paginationVariables},
    }),
    demo ? getCommerceIndex(storefront) : Promise.resolve(null),
  ]);

  // EMC categories always render the EMC catalog (with Shopify prices when
  // the products exist); Shopify-only products in the same collection follow.
  if (demo) {
    const extra =
      collection?.products.nodes.filter((p) => !CATALOG_HANDLES.has(p.handle)) ?? [];
    return {collection: null, demo, commerceIndex, extra};
  }

  if (!collection) {
    throw new Response('Colecția nu există', {status: 404});
  }

  // The API handle might be localized, so redirect to the localized handle
  redirectIfHandleIsLocalized(request, {handle, data: collection});

  return {collection, demo: null, commerceIndex: null, extra: []};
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
  const {collection, demo, commerceIndex, extra} = useLoaderData<typeof loader>();

  if (!collection) {
    const products = demo ? getProductsByCategory(demo.handle) : [];
    return (
      <>
        <CollectionHero
          title={demo?.title ?? ''}
          kicker={demo?.kicker}
          description={demo?.description}
        />
        <section className="collection-body">
          <div className="container">
            <div className="products-grid">
              {products.map((p, i) => (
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

  return (
    <>
      <CollectionHero
        title={collection.title}
        description={collection.description}
      />
      <section className="collection-body">
      <div className="container">
      {collection.products.nodes.length === 0 && (
        <div className="cart-empty">
          <p className="lead">Această colecție nu are încă piese.</p>
          <a className="btn" href="/collections/all">Vezi toate produsele</a>
        </div>
      )}
      <PaginatedResourceSection<ProductItemFragment>
        connection={collection.products}
        resourcesClassName="products-grid"
      >
        {({node: product, index}) => (
          <ShopifyProductCard
            key={product.id}
            product={product}
            loading={index < 8 ? 'eager' : undefined}
          />
        )}
      </PaginatedResourceSection>
      </div>
      </section>
      <Analytics.CollectionView
        data={{
          collection: {
            id: collection.id,
            handle: collection.handle,
          },
        }}
      />
    </>
  );
}

const PRODUCT_ITEM_FRAGMENT = `#graphql
  fragment MoneyProductItem on MoneyV2 {
    amount
    currencyCode
  }
  fragment ProductItem on Product {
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
        ...MoneyProductItem
      }
      maxVariantPrice {
        ...MoneyProductItem
      }
    }
  }
` as const;

// NOTE: https://shopify.dev/docs/api/storefront/2022-04/objects/collection
const COLLECTION_QUERY = `#graphql
  ${PRODUCT_ITEM_FRAGMENT}
  query Collection(
    $handle: String!
    $country: CountryCode
    $language: LanguageCode
    $first: Int
    $last: Int
    $startCursor: String
    $endCursor: String
  ) @inContext(country: $country, language: $language) {
    collection(handle: $handle) {
      id
      handle
      title
      description
      products(
        first: $first,
        last: $last,
        before: $startCursor,
        after: $endCursor
      ) {
        nodes {
          ...ProductItem
        }
        pageInfo {
          hasPreviousPage
          hasNextPage
          endCursor
          startCursor
        }
      }
    }
  }
` as const;

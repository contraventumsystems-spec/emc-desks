import {useLoaderData, type ShouldRevalidateFunction} from 'react-router';
import type {Route} from './+types/products.$handle';
import {
  getSelectedProductOptions,
  Analytics,
  useOptimisticVariant,
  getProductOptions,
  getAdjacentAndFirstAvailableVariants,
  useSelectedOptionInUrlParam,
} from '@shopify/hydrogen';
import {ProductPrice} from '~/components/ProductPrice';
import {ProductImage} from '~/components/ProductImage';
import {ProductForm} from '~/components/ProductForm';
import {PurchasePanel} from '~/components/PurchasePanel';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';
import {DemoProductView} from '~/components/DemoProduct';
import {commerceFor, getCommerceIndex} from '~/lib/commerce';
import {BRAND} from '~/lib/brand';
import {breadcrumbLd, productLd, seoMeta, siteUrlFrom} from '~/lib/seo';
import {getCategory, getProduct, renderOf} from '~/lib/catalog';

export const meta: Route.MetaFunction = ({data, matches}) => {
  const origin = siteUrlFrom(matches);
  const demo = data?.demo;
  const product = data?.product;
  if (demo) {
    const category = getCategory(demo.category);
    const commerce = commerceFor(demo, data?.commerceIndex ?? null);
    return seoMeta({
      origin,
      title: `${demo.title} – ${demo.subtitle} | EMC`,
      description: `${demo.subtitle}. ${demo.description}`,
      path: `/products/${demo.handle}`,
      image: renderOf(demo.art),
      imageAlt: `${demo.title}: ${demo.subtitle}`,
      type: 'product',
      jsonLd: [
        productLd(origin, demo, commerce),
        breadcrumbLd(origin, [
          {name: 'Acasă', path: '/'},
          ...(category ? [{name: category.title, path: `/collections/${category.handle}`}] : []),
          {name: demo.title, path: `/products/${demo.handle}`},
        ]),
      ],
    });
  }
  const title = product?.seo?.title ?? product?.title ?? '';
  return seoMeta({
    origin,
    title: `${title} | EMC`,
    description: product?.seo?.description ?? product?.description ?? '',
    path: `/products/${product?.handle ?? ''}`,
    image: product?.selectedOrFirstAvailableVariant?.image?.url ?? undefined,
    type: 'product',
  });
};

/**
 * Catalog pieces carry every variant in their loader data, so choosing an
 * option only rewrites the URL (?Cadru=…): no refetch, no scroll jump.
 * Cart actions (POST) still revalidate so prices and availability stay fresh.
 */
export const shouldRevalidate: ShouldRevalidateFunction = ({
  currentUrl,
  nextUrl,
  nextParams,
  formMethod,
  defaultShouldRevalidate,
}) => {
  if (
    !formMethod &&
    currentUrl.pathname === nextUrl.pathname &&
    getProduct(nextParams.handle ?? '')
  ) {
    return false;
  }
  return defaultShouldRevalidate;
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

  if (!handle) {
    throw new Error('Expected product handle to be defined');
  }

  const [{product}, commerceIndex] = await Promise.all([
    storefront.query(PRODUCT_QUERY, {
      variables: {handle, selectedOptions: getSelectedProductOptions(request)},
    }),
    getProduct(handle) ? getCommerceIndex(storefront) : Promise.resolve(null),
  ]);

  // Catalog pieces always render with EMC's own presentation; Shopify (when
  // a product with the same handle exists) supplies variants, prices and
  // availability. No Shopify product = quote-only, never a fake checkout.
  const demo = getProduct(handle);
  if (!product?.id) {
    if (demo) return {product: null, demo, commerceIndex};
    throw new Response(null, {status: 404});
  }

  // The API handle might be localized, so redirect to the localized handle
  redirectIfHandleIsLocalized(request, {handle, data: product});

  return {product, demo, commerceIndex};
}

/**
 * Load data for rendering content below the fold. This data is deferred and will be
 * fetched after the initial page load. If it's unavailable, the page should still 200.
 * Make sure to not throw any errors here, as it will cause the page to 500.
 */
function loadDeferredData({context, params}: Route.LoaderArgs) {
  // Put any API calls that is not critical to be available on first page render
  // For example: product reviews, product recommendations, social feeds.

  return {};
}

export default function Product() {
  const {product, demo, commerceIndex} = useLoaderData<typeof loader>();
  if (demo) {
    return (
      <DemoProductView
        key={demo.handle}
        product={demo}
        shopify={product ? {id: product.id, variants: product.variants.nodes} : null}
        commerceIndex={commerceIndex}
      />
    );
  }
  if (!product) return null;
  return <ShopifyProduct product={product} />;
}

function ShopifyProduct({
  product,
}: {
  product: NonNullable<Awaited<ReturnType<typeof loadCriticalData>>['product']>;
}) {
  // Optimistically selects a variant with given available variant information
  const selectedVariant = useOptimisticVariant(
    product.selectedOrFirstAvailableVariant,
    getAdjacentAndFirstAvailableVariants(product),
  );

  // Sets the search param to the selected variant without navigation
  // only when no search params are set in the url
  useSelectedOptionInUrlParam(selectedVariant.selectedOptions);

  // Get the product options array
  const productOptions = getProductOptions({
    ...product,
    selectedOrFirstAvailableVariant: selectedVariant,
  });

  const {title, descriptionHtml} = product;

  return (
    <div className="container">
     <div className="pdp">
      <div className="pdp-gallery">
        <div className="pdp-stage">
          <ProductImage image={selectedVariant?.image} />
        </div>
      </div>
      <div className="pdp-info product-form">
        <span className="eyebrow">{product.vendor}</span>
        <h1>{title}</h1>
        <div className="pdp-price">
          <ProductPrice
            price={selectedVariant?.price}
            compareAtPrice={selectedVariant?.compareAtPrice}
          />
          <small>TVA inclus</small>
        </div>
        <ProductForm productOptions={productOptions} />
        <PurchasePanel
          mode={
            !selectedVariant
              ? 'missing'
              : selectedVariant.availableForSale
                ? 'buy'
                : 'unavailable'
          }
          variant={selectedVariant ?? null}
          quoteHref={`/la-comanda?model=${encodeURIComponent(title)}`}
        />
        <a href={BRAND.phoneHref} className="btn-ghost btn-block" style={{marginTop: 10}}>
          Întrebări? Sună-ne: {BRAND.phone}
        </a>
        <div className="pdp-details faq" style={{borderTop: '1px solid var(--line-on-light)'}}>
          <details open>
            <summary>Descriere</summary>
            <div style={{paddingBottom: '1.5rem'}} dangerouslySetInnerHTML={{__html: descriptionHtml}} />
          </details>
        </div>
      </div>
     </div>
      <Analytics.ProductView
        data={{
          products: [
            {
              id: product.id,
              title: product.title,
              price: selectedVariant?.price.amount || '0',
              vendor: product.vendor,
              variantId: selectedVariant?.id || '',
              variantTitle: selectedVariant?.title || '',
              quantity: 1,
            },
          ],
        }}
      />
    </div>
  );
}

const PRODUCT_VARIANT_FRAGMENT = `#graphql
  fragment ProductVariant on ProductVariant {
    availableForSale
    compareAtPrice {
      amount
      currencyCode
    }
    id
    image {
      __typename
      id
      url
      altText
      width
      height
    }
    price {
      amount
      currencyCode
    }
    product {
      title
      handle
    }
    selectedOptions {
      name
      value
    }
    sku
    title
    unitPrice {
      amount
      currencyCode
    }
  }
` as const;

const PRODUCT_FRAGMENT = `#graphql
  fragment Product on Product {
    id
    title
    vendor
    handle
    descriptionHtml
    description
    encodedVariantExistence
    encodedVariantAvailability
    options {
      name
      optionValues {
        name
        firstSelectableVariant {
          ...ProductVariant
        }
        swatch {
          color
          image {
            previewImage {
              url
            }
          }
        }
      }
    }
    selectedOrFirstAvailableVariant(selectedOptions: $selectedOptions, ignoreUnknownOptions: true, caseInsensitiveMatch: true) {
      ...ProductVariant
    }
    variants(first: 250) {
      nodes {
        ...ProductVariant
      }
    }
    adjacentVariants (selectedOptions: $selectedOptions) {
      ...ProductVariant
    }
    seo {
      description
      title
    }
  }
  ${PRODUCT_VARIANT_FRAGMENT}
` as const;

const PRODUCT_QUERY = `#graphql
  query Product(
    $country: CountryCode
    $handle: String!
    $language: LanguageCode
    $selectedOptions: [SelectedOptionInput!]!
  ) @inContext(country: $country, language: $language) {
    product(handle: $handle) {
      ...Product
    }
  }
  ${PRODUCT_FRAGMENT}
` as const;

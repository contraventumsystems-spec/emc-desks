import {Link, useViewTransitionState} from 'react-router';
import {Image, Money} from '@shopify/hydrogen';
import type {ProductItemFragment} from 'storefrontapi.generated';
import {ProductArt} from '~/components/ProductArt';
import {formatLei, renderOf, type DemoProduct} from '~/lib/catalog';
import {formatMoney, type CommerceSummary} from '~/lib/commerce';

/**
 * Card for a demo catalog product (3D studio render on a studio plate).
 * While navigating to its product page, the image carries the shared
 * view-transition name so it morphs into the product viewer.
 */
export function DemoProductCard({
  product,
  eager,
  commerce,
}: {
  product: DemoProduct;
  eager?: boolean;
  /** Shopify price/availability when the piece is sold online. */
  commerce?: CommerceSummary | null;
}) {
  const to = `/products/${product.handle}`;
  const morphing = useViewTransitionState(to);
  const img = renderOf(product.art);
  const dims = product.specs.find((s) => s.label.startsWith('Dimensiuni'))?.value;
  return (
    <Link className="product-card group" to={to} prefetch="intent" viewTransition>
      <div
        className="product-card-media"
        style={morphing ? {viewTransitionName: 'pdp-media'} : undefined}
      >
        {product.badge && <span className="product-card-badge tag">{product.badge}</span>}
        {img ? (
          <img
            src={img}
            alt={`${product.title} — ${product.subtitle}`}
            width={1600}
            height={1200}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
          />
        ) : (
          <ProductArt variant={product.art} title={product.title} />
        )}
      </div>
      <div className="product-card-body">
        <div>
          <div className="product-card-title">{product.title}</div>
          <div className="product-card-sub">{product.subtitle}</div>
          {dims && <div className="product-card-dims">{dims}</div>}
        </div>
        <CardPrice product={product} commerce={commerce} />
      </div>
    </Link>
  );
}

function CardPrice({
  product,
  commerce,
}: {
  product: DemoProduct;
  commerce?: CommerceSummary | null;
}) {
  if (commerce) {
    const varies = commerce.minPrice.amount !== commerce.maxPrice.amount;
    return (
      <div className="product-card-price">
        {!commerce.availableForSale ? (
          <small>indisponibil</small>
        ) : (
          varies && <small>de la</small>
        )}
        {formatMoney(commerce.minPrice)}
      </div>
    );
  }
  return (
    <div className="product-card-price">
      <small>{product.purchase === 'quote' ? 'ofertă · de la' : 'orientativ · de la'}</small>
      {formatLei(product.price)}
    </div>
  );
}

/** Card for a real Shopify product. */
export function ShopifyProductCard({
  product,
  loading,
}: {
  product: ProductItemFragment;
  loading?: 'eager' | 'lazy';
}) {
  const to = `/products/${product.handle}`;
  const morphing = useViewTransitionState(to);
  const image = product.featuredImage;
  return (
    <Link className="product-card group" to={to} prefetch="intent" viewTransition>
      <div
        className="product-card-media"
        style={morphing ? {viewTransitionName: 'pdp-media'} : undefined}
      >
        {image && (
          <Image
            className="is-photo"
            alt={image.altText || product.title}
            aspectRatio="4/3"
            data={image}
            loading={loading}
            sizes="(min-width: 45em) 400px, 100vw"
          />
        )}
      </div>
      <div className="product-card-body">
        <div>
          <div className="product-card-title">{product.title}</div>
        </div>
        <div className="product-card-price">
          <small>de la</small>
          <Money data={product.priceRange.minVariantPrice} />
        </div>
      </div>
    </Link>
  );
}

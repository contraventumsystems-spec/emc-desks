import {Link} from 'react-router';
import {Image, Money} from '@shopify/hydrogen';
import type {ProductItemFragment} from 'storefrontapi.generated';
import {ProductArt} from '~/components/ProductArt';
import {formatLei, type DemoProduct} from '~/lib/catalog';

const FRAME_SWATCHES = ['#151A16', '#F2F2EE', '#3A3F3B', '#609C5C'];

/** Card for a demo catalog product (SVG placeholder art). */
export function DemoProductCard({product}: {product: DemoProduct}) {
  return (
    <Link className="product-card" to={`/products/${product.handle}`} prefetch="intent">
      <div className="product-card-media">
        {product.badge && <span className="product-card-badge">{product.badge}</span>}
        <ProductArt variant={product.art} title={product.title} />
      </div>
      <div className="swatches" aria-hidden="true">
        {FRAME_SWATCHES.map((c) => (
          <span key={c} className="swatch-dot" style={{background: c}} />
        ))}
      </div>
      <div className="product-card-body">
        <div>
          <div className="product-card-title">{product.title}</div>
          <div className="product-card-sub">{product.subtitle}</div>
        </div>
        <div className="product-card-price">
          <small>de la</small>
          {formatLei(product.price)}
        </div>
      </div>
    </Link>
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
  const image = product.featuredImage;
  return (
    <Link className="product-card" to={`/products/${product.handle}`} prefetch="intent">
      <div className="product-card-media">
        {image && (
          <Image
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

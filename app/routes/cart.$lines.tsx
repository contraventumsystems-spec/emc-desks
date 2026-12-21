import {redirect} from 'react-router';
import type {Route} from './+types/cart.$lines';
import {parseQuantity, VARIANT_GID} from '~/lib/commerce';

/**
 * Automatically creates a new cart based on the URL and redirects straight to checkout.
 * Expected URL structure:
 * ```js
 * /cart/<variant_id>:<quantity>
 *
 * ```
 *
 * More than one `<variant_id>:<quantity>` separated by a comma, can be supplied in the URL, for
 * carts with more than one product variant.
 *
 * @example
 * Example path creating a cart with two product variants, different quantities, and a discount code in the querystring:
 * ```js
 * /cart/41007289663544:1,41007289696312:2?discount=HYDROBOARD
 *
 * ```
 */
export async function loader({request, context, params}: Route.LoaderArgs) {
  const {cart} = context;
  const {lines} = params;
  if (!lines) return redirect('/cart');
  // Permalink format: <numeric variant id>:<quantity>[,...]. Anything else is rejected.
  const linesMap = lines.split(',').slice(0, 20).map((line) => {
    const [variantId = '', qty = ''] = line.split(':');
    return {
      merchandiseId: `gid://shopify/ProductVariant/${variantId}`,
      quantity: parseQuantity(qty),
    };
  });
  if (
    !linesMap.length ||
    linesMap.some((l) => !VARIANT_GID.test(l.merchandiseId) || l.quantity === null)
  ) {
    return redirect('/cart');
  }

  const url = new URL(request.url);
  const searchParams = new URLSearchParams(url.search);

  const discount = searchParams.get('discount');
  const discountArray = discount ? [discount] : [];

  // create a cart
  const result = await cart.create({
    lines: linesMap.map((l) => ({merchandiseId: l.merchandiseId, quantity: l.quantity!})),
    discountCodes: discountArray,
  });

  const cartResult = result.cart;

  if (result.errors?.length || !cartResult) {
    throw new Response('Linkul a expirat sau nu este valid.', {
      status: 410,
    });
  }

  // Update cart id in cookie
  const headers = cart.setCartId(cartResult.id);

  // redirect to checkout
  if (cartResult.checkoutUrl) {
    return redirect(cartResult.checkoutUrl, {headers});
  } else {
    throw new Error('No checkout URL found');
  }
}

export default function Component() {
  return null;
}

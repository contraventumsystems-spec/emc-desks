import {data, redirect} from 'react-router';
import type {Route} from './+types/api.buy-now';
import {parseQuantity, VARIANT_GID} from '~/lib/commerce';

/**
 * "Cumpără acum": buys only the selected variant and quantity.
 *
 * A separate Storefront API cart is created for this purchase and the browser
 * goes straight to its Shopify checkoutUrl. The shopper's ongoing basket
 * (the session cart cookie) is never read or changed here, so coming back
 * from checkout leaves the basket exactly as it was.
 *
 * Every input is validated on the server, and Shopify's cartCreate result is
 * checked line by line (exact variant, for sale, exact quantity) before the
 * redirect, so stale or forged IDs never reach checkout. Failures return a
 * Romanian message and never redirect.
 */

type BuyNowResult = {ok: false; error: string; adjustedQuantity?: number};

const fail = (error: string, status: number, extra?: Partial<BuyNowResult>) =>
  data<BuyNowResult>({ok: false, error, ...extra}, {status});

export async function loader() {
  // GET is not a purchase.
  return redirect('/cart');
}

export async function action({request, context}: Route.ActionArgs) {
  if (request.method !== 'POST') {
    return fail('Metodă nepermisă.', 405);
  }
  // CSRF: a purchase starts only from this storefront's own pages.
  if (!isSameOrigin(request)) {
    return fail('Cerere respinsă.', 403);
  }

  const {storefront} = context;
  const form = await request.formData().catch(() => null);
  if (!form) {
    return fail('Selecția nu este validă. Reîncarcă pagina și încearcă din nou.', 400);
  }
  const merchandiseId = String(form.get('merchandiseId') ?? '');
  const quantity = parseQuantity(form.get('quantity'));

  if (!VARIANT_GID.test(merchandiseId) || quantity === null) {
    return fail('Selecția nu este validă. Reîncarcă pagina și încearcă din nou.', 400);
  }

  const {cartCreate, errors} = await storefront.mutate(BUY_NOW_CART_CREATE, {
    variables: {
      input: {
        lines: [{merchandiseId, quantity}],
        buyerIdentity: {countryCode: storefront.i18n.country},
      },
    },
  });

  const userErrors = cartCreate?.userErrors ?? [];
  const cart = cartCreate?.cart;
  if (errors?.length || userErrors.length || !cart) {
    // Log codes only: no cart IDs or checkout URLs in logs.
    console.error('buy-now cartCreate failed', {
      errors: errors?.map((e) => e.message),
      userErrors: userErrors.map((e) => e.code ?? e.message),
    });
    return fail(
      'Nu am putut porni comanda. Încearcă din nou sau adaugă piesa în coș.',
      502,
    );
  }

  const line = cart.lines.nodes[0];
  const variant =
    line?.merchandise.__typename === 'ProductVariant' ? line.merchandise : null;
  if (!line || !variant || variant.id !== merchandiseId || cart.lines.nodes.length !== 1) {
    return fail('Această variantă nu mai este disponibilă. Alege din nou configurația.', 409);
  }
  if (!variant.availableForSale) {
    return fail('Această variantă nu mai este disponibilă momentan.', 409);
  }
  if (line.quantity !== quantity) {
    return fail(
      `Sunt disponibile doar ${line.quantity} buc. din această variantă. Ajustează cantitatea.`,
      409,
      {adjustedQuantity: line.quantity},
    );
  }

  // Only ever redirect to the https checkout URL Shopify just returned.
  let checkoutUrl: URL;
  try {
    checkoutUrl = new URL(cart.checkoutUrl);
  } catch {
    return fail('Finalizarea comenzii nu este disponibilă acum.', 502);
  }
  if (checkoutUrl.protocol !== 'https:') {
    return fail('Finalizarea comenzii nu este disponibilă acum.', 502);
  }

  return redirect(checkoutUrl.toString(), {
    status: 303,
    headers: {'Cache-Control': 'no-store'},
  });
}

/**
 * Browsers send Origin on every cross-site POST (and Sec-Fetch-Site on all
 * modern ones). A missing header means a non-browser client, which cannot
 * ride a shopper's session, so only an explicit foreign origin is refused.
 */
function isSameOrigin(request: Request) {
  // Sec-Fetch-Site is set by the browser and cannot be forged by a page;
  // it also survives proxies that rewrite the Host.
  const site = request.headers.get('Sec-Fetch-Site');
  if (site) return site === 'same-origin';
  const origin = request.headers.get('Origin');
  if (!origin) return true;
  return origin === new URL(request.url).origin;
}

const BUY_NOW_CART_CREATE = `#graphql
  mutation BuyNowCartCreate(
    $input: CartInput!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    cartCreate(input: $input) {
      cart {
        id
        checkoutUrl
        totalQuantity
        lines(first: 5) {
          nodes {
            quantity
            merchandise {
              __typename
              ... on ProductVariant {
                id
                availableForSale
              }
            }
          }
        }
      }
      userErrors {
        code
        field
        message
      }
      warnings {
        code
        message
      }
    }
  }
` as const;

import {useLoaderData, data, type HeadersFunction} from 'react-router';
import type {Route} from './+types/cart';
import type {CartQueryDataReturn} from '@shopify/hydrogen';
import {CartForm} from '@shopify/hydrogen';
import {CartMain} from '~/components/CartMain';
import {parseQuantity, VARIANT_GID} from '~/lib/commerce';
import {safeLocalPath} from '~/lib/redirect';

export const meta: Route.MetaFunction = () => {
  return [
    {title: 'Coșul tău | EMC – Electro Metal Construct'},
    {name: 'robots', content: 'noindex'},
  ];
};

// Shopify scopes line IDs to the session cart; this only rejects junk input.
const CART_LINE_GID = /^gid:\/\/shopify\/CartLine\/[^\s<>"'`]{1,400}$/;

const invalid = (message: string) =>
  data(
    {cart: null, errors: [{message}], warnings: [], analytics: {cartId: undefined}},
    {status: 400},
  );

export const headers: HeadersFunction = ({actionHeaders}) => actionHeaders;

export async function action({request, context}: Route.ActionArgs) {
  const {cart} = context;

  const formData = await request.formData();

  const {action, inputs} = CartForm.getFormInput(formData);

  if (!action) {
    return invalid('Acțiune necunoscută.');
  }

  let status = 200;
  let result: CartQueryDataReturn;

  switch (action) {
    case CartForm.ACTIONS.LinesAdd: {
      // Only real variant IDs with a sane quantity ever reach Shopify.
      const lines = (inputs.lines ?? []) as Array<{merchandiseId?: unknown; quantity?: unknown}>;
      const clean = lines.slice(0, 10).map((l) => ({
        merchandiseId: String(l.merchandiseId ?? ''),
        quantity: parseQuantity(l.quantity ?? 1),
      }));
      if (!clean.length || clean.some((l) => !VARIANT_GID.test(l.merchandiseId) || l.quantity === null)) {
        return invalid('Selecția nu este validă.');
      }
      result = await cart.addLines(
        clean.map((l) => ({merchandiseId: l.merchandiseId, quantity: l.quantity!})),
      );
      break;
    }
    case CartForm.ACTIONS.LinesUpdate: {
      // Lines are always edited by their own cart line ID.
      const lines = (inputs.lines ?? []) as Array<{id?: unknown; quantity?: unknown}>;
      const clean = lines.slice(0, 50).map((l) => ({
        id: String(l.id ?? ''),
        quantity: Number(l.quantity),
      }));
      if (
        !clean.length ||
        clean.some(
          (l) =>
            !CART_LINE_GID.test(l.id) ||
            !Number.isInteger(l.quantity) ||
            l.quantity < 0 ||
            l.quantity > 10,
        )
      ) {
        return invalid('Cantitatea nu este validă.');
      }
      result = await cart.updateLines(clean);
      break;
    }
    case CartForm.ACTIONS.LinesRemove: {
      const lineIds = ((inputs.lineIds ?? []) as unknown[]).map(String).slice(0, 50);
      if (!lineIds.length || lineIds.some((id) => !CART_LINE_GID.test(id))) {
        return invalid('Produsul nu a putut fi eliminat.');
      }
      result = await cart.removeLines(lineIds);
      break;
    }
    case CartForm.ACTIONS.DiscountCodesUpdate: {
      const formDiscountCode = inputs.discountCode;

      // User inputted discount code
      const discountCodes = (
        formDiscountCode ? [formDiscountCode] : []
      ) as string[];

      // Combine discount codes already applied on cart
      discountCodes.push(...inputs.discountCodes);

      result = await cart.updateDiscountCodes(discountCodes);
      break;
    }
    case CartForm.ACTIONS.GiftCardCodesAdd: {
      const formGiftCardCode = inputs.giftCardCode;

      const giftCardCodes = (
        formGiftCardCode ? [formGiftCardCode] : []
      ) as string[];

      result = await cart.addGiftCardCodes(giftCardCodes);
      break;
    }
    case CartForm.ACTIONS.GiftCardCodesRemove: {
      const appliedGiftCardIds = inputs.giftCardCodes as string[];
      result = await cart.removeGiftCardCodes(appliedGiftCardIds);
      break;
    }
    case CartForm.ACTIONS.BuyerIdentityUpdate: {
      result = await cart.updateBuyerIdentity({
        ...inputs.buyerIdentity,
      });
      break;
    }
    default:
      return invalid('Acțiune necunoscută.');
  }

  const cartId = result?.cart?.id;
  const headers = cartId ? cart.setCartId(result.cart.id) : new Headers();
  const {cart: cartResult, errors, warnings} = result;

  // Same-site paths only: never an open redirect.
  const redirectTo = formData.get('redirectTo');
  if (typeof redirectTo === 'string' && redirectTo) {
    status = 303;
    headers.set('Location', safeLocalPath(redirectTo, '/cart'));
  }

  return data(
    {
      cart: cartResult,
      errors,
      warnings,
      analytics: {
        cartId,
      },
    },
    {status, headers},
  );
}

export async function loader({context}: Route.LoaderArgs) {
  const {cart} = context;
  return await cart.get();
}

export default function Cart() {
  const cart = useLoaderData<typeof loader>();

  return (
    <div className="cart">
      <span className="eyebrow">Comanda ta</span>
      <h1>Coșul tău</h1>
      <CartMain layout="page" cart={cart} />
    </div>
  );
}

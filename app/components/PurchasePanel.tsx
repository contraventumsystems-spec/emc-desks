import {useEffect, useRef, useState} from 'react';
import {useFetcher} from 'react-router';
import {CartForm} from '@shopify/hydrogen';
import {useAside} from '~/components/Aside';
import {ButtonLink} from '~/components/Button';
import {MAX_LINE_QUANTITY} from '~/lib/commerce';

/** A Shopify variant as the product page loads it. */
export type PurchasableVariant = {
  id: string;
  availableForSale: boolean;
  title: string;
  price: {amount: string; currencyCode: string};
  selectedOptions: {name: string; value: string}[];
  image?: {url: string; altText?: string | null; width?: number | null; height?: number | null} | null;
  product: {title: string; handle: string};
};

export type PurchaseMode =
  /** variant exists and is for sale */
  | 'buy'
  /** variant exists, temporarily not for sale */
  | 'unavailable'
  /** this option combination has no Shopify variant */
  | 'missing'
  /** the piece is sold through a personal quote only */
  | 'quote';

const ADD_KEY = 'pdp-add-to-cart';
const BUY_KEY = 'pdp-buy-now';

/** Cart mutation result (see CART_MUTATE_FRAGMENT). */
type CartActionData = {
  cart: {
    lines?: {nodes?: Array<{quantity: number; merchandise?: {id?: string} | null}>};
  } | null;
  errors?: Array<{message: string}>;
  warnings?: Array<{message: string}>;
};
type BuyNowData = {ok: false; error: string; adjustedQuantity?: number};

/**
 * Buy box actions, one component for every product page:
 * - Adaugă în coș: adds the exact variant to the session basket; the drawer
 *   opens only after Shopify confirmed the line.
 * - Cumpără acum: separate cart, straight to Shopify Checkout, basket untouched.
 * - Cere ofertă personalizată: the bespoke path, always available.
 */
export function PurchasePanel({
  mode,
  variant,
  quoteHref,
  onPickAvailable,
  quoteNote,
}: {
  mode: PurchaseMode;
  variant: PurchasableVariant | null;
  quoteHref: string;
  /** offered when the chosen combination cannot be bought */
  onPickAvailable?: () => void;
  /** why a quote is needed, when it is not a one-off piece */
  quoteNote?: string;
}) {
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState<{tone: 'error' | 'info'; text: string} | null>(null);
  const {open} = useAside();
  const add = useFetcher<CartActionData>({key: ADD_KEY});
  const buy = useFetcher<BuyNowData>({key: BUY_KEY});
  const addPrev = useRef(add.state);
  const buyPrev = useRef(buy.state);
  const busy = add.state !== 'idle' || buy.state !== 'idle';

  // a new selection starts clean
  useEffect(() => {
    setMessage(null);
    setQuantity(1);
  }, [variant?.id]);

  // add to cart: open the drawer only after a confirmed success
  useEffect(() => {
    const was = addPrev.current;
    addPrev.current = add.state;
    if (was === 'idle' || add.state !== 'idle' || !add.data) return;
    const {errors, warnings, cart} = add.data;
    if (errors?.length) {
      setMessage({tone: 'error', text: 'Nu am putut adăuga piesa în coș. Încearcă din nou.'});
      return;
    }
    const inCart = cart?.lines?.nodes?.some((l) => l.merchandise?.id === variant?.id);
    if (!inCart) {
      setMessage({tone: 'error', text: 'Piesa nu a ajuns în coș. Încearcă din nou.'});
      return;
    }
    setMessage(
      warnings?.length
        ? {tone: 'info', text: 'Cantitatea a fost ajustată după stocul disponibil. Verifică coșul.'}
        : null,
    );
    open('cart');
  }, [add.state, add.data, open, variant?.id]);

  // buy now: success leaves the site for Shopify Checkout, so only errors land here
  useEffect(() => {
    const was = buyPrev.current;
    buyPrev.current = buy.state;
    if (was === 'idle' || buy.state !== 'idle' || !buy.data) return;
    if (buy.data.adjustedQuantity) setQuantity(buy.data.adjustedQuantity);
    setMessage({tone: 'error', text: buy.data.error});
  }, [buy.state, buy.data]);

  if (mode === 'quote') {
    return (
      <div className="pdp-actions">
        <ButtonLink to={quoteHref} className="btn-block">
          Cere ofertă personalizată
        </ButtonLink>
        <p className="pdp-note">
          {quoteNote ??
            'Piesă unicat, realizată pe bază de ofertă: confirmăm prețul ferm, termenul și detaliile înainte de producție.'}
        </p>
      </div>
    );
  }

  if (mode !== 'buy' || !variant) {
    return (
      <div className="pdp-actions">
        <button type="button" className="btn btn-block" disabled>
          {mode === 'unavailable' ? 'Indisponibil' : 'Combinație indisponibilă'}
        </button>
        <p className="pdp-note" role="status">
          {mode === 'unavailable'
            ? 'Această variantă nu este disponibilă momentan. Alege altă finisare sau cere o ofertă.'
            : 'Combinația aleasă nu se vinde online. Alege o variantă disponibilă sau cere o ofertă pentru ea.'}
        </p>
        {onPickAvailable && (
          <button type="button" className="btn-ghost btn-block" onClick={onPickAvailable}>
            Alege o variantă disponibilă
          </button>
        )}
        <ButtonLink to={quoteHref} variant="ghost" className="btn-block" chip={false}>
          Cere ofertă personalizată
        </ButtonLink>
      </div>
    );
  }

  const lines = [{merchandiseId: variant.id, quantity, selectedVariant: variant}];

  return (
    <div className="pdp-actions" aria-busy={busy}>
      <div className="buy-row">
        <div className="qty" role="group" aria-label="Cantitate">
          <button
            type="button"
            className="qty-btn"
            aria-label="Scade cantitatea"
            disabled={quantity <= 1 || busy}
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
          >
            −
          </button>
          <output className="qty-value" aria-live="polite" aria-label={`Cantitate: ${quantity}`}>
            {quantity}
          </output>
          <button
            type="button"
            className="qty-btn"
            aria-label="Crește cantitatea"
            disabled={quantity >= MAX_LINE_QUANTITY || busy}
            onClick={() => setQuantity((q) => Math.min(MAX_LINE_QUANTITY, q + 1))}
          >
            +
          </button>
        </div>

        <CartForm
          route="/cart"
          action={CartForm.ACTIONS.LinesAdd}
          inputs={{lines}}
          fetcherKey={ADD_KEY}
        >
          <button type="submit" className="btn btn-block btn-buy" disabled={busy}>
            {add.state !== 'idle' ? 'Se adaugă…' : 'Adaugă în coș'}
          </button>
        </CartForm>
      </div>

      <buy.Form method="post" action="/api/buy-now">
        <input type="hidden" name="merchandiseId" value={variant.id} />
        <input type="hidden" name="quantity" value={quantity} />
        <button type="submit" className="btn-ghost btn-block" disabled={busy}>
          {buy.state !== 'idle' ? 'Se deschide plata…' : 'Cumpără acum'}
        </button>
      </buy.Form>

      <p
        className={`pdp-note${message?.tone === 'error' ? ' is-error' : ''}`}
        role={message?.tone === 'error' ? 'alert' : 'status'}
      >
        {message?.text ??
          'Plata se face securizat în Shopify Checkout. Metodele de plată disponibile sunt afișate la finalizarea comenzii.'}
      </p>

      <ButtonLink to={quoteHref} variant="ghost" className="btn-block" chip={false}>
        Altă dimensiune? Cere ofertă personalizată
      </ButtonLink>
    </div>
  );
}

# Shopify setup for the client demo (test orders)

The storefront code is ready: **Adaugă în coș**, **Cumpără acum** and
**Finalizează comanda** go to real Shopify Checkout. They only appear for a
piece once Shopify has a product with the same handle. Until then the piece
stays quote-only (**Cere ofertă personalizată**). Nothing is simulated.

Steps 1–6 happen in Shopify Admin and need the store owner's login.

## 1. Check the store type first

Admin → Settings → Plan.

- **Development store** (Partner / Dev Dashboard): test orders are fine.
- **Client transfer store**: use only the Bogus Gateway (step 4). Do not
  place manual, COD or draft orders there; Shopify warns this can lock order
  processing.
- **Live paid store**: do not test with real cards. Use Shopify Payments test
  mode (step 4) or a separate development store for the demo.

## 2. Import the products

```powershell
node scripts/shopify-products-csv.mjs https://<your-oxygen-deployment>
```

- Writes `shopify/emc-products.csv`: 9 products, 232 variants (River stays
  bespoke on purpose). The URL is optional: it attaches the studio renders as
  product images. Use a deployment that already serves `/renders/*.webp`.
- Admin → Products → Import → upload the CSV.
- Prices are the catalog's indicative prices, the same for every variant of a
  model. Correct them in Admin with EMC before any real sale.
- Variants are not stock-tracked (made to order). Remove a combination that
  EMC does not make: the page then shows **Combinație indisponibilă** and
  offers the closest available variant.

## 3. Make the products visible to the Hydrogen storefront

Admin → Products → select all → **Include in sales channels** → the Hydrogen
storefront of this deployment. Without this, the storefront keeps showing
quote-only and indicative prices.

## 4. Payments for the demo

Admin → Settings → Payments.

- Development store: **Add payment method → (for testing) Bogus Gateway**.
  At checkout use card number `1` (success), any name, any future expiry,
  any CVV. `2` simulates a declined card.
- Shopify Payments store: turn on **Test mode**, then use Shopify's test card
  `4242 4242 4242 4242`. Turn test mode off after the demo.
- Ramburs (COD): **Manual payment methods → Cash on Delivery (COD)**, with
  Romanian instructions. Only in a development store for testing; see step 1.

The site no longer shows Visa, Mastercard, Apple Pay or ramburs marks. It
says that checkout shows the available methods. Add marks back only after
checkout shows those methods.

## 5. Market, shipping, language

- Settings → Markets: Romania active, currency RON.
- Settings → Shipping and delivery: a Romania zone with at least one rate
  (for example "Livrare și montaj EMC", 0 lei for the demo). Without a rate,
  checkout blocks at the shipping step.
- Settings → Languages: Romanian, so checkout is in Romanian.
- Settings → Checkout: guest checkout on; logo and colours under Customize.

## 6. Policies and legal data (launch blockers, not demo blockers)

- Settings → Policies: shipping, refund, terms and privacy texts approved by
  EMC. The site renders them at `/policies/...`. Until then those pages say
  the text is being approved and give the phone and e-mail.
- `app/lib/brand.ts` → `company.cui` / `company.regCom`: real values from
  EMC. They are hidden while `null`.
- Have the 14-day return claim reviewed for made-to-order pieces before launch.

## 7. Deploy and check

- Push the branch. Oxygen builds a preview, and its environment already has
  the store's Storefront API token. No secret goes in the repo.
- In Hydrogen → Storefront → Deployments, make the preview **public** before
  you send the link. Then open it in a private window.
- Optional local run against the real store:
  `npx shopify hydrogen link` then `npx shopify hydrogen env pull`.

## 8. Demo walkthrough (about 90 seconds)

1. Home → Birouri → Zenit.
2. Change size, frame and wood. Price, specifications and URL follow the
   choice.
3. **Adaugă în coș**: the drawer opens with the exact variant.
4. **Finalizează comanda**: Shopify Checkout in RON.
5. Test address in Romania → shipping rate → test card `1` (Bogus) → order.
   The order then appears in Admin → Orders, marked as a test.
6. Back on the site: **Cumpără acum** on another model. Checkout contains
   only that piece. The basket is unchanged.
7. River → **Cere ofertă personalizată**: the bespoke path.

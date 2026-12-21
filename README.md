# EMC — Electro Metal Construct · Storefront

Custom Shopify storefront for EMC (premium metal + solid wood furniture, Romania).
Built with **Shopify Hydrogen** (React Router 7) and deployed on **Oxygen**.

Language: Romanian (`lang="ro"`, Storefront API context `RO/RO`).

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

Without a linked store the app uses **mock.shop** for cart/checkout and shows the
EMC **demo catalog** (see below).

## Connect to Shopify (Hydrogen + Oxygen)

1. In Shopify admin, install the **Hydrogen** sales channel and create a storefront.
2. In the storefront settings choose **Deployments → Connect GitHub**, select
   `contraventumsystems-spec/emc-desks`, branch `main`. Every push to `main`
   deploys to production; every other branch gets a preview URL.
3. Locally, link the project and pull environment variables:

   ```bash
   npx shopify hydrogen link
   npx shopify hydrogen env pull
   ```

4. In the admin set up **Markets → Romania (RON)** and the **Romanian** language.

## Demo catalog vs. real Shopify data

`app/lib/catalog.ts` holds ~10 demo products and 4 categories, with SVG
placeholder renders (`app/components/ProductArt.tsx`).

- `/collections/:handle` shows the Shopify collection if it exists **and has
  products**; otherwise the demo category with the same handle.
- `/products/:handle` shows the Shopify product if it exists; otherwise the
  demo product (with “Comandă această configurație” → quote form).
- `/collections/all` shows the demo catalog until a real store is linked.

To go live, create collections with handles `birouri`, `paturi`, `mese`
(and products, ideally with the same handles as the demo ones). They replace
the demo automatically. The home page currently renders the demo catalog
directly — switch it to a Shopify collection query once real products exist.

## Brand system

| Token | Value | Use |
| --- | --- | --- |
| `--forest` | `#2F4C2D` | Verde închis — bars, CTA band |
| `--emc` | `#609C5C` | Verde EMC — primary actions, accents |
| `--leaf` | `#A8CDA2` | Verde deschis — accents on dark |
| `--mist` | `#EEF3EC` | Fundal deschis — light sections |
| `--ink` | `#0B0F0C` | Dark surfaces (header, hero, footer) |

Fonts: **Archivo Black** (display, same as the logo) and **Montserrat** (text),
self-hosted via `@fontsource`. Logo files: `EMC_Logo/` and `app/assets/brand/`.

Styles live in `app/styles/app.css` (tokens at the top).
Contact data, navigation and trust claims: `app/lib/brand.ts`.

## Structure

```
app/
  lib/brand.ts           contact, nav, trust claims (edit here)
  lib/catalog.ts         demo catalog (fallback until Shopify has data)
  components/
    Header.tsx Footer.tsx ProductCard.tsx ProductArt.tsx DemoProduct.tsx
    CollectionHero.tsx Icons.tsx
  routes/
    _index.tsx           home
    collections.*.tsx    category pages
    products.$handle.tsx product page (Shopify + demo)
    la-comanda.tsx       custom project / quote request
    despre.tsx           about
```

## Before launch (TODO)

- [ ] Real product photos (replace SVG placeholders) and final prices
- [ ] Confirm warranty terms, lead times and other trust claims in `brand.ts`
- [ ] Company legal data (CUI, Reg. Com., address) in `brand.ts`
- [ ] Policies in Shopify (livrare, retur 14 zile, termeni, GDPR) — linked from footer
- [ ] Quote form: replace `mailto:` with a server action (e-mail / CRM) + photo upload
- [ ] Real reviews (Judge.me / Google) instead of the sample testimonials
- [ ] Cookie consent banner (Shopify Customer Privacy API)

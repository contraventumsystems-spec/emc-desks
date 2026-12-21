# EMC storefront audit — 21 Dec 2026

Scope: Hydrogen storefront (`main` at 35dc857). Reviewed as agency lead after
UX, design and frontend handoff. Covers SEO, AEO (answer engines), security,
mobile UX, motion and color. Section 1 is what this pass changed; section 2
is what still blocks or limits launch.

## 1. Fixed in this pass

### SEO
| Before | After |
| --- | --- |
| No canonical on home, collections, static pages; product canonical was relative | Absolute canonical on every indexable page (`app/lib/seo.ts`) |
| No Open Graph / Twitter cards: shared links had no image or title card | `og:*` + `twitter:summary_large_image` with the studio render of each piece |
| No structured data anywhere | JSON-LD: `FurnitureStore` + `WebSite` (sitewide, with SearchAction), `Product` + `BreadcrumbList` (PDP), `ItemList` + `BreadcrumbList` (collections), `FAQPage` + `ItemList` (home) |
| Sitemap listed only Shopify objects: the 10 catalog pieces were invisible to crawlers | `/sitemap-emc.xml` (17 URLs, image sitemap) linked from `/sitemap.xml` |
| Titles generic ("Consultație \| EMC – …") | Keyword-led titles per page, descriptions clamped to ~158 chars |
| robots.txt let crawlers into `/studio`, `/api/`, variant-param duplicates | Disallowed; variant URLs (`?Cadru=`, `?Lemn=`, `?Dimensiune=`) no longer waste crawl budget |

Product `offers` are emitted **only from Shopify prices**. Indicative catalog
prices never become structured data, so Google cannot flag a price mismatch.

### AEO (ChatGPT, Perplexity, Google AI Overviews, Claude)
- `/llms.txt`: plain-text brief generated from `catalog.ts` + `brand.ts` (key facts, categories, every product with its specs). It cannot drift from the site.
- robots.txt names GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, PerplexityBot, Google-Extended, Applebot-Extended explicitly as allowed.
- FAQ is now `FAQPage` schema: the six answers are quotable verbatim.
- `additionalProperty` on Product carries every spec (dimensions, weight, load, frame, top). Answer engines quote numbers; the site is sold on numbers.

### Security
- CSP: added `object-src 'none'`, `frame-ancestors 'self'` (base-uri was already set by Hydrogen).
- Headers: `X-Frame-Options: SAMEORIGIN`, `Cross-Origin-Opener-Policy: same-origin-allow-popups`, `Strict-Transport-Security` (HTTPS only), wider `Permissions-Policy`.
- `/api/buy-now`: CSRF guard (`Sec-Fetch-Site`, then `Origin`). Verified: a cross-site POST returns 403.
- `/api/buy-now`: a POST without a form body crashed with 500. Now returns 400.
- JSON-LD is escaped (`<` as `\u003c`) so no value can close its script tag.

### Mobile UX
- Home page on a 375 px phone: **16,700 px to 13,100 px** (about 20 to 16 screens), with a new gallery section added.
- Native scroll-snap carousels (`app/components/Carousel.tsx`): no library, browser-native momentum, arrow keys, live counter, progress bar, 44 px buttons, no autoplay.
  - Phone only (below 48em; tablet and desktop keep their grids): six construction reasons, five desk models, beds and tables, four process steps. The highlights carousel also applies on product pages.
  - All viewports: new "Din atelier" gallery (welds, front panel, exploded Zenit, Vector L, River, Orbit), each card linking to its product.

### Motion (phones get their own language)
- Page transitions on screens below 64em work like a native app: a link pushes the new page in from the right, and Back pops it out to the right. Desktop keeps the existing recede/rise transition.
- Carousel slides scale and fade toward the snap point (scroll-driven, compositor-only, progressive enhancement).
- On phones, reveals rise further (36 / 56 px) and settle from 96% scale, so they read at arm's length.
- Tap feedback: product and gallery media press in under the finger.
- Reading-progress hairline (oak gradient) at the top on phones and tablets.
- Reduced motion is respected throughout. Only transform and opacity animate, per the house rule.

### Color depth and contrast
- Secondary text contrast raised: dark `#8e8c86` to `#a3a099` (about 7.9:1), light `#64625d` to `#57554f` (about 6.6:1). Hairlines slightly stronger.
- Static layered light on every surface: a warm oak key light and a cool forest fill. Flat ink and paper planes now have volume, and stacked sections separate.
- New third surface `data-theme="forest"`, from the logo green (`#243B22`). The gallery uses it.
- Accent per surface (`--accent`): bright oak on ink, leaf on forest, deep oak on paper. It is used on eyebrows, step numbers, highlight indexes, carousel bars and two-tone headlines.
- Depth on interactive objects: shadowed buttons, product-card plates with an inner top highlight, mobile carousel cards as raised plates.

## 2. Still open (needs client or ops)

### Launch blockers
1. **Legal identity**: `BRAND.company.cui` and `regCom` are `null`. Romanian e-commerce law (and ANPC) requires CUI, Reg. Com. and a registered address in the footer. Add the real address to `organizationLd` when known.
2. **Prices**: catalog prices are "indicative placeholders". Load every piece into Shopify (`shopify/emc-products.csv`) so cards, checkout and `Product.offers` agree.
3. **Quote form** (`/la-comanda`) opens `mailto:`. On phones without a mail app it fails silently, and leads are lost. Replace it with a server action (Shopify Flow, Resend or a CRM webhook). Add rate limiting and a honeypot when you do.
4. **Claims to confirm**: edition size 25, 5-year warranty, 150 kg test load, 3–5 week lead time (`brand.ts` TODOs). These now appear in schema and `/llms.txt`, so answer engines will repeat them.

### Next growth steps
- **Reviews**: add `aggregateRating` only after real reviews exist (Judge.me or Shopify Product Reviews). Fabricated ratings risk a manual penalty.
- **Google Search Console + Bing Webmaster**: submit `/sitemap.xml`, then check the Product and FAQ rich-result reports.
- **Content for AEO**: 3–4 long-form guides answer the queries buyers ask, for example "birou pentru 3 monitoare" (desk for three monitors), "birou executiv din lemn masiv" (solid-wood executive desk) and "oțel vs PAL" (steel vs particleboard). The blog routes already exist.
- **Images**: renders are single-size WebP (up to 124 KB). Add `srcset` (800 / 1600 px) to save about 60% on phones.
- **Analytics**: Shopify Analytics is wired up, but no GA4 or Meta pixel is present. Add them behind consent (`withPrivacyBanner` is currently `false`). EU traffic needs the consent banner on.
- **Dev warning**: the React "Extra attributes from the server: nonce" warning appears in development only. It comes from Hydrogen/React Router and is harmless in production.

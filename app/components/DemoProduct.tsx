import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Link, useSearchParams} from 'react-router';
import {Analytics} from '@shopify/hydrogen';
import {ProductArt} from '~/components/ProductArt';
import {DemoProductCard} from '~/components/ProductCard';
import {DeskViewer, type ViewerView} from '~/components/DeskViewer';
import {ButtonA} from '~/components/Button';
import {Reveal} from '~/components/motion/Reveal';
import {Comparison, Highlights} from '~/components/home/Proof';
import {IconCheck, IconClock, IconRuler, IconShield, IconTruck} from '~/components/Icons';
import {PurchasePanel, type PurchasableVariant, type PurchaseMode} from '~/components/PurchasePanel';
import {useAside} from '~/components/Aside';
import {BRAND} from '~/lib/brand';
import {FRAME_FINISH} from '~/lib/desk3d/models';
import {
  formatLei,
  forWood,
  getCategory,
  getProductsByCategory,
  normalizeText,
  type DemoProduct,
} from '~/lib/catalog';
import {commerceFor, formatMoney, type CommerceIndex, type Money} from '~/lib/commerce';

const WOOD_SWATCH: Record<string, string> = {
  'Stejar natur': 'linear-gradient(135deg,#cba77b,#ad875c)',
  'Stejar afumat': 'linear-gradient(135deg,#86634a,#5a4030)',
  Nuc: 'linear-gradient(135deg,#6b4730,#3a2416)',
};

const VIEWS: {key: ViewerView; label: string}[] = [
  {key: 'perspective', label: 'Perspectivă'},
  {key: 'front', label: 'Frontal'},
  {key: 'anatomy', label: 'Anatomie'},
];

type ShopifyData = {id: string; variants: PurchasableVariant[]} | null;

const same = (a: string, b: string) => normalizeText(a) === normalizeText(b);

/** The Shopify variant whose options equal the selection (every option). */
function findVariant(variants: PurchasableVariant[], selected: Record<string, string>) {
  const names = Object.keys(selected);
  return (
    variants.find((v) =>
      names.every((n) =>
        v.selectedOptions.some((o) => same(o.name, n) && same(o.value, selected[n])),
      ),
    ) ?? null
  );
}

/** Units in option labels: "Dimensiune (cm)". */
const optionLabel = (name: string) =>
  name === 'Dimensiune' || name === 'Saltea' ? `${name} (cm)` : name;

/**
 * Product page for catalog pieces, structured like an engineered product
 * page: configurator + buy box, then a jump nav into the proof (highlights,
 * specifications, comparison, delivery). The 3D view follows every option.
 *
 * The selection lives in the URL (?Dimensiune=…&Cadru=…&Lemn=…): reload, Back
 * and shared links restore it. When Shopify has the product, the selection is
 * mapped to a real variant (price, availability, cart); otherwise the piece
 * stays quote-only.
 */
export function DemoProductView({
  product,
  shopify,
  commerceIndex,
}: {
  product: DemoProduct;
  shopify: ShopifyData;
  /** Shopify prices for the related-piece cards */
  commerceIndex?: CommerceIndex | null;
}) {
  const [params, setParams] = useSearchParams();
  const sellable = product.purchase !== 'quote' && shopify && shopify.variants.length > 0;

  const defaults = useMemo(() => {
    const base = Object.fromEntries(
      product.options.map((o) => [
        o.name,
        o.name === 'Dimensiune' ? o.values[Math.min(1, o.values.length - 1)] : o.values[0],
      ]),
    );
    // start on a combination that can actually be bought, when there is one
    if (sellable && !findVariant(shopify.variants, base)?.availableForSale) {
      const firstAvailable = shopify.variants.find((v) => v.availableForSale);
      if (firstAvailable) {
        for (const o of product.options) {
          const match = firstAvailable.selectedOptions.find((so) => same(so.name, o.name));
          const value = match && o.values.find((v) => same(v, match.value));
          if (value) base[o.name] = value;
        }
      }
    }
    return base;
  }, [product, shopify, sellable]);

  const selected = useMemo(
    () =>
      Object.fromEntries(
        product.options.map((o) => {
          const fromUrl = params.get(o.name);
          const valid = fromUrl ? o.values.find((v) => same(v, fromUrl)) : undefined;
          return [o.name, valid ?? defaults[o.name]];
        }),
      ) as Record<string, string>,
    [params, product, defaults],
  );

  const setSelected = useCallback(
    (next: Record<string, string>) => {
      const p = new URLSearchParams(params);
      for (const [k, v] of Object.entries(next)) p.set(k, v);
      setParams(p, {replace: true, preventScrollReset: true});
    },
    [params, setParams],
  );

  const variant = sellable ? findVariant(shopify.variants, selected) : null;
  const mode: PurchaseMode = !sellable
    ? 'quote'
    : !variant
      ? 'missing'
      : variant.availableForSale
        ? 'buy'
        : 'unavailable';

  /** Closest variant for sale: shares the most options with the selection. */
  const pickAvailable = useMemo(() => {
    if (!sellable || mode === 'buy') return undefined;
    let best: PurchasableVariant | null = null;
    let bestScore = -1;
    for (const v of shopify.variants) {
      if (!v.availableForSale) continue;
      const score = Object.entries(selected).filter(([n, val]) =>
        v.selectedOptions.some((o) => same(o.name, n) && same(o.value, val)),
      ).length;
      if (score > bestScore) {
        best = v;
        bestScore = score;
      }
    }
    if (!best) return undefined;
    const target = best;
    return () => {
      const next: Record<string, string> = {};
      for (const o of product.options) {
        const so = target.selectedOptions.find((x) => same(x.name, o.name));
        const value = so && o.values.find((v) => same(v, so.value));
        if (value) next[o.name] = value;
      }
      setSelected(next);
    };
  }, [sellable, mode, shopify, selected, product, setSelected]);

  const [view, setView] = useState<ViewerView>('perspective');
  const category = getCategory(product.category);
  const isDesk = product.category === 'birouri';
  const related = getProductsByCategory(product.category)
    .filter((p) => p.handle !== product.handle)
    .slice(0, 3);
  const wood = selected['Lemn'];
  const size = selected['Dimensiune'] ?? selected['Saltea'];
  /** Spec text for the current selection: wood name and chosen size. */
  const specText = (label: string, value: string) => {
    let text = forWood(value, wood);
    // "180 × 80 × 75 cm" follows the chosen size "200 × 90" (height kept)
    if (label === 'Dimensiuni' && selected['Dimensiune']) {
      const height = text.match(/×\s*(\d+)\s*cm$/)?.[1];
      if (height && text.split('×').length === 3) {
        text = `${selected['Dimensiune']} × ${height} cm`;
      }
    }
    if (label === 'Dimensiuni saltea' && selected['Saltea']) {
      text = `${selected['Saltea']} cm`;
    }
    return text;
  };
  const spec = (label: string) => {
    const s = product.specs.find((x) => x.label.startsWith(label));
    return s ? specText(s.label, s.value) : undefined;
  };

  const quoteParams = new URLSearchParams({
    model: product.title,
    produs: product.handle,
    categorie: category?.title ?? '',
    config: Object.entries(selected)
      .map(([k, v]) => `${k}: ${v}`)
      .join(', '),
  });
  if (size) quoteParams.set('dimensiuni', `${size} cm`);
  const quoteHref = `/la-comanda?${quoteParams.toString()}`;

  const price: Money | null = variant?.price
    ? {amount: variant.price.amount, currencyCode: variant.price.currencyCode as Money['currencyCode']}
    : null;

  // sticky buy bar on phones once the buy box has scrolled away
  const actionsRef = useRef<HTMLDivElement>(null);
  const [barVisible, setBarVisible] = useState(false);
  const {type: overlay} = useAside();
  useEffect(() => {
    const el = actionsRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => setBarVisible(!e.isIntersecting && e.boundingClientRect.top < 0),
      {threshold: 0},
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  // hidden while a drawer/menu is open; never focusable while hidden
  const barShown = barVisible && overlay === 'closed';
  const barRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (barRef.current) barRef.current.inert = !barShown;
  }, [barShown]);

  return (
    <div>
      <div className="container">
        <div className="pdp">
          <div className="pdp-gallery">
            <nav className="breadcrumbs" aria-label="Breadcrumb">
              <Link to="/" viewTransition>
                Acasă
              </Link>
              <span>/</span>
              {category && (
                <Link to={`/collections/${category.handle}`} viewTransition>
                  {category.title}
                </Link>
              )}
              <span>/</span>
              <span>{product.title}</span>
            </nav>
            {product.art === 'custom' ? (
              <div className="pdp-stage">
                <ProductArt variant={product.art} title={product.title} />
              </div>
            ) : (
              <DeskViewer
                art={product.art}
                title={`${product.title} — ${product.subtitle}`}
                frame={selected['Cadru']}
                wood={selected['Lemn']}
                view={view}
              />
            )}
            <p className="pdp-render-note label">
              Randare 3D orientativă · finisajul real poate varia ușor
            </p>
            <div className="pdp-views" role="group" aria-label="Unghi de vizualizare">
              {VIEWS.map((v) => (
                <button
                  key={v.key}
                  type="button"
                  className={`pdp-view-btn${view === v.key ? ' active' : ''}`}
                  aria-pressed={view === v.key}
                  onClick={() => setView(v.key)}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </div>

          <div className="pdp-info">
            <span className="eyebrow">{category?.kicker}</span>
            <h1>{product.title}</h1>
            <p className="pdp-sub">{forWood(product.subtitle, wood)}</p>
            <div className="chips">
              {spec('Dimensiuni') && <span className="chip">{spec('Dimensiuni')}</span>}
              {spec('Greutate') && <span className="chip">{spec('Greutate')}</span>}
              {spec('Sarcină') && <span className="chip">{spec('Sarcină')} sarcină</span>}
              {(spec('Blat') || spec('Tăblie')) && <span className="chip">{spec('Blat') ?? spec('Tăblie')}</span>}
            </div>

            <div className="pdp-price">
              {price ? (
                <>
                  <strong>{formatMoney(price)}</strong>
                  <small>TVA inclus · execuție {product.leadTime}</small>
                </>
              ) : (
                <>
                  <strong>{formatLei(product.price)}</strong>
                  <small>
                    {mode === 'missing'
                      ? 'de la · combinația aleasă nu are preț online'
                      : 'de la · preț orientativ, ferm în ofertă'}
                  </small>
                </>
              )}
            </div>

            {product.options.map((o) => (
              <div className="option-group" key={o.name}>
                <h5 id={`opt-${o.name}`}>
                  {optionLabel(o.name)}
                  <span>{selected[o.name]}</span>
                </h5>
                <div className="option-values" role="group" aria-labelledby={`opt-${o.name}`}>
                  {o.values.map((v) => {
                    const sw = FRAME_FINISH[v]
                      ? {background: FRAME_FINISH[v]}
                      : WOOD_SWATCH[v]
                        ? {background: WOOD_SWATCH[v]}
                        : null;
                    return (
                      <button
                        key={v}
                        type="button"
                        className={`option-pill${selected[o.name] === v ? ' active' : ''}`}
                        aria-pressed={selected[o.name] === v}
                        onClick={() => setSelected({[o.name]: v})}
                      >
                        {sw && <span className="swatch-dot" style={sw} />}
                        {v}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}


            <div ref={actionsRef}>
              <PurchasePanel
                mode={mode}
                variant={variant}
                quoteHref={quoteHref}
                onPickAvailable={pickAvailable}
                quoteNote={
                  product.purchase === 'quote'
                    ? undefined
                    : 'Comanda online pentru acest model nu este încă activă. Cere oferta: confirmăm prețul ferm, termenul și detaliile.'
                }
              />
            </div>
            <ul className="pdp-meta">
              <li>
                <IconClock size={18} /> Execuție în {product.leadTime}, după aprobarea proiectului
              </li>
              <li>
                <IconTruck size={18} /> Livrat și montat de echipa noastră, în toată țara
              </li>
              <li>
                <IconRuler size={18} /> Altă dimensiune? O calculăm la centimetru
              </li>
            </ul>
            <ButtonA href={BRAND.phoneHref} variant="ghost" className="btn-block pdp-phone">
              Întreabă atelierul · {BRAND.phone}
            </ButtonA>

            <div className="pdp-assurance">
              <div>
                <IconShield size={20} />5 ani garanție la structură
              </div>
              <div>
                <IconTruck size={20} />
                Livrare și montaj
              </div>
              <div>
                <IconCheck size={20} />
                Plată securizată Shopify
              </div>
            </div>
          </div>
        </div>
      </div>

      <nav className="jump-nav" aria-label="Secțiuni produs">
        <div className="container">
          <a href="#detalii">Detalii</a>
          <a href="#specificatii">Specificații</a>
          {isDesk && <a href="#constructie">Construcție</a>}
          {isDesk && <a href="#comparatie">Comparație</a>}
          <a href="#livrare">Livrare</a>
        </div>
      </nav>

      <Reveal className="section" data-theme="dark" id="detalii">
        <div className="container grid-2">
          <div>
            <span className="eyebrow" data-fade>
              Despre {product.title}
            </span>
            <h2 data-split style={{marginTop: '1rem'}}>
              {forWood(product.subtitle, wood)}.
            </h2>
          </div>
          <div>
            <p className="lead" data-fade>
              {forWood(product.description, wood)}
            </p>
            <ul className="check-list" data-fade>
              {product.highlights.map((h) => (
                <li key={h}>
                  <IconCheck size={18} />
                  <span style={{color: 'var(--fg)'}}>{forWood(h, wood)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Reveal>

      <Reveal className="section" data-theme="light" id="specificatii">
        <div className="container grid-2">
          <div>
            <span className="eyebrow" data-fade>
              Specificații
            </span>
            <h2 data-split style={{marginTop: '1rem'}}>
              Măsurat, <span className="em">nu descris.</span>
            </h2>
          </div>
          <table className="spec-table" data-fade>
            <tbody>
              {product.specs.map((s) => (
                <tr key={s.label}>
                  <th>{s.label}</th>
                  <td>{specText(s.label, s.value)}</td>
                </tr>
              ))}
              <tr>
                <th>Execuție</th>
                <td>{product.leadTime}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Reveal>

      {isDesk && (
        <>
          <Reveal className="section" data-theme="dark" id="constructie">
            <div className="container">
              <div className="section-head">
                <div>
                  <span className="eyebrow" data-fade>
                    Construcție
                  </span>
                  <h2 data-split>
                    Șase motive pentru care <span className="em">durează decenii.</span>
                  </h2>
                </div>
              </div>
              <Highlights />
            </div>
          </Reveal>
          <Reveal className="section" data-theme="light" id="comparatie">
            <div className="container">
              <div className="section-head">
                <div>
                  <span className="eyebrow" data-fade>
                    Comparație
                  </span>
                  <h2 data-split>
                    Nu toate birourile <span className="em">sunt construite la fel.</span>
                  </h2>
                </div>
              </div>
              <div data-fade>
                <Comparison />
              </div>
            </div>
          </Reveal>
        </>
      )}

      <Reveal className="section" data-theme="dark" id="livrare">
        <div className="container grid-2">
          <div>
            <span className="eyebrow" data-fade>
              Livrare și retur
            </span>
            <h2 data-split style={{marginTop: '1rem'}}>
              Ajunge montat. <span className="em">Tu doar te așezi.</span>
            </h2>
          </div>
          <div className="faq" data-fade>
            <details open>
              <summary>Cum se face livrarea?</summary>
              <p>
                Piesa este fabricată după aprobarea proiectului. O livrăm și o
                montăm cu echipa noastră, oriunde în țară, iar ambalajele pleacă
                odată cu noi.
              </p>
            </details>
            <details>
              <summary>Pot returna produsul?</summary>
              <p>
                Pentru piesele din catalog ai dreptul legal de retur în 14 zile,
                conform OUG 34/2014. Piesele cu dimensiuni personalizate sunt
                fabricate special pentru tine.
              </p>
            </details>
            <details>
              <summary>Ce garanție are?</summary>
              <p>Structura metalică: 5 ani. Lemnul și finisajele: 2 ani.</p>
            </details>
          </div>
        </div>
      </Reveal>

      {related.length > 0 && (
        <Reveal className="section" data-theme="light">
          <div className="container">
            <div className="section-head">
              <div>
                <span className="eyebrow" data-fade>
                  Din aceeași gamă
                </span>
                <h2 data-split>
                  Alte forme, <span className="em">aceeași construcție.</span>
                </h2>
              </div>
            </div>
            <div className="products-grid">
              {related.map((p, i) => (
                <div key={p.handle} data-fade data-delay={i * 0.06}>
                  <DemoProductCard product={p} commerce={commerceIndex ? commerceFor(p, commerceIndex) : undefined} />
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      )}

      {/* phones: one bottom bar with the real price once the buy box is out of view */}
      <div
        ref={barRef}
        className={`pdp-sticky${barShown ? ' is-visible' : ''}`}
        aria-hidden={!barShown}
      >
        <div>
          <strong>{product.title}</strong>
          <span>{price ? formatMoney(price) : `de la ${formatLei(product.price)}`}</span>
        </div>
        <button
          type="button"
          className="btn btn-sm"
          onClick={() => {
            // same form, same quantity, same confirmation as the buy box
            const buy = actionsRef.current?.querySelector<HTMLButtonElement>('.btn-buy');
            if (mode === 'buy' && buy && !buy.disabled) return buy.click();
            actionsRef.current?.scrollIntoView({block: 'center'});
            actionsRef.current?.querySelector<HTMLElement>('a, button:not([disabled])')?.focus({preventScroll: true});
          }}
        >
          {mode === 'buy' ? 'Adaugă în coș' : 'Cere ofertă'}
        </button>
      </div>
      <div className="pdp-sticky-spacer" aria-hidden="true" />

      {variant && (
        <Analytics.ProductView
          data={{
            products: [
              {
                id: shopify!.id,
                title: product.title,
                price: variant.price.amount,
                vendor: 'EMC',
                variantId: variant.id,
                variantTitle: variant.title,
                quantity: 1,
              },
            ],
          }}
        />
      )}
    </div>
  );
}

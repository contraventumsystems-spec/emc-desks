import {useState} from 'react';
import {Link} from 'react-router';
import {ProductArt} from '~/components/ProductArt';
import {DemoProductCard} from '~/components/ProductCard';
import {
  IconArrow,
  IconCheck,
  IconClock,
  IconPhone,
  IconReturn,
  IconRuler,
  IconShield,
  IconTruck,
} from '~/components/Icons';
import {BRAND} from '~/lib/brand';
import {
  formatLei,
  getCategory,
  getProductsByCategory,
  type DemoProduct,
} from '~/lib/catalog';

const FRAME_HEX: Record<string, string> = {
  'Negru mat': '#151A16',
  'Alb mat': '#F2F2EE',
  Grafit: '#3A3F3B',
  'Verde EMC': '#609C5C',
};

/**
 * Product page for demo catalog items. Mirrors the layout of the real Shopify
 * product page; "add to cart" is replaced by a quote request until the
 * product exists in Shopify.
 */
export function DemoProductView({product}: {product: DemoProduct}) {
  const [selected, setSelected] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      product.options.map((o) => [
        o.name,
        o.name === 'Dimensiune' ? o.values[Math.min(1, o.values.length - 1)] : o.values[0],
      ]),
    ),
  );
  const [view, setView] = useState(0);
  const category = getCategory(product.category);
  const frame = FRAME_HEX[selected['Cadru']] ?? '#151A16';
  const related = getProductsByCategory(product.category)
    .filter((p) => p.handle !== product.handle)
    .slice(0, 3);

  const quoteHref = `/la-comanda?model=${encodeURIComponent(
    product.title,
  )}&config=${encodeURIComponent(
    Object.entries(selected)
      .map(([k, v]) => `${k}: ${v}`)
      .join(', '),
  )}`;

  const views = [
    {bg: 'linear-gradient(180deg,#e8eee6,#dce5d9)'},
    {bg: 'linear-gradient(180deg,#1b231c,#0b0f0c)'},
    {bg: 'linear-gradient(180deg,#f4efe7,#e9dfd0)'},
    {bg: 'linear-gradient(180deg,#2f4c2d,#1f331e)'},
  ];

  return (
    <>
      <div className="container">
        <nav className="breadcrumbs" style={{paddingTop: '1.5rem', color: 'var(--muted-on-light)'}}>
          <Link to="/">Acasă</Link>
          <span>/</span>
          {category && <Link to={`/collections/${category.handle}`}>{category.title}</Link>}
          <span>/</span>
          <span>{product.title}</span>
        </nav>
        <div className="pdp">
          <div className="pdp-gallery">
            <div className="pdp-stage" style={{background: views[view].bg}}>
              <ProductArt
                variant={product.art}
                frame={view === 1 || view === 3 ? '#E9EFE7' : frame}
                title={product.title}
              />
            </div>
            <div className="pdp-thumbs">
              {views.map((v, i) => (
                <button
                  key={i}
                  type="button"
                  className={`pdp-thumb${i === view ? ' active' : ''}`}
                  style={{background: v.bg}}
                  onClick={() => setView(i)}
                  aria-label={`Imagine ${i + 1}`}
                >
                  <ProductArt
                    variant={product.art}
                    frame={i === 1 || i === 3 ? '#E9EFE7' : frame}
                  />
                </button>
              ))}
            </div>
            <p className="demo-note">
              Imaginile sunt randări provizorii. Vor fi înlocuite cu fotografii
              reale de studio.
            </p>
          </div>

          <div className="pdp-info">
            <span className="eyebrow">{category?.kicker}</span>
            <h1>{product.title}</h1>
            <p className="muted">{product.subtitle}</p>

            <div className="pdp-price">
              <strong>{formatLei(product.price)}</strong>
              <small>TVA inclus · preț orientativ</small>
            </div>

            {product.options.map((o) => (
              <div className="option-group" key={o.name}>
                <h5>
                  {o.name}
                  <span>{selected[o.name]}</span>
                </h5>
                <div className="option-values">
                  {o.values.map((v) => (
                    <button
                      key={v}
                      type="button"
                      className={`option-pill${selected[o.name] === v ? ' active' : ''}`}
                      onClick={() => setSelected((s) => ({...s, [o.name]: v}))}
                    >
                      {FRAME_HEX[v] && (
                        <span className="swatch-dot" style={{background: FRAME_HEX[v]}} />
                      )}
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <ul className="pdp-meta">
              <li>
                <IconClock size={18} /> Termen de execuție: <strong>{product.leadTime}</strong>
              </li>
              <li>
                <IconTruck size={18} /> Livrare și montaj în toată țara
              </li>
              <li>
                <IconRuler size={18} /> Dimensiuni personalizate la cerere
              </li>
            </ul>

            <div className="pdp-actions">
              <Link to={quoteHref} className="btn btn-block">
                Comandă această configurație <IconArrow size={16} className="arrow" />
              </Link>
              <a href={BRAND.phoneHref} className="btn btn-ghost btn-block">
                <IconPhone size={16} /> Sună-ne: {BRAND.phone}
              </a>
            </div>

            <div className="pdp-assurance">
              <div>
                <IconShield size={20} />
                Garanție 5 ani structură
              </div>
              <div>
                <IconReturn size={20} />
                Retur în 14 zile
              </div>
              <div>
                <IconCheck size={20} />
                Factură fiscală
              </div>
            </div>

            <div className="pdp-details">
              <details open className="faq" style={{borderTop: '1px solid var(--line-on-light)'}}>
                <summary>Descriere</summary>
                <p>{product.description}</p>
                <ul className="check-list" style={{marginTop: 0, paddingBottom: '1.5rem'}}>
                  {product.highlights.map((h) => (
                    <li key={h}>
                      <IconCheck size={18} />
                      <span style={{color: 'var(--ink)'}}>{h}</span>
                    </li>
                  ))}
                </ul>
              </details>
              <details className="faq">
                <summary>Specificații tehnice</summary>
                <table className="spec-table" style={{marginBottom: '1.5rem'}}>
                  <tbody>
                    {product.specs.map((s) => (
                      <tr key={s.label}>
                        <th>{s.label}</th>
                        <td>{s.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </details>
              <details className="faq">
                <summary>Livrare, montaj și retur</summary>
                <p>
                  Produsul este fabricat după confirmarea comenzii. Îl livrăm cu
                  echipa proprie sau prin curier specializat și îl montăm la tine
                  acasă. Pentru produsele din catalog ai dreptul de retur în 14
                  zile, conform OUG 34/2014.
                </p>
              </details>
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="section section-mist">
          <div className="container">
            <div className="section-head">
              <div>
                <span className="eyebrow">Din aceeași serie</span>
                <h2>S-ar putea să-ți placă</h2>
              </div>
            </div>
            <div className="products-grid">
              {related.map((p) => (
                <DemoProductCard key={p.handle} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

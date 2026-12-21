import {Link, useLoaderData} from 'react-router';
import type {Route} from './+types/_index';
import {Hero} from '~/components/home/Hero';
import {Reveal} from '~/components/motion/Reveal';
import {DemoProductCard} from '~/components/ProductCard';
import {Arrow, ButtonLink} from '~/components/Button';
import {Comparison, Highlights} from '~/components/home/Proof';
import {PRODUCTS, SERIES_ORDER} from '~/lib/catalog';
import {BRAND} from '~/lib/brand';
import {commerceFor, getCommerceIndex} from '~/lib/commerce';

/** Shopify prices for the catalog cards (indicative prices until then). */
export async function loader({context}: Route.LoaderArgs) {
  const storeLinked = Boolean(context.env.PUBLIC_STORE_DOMAIN);
  return {commerceIndex: storeLinked ? await getCommerceIndex(context.storefront) : {}};
}

export const meta: Route.MetaFunction = () => {
  return [
    {title: 'EMC — Birouri din oțel sudat și lemn masiv, fabricate la comandă'},
    {
      name: 'description',
      content:
        'Birouri executive și de gaming din oțel structural sudat dintr-o bucată și stejar masiv de 40 mm. Dimensiuni la centimetru, livrate și montate. De la 6.000 lei.',
    },
  ];
};

export default function Homepage() {
  const {commerceIndex} = useLoaderData<typeof loader>();
  const series = SERIES_ORDER.map((h) => PRODUCTS.find((p) => p.handle === h)!).filter(Boolean);
  const pieces = PRODUCTS.filter((p) => p.category !== 'birouri');

  return (
    <div className="home">
      <Hero />

      <Reveal className="section" data-theme="dark" data-stack aria-labelledby="motive-title">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow" data-fade>
                Construcție
              </span>
              <h2 id="motive-title" data-split>
                Șase motive pentru care <span className="em">durează decenii.</span>
              </h2>
            </div>
            <p className="lead" data-fade>
              Nu vindem adjective. Fiecare promisiune de mai jos are o cifră în
              spate și o îmbinare pe care o poți verifica cu mâna.
            </p>
          </div>
          <Highlights />
        </div>
      </Reveal>

      <Duo />

      <Reveal className="section" data-theme="light" data-stack aria-labelledby="gama-title">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow" data-fade>
                Gama · 5 modele
              </span>
              <h2 id="gama-title" data-split>
                Cinci forme. <span className="em">Toate pe măsura ta.</span>
              </h2>
            </div>
            <div data-fade>
              <p className="lead">
                Pornești de la un model și îl ajustăm la spațiul tău: lungime,
                adâncime, culoare, esență de lemn.
              </p>
              <Link to="/collections/birouri" viewTransition className="text-link" style={{marginTop: '1rem'}}>
                Toate birourile <Arrow size={14} />
              </Link>
            </div>
          </div>
          <div className="products-grid">
            {series.map((p, i) => (
              <div key={p.handle} data-fade data-delay={(i % 3) * 0.06}>
                <DemoProductCard product={p} commerce={commerceFor(p, commerceIndex)} />
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      <Reveal className="section" data-theme="dark" aria-labelledby="comparatie-title">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow" data-fade>
                Comparație
              </span>
              <h2 id="comparatie-title" data-split>
                Nu toate birourile <span className="em">sunt construite la fel.</span>
              </h2>
            </div>
            <p className="lead" data-fade>
              Diferența nu se vede în poze. Se vede după cinci ani, la a treia
              mutare și sub al treilea monitor.
            </p>
          </div>
          <div data-fade>
            <Comparison />
          </div>
        </div>
      </Reveal>

      <Ownership />

      <Reveal className="section" data-theme="dark" aria-labelledby="masura-title">
        <div className="container bespoke">
          <div className="bespoke-media" data-fade data-parallax="4">
            <img
              data-parallax-inner
              src="/renders/zdesk-walnut.webp"
              alt="Zenit cu blat din nuc masiv și cadru negru mat"
              loading="lazy"
              decoding="async"
            />
          </div>
          <div>
            <span className="eyebrow" data-fade>
              La comandă
            </span>
            <h2 id="masura-title" data-split style={{marginTop: '1rem'}}>
              Făcut pe măsura ta, <span className="em">nu a depozitului.</span>
            </h2>
            <p className="lead" data-fade style={{marginTop: '1.25rem'}}>
              Un birou mare nu e un birou mic întins. Proporțiile, grosimile și
              punctele de sprijin se recalculează pentru fiecare dimensiune.
            </p>
            <ul className="bespoke-list" data-fade>
              {[
                ['Dimensiuni', 'la centimetru'],
                ['Culoarea cadrului', 'orice RAL'],
                ['Esența lemnului', 'stejar · stejar afumat · nuc'],
                ['Proiect 3D', 'înainte de producție'],
              ].map(([t, v], i) => (
                <li key={t}>
                  <span>0{i + 1}</span>
                  <strong>{t}</strong>
                  <span>{v}</span>
                </li>
              ))}
            </ul>
            <div className="hero-ctas" data-fade>
              <ButtonLink to="/la-comanda">Programează o consultație</ButtonLink>
            </div>
          </div>
        </div>
      </Reveal>

      <Reveal className="section" data-theme="light" aria-labelledby="proces-title">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow" data-fade>
                Procesul
              </span>
              <h2 id="proces-title" data-split>
                De la primul apel <span className="em">la ultimul șurub strâns.</span>
              </h2>
            </div>
            <p className="lead" data-fade>
              Patru etape, un singur interlocutor. Știi în orice moment unde se
              află biroul tău.
            </p>
          </div>
          <ol className="steps">
            {[
              ['Consultația', '20 de minute, video sau în atelier. Vorbim despre spațiu, echipamente și cum lucrezi.'],
              ['Proiectul', 'Primești randarea 3D și un preț ferm. Nu plătești nimic până nu aprobi.'],
              ['Atelierul', 'Debităm, sudăm, șlefuim și finisăm. 3–5 săptămâni, cu fotografii din producție.'],
              ['Montajul', 'Îl livrăm și îl montăm noi. Pleci cu biroul gata de lucru, fără cutii.'],
            ].map(([t, d], i) => (
              <li className="step" key={t} data-fade data-delay={i * 0.06}>
                <span className="step-no">Etapa 0{i + 1}</span>
                <h3>{t}</h3>
                <p>{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </Reveal>

      <Reveal className="section" data-theme="dark" aria-labelledby="piese-title">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow" data-fade>
                Din același atelier
              </span>
              <h2 id="piese-title" data-split>
                Paturi și mese, <span className="em">cu aceeași rigoare.</span>
              </h2>
            </div>
            <Link to="/collections/all" viewTransition className="text-link" data-fade>
              Toate piesele <Arrow size={14} />
            </Link>
          </div>
          <div className="products-grid">
            {pieces.map((p, i) => (
              <div key={p.handle} data-fade data-delay={(i % 3) * 0.06}>
                <DemoProductCard product={p} commerce={commerceFor(p, commerceIndex)} />
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      <Faq />
    </div>
  );
}

/* ------------------------------------------------------------------ */

function Duo() {
  return (
    <Reveal as="section" className="duo" aria-label="Pentru cine construim">
      <div className="duo-panel" data-theme="light">
        <div>
          <span className="eyebrow" data-fade>
            08:00 · Ziua
          </span>
          <h3 data-split>
            Pentru cei care conduc.
          </h3>
          <p data-fade>
            Loc pentru dosare, laptop și oamenii care intră pe ușă. Panoul
            frontal ascunde tot ce nu trebuie văzut, iar biroul spune despre tine
            ce n-ai timp să spui.
          </p>
        </div>
        <div className="duo-media" data-fade>
          <img src="/renders/zdesk-white.webp" alt="Zenit cu cadru alb mat și blat din stejar" loading="lazy" decoding="async" />
        </div>
        <ul className="duo-list" data-fade>
          <li>
            Suprafață de lucru <span>până la 200 × 90 cm</span>
          </li>
          <li>
            Recepție în L <span>Vector L · 105 cm</span>
          </li>
          <li>
            Cabluri <span>ascunse în panou</span>
          </li>
        </ul>
      </div>
      <div className="duo-panel" data-theme="dark">
        <div>
          <span className="eyebrow" data-fade>
            23:00 · Noaptea
          </span>
          <h3 data-split>Pentru cei care joacă serios.</h3>
          <p data-fade>
            Trei monitoare, brațe prinse de blat, zero oscilații. Cadrul sudat nu
            se mișcă la fiecare click, iar în negru mat și nuc rămâne frumos și
            după ce stingi luminile.
          </p>
        </div>
        <div className="duo-media" data-fade>
          <img src="/renders/zdesk-walnut.webp" alt="Zenit cu blat din nuc și cadru negru mat" loading="lazy" decoding="async" />
        </div>
        <ul className="duo-list" data-fade>
          <li>
            Sarcină testată <span>150 kg</span>
          </li>
          <li>
            Blat pentru brațe de monitor <span>stejar 40 mm</span>
          </li>
          <li>
            Joc în îmbinări <span>zero, e sudat</span>
          </li>
        </ul>
      </div>
    </Reveal>
  );
}

/* ------------------------------------------------------------------ */

function Ownership() {
  return (
    <Reveal className="section" data-theme="light" aria-labelledby="ora-title">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow" data-fade>
              Costul real
            </span>
            <h2 id="ora-title" data-split>
              Cumperi o dată. <span className="em">Calculează pe oră.</span>
            </h2>
          </div>
          <p className="lead" data-fade>
            Biroul e obiectul pe care îl folosești cel mai mult din toată casa sau
            din tot biroul. Împărțit la orele petrecute la el, devine cel mai
            ieftin lucru pe care îl ai.
          </p>
        </div>
        <div className="ledger">
          {[
            {v: '8400', unit: 'lei', label: 'Zenit, configurația de bază'},
            {v: '2000', unit: 'ore / an', label: '8 ore pe zi, 250 de zile'},
            {v: '10', unit: 'ani', label: 'Folosință minimă estimată'},
            {v: '0.42', unit: 'lei / oră', label: 'Cât te costă, de fapt', result: true},
          ].map((x, i) => (
            <div key={x.label} className={`ledger-item${x.result ? ' is-result' : ''}`} data-fade data-delay={i * 0.06}>
              <span className="ledger-value tabular">
                <span data-count={x.v}>{x.v.replace('.', ',')}</span>
                <small className="label" style={{marginLeft: '0.5rem', letterSpacing: 0}}>
                  {x.unit}
                </small>
              </span>
              <span className="label">{x.label}</span>
            </div>
          ))}
        </div>
        <p className="ledger-note">
          Calcul orientativ: 8.400 lei / (2.000 h × 10 ani). Structura are
          garanție 5 ani; blatul din lemn masiv se poate reșlefui și reuleia.
        </p>
      </div>
    </Reveal>
  );
}

/* ------------------------------------------------------------------ */

const FAQ: [string, string][] = [
  [
    'De ce pornește un birou EMC de la 6.000 de lei?',
    'Pentru că e construit, nu asamblat. Cadrul e sudat manual din oțel structural, blatul e din lemn masiv încleiat la noi, iar dimensiunile se calculează pentru spațiul tău. Plătești materiale care durează decenii și ore de lucru, nu un ambalaj.',
  ],
  [
    'Pot comanda dimensiuni mai mari decât în catalog?',
    'Da. Biroul se proiectează pe dimensiunile tale, inclusiv suprafețe pentru trei monitoare sau birouri executive de recepție. Pentru lungimi mari recalculăm grosimile și punctele de sprijin.',
  ],
  [
    'Țin brațele de monitor și echipamentele grele?',
    'Blatul din stejar masiv de 40 mm ține clemele brațelor de monitor fără întăriri suplimentare, iar structura este testată la 150 kg sarcină distribuită.',
  ],
  [
    'Cât durează execuția?',
    'Între 3 și 5 săptămâni după aprobarea proiectului, în funcție de model și finisaje. Termenul exact îl primești în ofertă.',
  ],
  [
    'Cum se face livrarea și montajul?',
    'Livrăm și montăm cu echipa noastră în toată România. Biroul ajunge gata de folosit, iar ambalajele pleacă odată cu noi.',
  ],
  [
    'Ce garanție oferiți?',
    'Structura metalică are garanție 5 ani, iar lemnul și finisajele 2 ani. Pentru piesele din catalog ai și dreptul legal de retur în 14 zile.',
  ],
];

function Faq() {
  return (
    <Reveal className="section" data-theme="light" aria-labelledby="faq-title">
      <div className="container grid-2">
        <div>
          <span className="eyebrow" data-fade>
            Întrebări
          </span>
          <h2 id="faq-title" data-split style={{marginTop: '1rem'}}>
            Înainte să <span className="em">alegi.</span>
          </h2>
          <p className="lead" data-fade style={{marginTop: '1.25rem'}}>
            Nu găsești răspunsul? Sună la {BRAND.phone}. Vorbești direct cu
            oamenii care îți construiesc biroul.
          </p>
        </div>
        <div className="faq" data-fade>
          {FAQ.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </Reveal>
  );
}

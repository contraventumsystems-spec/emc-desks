import {Link, useLoaderData} from 'react-router';
import type {Route} from './+types/_index';
import {Hero} from '~/components/home/Hero';
import {Reveal} from '~/components/motion/Reveal';
import {DemoProductCard} from '~/components/ProductCard';
import {Arrow, ButtonLink} from '~/components/Button';
import {Carousel} from '~/components/Carousel';
import {Comparison} from '~/components/home/Proof';
import {DayNight, HighlightsDeck, LedgerScene, ProcessTimeline, StoryDock} from '~/components/home/Story';
import {PRODUCTS, SERIES_ORDER} from '~/lib/catalog';
import {BRAND} from '~/lib/brand';
import {commerceFor, getCommerceIndex} from '~/lib/commerce';
import {faqLd, itemListLd, seoMeta, siteUrlFrom} from '~/lib/seo';

/** Shopify prices for the catalog cards (indicative prices until then). */
export async function loader({context}: Route.LoaderArgs) {
  const storeLinked = Boolean(context.env.PUBLIC_STORE_DOMAIN);
  return {commerceIndex: storeLinked ? await getCommerceIndex(context.storefront) : {}};
}

export const meta: Route.MetaFunction = ({matches}) => {
  const origin = siteUrlFrom(matches);
  const series = SERIES_ORDER.map((h) => PRODUCTS.find((p) => p.handle === h)!).filter(Boolean);
  return seoMeta({
    origin,
    title: 'EMC — Birouri din oțel sudat și lemn masiv, fabricate la comandă',
    description:
      'Birouri executive și de gaming din oțel structural sudat dintr-o bucată și stejar masiv de 40 mm. Dimensiuni la centimetru, livrate și montate. De la 6.000 lei.',
    path: '/',
    imageAlt: 'Biroul Zenit din oțel sudat și stejar masiv, randare de studio',
    jsonLd: [faqLd(FAQ), itemListLd(origin, 'Birouri EMC – Seria Geometric', series)],
  });
};

export default function Homepage() {
  const {commerceIndex} = useLoaderData<typeof loader>();
  const series = SERIES_ORDER.map((h) => PRODUCTS.find((p) => p.handle === h)!).filter(Boolean);
  const pieces = PRODUCTS.filter((p) => p.category !== 'birouri');

  return (
    <div className="home">
      <Hero />

      <Reveal className="section" data-theme="dark" data-stack="desktop" data-chapter="Construcție" aria-labelledby="motive-title">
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
          <HighlightsDeck />
        </div>
      </Reveal>

      <DayNight />

      <Reveal className="section" data-theme="light" data-stack data-chapter="Modele" aria-labelledby="gama-title">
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
          <Carousel label="Modele de birou" mobileOnly gridClassName="products-grid">
            {series.map((p, i) => (
              <div key={p.handle} data-fade data-delay={(i % 3) * 0.06}>
                <DemoProductCard product={p} commerce={commerceFor(p, commerceIndex)} />
              </div>
            ))}
          </Carousel>
        </div>
      </Reveal>

      <Reveal className="section" data-theme="dark" data-chapter="Comparație" aria-labelledby="comparatie-title">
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

      <Reveal className="section" data-theme="dark" data-chapter="La comandă" aria-labelledby="masura-title">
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

      <Reveal className="section" data-theme="light" data-chapter="Procesul" aria-labelledby="proces-title">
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
          <ProcessTimeline />
        </div>
      </Reveal>

      <Gallery />

      <Reveal className="section" data-theme="dark" data-chapter="Paturi și mese" aria-labelledby="piese-title">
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
          <Carousel label="Paturi și mese" mobileOnly gridClassName="products-grid">
            {pieces.map((p, i) => (
              <div key={p.handle} data-fade data-delay={(i % 3) * 0.06}>
                <DemoProductCard product={p} commerce={commerceFor(p, commerceIndex)} />
              </div>
            ))}
          </Carousel>
        </div>
      </Reveal>

      <Faq />

      <StoryDock />
    </div>
  );
}

/* ------------------------------------------------------------------ */

const GALLERY: {src: string; alt: string; kicker: string; title: string; to: string; portrait?: boolean}[] = [
  {
    src: '/renders/detail-joint.webp',
    alt: 'Îmbinare sudată și șlefuită la colțul cadrului Zenit',
    kicker: 'Detaliu · îmbinare',
    title: 'Sudură continuă, șlefuită până dispare.',
    to: '/products/birou-zenit',
    portrait: true,
  },
  {
    src: '/renders/zdesk-exploded.webp',
    alt: 'Zenit desfăcut în piese: blat, cadru în Z și panou frontal',
    kicker: 'Anatomie · Zenit',
    title: 'Trei piese. Nicio cheie imbus.',
    to: '/products/birou-zenit',
  },
  {
    src: '/renders/detail-diagonal.webp',
    alt: 'Panoul frontal diagonal al biroului Zenit, văzut de aproape',
    kicker: 'Detaliu · panou frontal',
    title: 'Diagonala care ascunde cablurile.',
    to: '/products/birou-zenit',
    portrait: true,
  },
  {
    src: '/renders/lshape.webp',
    alt: 'Biroul de recepție Vector L cu blat înălțat',
    kicker: 'Vector L · recepție',
    title: 'Biroul care primește oamenii.',
    to: '/products/birou-vector-l',
  },
  {
    src: '/renders/river.webp',
    alt: 'Masa River cu rășină epoxidică turnată între două plăci de lemn',
    kicker: 'River · masă',
    title: 'Rășină turnată manual, strat cu strat.',
    to: '/products/masa-river',
  },
  {
    src: '/renders/bed-orbit.webp',
    alt: 'Patul suspendat Orbit cu tăblie geometrică',
    kicker: 'Orbit · pat suspendat',
    title: 'Structura e acolo. Doar nu se vede.',
    to: '/products/pat-orbit',
  },
];

function Gallery() {
  return (
    <Reveal className="section section--gallery" data-theme="forest" data-chapter="Atelier" aria-labelledby="galerie-title">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow" data-fade>
              Din atelier
            </span>
            <h2 id="galerie-title" data-split>
              De aproape, <span className="em">unde se vede munca.</span>
            </h2>
          </div>
          <p className="lead" data-fade>
            Glisează prin detaliile pe care pozele de catalog le ascund: îmbinări,
            grosimi, felul în care se întâlnesc oțelul și lemnul.
          </p>
        </div>
        <div data-fade>
          <Carousel label="Galerie de detalii" variant="wide">
            {GALLERY.map((g) => (
              <Link key={g.src} to={g.to} viewTransition className="gallery-card" prefetch="intent">
                <span className={`gallery-media${g.portrait ? ' is-portrait' : ''}`}>
                  <img src={g.src} alt={g.alt} loading="lazy" decoding="async" />
                </span>
                <span className="gallery-caption">
                  <span className="label">{g.kicker}</span>
                  <strong>{g.title}</strong>
                </span>
              </Link>
            ))}
          </Carousel>
        </div>
      </div>
    </Reveal>
  );
}

/* ------------------------------------------------------------------ */

function Ownership() {
  return (
    <Reveal className="section" data-theme="light" data-chapter="Cost pe oră" aria-labelledby="ora-title">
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
        <LedgerScene />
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
    <Reveal className="section" data-theme="light" data-chapter="Întrebări" aria-labelledby="faq-title">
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

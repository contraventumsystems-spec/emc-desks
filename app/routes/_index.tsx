import {Link} from 'react-router';
import type {Route} from './+types/_index';
import {ProductArt} from '~/components/ProductArt';
import {DemoProductCard} from '~/components/ProductCard';
import {
  IconArrow,
  IconCheck,
  IconFactory,
  IconLock,
  IconMail,
  IconPhone,
  IconShield,
  IconTruck,
} from '~/components/Icons';
import {CATEGORIES, PRODUCTS} from '~/lib/catalog';
import {BRAND, TRUST} from '~/lib/brand';

export const meta: Route.MetaFunction = () => {
  return [
    {title: 'EMC — Mobilier din metal și lemn, fabricat în România'},
    {
      name: 'description',
      content:
        'Birouri geometrice, paturi suspendate și mese din oțel și lemn masiv. Proiectate și fabricate la comandă de Electro Metal Construct.',
    },
  ];
};

const TRUST_ICONS = [IconFactory, IconShield, IconTruck, IconLock];

export default function Homepage() {
  const featured = PRODUCTS.filter((p) => p.category === 'birouri').slice(0, 4);
  const more = PRODUCTS.filter((p) => p.category !== 'birouri').slice(0, 4);

  return (
    <div className="home">
      <Hero />
      <TrustStrip />

      {/* Categories */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Colecții</span>
              <h2>
                Construit din oțel.
                <br />
                Finisat în lemn.
              </h2>
            </div>
            <p className="lead">
              Patru familii de produse, un singur standard: structură sudată
              dintr-o bucată, vopsire în câmp electrostatic și lemn masiv
              selectat manual.
            </p>
          </div>
          <div className="cat-grid">
            {CATEGORIES.map((c) => (
              <Link
                key={c.handle}
                to={c.handle === 'la-comanda' ? '/la-comanda' : `/collections/${c.handle}`}
                className={`cat-tile${c.handle === 'la-comanda' ? ' is-custom' : ''}`}
                prefetch="intent"
              >
                <div>
                  <span className="eyebrow">{c.kicker}</span>
                  <h3>{c.title}</h3>
                  <p>{c.description}</p>
                </div>
                <span className="cat-cta">
                  Descoperă <IconArrow size={16} />
                </span>
                <div className="cat-art">
                  <ProductArt variant={c.art} frame="#2A332B" title={c.title} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured desks */}
      <section className="section section-mist">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Seria Geometric</span>
              <h2>Birourile noastre</h2>
            </div>
            <Link to="/collections/birouri" className="text-link">
              Vezi toate birourile
            </Link>
          </div>
          <div className="products-grid">
            {featured.map((p) => (
              <DemoProductCard key={p.handle} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="section on-dark">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Cum lucrăm</span>
              <h2>
                De la schiță
                <br />
                la sufrageria ta
              </h2>
            </div>
            <p className="lead">
              Fiecare piesă trece prin aceleași patru etape. Știi în orice moment
              în ce stadiu este comanda ta.
            </p>
          </div>
          <div className="process-grid">
            {[
              {
                t: 'Alegi sau trimiți modelul',
                d: 'Pornești de la un model din catalog sau ne trimiți o fotografie cu ce îți dorești.',
              },
              {
                t: 'Proiectăm în 3D',
                d: 'Primești o randare 3D și o ofertă fermă, cu dimensiuni, finisaje și termen de execuție.',
              },
              {
                t: 'Fabricăm în atelier',
                d: 'Debitare, sudură, vopsire în câmp electrostatic și finisarea lemnului — totul la noi.',
              },
              {
                t: 'Livrăm și montăm',
                d: 'Echipa noastră livrează și montează. Primești mobilierul gata de folosit.',
              },
            ].map((s, i) => (
              <div className="process-step" key={s.t}>
                <div className="num">0{i + 1}</div>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Materials */}
      <section className="section">
        <div className="container split">
          <div className="split-media">
            <ProductArt variant="delta" frame="#2A332B" title="Detaliu materiale" />
            <div className="material-swatches">
              <div className="material-chip">
                <i style={{background: '#151A16'}} />
                Oțel negru mat
              </div>
              <div className="material-chip">
                <i style={{background: 'linear-gradient(90deg,#D9B98A,#C9A273,#DDBF92)'}} />
                Stejar natur
              </div>
              <div className="material-chip">
                <i style={{background: 'linear-gradient(90deg,#6B4A31,#7E5A3C,#5E4029)'}} />
                Nuc
              </div>
            </div>
          </div>
          <div>
            <span className="eyebrow">Materiale</span>
            <h2 style={{marginTop: '0.9rem'}}>Făcut să dureze o viață</h2>
            <p className="lead" style={{marginTop: '1.25rem'}}>
              Nu folosim PAL, MDF sau profile subțiri. Doar oțel structural și
              lemn masiv — materiale care arată mai bine cu fiecare an.
            </p>
            <ul className="check-list">
              {[
                ['Oțel structural 2–3 mm', 'Țeavă rectangulară sudată MIG, șlefuită manual la fiecare îmbinare.'],
                ['Vopsire în câmp electrostatic', 'Strat uniform, rezistent la zgârieturi și UV, în orice culoare RAL.'],
                ['Lemn masiv selectat', 'Stejar și nuc uscat la 8–10% umiditate, finisat cu ulei-ceară natural.'],
                ['Testat la sarcină', 'Fiecare model este testat la cel puțin 100 kg înainte de lansare.'],
              ].map(([t, d]) => (
                <li key={t}>
                  <IconCheck />
                  <div>
                    <strong>{t}</strong>
                    <span>{d}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* More products */}
      <section className="section section-mist">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Pentru toată casa</span>
              <h2>Paturi și mese</h2>
            </div>
            <Link to="/collections/all" className="text-link">
              Tot catalogul
            </Link>
          </div>
          <div className="products-grid">
            {more.map((p) => (
              <DemoProductCard key={p.handle} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Clienți</span>
              <h2>Ce spun clienții</h2>
            </div>
            <p className="lead">
              Recenzii exemplu pentru demo — vor fi înlocuite cu recenzii reale
              (ex. Judge.me sau Google Reviews).
            </p>
          </div>
          <div className="quotes">
            {[
              ['Biroul Zenit a schimbat complet biroul de acasă. Solid ca o stâncă, iar finisajul lemnului e impecabil.', 'Andrei M.', 'Cluj-Napoca · Birou Zenit'],
              ['Le-am trimis o poză de pe Pinterest și au făcut exact patul pe care îl voiam, chiar mai bine.', 'Ioana D.', 'București · Pat Levitas'],
              ['Comunicare excelentă, randare 3D înainte de producție și montaj făcut în 30 de minute.', 'Radu P.', 'Iași · Masă Atlas'],
            ].map(([q, n, m]) => (
              <figure className="quote" key={n}>
                <div className="stars" aria-label="5 din 5 stele">★★★★★</div>
                <blockquote>„{q}”</blockquote>
                <figcaption>
                  {n}
                  <span>{m}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Custom CTA */}
      <section className="section" style={{paddingTop: 0}}>
        <div className="container">
          <div className="cta-band">
            <div>
              <span className="eyebrow">La comandă</span>
              <h2 style={{marginTop: '0.9rem'}}>Ai o idee? O construim.</h2>
              <p className="lead">
                Trimite-ne o fotografie, o schiță sau doar dimensiunile. Revenim
                în 24 de ore cu o propunere și o randare 3D.
              </p>
              <div className="hero-ctas">
                <Link to="/la-comanda" className="btn">
                  Cere o ofertă <IconArrow size={16} className="arrow" />
                </Link>
              </div>
            </div>
            <div className="cta-contact">
              <a href={BRAND.phoneHref}>
                <IconPhone />
                <div>
                  <small>Sună-ne</small>
                  <strong>{BRAND.phone}</strong>
                </div>
              </a>
              <a href={`mailto:${BRAND.email}`}>
                <IconMail />
                <div>
                  <small>Scrie-ne</small>
                  <strong>{BRAND.email}</strong>
                </div>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section section-mist">
        <div className="container grid-2">
          <div>
            <span className="eyebrow">Întrebări frecvente</span>
            <h2 style={{marginTop: '0.9rem'}}>Tot ce trebuie să știi</h2>
            <p className="lead" style={{marginTop: '1.25rem'}}>
              Nu găsești răspunsul? Sună-ne la {BRAND.phone} — vorbești direct
              cu oamenii care îți construiesc mobilierul.
            </p>
          </div>
          <div className="faq">
            {FAQ.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

const FAQ: [string, string][] = [
  [
    'Cât durează execuția unei comenzi?',
    'Între 2 și 6 săptămâni, în funcție de model și de finisaje. Termenul exact îl primești în ofertă, înainte să plătești.',
  ],
  [
    'Pot modifica dimensiunile unui model?',
    'Da. Toate modelele pot fi adaptate ca dimensiuni, culoare a cadrului și esență de lemn, fără costuri mari suplimentare.',
  ],
  [
    'Cum se face livrarea?',
    'Livrăm cu echipa proprie sau prin curier specializat în toată România. Montajul este inclus pentru piesele mari.',
  ],
  [
    'Ce garanție oferiți?',
    'Structura metalică are garanție 5 ani, iar lemnul și finisajele 2 ani. Ai și dreptul legal de retur în 14 zile pentru produsele din catalog.',
  ],
  [
    'Cum pot plăti?',
    'Cu cardul (plată securizată prin Shopify), prin transfer bancar sau ramburs. Emitem factură fiscală pentru fiecare comandă.',
  ],
];

function Hero() {
  return (
    <section className="hero on-dark">
      <div className="container">
        <div>
          <span className="eyebrow reveal">Electro Metal Construct</span>
          <h1 className="reveal reveal-2">
            Mobilier din <em>oțel</em> și lemn, construit pentru o viață.
          </h1>
          <p className="lead reveal reveal-3">
            Birouri geometrice, paturi suspendate și mese unicat — proiectate și
            fabricate manual în atelierul nostru din România.
          </p>
          <div className="hero-ctas reveal reveal-3">
            <Link to="/collections/birouri" className="btn">
              Vezi birourile <IconArrow size={16} className="arrow" />
            </Link>
            <Link to="/la-comanda" className="btn btn-ghost">
              Proiect la comandă
            </Link>
          </div>
          <dl className="hero-stats reveal reveal-3">
            <div>
              <dt>100%</dt>
              <dd>Fabricat în RO</dd>
            </div>
            <div>
              <dt>5 ani</dt>
              <dd>Garanție structură</dd>
            </div>
            <div>
              <dt>150 kg</dt>
              <dd>Sarcină testată</dd>
            </div>
          </dl>
        </div>
        <div className="hero-art reveal reveal-2">
          <ProductArt variant="zdesk" frame="#E9EFE7" title="Birou Zenit" />
          <div className="hero-tag t1">
            <span className="muted">Model</span>
            <strong>Zenit · Seria Geometric</strong>
          </div>
          <div className="hero-tag t2">
            <span className="muted">Blat</span>
            <strong>Stejar masiv 40 mm</strong>
          </div>
        </div>
      </div>
    </section>
  );
}

function TrustStrip() {
  return (
    <div className="trust-strip">
      <div className="container">
        <ul>
          {TRUST.map((t, i) => {
            const Icon = TRUST_ICONS[i];
            return (
              <li key={t.title}>
                <Icon size={22} />
                <div>
                  <strong>{t.title}</strong>
                  <p>{t.text}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

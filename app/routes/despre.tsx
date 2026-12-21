import type {Route} from './+types/despre';
import {seoMeta, siteUrlFrom} from '~/lib/seo';
import {Reveal} from '~/components/motion/Reveal';
import {ButtonA, ButtonLink} from '~/components/Button';
import {IconFacebook} from '~/components/Icons';
import {BRAND} from '~/lib/brand';

export const meta: Route.MetaFunction = ({matches}) =>
  seoMeta({
    origin: siteUrlFrom(matches),
    title: 'Atelierul EMC – mobilier din oțel sudat și lemn masiv, făcut în România',
    description:
      'Electro Metal Construct: un atelier românesc de construcții metalice care fabrică birouri la comandă cu rigoarea unei structuri.',
    path: '/despre',
    image: '/renders/detail-joint.webp',
    imageAlt: 'Îmbinare sudată și șlefuită pe cadrul unui birou EMC',
  });

const RULES = [
  {
    t: 'Sudat, nu înșurubat',
    d: 'Cadrul e o singură structură. Nimic de strâns după un an, nimic care să scârțâie după o mutare.',
  },
  {
    t: 'Materiale pe care le poți numi',
    d: 'Oțel structural și lemn masiv. Fără PAL, fără MDF, fără profile subțiri ascunse sub furnir.',
  },
  {
    t: 'Un singur interlocutor',
    d: 'Vorbești cu oamenii care proiectează, sudează și montează biroul. Nu cu un call center.',
  },
];

export default function About() {
  return (
    <div>
      <Reveal className="page-hero" data-theme="dark">
        <div className="container">
          <span className="eyebrow" data-fade>
            Atelierul {BRAND.name}
          </span>
          <h1 data-split>
            Am sudat hale. <span className="em">Acum sudăm birouri.</span>
          </h1>
          <p className="lead" data-fade data-delay={0.15}>
            {BRAND.legalName} este un atelier românesc de construcții metalice.
            Am început cu porți, hale și case pe structură metalică — lucruri care
            trebuie să țină zeci de ani. Aceeași rigoare o punem acum într-un
            birou.
          </p>
        </div>
      </Reveal>

      <Reveal className="section" data-theme="light">
        <div className="container bespoke">
          <div className="bespoke-media" data-fade>
            <img
              src="/renders/detail-joint.webp"
              alt="Detaliu: îmbinarea cadrului din oțel sub blatul din stejar"
              loading="lazy"
              style={{objectFit: 'cover', padding: 0}}
            />
          </div>
          <div>
            <span className="eyebrow" data-fade>
              De ce birouri
            </span>
            <h2 data-split style={{marginTop: '1rem'}}>
              Pentru că acolo <span className="em">se iau deciziile.</span>
            </h2>
            <p className="lead" data-fade style={{marginTop: '1.25rem'}}>
              Biroul e obiectul la care stai cel mai mult în viața ta de lucru.
              Merită construit ca o structură, nu asamblat ca un ambalaj.
            </p>
          </div>
        </div>
      </Reveal>

      <Reveal className="section" data-theme="dark">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow" data-fade>
                Cum lucrăm
              </span>
              <h2 data-split>
                Trei reguli. <span className="em">Nicio excepție.</span>
              </h2>
            </div>
          </div>
          <ol className="steps" style={{gridTemplateColumns: undefined}}>
            {RULES.map((r, i) => (
              <li className="step" key={r.t} data-fade data-delay={i * 0.06}>
                <span className="step-no">Regula 0{i + 1}</span>
                <h3>{r.t}</h3>
                <p>{r.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </Reveal>

      <Reveal className="section cta" data-theme="light">
        <div className="container">
          <span className="eyebrow" data-fade style={{justifyContent: 'center'}}>
            Vizită în atelier
          </span>
          <h2 data-split>
            Vezi oțelul <span className="em">înainte să fie al tău.</span>
          </h2>
          <p className="lead" data-fade>
            Programează o vizită: vezi piese în lucru, atingi lemnul și alegi
            finisajele cu noi.
          </p>
          <div className="hero-ctas" data-fade>
            <ButtonLink to="/la-comanda">Programează o vizită</ButtonLink>
            <ButtonA href={BRAND.facebook} target="_blank" rel="noreferrer" variant="ghost">
              <IconFacebook size={16} /> Lucrări pe Facebook
            </ButtonA>
          </div>
        </div>
      </Reveal>
    </div>
  );
}

import {Link} from 'react-router';
import type {Route} from './+types/despre';
import {ProductArt} from '~/components/ProductArt';
import {IconArrow, IconCheck, IconFacebook} from '~/components/Icons';
import {BRAND} from '~/lib/brand';

export const meta: Route.MetaFunction = () => [
  {title: 'Despre noi | EMC – Electro Metal Construct'},
];

export default function About() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Despre EMC</span>
          <h1>
            Oameni reali.
            <br />
            Atelier real.
          </h1>
          <p className="lead">
            Electro Metal Construct este un atelier românesc de confecții
            metalice. De la garduri, porți și hale, am ajuns la mobilier — cu
            aceeași rigoare a unei structuri care trebuie să țină zeci de ani.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container split">
          <div className="split-media">
            <ProductArt variant="zdesk" frame="#E9EFE7" title="Birou EMC" />
          </div>
          <div>
            <span className="eyebrow">Ce facem</span>
            <h2 style={{marginTop: '0.9rem'}}>Tot ce ține de metal</h2>
            <p className="lead" style={{marginTop: '1.25rem'}}>
              Mobilierul este partea vizibilă a ceea ce facem. În spate stă un
              atelier care execută zilnic structuri metalice la comandă.
            </p>
            <ul className="check-list">
              {[
                'Birouri moderne și geometrice',
                'Mese dining și măsuțe de cafea',
                'Paturi suspendate',
                'Blaturi și proiecte cu rășină epoxidică',
                'Terase, garduri și porți',
                'Case pe structură metalică și hale industriale',
              ].map((t) => (
                <li key={t}>
                  <IconCheck />
                  <strong>{t}</strong>
                </li>
              ))}
            </ul>
            <div className="hero-ctas">
              <Link to="/la-comanda" className="btn">
                Discută un proiect <IconArrow size={16} className="arrow" />
              </Link>
              <a href={BRAND.facebook} target="_blank" rel="noreferrer" className="btn btn-ghost">
                <IconFacebook size={16} /> Lucrări pe Facebook
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

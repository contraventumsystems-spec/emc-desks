import {useState} from 'react';
import {Link, useSearchParams} from 'react-router';
import type {Route} from './+types/la-comanda';
import {seoMeta, siteUrlFrom} from '~/lib/seo';
import {Reveal} from '~/components/motion/Reveal';
import {ButtonA} from '~/components/Button';
import {IconCheck, IconMail, IconPhone} from '~/components/Icons';
import {BRAND} from '~/lib/brand';
import {CATEGORIES, getProduct} from '~/lib/catalog';

export const meta: Route.MetaFunction = ({matches}) =>
  seoMeta({
    origin: siteUrlFrom(matches),
    title: 'Birou la comandă – consultație gratuită și randare 3D | EMC',
    description:
      'Trimite-ne o fotografie sau o schiță și construim mobilierul dorit din metal și lemn. Ofertă și randare 3D în 24 de ore.',
    path: '/la-comanda',
    image: '/renders/zdesk-exploded.webp',
  });

/**
 * Quote request form.
 * For the demo it composes an e-mail to EMC (mailto:), so it works without a
 * backend. TODO: replace with a server action (e.g. Shopify Flow, Resend or a
 * CRM webhook) and file upload for photos/sketches.
 */
export default function Custom() {
  const [params] = useSearchParams();
  const model = (params.get('model') ?? '').slice(0, 80);
  const config = (params.get('config') ?? '').slice(0, 300);
  const size = (params.get('dimensiuni') ?? '').slice(0, 40);
  const categoryParam = params.get('categorie') ?? '';
  const category = CATEGORIES.find((c) => c.title === categoryParam)?.title ?? '';
  // only a real catalog handle becomes a link back to the configured piece
  const piece = getProduct(params.get('produs') ?? '');
  const backHref = piece
    ? `/products/${piece.handle}?${new URLSearchParams(
        config
          .split(', ')
          .map((kv) => kv.split(': '))
          .filter((kv): kv is [string, string] => kv.length === 2),
      ).toString()}`
    : null;
  const [sent, setSent] = useState(false);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const lines = [
      `Nume: ${data.get('name')}`,
      `Telefon: ${data.get('phone')}`,
      `E-mail: ${data.get('email')}`,
      `Oraș: ${data.get('city')}`,
      `Tip produs: ${data.get('type')}`,
      `Dimensiuni: ${data.get('size')}`,
      model ? `Model: ${model}` : '',
      config ? `Configurație: ${config}` : '',
      '',
      `${data.get('message')}`,
    ].filter(Boolean);
    const subject = `Cerere ofertă${model ? ` – ${model}` : ''} (${data.get('name')})`;
    window.location.href = `mailto:${BRAND.email}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(lines.join('\n'))}`;
    setSent(true);
  }

  return (
    <div>
      <Reveal className="page-hero" data-theme="dark">
        <div className="container">
          <span className="eyebrow" data-fade>
            {model ? `Comandă · ${model}` : 'Consultație · 20 de minute'}
          </span>
          <h1 data-split>
            Spune-ne cum lucrezi. <span className="em">Noi desenăm biroul.</span>
          </h1>
          <p className="lead" data-fade data-delay={0.2}>
            Video sau în atelier. Vorbim despre spațiu, echipamente și felul în
            care lucrezi, apoi primești randarea 3D și un preț ferm — în cel mult
            24 de ore, fără nicio obligație.
          </p>
        </div>
      </Reveal>

      <section className="collection-body">
        <div className="container grid-2" style={{alignItems: 'start'}}>
          <div className="form-card">
            {backHref && (
              <p style={{marginBottom: '1.25rem'}}>
                <Link to={backHref} viewTransition>
                  ← Înapoi la {piece?.title}, configurația aleasă
                </Link>
              </p>
            )}
            {sent && (
              <div className="form-success" role="status">
                <strong>Aproape gata.</strong> Am pregătit e-mailul cu cererea ta în
                aplicația ta de e-mail. Cererea pleacă doar după ce apeși
                „Trimite” acolo. Dacă nu s-a deschis nimic, scrie-ne la{' '}
                <a href={`mailto:${BRAND.email}`}>{BRAND.email}</a> sau sună la{' '}
                <a href={BRAND.phoneHref}>{BRAND.phone}</a>.
              </div>
            )}
            <form onSubmit={onSubmit}>
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="name">Nume</label>
                  <input id="name" name="name" required autoComplete="name" />
                </div>
                <div className="field">
                  <label htmlFor="phone">Telefon</label>
                  <input id="phone" name="phone" type="tel" required autoComplete="tel" />
                </div>
                <div className="field">
                  <label htmlFor="email">E-mail</label>
                  <input id="email" name="email" type="email" autoComplete="email" />
                </div>
                <div className="field">
                  <label htmlFor="city">Oraș</label>
                  <input id="city" name="city" autoComplete="address-level2" />
                </div>
                <div className="field">
                  <label htmlFor="type">Tip produs</label>
                  <select id="type" name="type" defaultValue={category || (model ? 'Birouri' : '')}>
                    <option value="" disabled>
                      Alege…
                    </option>
                    {CATEGORIES.map((c) => (
                      <option key={c.handle}>{c.title}</option>
                    ))}
                    <option>Terase, garduri, porți</option>
                    <option>Altceva</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="size">Dimensiuni aproximative</label>
                  <input id="size" name="size" placeholder="ex. 180 × 80 cm" defaultValue={size} />
                </div>
                <div className="field full">
                  <label htmlFor="message">Descrie ce îți dorești</label>
                  <textarea
                    id="message"
                    name="message"
                    defaultValue={
                      model
                        ? `Doresc modelul ${model}${config ? ` (${config})` : ''}.`
                        : ''
                    }
                    placeholder="Materiale, culori, unde va sta piesa, link spre o poză…"
                  />
                  <p className="field-hint">
                    Ai o schiță sau o fotografie?{' '}
                    <a
                      href={`mailto:${BRAND.email}?subject=${encodeURIComponent(
                        `Fotografii pentru oferta${model ? ` ${model}` : ''}`,
                      )}`}
                    >
                      Trimite fotografii pe e-mail
                    </a>{' '}
                    după ce trimiți cererea; le atașăm ofertei tale.
                  </p>
                </div>
              </div>
              <button className="btn btn-block" type="submit">
                Cere oferta
              </button>
              <p className="demo-note">
                Datele tale sunt folosite doar pentru a-ți trimite oferta, conform{' '}
                <Link to="/policies/privacy-policy">politicii de confidențialitate</Link>.
              </p>
            </form>
          </div>

          <div>
            <span className="eyebrow">Ce urmează</span>
            <h2 style={{marginTop: '1rem'}}>
              Fără <span className="em">surprize.</span>
            </h2>
            <ul className="check-list" style={{marginTop: '2rem'}}>
              {[
                ['Te sunăm în 24 de ore', 'Clarificăm spațiul, dimensiunile și finisajele.'],
                ['Randare 3D, gratuit', 'Vezi piesa exact cum va arăta, înainte de producție.'],
                ['Preț ferm', 'Fabricație, vopsire, livrare și montaj — totul inclus.'],
                ['Avans doar după aprobare', 'Sudăm numai după ce aprobi proiectul.'],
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
            <div className="hero-ctas" style={{marginTop: '2.5rem'}}>
              <ButtonA href={BRAND.phoneHref} variant="ghost">
                <IconPhone size={16} /> {BRAND.phone}
              </ButtonA>
              <ButtonA href={`mailto:${BRAND.email}`} variant="ghost">
                <IconMail size={16} /> Trimite poze pe e-mail
              </ButtonA>
            </div>
            <img
              src="/renders/detail-diagonal.webp"
              alt="Detaliu: diagonala din oțel a biroului Zenit"
              loading="lazy"
              style={{marginTop: '3rem', borderRadius: 'var(--radius-lg)', background: 'linear-gradient(180deg, #f1f0ec, #dcd9d3)', aspectRatio: '4 / 3', objectFit: 'cover', width: '100%'}}
            />
          </div>
        </div>
      </section>
    </div>
  );
}

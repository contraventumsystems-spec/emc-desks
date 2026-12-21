import {useState} from 'react';
import {useSearchParams} from 'react-router';
import type {Route} from './+types/la-comanda';
import {ProductArt} from '~/components/ProductArt';
import {IconCheck, IconMail, IconPhone} from '~/components/Icons';
import {BRAND} from '~/lib/brand';
import {CATEGORIES} from '~/lib/catalog';

export const meta: Route.MetaFunction = () => [
  {title: 'Proiecte la comandă | EMC – Electro Metal Construct'},
  {
    name: 'description',
    content:
      'Trimite-ne o fotografie sau o schiță și construim mobilierul dorit din metal și lemn. Ofertă și randare 3D în 24 de ore.',
  },
];

/**
 * Quote request form.
 * For the demo it composes an e-mail to EMC (mailto:), so it works without a
 * backend. TODO: replace with a server action (e.g. Shopify Flow, Resend or a
 * CRM webhook) and file upload for photos/sketches.
 */
export default function Custom() {
  const [params] = useSearchParams();
  const model = params.get('model') ?? '';
  const config = params.get('config') ?? '';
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
    <>
      <section className="page-hero">
        <div className="container grid-2" style={{alignItems: 'center'}}>
          <div>
            <span className="eyebrow">Proiecte unicat</span>
            <h1>
              Ai o idee?
              <br />
              O construim.
            </h1>
            <p className="lead">
              Trimite-ne o fotografie, o schiță sau doar dimensiunile. Revenim în
              24 de ore cu o propunere, o randare 3D și un preț ferm — fără
              obligații.
            </p>
          </div>
          <ProductArt variant="custom" title="Schiță proiect la comandă" />
        </div>
      </section>

      <section className="section section-mist" style={{paddingTop: '3rem'}}>
        <div className="container grid-2">
          <div className="form-card">
            {sent && (
              <div className="form-success">
                <strong>Mulțumim!</strong> Am deschis e-mailul cu cererea ta. Apasă
                „Trimite” în aplicația de e-mail și te contactăm în 24 de ore.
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
                  <select id="type" name="type" defaultValue={model ? 'Birouri' : ''}>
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
                  <input id="size" name="size" placeholder="ex. 180 × 80 cm" />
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
                </div>
              </div>
              <button className="btn btn-block" type="submit">
                Trimite cererea
              </button>
              <p className="demo-note">
                Datele tale sunt folosite doar pentru a-ți trimite oferta, conform
                politicii de confidențialitate.
              </p>
            </form>
          </div>

          <div>
            <span className="eyebrow">Ce primești</span>
            <h2 style={{marginTop: '0.9rem'}}>Fără surprize</h2>
            <ul className="check-list">
              {[
                ['Răspuns în 24 de ore', 'Te sunăm să clarificăm detaliile.'],
                ['Randare 3D gratuită', 'Vezi piesa exact cum va arăta, înainte de producție.'],
                ['Preț ferm', 'Oferta include fabricația, vopsirea, livrarea și montajul.'],
                ['Avans doar după aprobare', 'Începem producția numai după ce aprobi proiectul.'],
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
            <div className="cta-contact" style={{marginTop: '2rem'}}>
              <a href={BRAND.phoneHref} style={{background: 'var(--ink)', color: 'var(--mist)'}}>
                <IconPhone />
                <div>
                  <small>Preferi să vorbim?</small>
                  <strong>{BRAND.phone}</strong>
                </div>
              </a>
              <a href={`mailto:${BRAND.email}`} style={{background: 'var(--ink)', color: 'var(--mist)'}}>
                <IconMail />
                <div>
                  <small>Trimite poze pe e-mail</small>
                  <strong>{BRAND.email}</strong>
                </div>
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

import {Link} from 'react-router';
import type {FooterQuery, HeaderQuery} from 'storefrontapi.generated';
import {BRAND} from '~/lib/brand';
import {IconFacebook, IconMail, IconPhone} from '~/components/Icons';
import {Logo} from '~/components/Logo';
import {ButtonLink} from '~/components/Button';

interface FooterProps {
  footer: Promise<FooterQuery | null>;
  header: HeaderQuery;
  publicStoreDomain: string;
}

export function Footer(_props: FooterProps) {
  const year = new Date().getFullYear();
  return (
    <footer className="footer" data-theme="dark">
      <div className="container footer-cta">
        <div>
          <span className="eyebrow">Consultație · 20 de minute</span>
          <h2 style={{marginTop: '1rem'}}>
            Spune-ne cum lucrezi. <span className="em">Noi desenăm biroul.</span>
          </h2>
        </div>
        <div className="hero-ctas" style={{marginTop: 0}}>
          <ButtonLink to="/la-comanda">Programează o consultație</ButtonLink>
          <a className="btn-ghost" href={BRAND.phoneHref}>
            {BRAND.phone}
          </a>
        </div>
      </div>

      <div className="container footer-top">
        <div className="footer-brand">
          <Logo />
          <p>
            Birouri din oțel structural sudat dintr-o bucată și lemn masiv,
            proiectate și fabricate la comandă de {BRAND.legalName}, în România.
          </p>
        </div>

        <div className="footer-col">
          <h4>Piese</h4>
          <ul>
            <li><Link viewTransition to="/collections/birouri">Birouri</Link></li>
            <li><Link viewTransition to="/collections/paturi">Paturi suspendate</Link></li>
            <li><Link viewTransition to="/collections/mese">Mese</Link></li>
            <li><Link viewTransition to="/la-comanda">Proiecte la comandă</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Informații</h4>
          <ul>
            <li><Link viewTransition to="/despre">Atelierul</Link></li>
            <li><Link to="/policies/shipping-policy">Livrare și montaj</Link></li>
            <li><Link to="/policies/refund-policy">Politica de retur</Link></li>
            <li><Link to="/policies/terms-of-service">Termeni și condiții</Link></li>
            <li><Link to="/policies/privacy-policy">Confidențialitate (GDPR)</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Contact</h4>
          <ul>
            <li>
              <a href={BRAND.phoneHref}>
                <IconPhone size={16} /> {BRAND.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${BRAND.email}`}>
                <IconMail size={16} /> {BRAND.email}
              </a>
            </li>
            <li>
              <a href={BRAND.facebook} target="_blank" rel="noopener noreferrer">
                <IconFacebook size={16} /> Facebook
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-legal">
        <div className="container footer-legal-inner">
          <div>
            © {year} {BRAND.legalName}
            {BRAND.company.cui && <> · CUI {BRAND.company.cui}</>}
            {BRAND.company.regCom && <> · {BRAND.company.regCom}</>}
          </div>
          <div className="anpc">
            <a href="https://anpc.ro/ce-este-sal/" target="_blank" rel="noopener noreferrer">
              ANPC <strong>Soluționarea alternativă a litigiilor</strong>
            </a>
          </div>
          <p className="payment-note">
            Plată securizată prin Shopify Checkout. Metodele disponibile sunt
            afișate la finalizarea comenzii.
          </p>
        </div>
      </div>
    </footer>
  );
}

import {Link} from 'react-router';
import type {FooterQuery, HeaderQuery} from 'storefrontapi.generated';
import {BRAND} from '~/lib/brand';
import {IconFacebook, IconMail, IconPhone} from '~/components/Icons';
import logo from '~/assets/brand/EMC_logo_vertical_pe_verde.svg';

interface FooterProps {
  footer: Promise<FooterQuery | null>;
  header: HeaderQuery;
  publicStoreDomain: string;
}

export function Footer(_props: FooterProps) {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="container footer-top">
        <div className="footer-brand">
          <img src={logo} alt="EMC – Electro Metal Construct" width={120} height={56} />
          <p>
            Mobilier din metal și lemn masiv, proiectat și fabricat în atelierul
            nostru din România. Fiecare piesă este sudată, vopsită și finisată
            manual.
          </p>
        </div>

        <div className="footer-col">
          <h4>Magazin</h4>
          <ul>
            <li><Link to="/collections/birouri">Birouri</Link></li>
            <li><Link to="/collections/paturi">Paturi suspendate</Link></li>
            <li><Link to="/collections/mese">Mese & măsuțe</Link></li>
            <li><Link to="/la-comanda">Proiecte la comandă</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Informații</h4>
          <ul>
            <li><Link to="/despre">Despre EMC</Link></li>
            <li><Link to="/policies/shipping-policy">Livrare și montaj</Link></li>
            <li><Link to="/policies/refund-policy">Retur în 14 zile</Link></li>
            <li><Link to="/policies/terms-of-service">Termeni și condiții</Link></li>
            <li><Link to="/policies/privacy-policy">Confidențialitate (GDPR)</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Contact</h4>
          <ul>
            <li>
              <a href={BRAND.phoneHref} style={{display: 'inline-flex', gap: 8, alignItems: 'center'}}>
                <IconPhone size={16} /> {BRAND.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${BRAND.email}`} style={{display: 'inline-flex', gap: 8, alignItems: 'center'}}>
                <IconMail size={16} /> {BRAND.email}
              </a>
            </li>
            <li>
              <a href={BRAND.facebook} target="_blank" rel="noreferrer" style={{display: 'inline-flex', gap: 8, alignItems: 'center'}}>
                <IconFacebook size={16} /> Facebook
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="container footer-legal">
        <div>
          © {year} {BRAND.legalName} · CUI {BRAND.company.cui} ·{' '}
          {BRAND.company.regCom}
        </div>
        <div className="anpc">
          <a href="https://anpc.ro/ce-este-sal/" target="_blank" rel="noreferrer">
            ANPC <strong>Soluționarea alternativă a litigiilor</strong>
          </a>
          <a href="https://ec.europa.eu/consumers/odr" target="_blank" rel="noreferrer">
            UE <strong>Soluționarea online a litigiilor</strong>
          </a>
        </div>
        <div className="payment-icons" aria-label="Metode de plată">
          <span>VISA</span>
          <span>Mastercard</span>
          <span>Apple Pay</span>
          <span>Ramburs</span>
        </div>
      </div>
    </footer>
  );
}

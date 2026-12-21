/**
 * EMC brand config — single source of truth for contact data, trust claims
 * and navigation. Edit here, not in components.
 *
 * NOTE: items marked TODO are placeholders for the demo and must be
 * confirmed by the client before launch (legal data, warranty terms, etc.).
 */
export const BRAND = {
  name: 'EMC',
  legalName: 'Electro Metal Construct',
  tagline: 'Transformăm ideile în realitate',
  phone: '0785 903 478',
  phoneHref: 'tel:+40785903478',
  email: 'electrometalconstruct@gmail.com',
  facebook: 'https://www.facebook.com/profile.php?id=61552043758980',
  // TODO: confirm with client before launch
  company: {
    cui: 'RO00000000',
    regCom: 'J00/0000/2023',
    address: 'Atelier EMC, România',
  },
} as const;

export const NAV = [
  {title: 'Birouri', to: '/collections/birouri'},
  {title: 'Paturi suspendate', to: '/collections/paturi'},
  {title: 'Mese', to: '/collections/mese'},
  {title: 'La comandă', to: '/la-comanda'},
  {title: 'Despre noi', to: '/despre'},
] as const;

/** Short claims shown in the announcement bar and trust strips. TODO: confirm. */
export const TRUST = [
  {
    title: 'Fabricat în atelierul nostru',
    text: 'Sudură, vopsire și finisaj — totul se face în România, de echipa EMC.',
  },
  {
    title: 'Garanție 5 ani la structură',
    text: 'Cadrul din oțel este garantat 5 ani. Lemnul, 2 ani.',
  },
  {
    title: 'Livrare și montaj',
    text: 'Livrăm și montăm în toată țara. Primești mobilierul gata de folosit.',
  },
  {
    title: 'Plată în siguranță',
    text: 'Plată securizată prin Shopify, cu card sau ramburs. Factură fiscală.',
  },
] as const;

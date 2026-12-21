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
  tagline: 'Construit ca o structură. Finisat ca mobilierul.',
  phone: '0785 903 478',
  phoneHref: 'tel:+40785903478',
  email: 'electrometalconstruct@gmail.com',
  facebook: 'https://www.facebook.com/profile.php?id=61552043758980',
  /**
   * Legal identity shown in the footer. Leave null until EMC confirms the
   * real values: placeholders must never be published. LAUNCH BLOCKER.
   */
  company: {
    cui: null as string | null,
    regCom: null as string | null,
    address: 'Atelier EMC, România',
  },
} as const;

export const NAV = [
  {title: 'Birouri', to: '/collections/birouri'},
  {title: 'Paturi', to: '/collections/paturi'},
  {title: 'Mese', to: '/collections/mese'},
  {title: 'Consultație', to: '/la-comanda'},
  {title: 'Atelierul', to: '/despre'},
] as const;

/**
 * Limited-series facts used across the site.
 * TODO: confirm with client before launch (edition size, signed plate).
 */
export const EDITION = {
  size: 25,
  startingPrice: 6000,
  seriesName: 'Seria Geometric',
} as const;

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
    // Payment methods are not promised here: checkout shows what is enabled.
    text: 'Plată securizată prin Shopify Checkout. Metodele de plată disponibile sunt afișate la finalizarea comenzii.',
  },
] as const;

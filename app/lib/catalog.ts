/**
 * Demo catalog.
 *
 * Used as a fallback while the Shopify store has no products/collections with
 * these handles. As soon as a collection or product with the same handle exists
 * in Shopify, the real data is shown instead (see routes/collections.$handle.tsx
 * and routes/products.$handle.tsx).
 *
 * Prices are indicative placeholders (TBD by client).
 */
export type ArtVariant =
  | 'zdesk'
  | 'prism'
  | 'delta'
  | 'lshape'
  | 'axis'
  | 'bed'
  | 'bed-orbit'
  | 'dining'
  | 'coffee'
  | 'river'
  | 'custom';

export type DemoCategory = {
  handle: string;
  title: string;
  kicker: string;
  description: string;
  art: ArtVariant;
};

export type DemoProduct = {
  handle: string;
  title: string;
  category: string;
  subtitle: string;
  /** Indicative "from" price in lei, shown only while Shopify has no price. */
  price: number;
  leadTime: string;
  art: ArtVariant;
  badge?: string;
  /**
   * 'quote' = always sold through a personal quote (one-off pieces), never
   * through the cart, even if a Shopify product exists. Default: 'shop'.
   */
  purchase?: 'shop' | 'quote';
  description: string;
  highlights: string[];
  specs: {label: string; value: string}[];
  options: {name: string; values: string[]}[];
};

export const CATEGORIES: DemoCategory[] = [
  {
    handle: 'birouri',
    title: 'Birouri',
    kicker: 'Seria Geometric · Ediții de 25',
    description:
      'Cinci birouri din oțel structural sudat de mână și stejar masiv ales placă cu placă. Fiecare piesă, numerotată și semnată.',
    art: 'zdesk',
  },
  {
    handle: 'paturi',
    title: 'Paturi suspendate',
    kicker: 'Seria Levitas',
    description:
      'Paturi care par să plutească: structură ascunsă din oțel, tăblie din lemn masiv și o lumină caldă dedesubt.',
    art: 'bed',
  },
  {
    handle: 'mese',
    title: 'Mese',
    kicker: 'Dining & cafea',
    description:
      'Mese din lemn masiv pe cadru de oțel — inclusiv River, cu rășină turnată manual. Piese care adună oamenii.',
    art: 'dining',
  },
  {
    handle: 'la-comanda',
    title: 'La comandă',
    kicker: 'Proiecte unicat',
    description:
      'O formă care nu există încă? O desenăm împreună, o randăm 3D și o sudăm doar pentru tine.',
    art: 'custom',
  },
];

const FRAME_COLORS = ['Negru mat', 'Grafit', 'Alb mat', 'Verde pădure'];
const WOOD = ['Stejar natur', 'Stejar afumat', 'Nuc'];

export const PRODUCTS: DemoProduct[] = [
  {
    handle: 'birou-zenit',
    title: 'Zenit',
    category: 'birouri',
    subtitle: 'Birou executiv cu panou frontal diagonal',
    price: 8400,
    leadTime: '3–4 săptămâni',
    art: 'zdesk',
    badge: 'Bestseller',
    description:
      'Zenit este piesa de rezistență a seriei Geometric. Cadrul în Z, sudat dintr-o singură bucată, susține un blat din stejar masiv de 40 mm, iar panoul frontal diagonal ascunde complet cablurile.',
    highlights: [
      'Cadru din țeavă rectangulară 80×40 mm, sudat dintr-o bucată',
      'Blat din stejar masiv 40 mm, finisat cu ulei-ceară',
      'Panou frontal cu canal de cabluri integrat',
    ],
    specs: [
      {label: 'Dimensiuni', value: '180 × 80 × 75 cm'},
      {label: 'Greutate', value: '68 kg'},
      {label: 'Sarcină maximă', value: '150 kg'},
      {label: 'Cadru', value: 'Oțel, vopsit în câmp electrostatic'},
      {label: 'Blat', value: 'Stejar masiv 40 mm'},
    ],
    options: [
      {name: 'Dimensiune', values: ['160 × 80', '180 × 80', '200 × 90']},
      {name: 'Cadru', values: FRAME_COLORS},
      {name: 'Lemn', values: WOOD},
    ],
  },
  {
    handle: 'birou-prisma',
    title: 'Prisma',
    category: 'birouri',
    subtitle: 'Birou cu picioare triunghiulare deschise',
    price: 6900,
    leadTime: '2–3 săptămâni',
    art: 'prism',
    description:
      'Prisma combină două triunghiuri din oțel cu un blat suspendat. Minimal, aerisit și foarte stabil — ideal pentru home office.',
    highlights: [
      'Picioare triunghiulare cu ranforsare interioară',
      'Pasaj cabluri și priză integrabilă în blat',
      'Picioare reglabile pentru pardoseli denivelate',
    ],
    specs: [
      {label: 'Dimensiuni', value: '160 × 75 × 75 cm'},
      {label: 'Greutate', value: '42 kg'},
      {label: 'Sarcină maximă', value: '120 kg'},
      {label: 'Cadru', value: 'Oțel, vopsit în câmp electrostatic'},
      {label: 'Blat', value: 'Stejar masiv 30 mm'},
    ],
    options: [
      {name: 'Dimensiune', values: ['140 × 70', '160 × 75', '180 × 80']},
      {name: 'Cadru', values: FRAME_COLORS},
      {name: 'Lemn', values: WOOD},
    ],
  },
  {
    handle: 'birou-delta',
    title: 'Delta',
    category: 'birouri',
    subtitle: 'Birou cu raft lateral integrat',
    price: 7800,
    leadTime: '3–4 săptămâni',
    art: 'delta',
    badge: 'Nou',
    description:
      'Delta are un panou triunghiular din lemn încadrat de oțel și un raft lateral deschis pentru cărți sau echipamente.',
    highlights: [
      'Raft lateral cu două niveluri',
      'Panou triunghiular din furnir de stejar',
      'Cadru negru mat, sudat și șlefuit manual',
    ],
    specs: [
      {label: 'Dimensiuni', value: '170 × 80 × 75 cm'},
      {label: 'Greutate', value: '61 kg'},
      {label: 'Sarcină maximă', value: '140 kg'},
      {label: 'Cadru', value: 'Oțel, vopsit în câmp electrostatic'},
      {label: 'Blat', value: 'Stejar masiv 40 mm'},
    ],
    options: [
      {name: 'Dimensiune', values: ['160 × 80', '170 × 80', '190 × 90']},
      {name: 'Cadru', values: FRAME_COLORS},
      {name: 'Lemn', values: WOOD},
    ],
  },
  {
    handle: 'birou-vector-l',
    title: 'Vector L',
    category: 'birouri',
    subtitle: 'Birou de recepție în L, cu blat înălțat',
    price: 12900,
    leadTime: '4–5 săptămâni',
    art: 'lshape',
    description:
      'Vector L este gândit pentru recepții și birouri de colț: un nivel de lucru și un blat înălțat pentru clienți, unite printr-o diagonală din oțel.',
    highlights: [
      'Două niveluri: lucru 75 cm, recepție 105 cm',
      'Configurabil stânga / dreapta',
      'Ideal pentru recepții, showroom-uri și studiouri',
    ],
    specs: [
      {label: 'Dimensiuni', value: '200 × 160 × 105 cm'},
      {label: 'Greutate', value: '110 kg'},
      {label: 'Sarcină maximă', value: '200 kg'},
      {label: 'Cadru', value: 'Oțel, vopsit în câmp electrostatic'},
      {label: 'Blat', value: 'Stejar masiv 40 mm'},
    ],
    options: [
      {name: 'Orientare', values: ['Stânga', 'Dreapta']},
      {name: 'Cadru', values: FRAME_COLORS},
      {name: 'Lemn', values: WOOD},
    ],
  },
  {
    handle: 'birou-axa',
    title: 'Axa',
    category: 'birouri',
    subtitle: 'Birou compact cu cadru în X',
    price: 6000,
    leadTime: '2–3 săptămâni',
    art: 'axis',
    description:
      'Axa este cel mai compact birou din serie. Cadrul în X oferă stabilitate laterală maximă la o amprentă mică.',
    highlights: [
      'Potrivit pentru spații mici',
      'Cadru în X, rigid pe ambele axe',
      'Montaj în 15 minute',
    ],
    specs: [
      {label: 'Dimensiuni', value: '120 × 60 × 75 cm'},
      {label: 'Greutate', value: '29 kg'},
      {label: 'Sarcină maximă', value: '100 kg'},
      {label: 'Cadru', value: 'Oțel, vopsit în câmp electrostatic'},
      {label: 'Blat', value: 'Stejar masiv 30 mm'},
    ],
    options: [
      {name: 'Dimensiune', values: ['120 × 60', '140 × 70']},
      {name: 'Cadru', values: FRAME_COLORS},
      {name: 'Lemn', values: WOOD},
    ],
  },
  {
    handle: 'pat-levitas',
    title: 'Levitas',
    category: 'paturi',
    subtitle: 'Pat suspendat cu iluminare LED',
    price: 7490,
    leadTime: '3–4 săptămâni',
    art: 'bed',
    badge: 'Bestseller',
    description:
      'Levitas pare să plutească deasupra podelei. Structura din oțel este retrasă sub cadru, iar banda LED creează un halou discret.',
    highlights: [
      'Structură centrală ascunsă din oțel',
      'Bandă LED cu telecomandă, lumină caldă',
      'Somieră din lemn stratificat inclusă',
    ],
    specs: [
      {label: 'Dimensiuni saltea', value: '160 × 200 cm'},
      {label: 'Înălțime cadru', value: '32 cm'},
      {label: 'Sarcină maximă', value: '300 kg'},
      {label: 'Cadru', value: 'Oțel, vopsit în câmp electrostatic'},
      {label: 'Tăblie', value: 'Stejar masiv'},
    ],
    options: [
      {name: 'Saltea', values: ['140 × 200', '160 × 200', '180 × 200']},
      {name: 'Cadru', values: FRAME_COLORS},
      {name: 'LED', values: ['Cu LED', 'Fără LED']},
    ],
  },
  {
    handle: 'pat-orbit',
    title: 'Orbit',
    category: 'paturi',
    subtitle: 'Pat suspendat cu tăblie geometrică',
    price: 8290,
    leadTime: '4–5 săptămâni',
    art: 'bed-orbit',
    description:
      'Orbit adaugă la conceptul suspendat o tăblie înaltă cu ramă geometrică din oțel și panouri din lemn.',
    highlights: [
      'Tăblie înaltă cu ramă din oțel',
      'Noptiere integrate opțional',
      'Iluminare LED pe tot perimetrul',
    ],
    specs: [
      {label: 'Dimensiuni saltea', value: '180 × 200 cm'},
      {label: 'Înălțime tăblie', value: '110 cm'},
      {label: 'Sarcină maximă', value: '320 kg'},
      {label: 'Cadru', value: 'Oțel, vopsit în câmp electrostatic'},
      {label: 'Tăblie', value: 'Stejar masiv'},
    ],
    options: [
      {name: 'Saltea', values: ['160 × 200', '180 × 200']},
      {name: 'Cadru', values: FRAME_COLORS},
      {name: 'Noptiere', values: ['Fără', 'Cu noptiere']},
    ],
  },
  {
    handle: 'masa-atlas',
    title: 'Atlas',
    category: 'mese',
    subtitle: 'Masă de dining pentru 6–8 persoane',
    price: 5990,
    leadTime: '3–4 săptămâni',
    art: 'dining',
    description:
      'Atlas are picioare trapezoidale din oțel și un blat masiv cu muchie naturală sau dreaptă. Construită pentru mese lungi cu familia.',
    highlights: [
      'Blat stejar masiv 45 mm',
      'Muchie dreaptă sau naturală',
      'Locuri pentru 6–8 persoane',
    ],
    specs: [
      {label: 'Dimensiuni', value: '220 × 100 × 76 cm'},
      {label: 'Greutate', value: '85 kg'},
      {label: 'Cadru', value: 'Oțel, vopsit în câmp electrostatic'},
      {label: 'Blat', value: 'Stejar masiv 45 mm'},
    ],
    options: [
      {name: 'Dimensiune', values: ['180 × 90', '220 × 100', '260 × 110']},
      {name: 'Cadru', values: FRAME_COLORS},
      {name: 'Muchie', values: ['Dreaptă', 'Naturală']},
    ],
  },
  {
    handle: 'masuta-nod',
    title: 'Nod',
    category: 'mese',
    subtitle: 'Măsuță de cafea geometrică',
    price: 1890,
    leadTime: '2 săptămâni',
    art: 'coffee',
    description:
      'Nod este o măsuță de cafea cu cadru triunghiular și blat din lemn masiv. Mică, dar cu personalitate.',
    highlights: [
      'Cadru triunghiular, sudat manual',
      'Raft inferior din lemn',
      'Potrivită lângă orice canapea',
    ],
    specs: [
      {label: 'Dimensiuni', value: '100 × 60 × 42 cm'},
      {label: 'Greutate', value: '18 kg'},
      {label: 'Cadru', value: 'Oțel, vopsit în câmp electrostatic'},
      {label: 'Blat', value: 'Stejar masiv 30 mm'},
    ],
    options: [
      {name: 'Cadru', values: FRAME_COLORS},
      {name: 'Lemn', values: WOOD},
    ],
  },
  {
    handle: 'masa-river',
    title: 'River',
    category: 'mese',
    subtitle: 'Masă cu rășină epoxidică',
    price: 9490,
    leadTime: '5–6 săptămâni',
    art: 'river',
    badge: 'Unicat',
    purchase: 'quote',
    description:
      'Fiecare masă River este unică: două plăci de lemn cu muchie naturală, unite printr-un „râu” de rășină epoxidică turnată manual.',
    highlights: [
      'Rășină epoxidică turnată manual',
      'Culoare rășină la alegere',
      'Fiecare piesă este unicat',
    ],
    specs: [
      {label: 'Dimensiuni', value: '200 × 95 × 76 cm'},
      {label: 'Greutate', value: '95 kg'},
      {label: 'Cadru', value: 'Oțel, vopsit în câmp electrostatic'},
      {label: 'Blat', value: 'Nuc / stejar + rășină epoxidică'},
    ],
    options: [
      {name: 'Rășină', values: ['Verde smarald', 'Transparent', 'Negru fum']},
      {name: 'Cadru', values: FRAME_COLORS},
    ],
  },
];

export function getCategory(handle: string) {
  return CATEGORIES.find((c) => c.handle === handle) ?? null;
}

export function getProduct(handle: string) {
  return PRODUCTS.find((p) => p.handle === handle) ?? null;
}

export function getProductsByCategory(handle: string) {
  return PRODUCTS.filter((p) => p.category === handle);
}

/** Lowercase, no diacritics: "Masă" and "masa" match the same piece. */
export function normalizeText(s: string) {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/**
 * Local catalog search (title, subtitle, category, description, handle).
 * Every word of the query has to appear somewhere in the piece.
 */
export function searchCatalog(term: string, limit = 12): DemoProduct[] {
  const words = normalizeText(term).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return PRODUCTS.filter((p) => {
    const category = getCategory(p.category);
    const hay = normalizeText(
      [p.title, p.subtitle, p.handle, category?.title ?? '', p.description, ...p.highlights].join(' '),
    );
    return words.every((w) => hay.includes(w));
  }).slice(0, limit);
}

/**
 * Text written for oak, rewritten for the wood actually selected, so a walnut
 * configuration never reads "stejar" in its description or specifications.
 */
export function forWood(text: string, wood?: string) {
  if (wood !== 'Nuc') return text;
  return text.replace(/stejar(ul)?/gi, (m, art: string | undefined) => {
    const word = `nuc${art ? 'ul' : ''}`;
    return m[0] === 'S' ? word[0].toUpperCase() + word.slice(1) : word;
  });
}

/** Pre-rendered studio shot of a piece (see /studio and public/renders). */
export function renderOf(art: ArtVariant, view: 'hero' | 'front' = 'hero') {
  if (art === 'custom') return null;
  return `/renders/${art}${view === 'front' ? '-front' : ''}.webp`;
}

/** Position of each desk inside the limited series (Nr. 01 … 05). */
export const SERIES_ORDER = ['birou-zenit', 'birou-delta', 'birou-vector-l', 'birou-prisma', 'birou-axa'];

export function formatLei(amount: number) {
  return `${new Intl.NumberFormat('ro-RO').format(amount)} lei`;
}

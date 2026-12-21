/**
 * Parametric 3D models of the EMC pieces, in centimetres.
 *
 * Pure data (no three.js import) so it can be imported on the server too.
 * Axes: x = width (left → right), y = up, z = depth (+z faces the camera / visitor).
 * Each model is built from boxes and extruded polygons that mirror the real
 * welded tube geometry (80×40 mm and 40×40 mm profiles, oak tops of 30–45 mm).
 */
import type {ArtVariant} from '~/lib/catalog';

export type Vec2 = [number, number];
export type Vec3 = [number, number, number];
export type MatKey =
  | 'steel'
  | 'wood'
  | 'woodAlt'
  | 'resin'
  | 'fabric'
  | 'fabricAlt'
  | 'led';

export type Part =
  | {
      kind: 'box';
      min: Vec3;
      max: Vec3;
      mat: MatKey;
      group: string;
      r?: number;
    }
  | {
      kind: 'prism';
      /** xy: pts are (x,y), extruded along z · zy: (z,y) along x · xz: (x,z) along y */
      plane: 'xy' | 'zy' | 'xz';
      pts: Vec2[];
      holes?: Vec2[][];
      from: number;
      to: number;
      mat: MatKey;
      group: string;
    };

export type Callout = {
  /** anchor in model space (cm) */
  at: Vec3;
  /** explode group the anchor travels with */
  group: string;
  title: string;
  text: string;
};

export type Model = {
  id: ArtVariant;
  parts: Part[];
  /** offset of each group when fully exploded (cm) */
  explode: Record<string, Vec3>;
  /** default 3/4 camera for product shots */
  view: {az: number; el: number};
  callouts?: Callout[];
};

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */

const box = (
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z0: number,
  z1: number,
  mat: MatKey,
  group: string,
  r?: number,
): Part => ({kind: 'box', min: [x0, y0, z0], max: [x1, y1, z1], mat, group, r});

const prism = (
  plane: 'xy' | 'zy' | 'xz',
  pts: Vec2[],
  from: number,
  to: number,
  mat: MatKey,
  group: string,
  holes?: Vec2[][],
): Part => ({kind: 'prism', plane, pts, from, to, mat, group, holes});

/** Inset a convex polygon by `t` (any winding). Used for welded tube frames. */
export function inset(pts: Vec2[], t: number): Vec2[] {
  const n = pts.length;
  let area = 0;
  for (let i = 0; i < n; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % n];
    area += x1 * y2 - x2 * y1;
  }
  const ccw = area > 0;
  const lines = pts.map((p, i) => {
    const q = pts[(i + 1) % n];
    const dx = q[0] - p[0];
    const dy = q[1] - p[1];
    const len = Math.hypot(dx, dy) || 1;
    // inward normal
    const nx = (ccw ? -dy : dy) / len;
    const ny = (ccw ? dx : -dx) / len;
    return {p: [p[0] + nx * t, p[1] + ny * t] as Vec2, d: [dx, dy] as Vec2};
  });
  return lines.map((l, i) => {
    const prev = lines[(i - 1 + n) % n];
    // intersect prev line with this line
    const [x1, y1] = prev.p;
    const [dx1, dy1] = prev.d;
    const [x2, y2] = l.p;
    const [dx2, dy2] = l.d;
    const den = dx1 * dy2 - dy1 * dx2;
    if (Math.abs(den) < 1e-9) return l.p;
    const s = ((x2 - x1) * dy2 - (y2 - y1) * dx2) / den;
    return [x1 + dx1 * s, y1 + dy1 * s] as Vec2;
  });
}

/** A welded frame: outer polygon with the inside cut out. */
const frame = (
  plane: 'xy' | 'zy' | 'xz',
  outer: Vec2[],
  tube: number,
  from: number,
  to: number,
  group: string,
): Part => prism(plane, outer, from, to, 'steel', group, [inset(outer, tube)]);

const mirrorX = (pts: Vec2[], width: number): Vec2[] =>
  pts.map(([x, y]) => [width - x, y] as Vec2).reverse();

/* ------------------------------------------------------------------ */
/* models                                                              */
/* ------------------------------------------------------------------ */

function zenit(): Model {
  const parts: Part[] = [
    // solid oak top, 40 mm
    box(0, 180, 71, 75, 0, 80, 'wood', 'top', 0.5),
    // left side frame (80×40 tube)
    box(0, 8, 0, 71, 72, 76, 'steel', 'left'),
    box(0, 8, 0, 71, 4, 8, 'steel', 'left'),
    box(0, 8, 67, 71, 8, 72, 'steel', 'left'),
    box(0, 8, 0, 4, 2, 78, 'steel', 'left'),
    // right side frame
    box(172, 180, 0, 71, 72, 76, 'steel', 'right'),
    box(172, 180, 0, 71, 4, 8, 'steel', 'right'),
    box(172, 180, 67, 71, 8, 72, 'steel', 'right'),
    box(172, 180, 0, 4, 2, 78, 'steel', 'right'),
    // the Z: top rail, diagonal, floor rail — welded in one piece
    box(8, 172, 67, 71, 72, 76, 'steel', 'z'),
    prism('xy', [[144, 67], [156, 67], [74, 4], [62, 4]], 72, 76, 'steel', 'z'),
    box(8, 74, 0, 4, 72, 76, 'steel', 'z'),
    // back rail
    box(8, 172, 67, 71, 4, 8, 'steel', 'back'),
    // oak front panel that hides the cables
    prism('xy', [[8, 67], [144, 67], [62, 4], [8, 4]], 72.6, 74.6, 'woodAlt', 'panel'),
  ];
  return {
    id: 'zdesk',
    parts,
    explode: {
      top: [0, 46, -4],
      panel: [0, 4, 40],
      z: [0, 0, 20],
      left: [-36, 0, 0],
      right: [36, 0, 0],
      back: [0, 0, -26],
    },
    view: {az: -32, el: 17},
    callouts: [
      {
        at: [120, 75, 20],
        group: 'top',
        title: 'Blat din stejar masiv',
        text: '40 mm, o singură placă, uleiată manual',
      },
      {
        at: [92, 20, 76],
        group: 'z',
        title: 'Cadrul în Z',
        text: 'Țeavă 80×40 sudată dintr-o bucată',
      },
      {
        at: [70, 46, 74.6],
        group: 'panel',
        title: 'Panou frontal',
        text: 'Ascunde complet cablurile',
      },
      {
        at: [4, 50, 6],
        group: 'left',
        title: 'Vopsire electrostatică',
        text: 'Coacere la 200 °C, rezistentă o viață',
      },
    ],
  };
}

function prisma(): Model {
  const left: Vec2[] = [
    [0, 72],
    [38, 72],
    [0, 0],
  ];
  const right = mirrorX(left, 160);
  const parts: Part[] = [
    box(0, 160, 72, 75, 0, 75, 'wood', 'top', 0.5),
    frame('xy', left, 4, 6, 10, 'left'),
    frame('xy', left, 4, 65, 69, 'left'),
    box(0, 4, 68, 72, 10, 65, 'steel', 'left'),
    box(0, 4, 0, 4, 10, 65, 'steel', 'left'),
    frame('xy', right, 4, 6, 10, 'right'),
    frame('xy', right, 4, 65, 69, 'right'),
    box(156, 160, 68, 72, 10, 65, 'steel', 'right'),
    box(156, 160, 0, 4, 10, 65, 'steel', 'right'),
  ];
  return {
    id: 'prism',
    parts,
    explode: {top: [0, 40, 0], left: [-30, 0, 0], right: [30, 0, 0]},
    view: {az: -30, el: 16},
  };
}

function delta(): Model {
  const parts: Part[] = [
    box(0, 170, 71, 75, 0, 80, 'wood', 'top', 0.5),
    // front frame with the V
    box(0, 8, 0, 71, 72, 76, 'steel', 'front'),
    box(8, 140, 0, 4, 72, 76, 'steel', 'front'),
    box(8, 140, 67, 71, 72, 76, 'steel', 'front'),
    prism('xy', [[8, 67], [18, 67], [78, 4], [68, 4]], 72, 76, 'steel', 'front'),
    prism('xy', [[130, 67], [140, 67], [80, 4], [70, 4]], 72, 76, 'steel', 'front'),
    prism('xy', [[18, 67], [130, 67], [74, 8.4]], 72.6, 74.6, 'woodAlt', 'panel'),
    // left side
    box(0, 8, 0, 71, 4, 8, 'steel', 'left'),
    box(0, 8, 67, 71, 8, 72, 'steel', 'left'),
    box(0, 8, 0, 4, 2, 78, 'steel', 'left'),
    box(8, 140, 67, 71, 4, 8, 'steel', 'left'),
    // shelf tower
    box(140, 144, 0, 71, 4, 8, 'steel', 'shelf'),
    box(166, 170, 0, 71, 4, 8, 'steel', 'shelf'),
    box(140, 144, 0, 71, 72, 76, 'steel', 'shelf'),
    box(166, 170, 0, 71, 72, 76, 'steel', 'shelf'),
    box(140, 170, 0, 4, 8, 72, 'steel', 'shelf'),
    box(144, 166, 67, 71, 8, 72, 'steel', 'shelf'),
    box(144, 166, 22, 25, 6, 76, 'wood', 'shelf', 0.4),
    box(144, 166, 45, 48, 6, 76, 'wood', 'shelf', 0.4),
  ];
  return {
    id: 'delta',
    parts,
    explode: {
      top: [0, 42, 0],
      front: [0, 0, 22],
      panel: [0, 0, 40],
      left: [-30, 0, 0],
      shelf: [30, 0, 0],
    },
    view: {az: 28, el: 16},
  };
}

function vectorL(): Model {
  const parts: Part[] = [
    // L-shaped work surface at 75 cm
    box(0, 200, 71, 75, 0, 66, 'wood', 'work', 0.5),
    box(140, 200, 71, 75, 66, 160, 'wood', 'work', 0.5),
    // raised reception counter at 105 cm
    box(-2, 142, 101, 105, 62, 100, 'wood', 'counter', 0.5),
    // front panel frame
    box(0, 8, 0, 101, 92, 96, 'steel', 'front'),
    box(132, 140, 0, 101, 92, 96, 'steel', 'front'),
    box(8, 132, 97, 101, 92, 96, 'steel', 'front'),
    box(8, 132, 0, 4, 92, 96, 'steel', 'front'),
    prism('xy', [[106, 97], [118, 97], [30, 4], [18, 4]], 92, 96, 'steel', 'front'),
    prism('xy', [[8, 97], [106, 97], [18, 4], [8, 4]], 92.6, 94.6, 'woodAlt', 'panel'),
    // back corner post + rails
    box(0, 8, 0, 71, 0, 4, 'steel', 'frame'),
    box(0, 8, 67, 71, 4, 92, 'steel', 'frame'),
    box(8, 192, 67, 71, 0, 4, 'steel', 'frame'),
    // return wing side frame
    box(192, 200, 0, 71, 0, 4, 'steel', 'frame'),
    box(192, 200, 0, 71, 152, 156, 'steel', 'frame'),
    box(192, 200, 67, 71, 4, 152, 'steel', 'frame'),
    box(192, 200, 0, 4, 4, 152, 'steel', 'frame'),
    box(140, 148, 0, 71, 152, 156, 'steel', 'frame'),
    box(148, 192, 67, 71, 152, 156, 'steel', 'frame'),
  ];
  return {
    id: 'lshape',
    parts,
    explode: {
      counter: [0, 34, 10],
      front: [0, 0, 26],
      panel: [0, 0, 44],
      work: [0, 26, -10],
      frame: [0, 0, 0],
    },
    view: {az: -36, el: 20},
  };
}

function axa(): Model {
  const xLeft = (z0: number, z1: number): Part[] => [
    prism('xy', [[4, 72], [10, 72], [40, 0], [34, 0]], z0, z1, 'steel', 'left'),
    prism('xy', [[34, 72], [40, 72], [10, 0], [4, 0]], z0, z1, 'steel', 'left'),
  ];
  const xRight = (z0: number, z1: number): Part[] => [
    prism('xy', [[80, 72], [86, 72], [116, 0], [110, 0]], z0, z1, 'steel', 'right'),
    prism('xy', [[110, 72], [116, 72], [86, 0], [80, 0]], z0, z1, 'steel', 'right'),
  ];
  const parts: Part[] = [
    box(0, 120, 72, 75, 0, 60, 'wood', 'top', 0.5),
    ...xLeft(4, 8),
    ...xLeft(52, 56),
    box(4, 10, 68, 72, 8, 52, 'steel', 'left'),
    box(34, 40, 68, 72, 8, 52, 'steel', 'left'),
    ...xRight(4, 8),
    ...xRight(52, 56),
    box(80, 86, 68, 72, 8, 52, 'steel', 'right'),
    box(110, 116, 68, 72, 8, 52, 'steel', 'right'),
    box(22, 98, 34, 38, 52, 56, 'steel', 'stretch'),
    box(22, 98, 34, 38, 4, 8, 'steel', 'stretch'),
  ];
  return {
    id: 'axis',
    parts,
    explode: {
      top: [0, 36, 0],
      left: [-28, 0, 0],
      right: [28, 0, 0],
      stretch: [0, -6, 18],
    },
    view: {az: -30, el: 16},
  };
}

/** Shared floating bed base: platform, recessed pedestal, mattress, bedding. */
function bedBase(): Part[] {
  return [
    // recessed pedestal (makes it float)
    box(34, 146, 0, 14, 36, 180, 'steel', 'base', 0.3),
    // platform band
    box(0, 180, 14, 32, 0, 215, 'steel', 'base', 0.6),
    // LED strip underneath
    box(36, 144, 13, 14, 38, 178, 'led', 'base'),
    // mattress
    box(10, 170, 32, 54, 12, 212, 'fabric', 'bedding', 4),
    // duvet
    box(8, 172, 50, 58, 78, 214, 'fabricAlt', 'bedding', 3.5),
    // pillows
    box(20, 86, 54, 66, 18, 54, 'fabric', 'bedding', 5.5),
    box(94, 160, 54, 66, 18, 54, 'fabric', 'bedding', 5.5),
  ];
}

function levitas(): Model {
  return {
    id: 'bed',
    parts: [...bedBase(), box(0, 180, 14, 104, -7, 0, 'wood', 'head', 0.6)],
    explode: {head: [0, 0, -30], bedding: [0, 30, 0], base: [0, 0, 0]},
    view: {az: 36, el: 22},
  };
}

function orbit(): Model {
  const outer: Vec2[] = [
    [0, 14],
    [180, 14],
    [180, 122],
    [0, 122],
  ];
  return {
    id: 'bed-orbit',
    parts: [
      ...bedBase(),
      frame('xy', outer, 4, -7, -2, 'head'),
      prism('xy', [[166, 18], [176, 18], [14, 118], [4, 118]], -7, -2, 'steel', 'head'),
      prism('xy', [[4, 18], [166, 18], [4, 118]], -6, -3, 'wood', 'head'),
      prism('xy', [[176, 18], [176, 118], [14, 118]], -6, -3, 'woodAlt', 'head'),
    ],
    explode: {head: [0, 0, -30], bedding: [0, 30, 0], base: [0, 0, 0]},
    view: {az: 36, el: 22},
  };
}

function atlas(): Model {
  const leg: Vec2[] = [
    [14, 71.5],
    [86, 71.5],
    [96, 0],
    [4, 0],
  ];
  return {
    id: 'dining',
    parts: [
      box(0, 220, 71.5, 76, 0, 100, 'wood', 'top', 0.6),
      frame('zy', leg, 6, 24, 30, 'left'),
      frame('zy', leg, 6, 190, 196, 'right'),
      box(30, 190, 65.5, 71.5, 47, 53, 'steel', 'stretch'),
    ],
    explode: {
      top: [0, 36, 0],
      left: [-30, 0, 0],
      right: [30, 0, 0],
      stretch: [0, -10, 0],
    },
    view: {az: -32, el: 20},
  };
}

function nod(): Model {
  const left: Vec2[] = [
    [4, 39],
    [16, 39],
    [44, 0],
    [4, 0],
  ];
  const right = mirrorX(left, 100);
  return {
    id: 'coffee',
    parts: [
      box(0, 100, 39, 42, 0, 60, 'wood', 'top', 0.5),
      frame('xy', left, 3.5, 6, 9.5, 'left'),
      frame('xy', left, 3.5, 50.5, 54, 'left'),
      box(4, 7.5, 35.5, 39, 9.5, 50.5, 'steel', 'left'),
      box(4, 7.5, 0, 3.5, 9.5, 50.5, 'steel', 'left'),
      frame('xy', right, 3.5, 6, 9.5, 'right'),
      frame('xy', right, 3.5, 50.5, 54, 'right'),
      box(92.5, 96, 35.5, 39, 9.5, 50.5, 'steel', 'right'),
      box(92.5, 96, 0, 3.5, 9.5, 50.5, 'steel', 'right'),
      box(10, 90, 6, 8.5, 9.5, 50.5, 'woodAlt', 'shelf', 0.4),
    ],
    explode: {
      top: [0, 26, 0],
      left: [-20, 0, 0],
      right: [20, 0, 0],
      shelf: [0, -4, 18],
    },
    view: {az: -30, el: 24},
  };
}

function river(): Model {
  const D = 95;
  const steps = 24;
  const L: Vec2[] = [];
  const R: Vec2[] = [];
  for (let i = 0; i <= steps; i++) {
    const z = (i / steps) * D;
    const c = 102 + 11 * Math.sin((z / D) * Math.PI * 1.6 + 0.5);
    const w = 11 + 5 * Math.sin((z / D) * Math.PI * 2.4 + 1);
    L.push([c - w / 2, z]);
    R.push([c + w / 2, z]);
  }
  const leftSlab: Vec2[] = [[0, 0], ...L, [0, D]];
  const rightSlab: Vec2[] = [[200, 0], [200, D], ...[...R].reverse()];
  const resin: Vec2[] = [...L, ...[...R].reverse()];
  const leg: Vec2[] = [
    [6, 71],
    [89, 71],
    [89, 0],
    [6, 0],
  ];
  return {
    id: 'river',
    parts: [
      prism('xz', leftSlab, 71, 76, 'wood', 'top'),
      prism('xz', rightSlab, 71, 76, 'wood', 'top'),
      prism('xz', resin, 71.05, 75.95, 'resin', 'top'),
      frame('zy', leg, 6, 14, 20, 'left'),
      frame('zy', leg, 6, 180, 186, 'right'),
    ],
    explode: {top: [0, 36, 0], left: [-26, 0, 0], right: [26, 0, 0]},
    view: {az: -28, el: 30},
  };
}

const BUILDERS: Partial<Record<ArtVariant, () => Model>> = {
  zdesk: zenit,
  prism: prisma,
  delta,
  lshape: vectorL,
  axis: axa,
  bed: levitas,
  'bed-orbit': orbit,
  dining: atlas,
  coffee: nod,
  river,
};

export function getModel(id: ArtVariant): Model | null {
  return BUILDERS[id]?.() ?? null;
}

export const MODEL_IDS = Object.keys(BUILDERS) as ArtVariant[];

/* ------------------------------------------------------------------ */
/* finishes                                                            */
/* ------------------------------------------------------------------ */

export const FRAME_FINISH: Record<string, string> = {
  'Negru mat': '#17181a',
  'Alb mat': '#e6e3dc',
  Grafit: '#46484a',
  'Verde pădure': '#25382a',
};

export type WoodKey = 'oak' | 'smoked' | 'walnut';

export const WOOD_FINISH: Record<string, WoodKey> = {
  'Stejar natur': 'oak',
  'Stejar afumat': 'smoked',
  Nuc: 'walnut',
};

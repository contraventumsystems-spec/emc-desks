import {useRef, useState, type CSSProperties} from 'react';
import {Carousel} from '~/components/Carousel';
import {haptic} from '~/lib/motion';

/**
 * Proof blocks shared by the homepage and the product pages:
 * every claim carries a number, the comparison names no competitor.
 * Facts marked in brand.ts as TODO must be confirmed by the client.
 */

export const HIGHLIGHTS: {value: string; unit?: string; title: string; text: string}[] = [
  {
    value: '80×40',
    unit: 'mm',
    title: 'Cadru sudat dintr-o bucată',
    text: 'Țeavă rectangulară cu perete de 2–3 mm, sudată și șlefuită la fiecare îmbinare. Fără șuruburi care să se slăbească în timp.',
  },
  {
    value: '40',
    unit: 'mm',
    title: 'Stejar masiv, nu placaj',
    text: 'Lamele întregi uscate la 8–10% umiditate. Nu PAL, nu MDF, nu furnir lipit pe ceva ce nu vezi.',
  },
  {
    value: '150',
    unit: 'kg',
    title: 'Sarcină testată',
    text: 'Trei monitoare, două unități și coatele tale sprijinite pe margine. Blatul nu se arcuiește, cadrul nu se mișcă.',
  },
  {
    value: '0',
    unit: 'cabluri la vedere',
    title: 'Canal de cabluri integrat',
    text: 'Panoul frontal ascunde prelungitoarele și sursele. Din față vezi doar lemn și oțel.',
  },
  {
    value: 'RAL',
    title: 'Vopsire electrostatică',
    text: 'Strat uniform, rezistent la zgârieturi și UV, în orice culoare din paleta RAL — de la negru mat la culoarea brandului tău.',
  },
  {
    value: '5',
    unit: 'ani',
    title: 'Garanție la structură',
    text: 'Livrat și montat de echipa noastră. Dacă ceva nu e perfect, venim noi, nu un curier.',
  },
];

export function Highlights() {
  return (
    <Carousel label="Motive de construcție" mobileOnly gridClassName="highlights">
      {HIGHLIGHTS.map((h, i) => (
        <div className="highlight" key={h.title} data-fade data-delay={(i % 3) * 0.06}>
          <div className="highlight-top">
            <span className="highlight-value tabular">
              {h.value}
              {h.unit && <small>{h.unit}</small>}
            </span>
            <span className="label">0{i + 1}</span>
          </div>
          <h3>{h.title}</h3>
          <p>{h.text}</p>
        </div>
      ))}
    </Carousel>
  );
}

const ROWS: [string, string, string][] = [
  ['Structură', 'Țeavă 80×40 mm, sudată dintr-o bucată', 'Profile subțiri, prinse în șuruburi'],
  ['Blat', 'Stejar masiv 40 mm, uleiat manual', 'PAL melaminat sau furnir'],
  ['Stabilitate', 'Testat la 150 kg, zero joc', 'Oscilează la tastat'],
  ['Dimensiuni', 'La centimetru, pentru spațiul tău', 'Două-trei mărimi standard'],
  ['Finisaj', 'Vopsire electrostatică, orice RAL', 'Culori de catalog'],
  ['Montaj', 'Livrat și montat de noi', 'Cutie plată și cheie imbus'],
  ['Garanție', '5 ani la structură', 'Garanția legală de 2 ani'],
  ['Durată', 'Decenii; lemnul se poate reșlefui', 'Până la prima mutare'],
];

type Side = 'emc' | 'typical';

/**
 * Desktop: the two columns side by side. Phones: one column at a time;
 * swipe the table (or tap the switch) and every row flips in a wave, so the
 * difference is felt, not read. Both columns stay in the table for screen readers.
 */
export function Comparison() {
  const [side, setSide] = useState<Side>('emc');
  const start = useRef<{x: number; y: number} | null>(null);

  const flip = (next: Side) => {
    if (next === side) return;
    setSide(next);
    haptic();
  };

  return (
    // swipe is a shortcut for the switch buttons, which stay the accessible control
    <div
      className="compare-wrap"
      data-side={side}
      onTouchStart={(e) => {
        const t = e.touches[0];
        start.current = {x: t.clientX, y: t.clientY};
      }}
      onTouchEnd={(e) => {
        const s = start.current;
        start.current = null;
        if (!s) return;
        const t = e.changedTouches[0];
        const dx = t.clientX - s.x;
        const dy = t.clientY - s.y;
        if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.4) flip(dx < 0 ? 'typical' : 'emc');
      }}
    >
      <div className="compare-switch" role="group" aria-label="Alege ce compari">
        <button type="button" aria-pressed={side === 'emc'} onClick={() => flip('emc')}>
          Birou EMC
        </button>
        <button type="button" aria-pressed={side === 'typical'} onClick={() => flip('typical')}>
          Birou obișnuit
        </button>
        <i className="compare-switch-thumb" aria-hidden="true" />
      </div>
      <table className="compare">
        <thead>
          <tr>
            <th scope="col">
              <span className="sr-only">Criteriu</span>
            </th>
            <th scope="col" className="is-emc">
              Birou EMC
            </th>
            <th scope="col">Birou obișnuit</th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map(([k, emc, typical], i) => (
            <tr key={k} style={{'--r': i} as CSSProperties}>
              <th scope="row">{k}</th>
              <td className="is-emc">{emc}</td>
              <td className="is-typical">{typical}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="compare-hint label" aria-hidden="true">
        <svg width="18" height="10" viewBox="0 0 18 10" fill="none" stroke="currentColor" strokeWidth="1.3">
          <path d="M17 5H2M6 1L2 5l4 4" />
        </svg>
        Glisează ca să compari
        <svg width="18" height="10" viewBox="0 0 18 10" fill="none" stroke="currentColor" strokeWidth="1.3">
          <path d="M1 5h15M12 1l4 4-4 4" />
        </svg>
      </p>
    </div>
  );
}

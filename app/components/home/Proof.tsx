/**
 * Proof blocks shared by the homepage and the product pages:
 * every claim carries a number, the comparison names no competitor.
 * Facts marked in brand.ts as TODO must be confirmed by the client.
 */

const HIGHLIGHTS: {value: string; unit?: string; title: string; text: string}[] = [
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
    <div className="highlights">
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
    </div>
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

export function Comparison() {
  return (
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
        {ROWS.map(([k, emc, typical]) => (
          <tr key={k}>
            <th scope="row">{k}</th>
            <td className="is-emc">{emc}</td>
            <td className="is-typical">{typical}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

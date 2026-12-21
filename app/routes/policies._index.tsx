import {Link} from 'react-router';
import type {Route} from './+types/policies._index';
import {POLICY_PAGES} from '~/lib/policies';

export const meta: Route.MetaFunction = () => [
  {title: 'Politici | EMC – Electro Metal Construct'},
];

export default function Policies() {
  return (
    <div className="policies">
      <span className="eyebrow">Informații</span>
      <h1>Politici</h1>
      <ul className="policy-list">
        {POLICY_PAGES.map((p) => (
          <li key={p.handle}>
            <Link to={`/policies/${p.handle}`}>{p.title} →</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

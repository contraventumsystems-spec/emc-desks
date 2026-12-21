import {Link, NavLink} from 'react-router';
import {CATEGORIES} from '~/lib/catalog';

export function CollectionHero({
  title,
  kicker,
  description,
}: {
  title: string;
  kicker?: string;
  description?: string | null;
}) {
  return (
    <section className="page-hero">
      <div className="container">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link to="/">Acasă</Link>
          <span>/</span>
          <span>{title}</span>
        </nav>
        {kicker && (
          <span className="eyebrow" style={{marginTop: '1.5rem'}}>
            {kicker}
          </span>
        )}
        <h1>{title}</h1>
        {description && <p className="lead">{description}</p>}
        <div className="chip-row">
          <NavLink
            to="/collections/all"
            className={({isActive}) => `chip${isActive ? ' active' : ''}`}
          >
            Toate
          </NavLink>
          {CATEGORIES.map((c) => (
            <NavLink
              key={c.handle}
              to={c.handle === 'la-comanda' ? '/la-comanda' : `/collections/${c.handle}`}
              className={({isActive}) => `chip${isActive ? ' active' : ''}`}
            >
              {c.title}
            </NavLink>
          ))}
        </div>
      </div>
    </section>
  );
}

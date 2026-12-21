import {Link, NavLink} from 'react-router';
import {CATEGORIES} from '~/lib/catalog';
import {Reveal} from '~/components/motion/Reveal';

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
    <Reveal className="page-hero is-compact" data-theme="dark">
      <div className="container">
        <nav className="breadcrumbs" aria-label="Breadcrumb" data-fade>
          <Link to="/" viewTransition>
            Acasă
          </Link>
          <span>/</span>
          <span>{title}</span>
        </nav>
        <h1 data-split>{title}</h1>
        {(kicker || description) && (
          <p className="lead" data-fade data-delay={0.2}>
            {kicker && <span className="kw">{kicker}. </span>}
            {description}
          </p>
        )}
        <div className="chip-row" data-fade data-delay={0.3}>
          <NavLink
            to="/collections/all"
            viewTransition
            className={({isActive}) => `chip${isActive ? ' active' : ''}`}
          >
            Toate piesele
          </NavLink>
          {CATEGORIES.filter((c) => c.handle !== 'la-comanda').map((c) => (
            <NavLink
              key={c.handle}
              viewTransition
              to={`/collections/${c.handle}`}
              className={({isActive}) => `chip${isActive ? ' active' : ''}`}
            >
              {c.title}
            </NavLink>
          ))}
          <Link to="/la-comanda" viewTransition className="chip chip-service">
            Proiect la comandă →
          </Link>
        </div>
      </div>
    </Reveal>
  );
}

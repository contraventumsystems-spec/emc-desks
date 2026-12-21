import {Await, Link} from 'react-router';
import {Suspense, useId} from 'react';
import type {
  CartApiQueryFragment,
  FooterQuery,
  HeaderQuery,
} from 'storefrontapi.generated';
import {Aside} from '~/components/Aside';
import {Footer} from '~/components/Footer';
import {Header, MenuSheet} from '~/components/Header';
import {MotionProvider} from '~/components/motion/MotionProvider';
import {CartMain} from '~/components/CartMain';
import {
  SEARCH_ENDPOINT,
  SearchFormPredictive,
} from '~/components/SearchFormPredictive';
import {SearchResultsPredictive} from '~/components/SearchResultsPredictive';
import {renderOf, searchCatalog} from '~/lib/catalog';

interface PageLayoutProps {
  cart: Promise<CartApiQueryFragment | null>;
  footer: Promise<FooterQuery | null>;
  header: HeaderQuery;
  isLoggedIn: Promise<boolean>;
  publicStoreDomain: string;
  accountEnabled?: boolean;
  children?: React.ReactNode;
}

export function PageLayout({
  cart,
  children = null,
  footer,
  header,
  isLoggedIn,
  publicStoreDomain,
  accountEnabled = false,
}: PageLayoutProps) {
  return (
    <Aside.Provider>
      <CartAside cart={cart} />
      <SearchAside />
      <MenuSheet />
      <a href="#continut" className="skip-link label">
        Sari la conținut
      </a>
      {header && (
        <Header
          header={header}
          cart={cart}
          isLoggedIn={isLoggedIn}
          publicStoreDomain={publicStoreDomain}
          accountEnabled={accountEnabled}
        />
      )}
      <main id="continut" tabIndex={-1}>
        {children}
      </main>
      <Footer
        footer={footer}
        header={header}
        publicStoreDomain={publicStoreDomain}
      />
      <MotionProvider />
    </Aside.Provider>
  );
}

function CartAside({cart}: {cart: PageLayoutProps['cart']}) {
  return (
    <Aside type="cart" heading="Coșul tău">
      <Suspense fallback={<p>Se încarcă coșul…</p>}>
        <Await resolve={cart}>
          {(cart) => {
            return <CartMain cart={cart} layout="aside" />;
          }}
        </Await>
      </Suspense>
    </Aside>
  );
}

function SearchAside() {
  const queriesDatalistId = useId();
  return (
    <Aside type="search" heading="Caută">
      <div className="predictive-search">
        <SearchFormPredictive className="predictive-search-form">
          {({fetchResults, goToSearch, inputRef}) => (
            <>
              <label htmlFor="predictive-q" className="sr-only">
                Caută o piesă
              </label>
              <input
                id="predictive-q"
                name="q"
                onChange={fetchResults}
                onFocus={fetchResults}
                placeholder="ex. Zenit, birou, masă…"
                ref={inputRef}
                type="search"
                list={queriesDatalistId}
                autoComplete="off"
              />
              <button type="button" className="btn btn-sm" onClick={goToSearch}>
                Caută
              </button>
            </>
          )}
        </SearchFormPredictive>

        <SearchResultsPredictive>
          {({items, total, term, state, closeSearch}) => {
            const {articles, collections, pages, products, queries} = items;
            // EMC catalog pieces match locally (diacritics ignored)
            const hits = term.current ? searchCatalog(term.current, 6) : [];

            if (state === 'loading' && term.current && !hits.length) {
              return <div role="status">Se caută…</div>;
            }

            if (!total && !hits.length) {
              return (
                <SearchResultsPredictive.Empty term={term} closeSearch={closeSearch} />
              );
            }

            return (
              <>
                <SearchResultsPredictive.Queries
                  queries={queries}
                  queriesDatalistId={queriesDatalistId}
                />
                {hits.length > 0 && (
                  <div className="predictive-search-result">
                    <h5>Piese EMC</h5>
                    <ul>
                      {hits.map((p) => {
                        const img = renderOf(p.art);
                        return (
                          <li className="predictive-search-result-item" key={p.handle}>
                            <Link to={`/products/${p.handle}`} onClick={closeSearch}>
                              {img && (
                                <img src={img} alt="" width={64} height={48} loading="lazy" />
                              )}
                              <div>
                                <p>{p.title}</p>
                                <small>{p.subtitle}</small>
                              </div>
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
                <SearchResultsPredictive.Products
                  products={products}
                  closeSearch={closeSearch}
                  term={term}
                />
                <SearchResultsPredictive.Collections
                  collections={collections}
                  closeSearch={closeSearch}
                  term={term}
                />
                <SearchResultsPredictive.Pages
                  pages={pages}
                  closeSearch={closeSearch}
                  term={term}
                />
                <SearchResultsPredictive.Articles
                  articles={articles}
                  closeSearch={closeSearch}
                  term={term}
                />
                {term.current ? (
                  <Link
                    onClick={closeSearch}
                    to={`${SEARCH_ENDPOINT}?q=${encodeURIComponent(term.current)}`}
                  >
                    <p>
                      Toate rezultatele pentru <q>{term.current}</q> &rarr;
                    </p>
                  </Link>
                ) : null}
              </>
            );
          }}
        </SearchResultsPredictive>
      </div>
    </Aside>
  );
}

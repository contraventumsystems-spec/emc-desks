import {Suspense} from 'react';
import {Await, Link, NavLink, useAsyncValue} from 'react-router';
import {
  type CartViewPayload,
  useAnalytics,
  useOptimisticCart,
} from '@shopify/hydrogen';
import type {HeaderQuery, CartApiQueryFragment} from 'storefrontapi.generated';
import {useAside} from '~/components/Aside';
import {BRAND, NAV, TRUST} from '~/lib/brand';
import {
  IconBag,
  IconCheck,
  IconMenu,
  IconPhone,
  IconSearch,
  IconUser,
} from '~/components/Icons';
import logo from '~/assets/brand/EMC_logo_orizontal_pe_verde.svg';

interface HeaderProps {
  header: HeaderQuery;
  cart: Promise<CartApiQueryFragment | null>;
  isLoggedIn: Promise<boolean>;
  publicStoreDomain: string;
}

type Viewport = 'desktop' | 'mobile';

export function AnnouncementBar() {
  return (
    <div className="announce">
      <div className="container">
        {TRUST.slice(0, 3).map((t) => (
          <span key={t.title}>
            <IconCheck size={14} />
            {t.title}
          </span>
        ))}
      </div>
    </div>
  );
}

export function Header({isLoggedIn, cart}: HeaderProps) {
  return (
    <header className="header">
      <div className="container">
        <HeaderMenuMobileToggle />
        <Link prefetch="intent" to="/" className="header-logo" aria-label="EMC — acasă">
          <img src={logo} alt="EMC – Electro Metal Construct" width={128} height={40} />
        </Link>
        <HeaderMenu viewport="desktop" />
        <HeaderCtas isLoggedIn={isLoggedIn} cart={cart} />
      </div>
    </header>
  );
}

/**
 * Navigation is driven by our own NAV config (app/lib/brand.ts) so the demo
 * looks right before the Shopify menu is configured. To switch to the
 * Shopify "main-menu", map header.menu.items here instead.
 */
export function HeaderMenu({viewport}: {viewport: Viewport; [key: string]: unknown}) {
  const className = `header-menu-${viewport}`;
  const {close} = useAside();

  return (
    <nav className={className} role="navigation">
      {viewport === 'mobile' && (
        <NavLink end onClick={close} prefetch="intent" to="/">
          Acasă
        </NavLink>
      )}
      {NAV.map((item) => (
        <NavLink
          className={({isActive}) =>
            `header-menu-item${isActive ? ' active' : ''}`
          }
          key={item.to}
          onClick={close}
          prefetch="intent"
          to={item.to}
        >
          {item.title}
        </NavLink>
      ))}
    </nav>
  );
}

function HeaderCtas({
  isLoggedIn,
  cart,
}: Pick<HeaderProps, 'isLoggedIn' | 'cart'>) {
  return (
    <nav className="header-ctas" role="navigation">
      <a className="header-phone" href={BRAND.phoneHref}>
        <IconPhone size={16} />
        {BRAND.phone}
      </a>
      <SearchToggle />
      <NavLink prefetch="intent" to="/account" className="icon-btn">
        <Suspense fallback={<span className="sr-only">Cont</span>}>
          <Await resolve={isLoggedIn} errorElement={<span className="sr-only">Cont</span>}>
            {(isLoggedIn) => (
              <span className="sr-only">
                {isLoggedIn ? 'Contul meu' : 'Autentificare'}
              </span>
            )}
          </Await>
        </Suspense>
        <IconUser />
      </NavLink>
      <CartToggle cart={cart} />
    </nav>
  );
}

function HeaderMenuMobileToggle() {
  const {open} = useAside();
  return (
    <button
      className="icon-btn header-menu-mobile-toggle"
      onClick={() => open('mobile')}
      aria-label="Deschide meniul"
    >
      <IconMenu />
    </button>
  );
}

function SearchToggle() {
  const {open} = useAside();
  return (
    <button className="icon-btn" onClick={() => open('search')} aria-label="Caută">
      <IconSearch />
    </button>
  );
}

function CartBadge({count}: {count: number}) {
  const {open} = useAside();
  const {publish, shop, cart, prevCart} = useAnalytics();

  return (
    <a
      href="/cart"
      className="icon-btn"
      aria-label={`Coș (${count} produse)`}
      onClick={(e) => {
        e.preventDefault();
        open('cart');
        publish('cart_viewed', {
          cart,
          prevCart,
          shop,
          url: window.location.href || '',
        } as CartViewPayload);
      }}
    >
      <IconBag />
      {count > 0 && <span className="badge">{count}</span>}
    </a>
  );
}

function CartToggle({cart}: Pick<HeaderProps, 'cart'>) {
  return (
    <Suspense fallback={<CartBadge count={0} />}>
      <Await resolve={cart}>
        <CartBanner />
      </Await>
    </Suspense>
  );
}

function CartBanner() {
  const originalCart = useAsyncValue() as CartApiQueryFragment | null;
  const cart = useOptimisticCart(originalCart);
  return <CartBadge count={cart?.totalQuantity ?? 0} />;
}

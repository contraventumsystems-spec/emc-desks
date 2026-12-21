import {Suspense, useEffect, useRef, useState} from 'react';
import {Await, Link, NavLink, useAsyncValue} from 'react-router';
import {
  type CartViewPayload,
  useAnalytics,
  useOptimisticCart,
} from '@shopify/hydrogen';
import type {HeaderQuery, CartApiQueryFragment} from 'storefrontapi.generated';
import {useAside} from '~/components/Aside';
import {BRAND, NAV} from '~/lib/brand';
import {IconBag, IconSearch, IconUser} from '~/components/Icons';
import {Logo} from '~/components/Logo';
import {ButtonA, ButtonLink} from '~/components/Button';
import {lockScroll} from '~/components/motion/MotionProvider';

interface HeaderProps {
  header: HeaderQuery;
  cart: Promise<CartApiQueryFragment | null>;
  isLoggedIn: Promise<boolean>;
  publicStoreDomain: string;
  accountEnabled?: boolean;
}

/**
 * Fixed header: transparent over the hero, glass bar after 60px,
 * hides while scrolling down and returns on the way up.
 */
export function Header({isLoggedIn, cart, accountEnabled}: HeaderProps) {
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);
  const {type} = useAside();

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setSolid(y > 60);
      const d = y - lastY.current;
      if (Math.abs(d) > 8) {
        setHidden(d > 0 && y > 200);
        lastY.current = y;
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`header is-solid${hidden && type === 'closed' ? ' is-hidden' : ''}`}
      data-scrolled={solid ? '' : undefined}
    >
      <div className="container header-inner">
        <Link
          prefetch="intent"
          viewTransition
          to="/"
          className="header-logo"
          aria-label="EMC — acasă"
        >
          <Logo />
        </Link>
        <HeaderMenu viewport="desktop" />
        <HeaderCtas
          isLoggedIn={isLoggedIn}
          cart={cart}
          accountEnabled={accountEnabled}
        />
      </div>
    </header>
  );
}

/**
 * Navigation is driven by our own NAV config (app/lib/brand.ts) so the demo
 * looks right before the Shopify menu is configured. To switch to the
 * Shopify "main-menu", map header.menu.items here instead.
 */
export function HeaderMenu({
  viewport,
}: {
  viewport: 'desktop' | 'mobile';
  [key: string]: unknown;
}) {
  return (
    <nav className={`header-menu-${viewport}`} aria-label="Principal">
      {NAV.map((item) => (
        <NavLink
          className={({isActive}) =>
            `header-menu-item${isActive ? ' active' : ''}`
          }
          key={item.to}
          prefetch="intent"
          viewTransition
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
  accountEnabled,
}: Pick<HeaderProps, 'isLoggedIn' | 'cart' | 'accountEnabled'>) {
  const {open} = useAside();
  return (
    <div className="header-ctas">
      <button
        className="icon-btn icon-btn-desktop"
        onClick={() => open('search')}
        aria-label="Caută"
      >
        <IconSearch />
      </button>
      {accountEnabled && (
        <NavLink
          prefetch="intent"
          to="/account"
          className="icon-btn icon-btn-desktop"
        >
          <Suspense fallback={<span className="sr-only">Cont</span>}>
            <Await
              resolve={isLoggedIn}
              errorElement={<span className="sr-only">Cont</span>}
            >
              {(isLoggedIn) => (
                <span className="sr-only">
                  {isLoggedIn ? 'Contul meu' : 'Autentificare'}
                </span>
              )}
            </Await>
          </Suspense>
          <IconUser />
        </NavLink>
      )}
      <CartToggle cart={cart} />
      <ButtonLink
        to="/products/birou-zenit"
        size="sm"
        className="header-reserve"
        chip={false}
      >
        Configurează
      </ButtonLink>
      <button
        type="button"
        className="btn-glass btn-sm menu-pill"
        onClick={() => open('mobile')}
        aria-label="Deschide meniul"
      >
        Meniu
        <span className="menu-bars" aria-hidden="true">
          <i />
          <i />
        </span>
      </button>
    </div>
  );
}

/** Full-screen menu sheet for phones and tablets. */
export function MenuSheet() {
  const {type, close} = useAside();
  const open = type === 'mobile';
  const sheet = useRef<HTMLDivElement>(null);

  // the sheet owns its own scroll lock; Aside.Provider closes it on navigation
  useEffect(() => {
    if (sheet.current) sheet.current.inert = !open;
    lockScroll('menu', open);
  }, [open]);

  useEffect(() => () => lockScroll('menu', false), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, close]);

  return (
    <div
      ref={sheet}
      className={`menu-sheet${open ? ' is-open' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Meniu"
      aria-hidden={!open}
      data-lenis-prevent
    >
      <div className="menu-sheet-top">
        <Link
          to="/"
          className="header-logo"
          aria-label="EMC — acasă"
          onClick={close}
        >
          <Logo />
        </Link>
        <button type="button" className="btn-glass btn-sm" onClick={close}>
          Închide
        </button>
      </div>
      <nav aria-label="Principal">
        {[{title: 'Acasă', to: '/'}, ...NAV].map((item, i) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            prefetch="intent"
            viewTransition
            onClick={close}
            className={({isActive}) => (isActive ? 'active' : '')}
            style={{'--i': i} as React.CSSProperties}
          >
            {item.title}
            <small>{String(i + 1).padStart(2, '0')}</small>
          </NavLink>
        ))}
      </nav>
      <div className="menu-sheet-foot">
        <ButtonLink
          to="/products/birou-zenit"
          onClick={close}
          className="btn-block"
        >
          Configurează biroul
        </ButtonLink>
        <ButtonLink
          to="/la-comanda"
          onClick={close}
          variant="ghost"
          className="btn-block"
          chip={false}
        >
          Programează o consultație
        </ButtonLink>
        <ButtonA href={BRAND.phoneHref} variant="ghost" className="btn-block">
          {BRAND.phone}
        </ButtonA>
      </div>
    </div>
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

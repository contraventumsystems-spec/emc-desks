import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import {useLocation} from 'react-router';
import {lockScroll} from '~/components/motion/MotionProvider';

type AsideType = 'search' | 'cart' | 'mobile' | 'closed';
type AsideContextValue = {
  type: AsideType;
  open: (mode: AsideType) => void;
  close: () => void;
};

/**
 * Side drawer (cart, search) with an overlay.
 * - locks page scroll only while it is open (its own lock, see lockScroll)
 * - Escape and the backdrop close it; focus moves in on open and returns to
 *   the element that opened it on close
 * - inert while closed, so hidden controls are never reachable by keyboard
 */
export function Aside({
  children,
  heading,
  type,
}: {
  children?: React.ReactNode;
  type: AsideType;
  heading: React.ReactNode;
}) {
  const {type: activeType, close} = useAside();
  const expanded = type === activeType;
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (rootRef.current) rootRef.current.inert = !expanded;
    if (type === 'mobile') return;
    lockScroll(`aside-${type}`, expanded);
    if (expanded) {
      returnFocus.current = document.activeElement as HTMLElement | null;
      // let the slide-in start, then move focus into the drawer
      const t = window.setTimeout(() => closeRef.current?.focus(), 60);
      return () => window.clearTimeout(t);
    }
    if (returnFocus.current?.isConnected) returnFocus.current.focus();
    returnFocus.current = null;
  }, [expanded, type]);

  useEffect(() => () => lockScroll(`aside-${type}`, false), [type]);

  useEffect(() => {
    if (!expanded) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [close, expanded]);

  return (
    <div
      ref={rootRef}
      aria-modal
      aria-hidden={!expanded}
      className={`overlay ${expanded ? 'expanded' : ''}`}
      role="dialog"
      aria-labelledby={id}
    >
      <button
        className="close-outside"
        onClick={close}
        aria-label="Închide"
        tabIndex={-1}
      />
      <aside>
        <header>
          <h3 id={id}>{heading}</h3>
          <button
            ref={closeRef}
            className="close reset"
            onClick={close}
            aria-label="Închide"
          >
            &times;
          </button>
        </header>
        <div className="aside-body" data-lenis-prevent>
          {children}
        </div>
      </aside>
    </div>
  );
}

const AsideContext = createContext<AsideContextValue | null>(null);

Aside.Provider = function AsideProvider({children}: {children: ReactNode}) {
  const [type, setType] = useState<AsideType>('closed');
  const {pathname} = useLocation();

  const open = useCallback((mode: AsideType) => setType(mode), []);
  const close = useCallback(() => setType('closed'), []);

  // every overlay closes when the page changes
  useEffect(() => {
    setType('closed');
  }, [pathname]);

  const value = useMemo(() => ({type, open, close}), [type, open, close]);

  return (
    <AsideContext.Provider value={value}>{children}</AsideContext.Provider>
  );
};

export function useAside() {
  const aside = useContext(AsideContext);
  if (!aside) {
    throw new Error('useAside must be used within an AsideProvider');
  }
  return aside;
}

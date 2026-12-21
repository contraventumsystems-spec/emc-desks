import {useEffect, useLayoutEffect, useRef} from 'react';
import {useLocation, useNavigationType} from 'react-router';
import Lenis from 'lenis';
import {gsap, ScrollTrigger, prefersReducedMotion, DESKTOP, REDUCED} from '~/lib/motion';

let lenis: Lenis | null = null;
export const getLenis = () => lenis;

/** scroll position per history entry: pins are rebuilt after React Router restores, so we restore last */
const positions = new Map<string, number>();
let restoring = false;

/**
 * Scroll lock shared by every overlay (menu sheet, cart, search).
 * Each overlay owns its lock, so one closing never unlocks another that is
 * still open, and a stale lock can never survive a page change.
 */
const locks = new Set<string>();

function applyLock() {
  const locked = locks.size > 0;
  if (lenis) {
    if (locked) lenis.stop();
    else lenis.start();
  }
  document.documentElement.classList.toggle('is-locked', locked);
}

export function lockScroll(owner: string, locked: boolean) {
  if (locked) locks.add(owner);
  else locks.delete(owner);
  applyLock();
}

/** A new page never inherits a lock: an overflow lock blocks scrollTo(0). */
function releaseScrollLocks() {
  if (!locks.size) return;
  locks.clear();
  applyLock();
}

function scrollToY(y: number) {
  lenis?.scrollTo(y, {immediate: true, force: true});
  window.scrollTo({top: y, left: 0, behavior: 'instant'});
}

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * Global motion layer, deliberately small:
 *  - Lenis on wheel devices only (phones keep native scrolling)
 *  - section stacking: a [data-stack] section holds still while the next one
 *    slides over it and it recedes (one transform + opacity, no repaint)
 */
export function MotionProvider() {
  const {pathname, key} = useLocation();
  const navType = useNavigationType();
  const restoreTo = useRef<number | undefined>(undefined);
  const keyRef = useRef(key);
  keyRef.current = key;

  useEffect(() => {
    const onScroll = () => {
      if (!restoring) positions.set(keyRef.current, window.scrollY);
    };
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // direction of the next route transition (CSS: html[data-nav]): a link
  // click pushes forward, history navigation pops back. Both run in the same
  // task as React Router's own handlers, before the transition snapshots.
  useEffect(() => {
    const root = document.documentElement;
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest?.('a[href]')) root.dataset.nav = 'forward';
    };
    const onPop = () => {
      root.dataset.nav = 'back';
    };
    document.addEventListener('click', onClick, true);
    window.addEventListener('popstate', onPop);
    return () => {
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('popstate', onPop);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    (window as unknown as {__emcMotion: boolean}).__emcMotion = true;
    if (window.matchMedia(REDUCED).matches) {
      root.classList.remove('js-motion');
      return;
    }
    root.classList.add('js-motion');
    const touch = window.matchMedia('(pointer: coarse)').matches;
    if (touch) return;

    lenis = new Lenis({
      lerp: 0.13,
      smoothWheel: true,
      syncTouch: false,
      autoRaf: false,
      anchors: {offset: -56},
    });
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (t: number) => lenis?.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    void document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      gsap.ticker.remove(tick);
      lenis?.destroy();
      lenis = null;
    };
  }, []);

  // new page = top of the page; back/forward returns where you were.
  // Runs before paint (layout effect) and before any scroll event of the new
  // page can overwrite the saved position. Overlay locks are released first:
  // `overflow: clip` on <html> would silently swallow the scroll.
  useIsoLayoutEffect(() => {
    restoring = true;
    releaseScrollLocks();
    restoreTo.current = navType === 'POP' ? positions.get(key) : 0;
    if (restoreTo.current === 0) scrollToY(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    const stack = !prefersReducedMotion();
    const triggers: ScrollTrigger[] = [];
    const tweens: gsap.core.Tween[] = [];

    const id = requestAnimationFrame(() => {
      lenis?.resize();
      const desktop = window.matchMedia(DESKTOP).matches;
      document.querySelectorAll<HTMLElement>(stack ? '[data-stack]' : '[data-none]').forEach((el) => {
        // data-stack="desktop": the section holds a sticky scene on phones, which a pin would freeze
        if (el.dataset.stack === 'desktop' && !desktop) return;
        const next = el.nextElementSibling as HTMLElement | null;
        if (!next) return;
        next.classList.add('stack-cover');
        const tween = gsap.to(el, {
          scale: 0.94,
          opacity: 0.35,
          transformOrigin: '50% 100%',
          ease: 'none',
          paused: true,
        });
        tweens.push(tween);
        triggers.push(
          ScrollTrigger.create({
            trigger: el,
            start: () => (el.offsetHeight > window.innerHeight ? 'bottom bottom' : 'top top'),
            end: () => `+=${Math.min(next.offsetHeight, window.innerHeight)}`,
            pin: true,
            pinSpacing: false,
            scrub: true,
            animation: tween,
            invalidateOnRefresh: true,
          }),
        );
      });
      ScrollTrigger.refresh();
      // refresh() restores the previous scroll position; a new page starts at the top,
      // back/forward returns exactly where you were
      const target = restoreTo.current;
      restoreTo.current = undefined;
      if (target !== undefined) scrollToY(target);
      requestAnimationFrame(() => {
        restoring = false;
        positions.set(keyRef.current, window.scrollY);
      });
    });

    return () => {
      cancelAnimationFrame(id);
      triggers.forEach((t) => t.kill(true));
      tweens.forEach((t) => {
        t.kill();
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return null;
}

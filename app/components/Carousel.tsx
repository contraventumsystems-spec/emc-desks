import {
  Children,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {haptic, prefersReducedMotion, TOUCH} from '~/lib/motion';

/**
 * Native scroll-snap carousel: the browser does the swiping (momentum,
 * rubber-banding, accessibility), JS only reads the position.
 *
 * Touch screens get swipe-first controls: no arrow buttons, tappable dots,
 * a one-time nudge that shows the row moves, and a haptic tick on each
 * snap (Android). Mouse and trackpad users keep the counter, bar and arrows.
 *
 * mobileOnly: below 48em it is a swipeable row; from 48em up the track
 * falls back to `gridClassName` (the section's original grid) and the
 * controls hide, so desktop layouts stay untouched.
 */
export function Carousel({
  label,
  children,
  mobileOnly = false,
  gridClassName,
  slideClassName,
  variant = 'card',
}: {
  /** accessible name of the carousel, e.g. "Modele de birou" */
  label: string;
  children: ReactNode;
  mobileOnly?: boolean;
  gridClassName?: string;
  slideClassName?: string;
  /** card = ~84% wide slides; wide = full-bleed media slides */
  variant?: 'card' | 'wide';
}) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const slides = Children.toArray(children);
  const count = slides.length;
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);
  const [edges, setEdges] = useState({start: true, end: false});
  const [hinting, setHinting] = useState(false);
  /** last time the user touched the track: snaps after it earn a haptic tick */
  const touchedAt = useRef(0);
  const lastActive = useRef(0);

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const x = Math.abs(el.scrollLeft);
    const items = Array.from(el.children) as HTMLElement[];
    const first = items[0];
    const step = items[1] ? items[1].offsetLeft - items[0].offsetLeft : first?.offsetWidth || 1;
    // at the very end the last slide counts as active even if it cannot snap to start
    const index = x >= max - 2 ? count - 1 : Math.round(x / Math.max(step, 1));
    const next = Math.min(Math.max(index, 0), count - 1);
    if (next !== lastActive.current) {
      lastActive.current = next;
      if (performance.now() - touchedAt.current < 1500) haptic();
    }
    setActive(next);
    setProgress(max > 0 ? x / max : 1);
    setEdges({start: x <= 2, end: x >= max - 2});
  }, [count]);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    const onTouch = () => {
      touchedAt.current = performance.now();
      setHinting(false);
    };
    measure();
    el.addEventListener('scroll', onScroll, {passive: true});
    el.addEventListener('pointerdown', onTouch, {passive: true});
    el.addEventListener('touchmove', onTouch, {passive: true});
    const ro = new ResizeObserver(onScroll);
    ro.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener('scroll', onScroll);
      el.removeEventListener('pointerdown', onTouch);
      el.removeEventListener('touchmove', onTouch);
      ro.disconnect();
    };
  }, [measure]);

  // the first time a row scrolls into view on a touch screen, it leans left
  // and back once, so it reads as "swipe me" without a word. Once per session.
  useEffect(() => {
    const el = root.current;
    const tr = track.current;
    if (!el || !tr || count < 2) return;
    if (!window.matchMedia(TOUCH).matches || prefersReducedMotion()) return;
    const key = `emc-hint:${label}`;
    try {
      if (sessionStorage.getItem(key)) return;
    } catch {
      /* storage blocked: hint every visit, harmless */
    }
    let timer = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        // a row that cannot scroll (grid layout on wider screens) has nothing to hint
        if (tr.scrollWidth - tr.clientWidth < 8 || tr.scrollLeft > 2) return;
        io.disconnect();
        timer = window.setTimeout(() => {
          setHinting(true);
          try {
            sessionStorage.setItem(key, '1');
          } catch {
            /* ignore */
          }
          timer = window.setTimeout(() => setHinting(false), 1900);
        }, 450);
      },
      {threshold: 0.6},
    );
    io.observe(tr);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, [count, label]);

  const goTo = (index: number) => {
    const el = track.current;
    if (!el) return;
    const target = el.children[Math.min(Math.max(index, 0), count - 1)] as
      | HTMLElement
      | undefined;
    if (!target) return;
    el.scrollTo({
      left: target.offsetLeft - el.offsetLeft,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };
  const go = (dir: 1 | -1) => goTo(active + dir);

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <div
      ref={root}
      className={`carousel carousel--${variant}${hinting ? ' is-hinting' : ''}`}
      data-mobile-only={mobileOnly || undefined}
      data-at-start={edges.start || undefined}
      role="region"
      aria-roledescription="carusel"
      aria-label={label}
    >
      {/* A scrollable region must be keyboard-focusable (WCAG 2.1.1, axe
          scrollable-region-focusable); arrow keys then step slide by slide. */}
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
      <div
        ref={track}
        className={['carousel-track', gridClassName].filter(Boolean).join(' ')}
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            go(1);
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            go(-1);
          }
        }}
      >
        {slides.map((child, i) => (
          <div
            // slides are static lists, the index is a stable key here
            // eslint-disable-next-line react/no-array-index-key
            key={i}
            className={['carousel-slide', slideClassName].filter(Boolean).join(' ')}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} din ${count}`}
            data-active={i === active || undefined}
          >
            {child}
          </div>
        ))}
      </div>
      <div className="carousel-ui">
        <span className="carousel-count tabular" aria-live="polite" aria-atomic="true">
          <strong>{pad(active + 1)}</strong> / {pad(count)}
        </span>
        <span className="carousel-bar" aria-hidden="true">
          <span style={{transform: `scaleX(${Math.max(progress, 1 / count)})`}} />
        </span>
        {/* touch screens: dots you can tap, the row itself you swipe */}
        <span className="carousel-dots">
          {slides.map((_, i) => (
            <button
              // eslint-disable-next-line react/no-array-index-key
              key={i}
              type="button"
              className="carousel-dot"
              aria-label={`Mergi la ${i + 1} din ${count}`}
              aria-current={i === active || undefined}
              onClick={() => goTo(i)}
            >
              <i />
            </button>
          ))}
        </span>
        <span className="carousel-swipe label" aria-hidden="true">
          Glisează
          <svg width="18" height="10" viewBox="0 0 18 10" fill="none" stroke="currentColor" strokeWidth="1.3">
            <path d="M1 5h15M12 1l4 4-4 4" />
          </svg>
        </span>
        <span className="carousel-nav">
          <button
            type="button"
            className="carousel-btn"
            onClick={() => go(-1)}
            disabled={edges.start}
            aria-label="Anterior"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M14 8H3M7 4L3 8l4 4" />
            </svg>
          </button>
          <button
            type="button"
            className="carousel-btn"
            onClick={() => go(1)}
            disabled={edges.end}
            aria-label="Următorul"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M2 8h11M9 4l4 4-4 4" />
            </svg>
          </button>
        </span>
      </div>
    </div>
  );
}

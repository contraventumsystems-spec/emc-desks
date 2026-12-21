import {Fragment, useEffect, useRef, useState, type CSSProperties} from 'react';
import {gsap, ScrollTrigger, useGSAP, DESKTOP, MOTION_OK, STORY, haptic, prefersReducedMotion} from '~/lib/motion';
import {Reveal} from '~/components/motion/Reveal';
import {ButtonLink} from '~/components/Button';
import {HIGHLIGHTS} from '~/components/home/Proof';

/**
 * The homepage below the hero, told as a story on phones and tablets.
 * Every scene is plain content first (desktop and reduced motion see the
 * same facts in a normal layout); on small screens with motion allowed the
 * scroll drives it: a deck of cards that stacks, a day that turns into
 * night, an equation that solves itself, a timeline that draws itself.
 * Scenes use CSS `position: sticky` (no GSAP pins on phones: no jumps when
 * the address bar moves) and GSAP only scrubs transform/opacity.
 *
 * The CSS for each scene is gated by the same media query as `STORY`
 * plus `.js-motion` (set before paint), so the layout never shifts.
 */

const PHONE_STORY = '(max-width: 47.99em) and (prefers-reduced-motion: no-preference)';
const WIDE_MOTION = `${DESKTOP} and ${MOTION_OK}`;
const pad = (n: number) => String(n).padStart(2, '0');

/* ------------------------------------------------------------------ */
/* 1. Six reasons: a deck. Each card slides up over the last one,       */
/*    which sinks back into the stack.                                  */
/* ------------------------------------------------------------------ */

export function HighlightsDeck() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia(ref.current!);
      mm.add(PHONE_STORY, () => {
        const root = ref.current!;
        const cards = gsap.utils.toArray<HTMLElement>('.deck-card', root);
        const marks = gsap.utils.toArray<HTMLElement>('.deck-mark', root);
        cards.forEach((card, i) => {
          const next = cards[i + 1];
          const mark = marks[i + 1];
          if (!next || !mark) return;
          // the mark sits in normal flow where the next card starts, so it
          // measures true even while the cards themselves are stuck
          // the covered card sinks and darkens under a shade; it stays opaque,
          // so the cards beneath never show through
          gsap
            .timeline({
              defaults: {ease: 'none'},
              scrollTrigger: {
                trigger: mark,
                start: 'top bottom',
                end: () => `top ${parseFloat(getComputedStyle(next).top) || 0}px`,
                scrub: true,
                invalidateOnRefresh: true,
              },
            })
            .fromTo(card, {scale: 1}, {scale: 0.9}, 0)
            .fromTo(card.querySelector('.deck-shade'), {opacity: 0}, {opacity: 0.6}, 0);
        });
      });
    },
    {scope: ref},
  );

  return (
    <div ref={ref} className="highlights highlights--deck">
      {HIGHLIGHTS.map((h, i) => (
        <Fragment key={h.title}>
          <i className="deck-mark" aria-hidden="true" />
          <div className="deck-card" style={{'--i': i} as CSSProperties}>
            <div className="highlight" data-fade data-delay={(i % 3) * 0.06}>
              <div className="highlight-top">
                <span className="highlight-value tabular">
                  {h.value}
                  {h.unit && <small>{h.unit}</small>}
                </span>
                <span className="label">
                  {pad(i + 1)} / {pad(HIGHLIGHTS.length)}
                </span>
              </div>
              <h3>{h.title}</h3>
              <p>{h.text}</p>
            </div>
            <i className="deck-shade" aria-hidden="true" />
          </div>
        </Fragment>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Day and night: one desk, two lives. Scroll and the clock runs     */
/*    from 08:00 to 23:00 while the office turns into a battle station. */
/* ------------------------------------------------------------------ */

const hhmm = (h: number) => {
  const total = Math.round((h * 60) / 5) * 5;
  return `${pad(Math.floor(total / 60) % 24)}:${pad(total % 60)}`;
};

export function DayNight() {
  const stage = useRef<HTMLDivElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const [night, setNight] = useState(false);

  useGSAP(
    () => {
      const el = stage.current!;
      const root = el.parentElement!;
      const mm = gsap.matchMedia(el);
      mm.add(STORY, () => {
        const clock = el.querySelector<HTMLElement>('.duo-clock-time')!;
        const time = {h: 8};
        const tl = gsap.timeline({
          defaults: {ease: 'none'},
          scrollTrigger: {
            trigger: root,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.4,
            invalidateOnRefresh: true,
            onUpdate: (self) => setNight(self.progress > 0.5),
          },
        });
        trigger.current = tl.scrollTrigger ?? null;
        tl.to(time, {h: 23, duration: 1, onUpdate: () => (clock.textContent = hhmm(time.h))}, 0.15)
          .to('.duo-panel.is-day .duo-inner', {opacity: 0, y: -48, duration: 0.45}, 0.2)
          .fromTo('.duo-panel.is-night', {autoAlpha: 0}, {autoAlpha: 1, duration: 0.5}, 0.3)
          .fromTo('.duo-panel.is-night .duo-inner', {y: 56}, {y: 0, duration: 0.6}, 0.4)
          .to('.duo-switch-thumb', {xPercent: 100, duration: 0.5}, 0.3)
          .to({}, {duration: 0.25});
        return () => {
          trigger.current = null;
          clock.textContent = '08:00';
        };
      });
    },
    {scope: stage},
  );

  // the switch jumps the scroll to the start or the end of the scene
  const goTo = (toNight: boolean) => {
    const st = trigger.current;
    haptic();
    if (!st) return;
    const span = st.end - st.start;
    window.scrollTo({
      top: st.start + span * (toNight ? 0.92 : 0.02),
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };

  return (
    <Reveal as="section" className="duo" aria-label="Pentru cine construim" data-chapter="Zi și noapte">
      <div className="duo-stage" ref={stage}>
        <div className="duo-clock">
          <span className="duo-clock-time tabular" aria-hidden="true">
            08:00
          </span>
          <div className="duo-switch" role="group" aria-label="Ziua sau noaptea">
            <button type="button" aria-pressed={!night} onClick={() => goTo(false)}>
              Zi
            </button>
            <button type="button" aria-pressed={night} onClick={() => goTo(true)}>
              Noapte
            </button>
            <i className="duo-switch-thumb" aria-hidden="true" />
          </div>
        </div>

        <div className="duo-panel is-day" data-theme="light">
          <div className="duo-inner">
            <div>
              <span className="eyebrow" data-fade>
                08:00 · Ziua
              </span>
              <h3 data-split>Pentru cei care conduc.</h3>
              <p data-fade>
                Loc pentru dosare, laptop și oamenii care intră pe ușă. Panoul
                frontal ascunde tot ce nu trebuie văzut, iar biroul spune despre
                tine ce n-ai timp să spui.
              </p>
            </div>
            <div className="duo-media" data-fade>
              <img src="/renders/zdesk-white.webp" alt="Zenit cu cadru alb mat și blat din stejar" loading="lazy" decoding="async" />
            </div>
            <ul className="duo-list" data-fade>
              <li>
                Suprafață de lucru <span>până la 200 × 90 cm</span>
              </li>
              <li>
                Recepție în L <span>Vector L · 105 cm</span>
              </li>
              <li>
                Cabluri <span>ascunse în panou</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="duo-panel is-night" data-theme="dark">
          <div className="duo-inner">
            <div>
              <span className="eyebrow" data-fade>
                23:00 · Noaptea
              </span>
              <h3 data-split>Pentru cei care joacă serios.</h3>
              <p data-fade>
                Trei monitoare, brațe prinse de blat, zero oscilații. Cadrul sudat
                nu se mișcă la fiecare click, iar în negru mat și nuc rămâne
                frumos și după ce stingi luminile.
              </p>
            </div>
            <div className="duo-media" data-fade>
              <img src="/renders/zdesk-walnut.webp" alt="Zenit cu blat din nuc și cadru negru mat" loading="lazy" decoding="async" />
            </div>
            <ul className="duo-list" data-fade>
              <li>
                Sarcină testată <span>150 kg</span>
              </li>
              <li>
                Blat pentru brațe de monitor <span>stejar 40 mm</span>
              </li>
              <li>
                Joc în îmbinări <span>zero, e sudat</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Cost per hour: the equation solves itself as you scroll.          */
/* ------------------------------------------------------------------ */

const LEDGER: {v: number; dec: number; unit: string; label: string; op?: string; result?: boolean}[] = [
  {v: 8400, dec: 0, unit: 'lei', label: 'Zenit, configurația de bază'},
  {v: 2000, dec: 0, unit: 'ore / an', label: '8 ore pe zi, 250 de zile', op: '÷'},
  {v: 10, dec: 0, unit: 'ani', label: 'Folosință minimă estimată', op: '÷'},
  {v: 0.42, dec: 2, unit: 'lei / oră', label: 'Cât te costă, de fapt', op: '=', result: true},
];

const fmtRo = (v: number, dec: number) =>
  v.toLocaleString('ro-RO', {minimumFractionDigits: dec, maximumFractionDigits: dec});

export function LedgerScene() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = ref.current!;
      const values = gsap.utils.toArray<HTMLElement>('[data-v]', root);
      const counters = values.map((el) => ({el, end: parseFloat(el.dataset.v!), dec: parseInt(el.dataset.dec!, 10), v: 0}));
      const paint = (c: (typeof counters)[number]) => (c.el.textContent = fmtRo(c.v, c.dec));
      const mm = gsap.matchMedia(root);

      // phones/tablets: scrubbed, one term at a time
      mm.add(STORY, () => {
        counters.forEach((c) => {
          c.v = 0;
          paint(c);
        });
        const tl = gsap.timeline({
          defaults: {ease: 'none'},
          // starts while the block rises into place, finishes while it is held (sticky)
          scrollTrigger: {trigger: root, start: 'top 60%', end: 'bottom bottom', scrub: 0.3, invalidateOnRefresh: true},
        });
        gsap.utils.toArray<HTMLElement>('.ledger-item', root).forEach((item, i) => {
          const at = i * 0.9;
          const body = item.querySelector('.ledger-body');
          const op = item.querySelector('.ledger-op');
          if (op) tl.fromTo(op, {opacity: 0, scale: 0.4}, {opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(2)'}, at);
          tl.fromTo(body, {opacity: 0.12, y: 18}, {opacity: 1, y: 0, duration: 0.5, ease: 'power2.out'}, at + 0.1);
          tl.to(counters[i], {v: counters[i].end, duration: 0.7, ease: 'power2.out', onUpdate: () => paint(counters[i])}, at + 0.1);
        });
        tl.fromTo('.ledger-item.is-result .ledger-value', {scale: 1}, {scale: 1.08, duration: 0.2, yoyo: true, repeat: 1, ease: 'power2.inOut'}, '>-0.1');
        tl.to({}, {duration: 0.6});
        return () => counters.forEach((c) => ((c.v = c.end), paint(c)));
      });

      // desktop: count up once when the row arrives
      mm.add(WIDE_MOTION, () => {
        counters.forEach((c) => {
          c.v = 0;
          paint(c);
          gsap.to(c, {
            v: c.end,
            duration: 1.4,
            ease: 'power2.out',
            scrollTrigger: {trigger: c.el, start: 'top 90%', once: true},
            onUpdate: () => paint(c),
          });
        });
        return () => counters.forEach((c) => ((c.v = c.end), paint(c)));
      });
    },
    {scope: ref},
  );

  return (
    <div ref={ref} className="ledger-scene">
      <div className="ledger">
        {LEDGER.map((x, i) => (
          <div key={x.label} className={`ledger-item${x.result ? ' is-result' : ''}`} data-fade data-delay={i * 0.06}>
            <span className="ledger-op" aria-hidden="true">
              {x.op}
            </span>
            <div className="ledger-body">
              <span className="ledger-value tabular">
                <span data-v={x.v} data-dec={x.dec}>
                  {fmtRo(x.v, x.dec)}
                </span>
                <small className="label" style={{marginLeft: '0.5rem', letterSpacing: 0}}>
                  {x.unit}
                </small>
              </span>
              <span className="label">{x.label}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 4. The process: a timeline that draws itself and lights each stage.  */
/* ------------------------------------------------------------------ */

const STEPS: [string, string][] = [
  ['Consultația', '20 de minute, video sau în atelier. Vorbim despre spațiu, echipamente și cum lucrezi.'],
  ['Proiectul', 'Primești randarea 3D și un preț ferm. Nu plătești nimic până nu aprobi.'],
  ['Atelierul', 'Debităm, sudăm, șlefuim și finisăm. 3–5 săptămâni, cu fotografii din producție.'],
  ['Montajul', 'Îl livrăm și îl montăm noi. Pleci cu biroul gata de lucru, fără cutii.'],
];

export function ProcessTimeline() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia(ref.current!);
      mm.add(STORY, () => {
        const root = ref.current!;
        const list = root.querySelector('.steps')!;
        gsap.fromTo(
          '.steps-line i',
          {scaleY: 0},
          {scaleY: 1, ease: 'none', scrollTrigger: {trigger: list, start: 'top 62%', end: 'bottom 62%', scrub: 0.3}},
        );
        gsap.utils.toArray<HTMLElement>('.step', root).forEach((step) => {
          ScrollTrigger.create({
            trigger: step,
            start: 'top 62%',
            toggleClass: 'is-on',
          });
        });
      });
    },
    {scope: ref},
  );

  return (
    <div ref={ref} className="steps-wrap">
      <span className="steps-line" aria-hidden="true">
        <i />
      </span>
      <ol className="steps">
        {STEPS.map(([t, d], i) => (
          <li className="step" key={t} data-fade data-delay={i * 0.06}>
            <span className="step-no">Etapa 0{i + 1}</span>
            <h3>{t}</h3>
            <p>{d}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 5. Story dock: chapters in the thumb zone. Segments fill as you read, */
/*    tap the chapter to jump anywhere, the CTA is always one tap away.  */
/* ------------------------------------------------------------------ */

type Chapter = {label: string; el: HTMLElement};

export function StoryDock({to = '/products/birou-zenit', cta = 'Configurează'}: {to?: string; cta?: string}) {
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState(false);
  const fills = useRef<(HTMLElement | null)[]>([]);
  const openRef = useRef(false);
  openRef.current = open;

  useEffect(() => {
    const list = Array.from(document.querySelectorAll<HTMLElement>('.home [data-chapter]')).map((el) => ({
      label: el.dataset.chapter!,
      el,
    }));
    setChapters(list);
    const footer = document.querySelector<HTMLElement>('footer.footer');
    let raf = 0;
    let lastY = window.scrollY;

    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const mid = vh * 0.5;
      let idx = -1;
      let p = 0;
      list.forEach((c, i) => {
        const r = c.el.getBoundingClientRect();
        if (r.top <= mid) {
          idx = i;
          p = Math.min(Math.max((mid - r.top) / Math.max(r.height, 1), 0), 1);
        }
      });
      list.forEach((_, i) => {
        const f = fills.current[i];
        if (f) f.style.transform = `scaleX(${i < idx ? 1 : i === idx ? p : 0})`;
      });
      const footTop = footer ? footer.getBoundingClientRect().top : Infinity;
      setVisible(idx >= 0 && footTop > vh - 8);
      if (idx >= 0) setActive(idx);
      // reading on closes the chapter list
      if (openRef.current && Math.abs(window.scrollY - lastY) > 48) setOpen(false);
      if (!openRef.current) lastY = window.scrollY;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, {passive: true});
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const jump = (i: number) => {
    setOpen(false);
    haptic();
    chapters[i]?.el.scrollIntoView({behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start'});
  };

  if (!chapters.length) return null;
  const current = chapters[active];

  return (
    <div className={`story-dock${visible ? ' is-visible' : ''}${open ? ' is-open' : ''}`}>
      {open && <button type="button" className="story-scrim" aria-label="Închide cuprinsul" onClick={() => setOpen(false)} />}
      <nav id="story-sheet" className="story-sheet" aria-label="Capitole" hidden={!open}>
        <span className="label">Capitole</span>
        <ol>
          {chapters.map((c, i) => (
            <li key={c.label}>
              <button type="button" aria-current={i === active ? 'step' : undefined} onClick={() => jump(i)}>
                <span className="tabular">{pad(i + 1)}</span>
                {c.label}
              </button>
            </li>
          ))}
        </ol>
      </nav>
      <div className="story-bar">
        <div className="story-progress" aria-hidden="true">
          {chapters.map((c, i) => (
            <span key={c.label}>
              <i
                ref={(el) => {
                  fills.current[i] = el;
                }}
              />
            </span>
          ))}
        </div>
        <div className="story-row">
          <button
            type="button"
            className="story-chapter"
            aria-expanded={open}
            aria-controls="story-sheet"
            onClick={() => {
              setOpen((o) => !o);
              haptic();
            }}
          >
            <span className="story-chapter-no tabular">
              {pad(active + 1)}/{pad(chapters.length)}
            </span>
            <span className="story-chapter-label" key={current?.label}>
              {current?.label}
            </span>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
              <path d="M2 8l4-4 4 4" />
            </svg>
          </button>
          <ButtonLink to={to} variant="solid" size="sm" className="story-cta">
            {cta}
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}

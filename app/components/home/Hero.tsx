import {useCallback, useEffect, useRef, useState} from 'react';
import {gsap, useGSAP, DESKTOP, MOTION_OK, prefersReducedMotion} from '~/lib/motion';
import type {Stage} from '~/lib/desk3d/stage';
import {getModel} from '~/lib/desk3d/models';
import {ButtonLink} from '~/components/Button';
import {EDITION} from '~/lib/brand';

const MODEL = getModel('zdesk')!;
const CALLOUTS = MODEL.callouts ?? [];

type HeroPose = {
  az: number;
  el: number;
  zoom: number;
  explode: number;
  shiftX: number;
  shiftY: number;
  /** how many callouts are visible (fractional = fading) */
  callouts: number;
  /** intro offsets, added on top so the intro and the scroll never fight */
  iExplode: number;
  iAz: number;
  iEl: number;
};

const isDesktop = () => typeof window !== 'undefined' && window.matchMedia(DESKTOP).matches;

/** Framing per layout: desktop puts the piece right of the copy, phones above it. */
const frame = (desktop: boolean) =>
  desktop
    ? {
        rest: {shiftX: 0.21, shiftY: 0.03, zoom: 1.55},
        open: {shiftX: 0.12, shiftY: -0.03, zoom: 1.75},
        end: {shiftX: 0.12, shiftY: -0.02, zoom: 1.7},
      }
    : {
        rest: {shiftX: 0, shiftY: -0.19, zoom: 1.3},
        open: {shiftX: 0, shiftY: -0.02, zoom: 2.15},
        end: {shiftX: 0, shiftY: -0.1, zoom: 1.6},
      };

/**
 * A lit studio. On load the parts of Zenit fly in and the desk assembles in
 * front of you. Scrolling pins the scene, takes it apart again with the specs
 * riding on each part, then turns it to face you with its measurements.
 * Renders only when the pose changes; no idle loop.
 */
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<Stage | null>(null);
  const calloutRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [status, setStatus] = useState<'idle' | 'ready' | 'failed'>('idle');

  const pose = useRef<HeroPose>({
    az: -32,
    el: 17,
    ...frame(true).rest,
    explode: 0,
    callouts: 0,
    iExplode: 1,
    iAz: -18,
    iEl: 5,
  });

  const draw = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const p = pose.current;
    stage.setPose({
      az: p.az + p.iAz,
      el: p.el + p.iEl,
      zoom: p.zoom,
      explode: 1 - (1 - p.explode) * (1 - p.iExplode),
      shiftX: p.shiftX,
      shiftY: p.shiftY,
    });
    stage.render();
    const w = stage.canvas.clientWidth;
    CALLOUTS.forEach((c, i) => {
      const el = calloutRefs.current[i];
      if (!el) return;
      const a = Math.min(Math.max(p.callouts - i, 0), 1);
      el.style.opacity = String(a);
      if (a <= 0) return;
      const pt = stage.project(c.at, c.group);
      if (!pt) return;
      el.classList.toggle('is-left', pt.x > w * 0.6);
      el.style.transform = `translate3d(${pt.x}px, ${pt.y}px, 0)`;
    });
  }, []);

  // boot the 3D stage (client only, lazy chunk)
  useEffect(() => {
    if (prefersReducedMotion()) {
      setStatus('failed');
      return;
    }
    let disposed = false;
    const timeout = window.setTimeout(() => {
      if (!stageRef.current) setStatus((s) => (s === 'idle' ? 'failed' : s));
    }, 6000);
    const desktop = isDesktop();
    Object.assign(pose.current, frame(desktop).rest);

    import('~/lib/desk3d/stage')
      .then(({createStage}) => {
        if (disposed || !canvasRef.current) return;
        const stage = createStage(canvasRef.current, {quality: desktop ? 'high' : 'low'});
        stage.load('zdesk');
        stageRef.current = stage;
        setStatus('ready');
        draw();
      })
      .catch(() => !disposed && setStatus('failed'));

    let raf = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        stageRef.current?.resize();
        draw();
      });
    });
    if (canvasRef.current) ro.observe(canvasRef.current);

    return () => {
      disposed = true;
      window.clearTimeout(timeout);
      cancelAnimationFrame(raf);
      ro.disconnect();
      stageRef.current?.dispose();
      stageRef.current = null;
    };
  }, [draw]);

  useGSAP(
    () => {
      const root = ref.current!;
      const mm = gsap.matchMedia();

      mm.add({desktop: DESKTOP, motion: MOTION_OK}, (ctx) => {
        const {desktop, motion} = ctx.conditions as {desktop: boolean; motion: boolean};
        const f = frame(desktop);
        const P = pose.current;
        const rest = {explode: 0, az: -32, el: 17, callouts: 0, ...f.rest};
        Object.assign(P, rest);
        if (!motion) {
          Object.assign(P, {iExplode: 0, iAz: 0, iEl: 0});
          draw();
          return;
        }
        draw();

        // ---- intro: the parts fly in and the desk assembles ----
        gsap
          .timeline({defaults: {ease: 'expo.out'}})
          .fromTo(
            P,
            {iExplode: 1, iAz: -18, iEl: 5},
            {iExplode: 0, iAz: 0, iEl: 0, duration: 2.4, ease: 'power3.inOut', onUpdate: draw},
            0.2,
          )
          .fromTo(
            '[data-intro]',
            {opacity: 0, y: 28},
            {opacity: 1, y: 0, duration: 1.2, stagger: 0.08},
            0.6,
          );

        // ---- scroll: anatomy, then the measurements ----
        gsap
          .timeline({
            defaults: {ease: 'none'},
            scrollTrigger: {
              trigger: root,
              start: 'top top',
              end: desktop ? '+=170%' : '+=140%',
              pin: true,
              scrub: 0.2,
              invalidateOnRefresh: true,
            },
          })
          .to('.hero-copy', {opacity: 0, y: -50, duration: 1.2}, 0)
          .to('.hero-meta', {opacity: 0, duration: 0.6}, 0)
          .fromTo(P, rest, {explode: 1, az: -16, el: 26, ...f.open, duration: 3.2, ease: 'power1.inOut', onUpdate: draw, immediateRender: false}, 0.3)
          .to('.hero-chapter.is-anatomy', {autoAlpha: 1, duration: 0.8}, 1.2)
          .to(P, {callouts: CALLOUTS.length, duration: 1.8, onUpdate: draw}, 2.0)
          .to({}, {duration: 0.8}, 3.8)
          .to('.hero-chapter.is-anatomy', {autoAlpha: 0, duration: 0.6}, 4.6)
          .to(P, {callouts: 0, duration: 0.5, onUpdate: draw}, 4.6)
          .to(P, {explode: 0, az: 0, el: 6, ...f.end, duration: 2.4, ease: 'power1.inOut', onUpdate: draw}, 4.8)
          .to('.hero-chapter.is-spec', {autoAlpha: 1, duration: 0.8}, 6.4)
          .fromTo('.hero-chapter.is-spec .container', {y: 30}, {y: 0, duration: 0.8}, 6.4)
          .to({}, {duration: 0.8}, 7.2);
      });
    },
    {scope: ref},
  );

  return (
    <section
      ref={ref}
      className={`hero${status === 'ready' ? ' has-stage' : ''}${status === 'failed' ? ' no-stage' : ''}`}
      data-theme="light"
      aria-labelledby="hero-title"
    >
      <img
        className="hero-poster"
        src="/renders/zdesk.webp"
        alt="Biroul Zenit: cadru în Z din oțel negru sudat dintr-o bucată și blat din stejar masiv"
        width={1600}
        height={1200}
        {...({fetchpriority: 'high'} as object)}
      />
      <canvas
        ref={canvasRef}
        className={`hero-canvas${status === 'ready' ? ' is-ready' : ''}`}
        aria-hidden="true"
      />

      <div className="callouts" aria-hidden="true">
        {CALLOUTS.map((c, i) => (
          <div
            key={c.title}
            className="callout"
            ref={(el) => {
              calloutRefs.current[i] = el;
            }}
          >
            <i className="callout-dot" />
            <i className="callout-line" />
            <div className="callout-body">
              <span className="callout-num">0{i + 1}</span>
              <b>{c.title}</b>
              <span>{c.text}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="hero-copy">
        <div className="container">
          <div className="hero-copy-inner">
            <span className="eyebrow" data-intro>
              {EDITION.seriesName} · Fabricat la comandă
            </span>
            <h1 id="hero-title" data-intro>
              Biroul la care se iau <span className="em">deciziile.</span>
            </h1>
            <p className="lead" data-intro>
              Oțel structural sudat dintr-o bucată, stejar masiv de 40 mm și
              dimensiuni la centimetru. Pentru cei care petrec mii de ore pe an
              la birou și nu fac compromisuri cu uneltele lor.
            </p>
            <div className="chips" data-intro>
              <span className="chip">Oțel 80×40 mm</span>
              <span className="chip">Stejar 40 mm</span>
              <span className="chip">150 kg sarcină</span>
              <span className="chip">5 ani garanție</span>
            </div>
            <div className="hero-ctas" data-intro>
              <ButtonLink to="/products/birou-zenit">Configurează biroul</ButtonLink>
              <ButtonLink to="/la-comanda" variant="ghost" chip={false}>
                Programează o consultație
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>

      <div className="hero-meta">
        <div className="container" data-intro>
          <div className="dim label" style={{width: 'min(46vw, 640px)', marginLeft: 'auto'}}>
            <span>Zenit</span>
            <i />
            <span className="tabular">180 – 200 cm</span>
          </div>
        </div>
      </div>

      <div className="hero-chapter is-anatomy" aria-hidden="true">
        <div className="container">
          <div>
            <span className="eyebrow">Anatomia unei piese</span>
            <h2>
              Desfăcut, ca să vezi <span className="em">de ce ține.</span>
            </h2>
          </div>
          <ol className="anatomy-legend">
            {CALLOUTS.map((c, i) => (
              <li key={c.title}>
                <span className="tabular">0{i + 1}</span>
                {c.title}
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="hero-chapter is-spec" aria-hidden="true">
        <div className="container hero-spec">
          <div>
            <span className="eyebrow">Zenit · Nr. 01 din {EDITION.seriesName}</span>
            <h2>
              Proporții de birou executiv. <span className="em">Rigiditate de structură.</span>
            </h2>
          </div>
          <dl className="spec-strip">
            {[
              ['Lungime', '180–200 cm'],
              ['Adâncime', '80–90 cm'],
              ['Greutate', '68 kg'],
              ['Sarcină', '150 kg'],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="label">{k}</dt>
                <dd className="mono tabular">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

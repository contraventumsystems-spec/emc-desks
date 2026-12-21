import {useEffect, useRef, useState} from 'react';
import {gsap, prefersReducedMotion} from '~/lib/motion';
import type {Stage} from '~/lib/desk3d/stage';
import type {ArtVariant} from '~/lib/catalog';
import {renderOf} from '~/lib/catalog';

export type ViewerView = 'perspective' | 'front' | 'anatomy';

/**
 * Live 3D configurator for a piece. The static studio render shows first
 * (fast, SEO, no-JS); the WebGL stage loads lazily when the viewer scrolls
 * into view and takes over. Drag to turn the piece; finishes update live.
 */
export function DeskViewer({
  art,
  title,
  frame,
  wood,
  view,
}: {
  art: ArtVariant;
  title: string;
  frame?: string;
  wood?: string;
  view: ViewerView;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  const pose = useRef({az: -30, el: 16, explode: 0, zoom: 1});
  const base = useRef({az: -30, el: 16});
  const [live, setLive] = useState(false);
  const poster = renderOf(art);

  const draw = () => {
    const s = stage.current;
    if (!s) return;
    s.setPose(pose.current);
    s.render();
  };

  // lazy boot when visible
  useEffect(() => {
    const el = wrap.current;
    if (!el || !poster) return;
    let disposed = false;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || stage.current) return;
        io.disconnect();
        import('~/lib/desk3d/stage')
          .then(({createStage}) => {
            if (disposed || !canvas.current) return;
            const desktop = window.matchMedia('(min-width: 64em)').matches;
            const s = createStage(canvas.current, {quality: desktop ? 'high' : 'low'});
            if (!s.load(art, {frame, wood})) return s.dispose();
            const v = s.model!.view;
            base.current = {az: v.az, el: v.el};
            Object.assign(pose.current, {az: v.az, el: v.el});
            stage.current = s;
            draw();
            setLive(true);
          })
          .catch(() => {});
      },
      {rootMargin: '200px'},
    );
    io.observe(el);
    const ro = new ResizeObserver(() => {
      stage.current?.resize();
      draw();
    });
    if (canvas.current) ro.observe(canvas.current);
    return () => {
      disposed = true;
      io.disconnect();
      ro.disconnect();
      stage.current?.dispose();
      stage.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [art]);

  // finishes
  useEffect(() => {
    stage.current?.setFinish({frame, wood});
    draw();
  }, [frame, wood]);

  // views
  useEffect(() => {
    const target =
      view === 'front'
        ? {az: 0, el: 5, explode: 0, zoom: 1}
        : view === 'anatomy'
          ? {az: base.current.az * 0.6, el: 24, explode: 1, zoom: 1.6}
          : {az: base.current.az, el: base.current.el, explode: 0, zoom: 1};
    if (prefersReducedMotion()) {
      Object.assign(pose.current, target);
      draw();
      return;
    }
    gsap.to(pose.current, {...target, duration: 1.4, ease: 'power3.inOut', onUpdate: draw, overwrite: 'auto'});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, live]);

  // drag to turn
  useEffect(() => {
    const c = canvas.current;
    if (!c || !live) return;
    let dragging = false;
    let sx = 0;
    let sy = 0;
    let az0 = 0;
    let el0 = 0;
    let axis: 'x' | 'y' | null = null;
    const down = (e: PointerEvent) => {
      dragging = true;
      axis = null;
      sx = e.clientX;
      sy = e.clientY;
      az0 = pose.current.az;
      el0 = pose.current.el;
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      // on touch, a mostly vertical gesture is a page scroll, not a turn
      if (!axis && Math.hypot(dx, dy) > 6) axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (e.pointerType === 'touch' && axis !== 'x') return;
      if (axis === 'x') c.setPointerCapture(e.pointerId);
      gsap.to(pose.current, {
        az: Math.max(-85, Math.min(85, az0 + dx * 0.35)),
        el: e.pointerType === 'touch' ? el0 : Math.max(2, Math.min(50, el0 + dy * 0.2)),
        duration: 0.6,
        ease: 'power3.out',
        overwrite: 'auto',
        onUpdate: draw,
      });
    };
    const up = () => {
      dragging = false;
    };
    c.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move, {passive: true});
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      c.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, [live]);

  return (
    <div ref={wrap} className={`pdp-stage${live ? ' is-live' : ''}`} data-cursor={live ? 'drag' : undefined}>
      {poster && (
        <img
          src={poster}
          alt={title}
          width={1600}
          height={1200}
          {...({fetchpriority: 'high'} as object)}
          decoding="async"
        />
      )}
      <canvas ref={canvas} aria-label={`${title} — model 3D, trage pentru a roti`} role="img" />
      {live && <span className="pdp-stage-hint label">Trage pentru a roti</span>}
    </div>
  );
}

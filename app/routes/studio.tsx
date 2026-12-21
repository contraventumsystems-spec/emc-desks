import {useEffect, useRef, useState} from 'react';
import type {Route} from './+types/studio';
import type {ArtVariant} from '~/lib/catalog';
import {MODEL_IDS} from '~/lib/desk3d/models';

/**
 * Dev-only render studio: previews the 3D models and exports the static
 * product shots in /public/renders (run `node scripts/render-receiver.mjs`).
 */
export const meta: Route.MetaFunction = () => [
  {title: 'Studio | EMC'},
  {name: 'robots', content: 'noindex'},
];

export async function loader() {
  if (!import.meta.env.DEV) throw new Response(null, {status: 404});
  return null;
}

type Shot = {
  name: string;
  id: ArtVariant;
  w: number;
  h: number;
  az?: number;
  el?: number;
  zoom?: number;
  explode?: number;
  shiftY?: number;
  focus?: [number, number, number];
  finish?: {frame?: string; wood?: string};
};

const SHOTS: Shot[] = [
  ...MODEL_IDS.map((id) => ({name: `${id}`, id, w: 1600, h: 1200})),
  ...MODEL_IDS.map((id) => ({name: `${id}-front`, id, w: 1600, h: 1200, az: 0, el: 6})),
  {name: 'detail-joint', id: 'zdesk', w: 1400, h: 1750, az: -40, el: 12, zoom: 0.42, focus: [10, 60, 74]},
  {name: 'detail-diagonal', id: 'zdesk', w: 1400, h: 1750, az: 22, el: 8, zoom: 0.5, focus: [118, 40, 76]},
  {name: 'zdesk-walnut', id: 'zdesk', w: 1600, h: 1200, finish: {wood: 'Nuc', frame: 'Negru mat'}},
  {name: 'zdesk-white', id: 'zdesk', w: 1600, h: 1200, finish: {wood: 'Stejar natur', frame: 'Alb mat'}},
  {name: 'zdesk-exploded', id: 'zdesk', w: 1600, h: 1200, explode: 1, zoom: 1.12, el: 20},
];

export default function Studio() {
  const live = useRef<HTMLCanvasElement>(null);
  const [variant, setVariant] = useState<ArtVariant>('zdesk');
  const [az, setAz] = useState(-32);
  const [el, setEl] = useState(17);
  const [explode, setExplode] = useState(0);
  const [log, setLog] = useState<string[]>([]);
  const stageRef = useRef<import('~/lib/desk3d/stage').Stage | null>(null);

  useEffect(() => {
    let disposed = false;
    void import('~/lib/desk3d/stage').then(({createStage}) => {
      if (disposed || !live.current) return;
      const s = createStage(live.current, {preserveDrawingBuffer: true});
      stageRef.current = s;
      Object.assign(window, {__stage: s, __setVariant: setVariant});
      s.load(variant);
      s.setPose({az, el, explode});
      s.render();
    });
    return () => {
      disposed = true;
      stageRef.current?.dispose();
      stageRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const s = stageRef.current;
    if (!s) return;
    s.load(variant);
    const v = s.model?.view;
    if (v) {
      setAz(v.az);
      setEl(v.el);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant]);

  useEffect(() => {
    const s = stageRef.current;
    if (!s) return;
    s.setPose({az, el, explode});
    s.render();
  }, [az, el, explode, variant]);

  async function exportAll() {
    const {createStage} = await import('~/lib/desk3d/stage');
    const canvas = document.createElement('canvas');
    document.body.appendChild(canvas);
    canvas.style.cssText = 'position:fixed;left:-99999px;top:0';
    for (const shot of SHOTS) {
      canvas.style.width = `${shot.w}px`;
      canvas.style.height = `${shot.h}px`;
      const s = createStage(canvas, {preserveDrawingBuffer: true, maxDpr: 1});
      s.load(shot.id, shot.finish ?? {});
      const v = s.model!.view;
      s.setPose({
        az: shot.az ?? v.az,
        el: shot.el ?? v.el,
        zoom: shot.zoom ?? 1,
        explode: shot.explode ?? 0,
        shiftY: shot.shiftY ?? 0,
        focus: shot.focus ?? null,
      });
      s.render();
      const blob = await new Promise<Blob | null>((r) =>
        canvas.toBlob(r, 'image/webp', 0.9),
      );
      s.dispose();
      if (!blob) continue;
      const res = await fetch(
        `http://localhost:5199/save?name=${encodeURIComponent(shot.name)}.webp`,
        {method: 'POST', body: blob},
      ).catch((e) => ({ok: false, statusText: String(e)}) as Response);
      setLog((l) => [...l, `${shot.name}: ${res.ok ? 'ok' : res.statusText}`]);
    }
    canvas.remove();
  }

  return (
    <div style={{padding: 24, background: '#0b0c0b', color: '#ece8e1', minHeight: '100vh'}}>
      <div style={{display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 12}}>
        {MODEL_IDS.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setVariant(id)}
            style={{padding: '6px 10px', background: id === variant ? '#c9a27a' : '#222'}}
          >
            {id}
          </button>
        ))}
        <button type="button" onClick={() => void exportAll()} style={{padding: '6px 10px', background: '#2f4c2d'}}>
          Export renders
        </button>
      </div>
      <label>
        az {az}
        <input type="range" min={-90} max={90} value={az} onChange={(e) => setAz(+e.target.value)} />
      </label>
      <label>
        el {el}
        <input type="range" min={0} max={80} value={el} onChange={(e) => setEl(+e.target.value)} />
      </label>
      <label>
        explode {explode}
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={explode}
          onChange={(e) => setExplode(+e.target.value)}
        />
      </label>
      <canvas
        ref={live}
        id="studio-canvas"
        style={{width: '100%', height: '70vh', display: 'block', background: 'radial-gradient(70% 60% at 50% 40%, #2a2724, #0b0c0b)'}}
      />
      <pre>{log.join('\n')}</pre>
    </div>
  );
}

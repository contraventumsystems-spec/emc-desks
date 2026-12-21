/**
 * EMC 3D stage — a small product-photography studio in three.js.
 *
 * Client only: import this module dynamically (`await import(...)`) so three.js
 * stays out of the main bundle and never runs on the server.
 *
 * Renders on demand (no idle RAF loop): callers set a pose and call render().
 */
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import type {ArtVariant} from '~/lib/catalog';
import {
  FRAME_FINISH,
  WOOD_FINISH,
  getModel,
  type MatKey,
  type Model,
  type Part,
  type Vec3,
  type WoodKey,
} from './models';

export type StageQuality = 'high' | 'low';

export type Pose = {
  /** camera azimuth in degrees (0 = front, negative = from the left) */
  az: number;
  /** camera elevation in degrees */
  el: number;
  /** distance multiplier (1 = framed) */
  zoom: number;
  /** 0 = assembled, 1 = fully exploded */
  explode: number;
  /** tone-mapping exposure, used for the "lights on" intro */
  exposure: number;
  /** vertical lift of the model in cm (intro rise) */
  lift: number;
  /** horizontal screen offset of the framing, in fractions of the view width */
  shiftX: number;
  shiftY: number;
  /** optional point to aim at, in model space (cm) — for close-ups */
  focus: Vec3 | null;
};

export type Finish = {frame?: string; wood?: string};

const DEG = Math.PI / 180;

/* ------------------------------------------------------------------ */
/* procedural textures                                                 */
/* ------------------------------------------------------------------ */

type WoodPalette = {base: string; light: string; dark: string; ray: string};

const WOOD_PALETTES: Record<WoodKey, WoodPalette> = {
  oak: {base: '#ad875c', light: '#cba77b', dark: '#5a3b20', ray: '#e2c49a'},
  smoked: {base: '#6a4b33', light: '#86634a', dark: '#2e1d12', ray: '#9b7a5c'},
  walnut: {base: '#4a2f1d', light: '#6b4730', dark: '#1c1009', ray: '#8d6646'},
};

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function hexToRgb(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Tileable flat-sawn wood: colour bands, fine grain, cathedral arcs, rays. */
function makeWoodTextures(key: WoodKey, anisotropy: number) {
  const W = 1024;
  const H = 512;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;
  const p = WOOD_PALETTES[key];
  const rand = rng(key === 'oak' ? 7 : key === 'smoked' ? 11 : 23);
  const [dr, dg, db] = hexToRgb(p.dark);
  const [lr, lg, lb] = hexToRgb(p.light);

  g.fillStyle = p.base;
  g.fillRect(0, 0, W, H);

  // broad tonal bands (tile vertically by drawing wrapped copies)
  for (let i = 0; i < 18; i++) {
    const y = rand() * H;
    const h = 20 + rand() * 70;
    const light = rand() > 0.5;
    const a = 0.05 + rand() * 0.08;
    for (const off of [-H, 0, H]) {
      const grd = g.createLinearGradient(0, y + off - h, 0, y + off + h);
      const col = light ? `rgba(${lr},${lg},${lb},` : `rgba(${dr},${dg},${db},`;
      grd.addColorStop(0, col + '0)');
      grd.addColorStop(0.5, col + a + ')');
      grd.addColorStop(1, col + '0)');
      g.fillStyle = grd;
      g.fillRect(0, y + off - h, W, h * 2);
    }
  }

  // fine grain lines, horizontally periodic so the texture tiles
  for (let i = 0; i < 900; i++) {
    const y0 = rand() * H;
    const k = 1 + Math.floor(rand() * 3);
    const amp = rand() * 5;
    const phase = rand() * Math.PI * 2;
    const k2 = 3 + Math.floor(rand() * 4);
    const amp2 = rand() * 1.4;
    const a = 0.05 + rand() * 0.3;
    g.strokeStyle = `rgba(${dr},${dg},${db},${a})`;
    g.lineWidth = 0.4 + rand() * 1.5;
    for (const off of [-H, 0, H]) {
      g.beginPath();
      for (let x = 0; x <= W; x += 8) {
        const t = (x / W) * Math.PI * 2;
        const y =
          y0 + off + amp * Math.sin(t * k + phase) + amp2 * Math.sin(t * k2 + phase * 2);
        if (x === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.stroke();
    }
  }

  // cathedral arcs (flat-sawn figure)
  for (let i = 0; i < 7; i++) {
    const cx = rand() * W;
    const cy = rand() * H;
    const rings = 5 + Math.floor(rand() * 6);
    for (let r = 0; r < rings; r++) {
      const rx = 90 + r * 26 + rand() * 10;
      const ry = 14 + r * 7;
      g.strokeStyle = `rgba(${dr},${dg},${db},${0.06 + rand() * 0.1})`;
      g.lineWidth = 1 + rand() * 1.4;
      for (const ox of [-W, 0, W]) {
        for (const oy of [-H, 0, H]) {
          g.beginPath();
          g.ellipse(cx + ox, cy + oy, rx, ry, 0, Math.PI * 0.15, Math.PI * 0.85);
          g.stroke();
        }
      }
    }
  }

  // medullary rays / flecks
  if (key !== 'walnut') {
    const [rr, rg, rb] = hexToRgb(p.ray);
    for (let i = 0; i < 260; i++) {
      const x = rand() * W;
      const y = rand() * H;
      g.fillStyle = `rgba(${rr},${rg},${rb},${0.05 + rand() * 0.12})`;
      g.beginPath();
      g.ellipse(x, y, 4 + rand() * 14, 0.6 + rand() * 1.2, 0, 0, Math.PI * 2);
      g.fill();
    }
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = anisotropy;

  // bump from luminance of the same canvas
  const b = document.createElement('canvas');
  b.width = W / 2;
  b.height = H / 2;
  const bg = b.getContext('2d')!;
  bg.filter = 'grayscale(1) contrast(1.6)';
  bg.drawImage(c, 0, 0, W / 2, H / 2);
  const bump = new THREE.CanvasTexture(b);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  bump.anisotropy = anisotropy;

  return {map, bump};
}

/** Fine orange-peel noise for powder-coated steel. */
function makeNoiseTexture(size = 256) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  const img = g.createImageData(size, size);
  const rand = rng(3);
  for (let i = 0; i < size * size; i++) {
    const v = 110 + rand() * 40;
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v;
    img.data[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function makeRadialTexture(inner: string, outer: string) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grd.addColorStop(0, inner);
  grd.addColorStop(1, outer);
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ------------------------------------------------------------------ */
/* geometry                                                            */
/* ------------------------------------------------------------------ */

/** World-space box projection so wood grain runs along the long axis at a real scale. */
function boxProjectUVs(geo: THREE.BufferGeometry, offset: Vec3) {
  const pos = geo.getAttribute('position');
  const nrm = geo.getAttribute('normal');
  const uv = new Float32Array(pos.count * 2);
  const SU = 1 / 120;
  const SV = 1 / 60;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + offset[0];
    const y = pos.getY(i) + offset[1];
    const z = pos.getZ(i) + offset[2];
    const nx = Math.abs(nrm.getX(i));
    const ny = Math.abs(nrm.getY(i));
    const nz = Math.abs(nrm.getZ(i));
    let u: number;
    let v: number;
    if (ny >= nx && ny >= nz) {
      u = x * SU;
      v = z * SV;
    } else if (nz >= nx) {
      u = x * SU;
      v = y * SV * 1.6;
    } else {
      u = z * SU;
      v = y * SV * 1.6;
    }
    uv[i * 2] = u;
    uv[i * 2 + 1] = v;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

function buildPart(part: Part): THREE.BufferGeometry {
  if (part.kind === 'box') {
    const [x0, y0, z0] = part.min;
    const [x1, y1, z1] = part.max;
    const w = x1 - x0;
    const h = y1 - y0;
    const d = z1 - z0;
    const r = Math.min(part.r ?? 0.25, w / 2 - 0.01, h / 2 - 0.01, d / 2 - 0.01);
    const geo = new RoundedBoxGeometry(w, h, d, r > 1 ? 4 : 2, Math.max(r, 0.02));
    geo.translate(x0 + w / 2, y0 + h / 2, z0 + d / 2);
    return geo;
  }

  const shape = new THREE.Shape(part.pts.map(([a, b]) => new THREE.Vector2(a, b)));
  for (const hole of part.holes ?? []) {
    shape.holes.push(new THREE.Path(hole.map(([a, b]) => new THREE.Vector2(a, b))));
  }
  const bevel = 0.18;
  const depth = Math.max(part.to - part.from - bevel * 2, 0.05);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: 2,
    curveSegments: 4,
  });
  geo.translate(0, 0, bevel);
  if (part.plane === 'xy') {
    geo.translate(0, 0, part.from);
  } else if (part.plane === 'zy') {
    // local X→z, Y→y, Z→x  (rotate -90° about Y, then shift to `to`)
    geo.rotateY(-Math.PI / 2);
    geo.translate(part.to, 0, 0);
  } else {
    // local X→x, Y→z, Z→y  (rotate +90° about X, then shift to `to`)
    geo.rotateX(Math.PI / 2);
    geo.translate(0, part.to, 0);
  }
  geo.computeVertexNormals();
  return geo;
}

/* ------------------------------------------------------------------ */
/* stage                                                               */
/* ------------------------------------------------------------------ */

export type Stage = ReturnType<typeof createStage>;

export function createStage(
  canvas: HTMLCanvasElement,
  opts: {quality?: StageQuality; preserveDrawingBuffer?: boolean; maxDpr?: number} = {},
) {
  const quality = opts.quality ?? 'high';
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: !!opts.preserveDrawingBuffer,
  });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  // DPR is the biggest cost of a full-screen canvas: cap it hard
  const maxDpr = opts.maxDpr ?? (quality === 'high' ? 1.5 : 1.25);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(24, 1, 1, 6000);

  // lights: warm key from upper left, cool fill, brass rim from behind
  const key = new THREE.DirectionalLight(0xfff5ea, 2.1);
  key.castShadow = true;
  const shadowSize = opts.preserveDrawingBuffer ? 2048 : quality === 'high' ? 1024 : 512;
  key.shadow.mapSize.set(shadowSize, shadowSize);
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.6;
  scene.add(key, key.target);

  const fill = new THREE.DirectionalLight(0xdfe7ff, 0.45);
  scene.add(fill, fill.target);

  const rim = new THREE.DirectionalLight(0xffd2a0, 2.4);
  scene.add(rim, rim.target);

  const top = new THREE.DirectionalLight(0xffffff, 0.2);
  scene.add(top, top.target);

  // floor: soft cast shadow + contact shadow
  const floorShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(4000, 4000),
    new THREE.ShadowMaterial({opacity: 0.32}),
  );
  floorShadow.rotation.x = -Math.PI / 2;
  floorShadow.receiveShadow = true;
  scene.add(floorShadow);

  const contactTex = makeRadialTexture('rgba(0,0,0,0.75)', 'rgba(0,0,0,0)');
  const contact = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({map: contactTex, transparent: true, depthWrite: false}),
  );
  contact.rotation.x = -Math.PI / 2;
  contact.position.y = 0.08;
  scene.add(contact);

  const glowTex = makeRadialTexture('rgba(255,196,128,0.85)', 'rgba(255,160,80,0)');
  const glow = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({map: glowTex, transparent: true, depthWrite: false}),
  );
  glow.rotation.x = -Math.PI / 2;
  glow.position.y = 0.12;
  glow.visible = false;
  scene.add(glow);

  // materials
  const anis = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const noise = makeNoiseTexture();
  noise.repeat.set(6, 6);
  const woodTex = new Map<WoodKey, {map: THREE.Texture; bump: THREE.Texture}>();
  const getWood = (k: WoodKey) => {
    if (!woodTex.has(k)) woodTex.set(k, makeWoodTextures(k, anis));
    return woodTex.get(k)!;
  };

  // MeshStandard everywhere it is enough: much cheaper per pixel than Physical
  const steel = new THREE.MeshStandardMaterial({
    color: FRAME_FINISH['Negru mat'],
    metalness: 0.1,
    roughness: 0.6,
    envMapIntensity: 0.4,
  });
  const wood = new THREE.MeshStandardMaterial({
    roughness: 0.55,
    envMapIntensity: 0.8,
    bumpScale: 0.06,
  });
  const woodAlt = wood.clone();
  const resin = new THREE.MeshPhysicalMaterial({
    color: '#17583a',
    roughness: 0.08,
    metalness: 0,
    transmission: 0.35,
    thickness: 5,
    ior: 1.5,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    attenuationColor: new THREE.Color('#0f3a24'),
    attenuationDistance: 12,
  });
  const fabric = new THREE.MeshStandardMaterial({color: '#dcdad6', roughness: 0.95});
  const fabricAlt = new THREE.MeshStandardMaterial({color: '#b9b4ab', roughness: 0.97});
  const led = new THREE.MeshStandardMaterial({
    color: '#ffcf96',
    emissive: '#ffb066',
    emissiveIntensity: 3,
  });
  const MATS: Record<MatKey, THREE.Material> = {
    steel,
    wood,
    woodAlt,
    resin,
    fabric,
    fabricAlt,
    led,
  };

  const setFinish = (f: Finish) => {
    const frameHex = FRAME_FINISH[f.frame ?? ''] ?? FRAME_FINISH['Negru mat'];
    steel.color.set(frameHex);
    const light = new THREE.Color(frameHex).getHSL({h: 0, s: 0, l: 0}).l > 0.5;
    steel.roughness = light ? 0.66 : 0.6;
    steel.envMapIntensity = light ? 0.6 : 0.4;
    const wk = WOOD_FINISH[f.wood ?? ''] ?? (current?.id === 'river' ? 'walnut' : 'oak');
    const main = getWood(wk);
    wood.map = main.map;
    wood.bumpMap = main.bump;
    // the panel / secondary oak is one shade deeper for depth
    const alt = getWood(wk === 'oak' ? 'smoked' : wk === 'smoked' ? 'walnut' : 'walnut');
    woodAlt.map = wk === 'walnut' ? main.map : alt.map;
    woodAlt.bumpMap = wk === 'walnut' ? main.bump : alt.bump;
    woodAlt.color.set(wk === 'walnut' ? '#c9b8a8' : '#ffffff');
    wood.needsUpdate = woodAlt.needsUpdate = true;
  };

  // model
  const root = new THREE.Group();
  scene.add(root);
  let current: Model | null = null;
  let groups = new Map<string, THREE.Group>();
  const bbox = new THREE.Box3();
  const center = new THREE.Vector3();
  let radius = 100;
  let modelOffset: Vec3 = [0, 0, 0];

  const clearModel = () => {
    root.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).geometry.dispose();
    });
    root.clear();
    groups = new Map();
  };

  const load = (id: ArtVariant, finish: Finish = {}) => {
    const model = getModel(id);
    if (!model) return false;
    clearModel();
    current = model;
    setFinish(finish);

    // bounds of the assembled model, to centre it on the floor
    const tmp = new THREE.Box3();
    for (const p of model.parts) {
      if (p.kind === 'box') {
        tmp.expandByPoint(new THREE.Vector3(...p.min));
        tmp.expandByPoint(new THREE.Vector3(...p.max));
      }
    }
    // prisms: include their vertices too
    const geos: {geo: THREE.BufferGeometry; part: Part}[] = model.parts.map((part) => {
      const geo = buildPart(part);
      geo.computeBoundingBox();
      tmp.union(geo.boundingBox!);
      return {geo, part};
    });
    const cx = (tmp.min.x + tmp.max.x) / 2;
    const cz = (tmp.min.z + tmp.max.z) / 2;
    modelOffset = [-cx, 0, -cz];

    for (const {geo, part} of geos) {
      if (part.mat === 'wood' || part.mat === 'woodAlt') boxProjectUVs(geo, [0, 0, 0]);
      const mesh = new THREE.Mesh(geo, MATS[part.mat]);
      mesh.castShadow = part.mat !== 'led';
      mesh.receiveShadow = true;
      let g = groups.get(part.group);
      if (!g) {
        g = new THREE.Group();
        groups.set(part.group, g);
        root.add(g);
      }
      g.add(mesh);
    }
    root.position.set(modelOffset[0], 0, modelOffset[2]);

    bbox.copy(tmp).translate(new THREE.Vector3(modelOffset[0], 0, modelOffset[2]));
    bbox.getCenter(center);
    radius = bbox.getSize(new THREE.Vector3()).length() / 2;

    const fx = bbox.max.x - bbox.min.x;
    const fz = bbox.max.z - bbox.min.z;
    contact.scale.set(fx * 1.25, fz * 1.5, 1);
    const hasLed = model.parts.some((p) => p.mat === 'led');
    glow.visible = hasLed;
    glow.scale.set(fx * 1.15, fz * 1.05, 1);

    // light rig scaled to the object
    const R = radius;
    key.position.set(center.x - R * 1.6, R * 3.2, center.z + R * 2.2);
    key.target.position.copy(center);
    const sc = key.shadow.camera;
    sc.left = sc.bottom = -R * 1.6;
    sc.right = sc.top = R * 1.6;
    sc.near = 1;
    sc.far = R * 9;
    sc.updateProjectionMatrix();
    fill.position.set(center.x + R * 2.5, R * 1.2, center.z + R * 1.8);
    fill.target.position.copy(center);
    // high enough that its mirror angle never lands on horizontal faces (no floor glare)
    rim.position.set(center.x + R * 1.1, R * 3.8, center.z - R * 2.5);
    rim.target.position.copy(center);
    top.position.set(center.x, R * 4, center.z);
    top.target.position.copy(center);
    return true;
  };

  // pose
  const pose: Pose = {
    az: -30,
    el: 16,
    zoom: 1,
    explode: 0,
    exposure: 1,
    lift: 0,
    shiftX: 0,
    shiftY: 0,
    focus: null,
  };
  let width = 1;
  let height = 1;

  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  const applyPose = () => {
    if (!current) return;
    const e = ease(Math.min(Math.max(pose.explode, 0), 1));
    groups.forEach((g, name) => {
      const off = current!.explode[name] ?? [0, 0, 0];
      g.position.set(off[0] * e, off[1] * e + pose.lift, off[2] * e);
    });
    contact.material.opacity = Math.max(0, 1 - e * 0.6 - Math.abs(pose.lift) / 30);

    const fov = camera.fov * DEG;
    const aspect = width / height;
    // frame the bounding sphere for both axes
    const fitH = radius / Math.sin(fov / 2);
    const fitW = radius / Math.sin(Math.atan(Math.tan(fov / 2) * aspect));
    const dist = Math.max(fitH, fitW) * 0.82 * pose.zoom;
    const az = pose.az * DEG;
    const el = pose.el * DEG;
    const target = center.clone();
    target.y = center.y * 0.92;
    if (pose.focus) {
      target.set(
        pose.focus[0] + root.position.x,
        pose.focus[1],
        pose.focus[2] + root.position.z,
      );
    }
    camera.position.set(
      target.x + dist * Math.sin(az) * Math.cos(el),
      target.y + dist * Math.sin(el),
      target.z + dist * Math.cos(az) * Math.cos(el),
    );
    camera.lookAt(target);
    camera.setViewOffset(
      width,
      height,
      -pose.shiftX * width,
      -pose.shiftY * height,
      width,
      height,
    );
    camera.updateProjectionMatrix();
    renderer.toneMappingExposure = pose.exposure;
  };

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, Math.round(rect.width));
    height = Math.max(1, Math.round(rect.height));
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  const render = () => {
    applyPose();
    renderer.render(scene, camera);
  };

  /** Screen position (CSS px, relative to the canvas) of a callout anchor. */
  const project = (at: Vec3, group: string) => {
    if (!current) return null;
    const g = groups.get(group);
    const v = new THREE.Vector3(at[0], at[1], at[2]);
    if (g) v.add(g.position);
    v.add(root.position);
    v.project(camera);
    return {x: ((v.x + 1) / 2) * width, y: ((1 - v.y) / 2) * height, behind: v.z > 1};
  };

  const dispose = () => {
    clearModel();
    woodTex.forEach(({map, bump}) => {
      map.dispose();
      bump.dispose();
    });
    noise.dispose();
    contactTex.dispose();
    glowTex.dispose();
    envTex.dispose();
    pmrem.dispose();
    Object.values(MATS).forEach((m) => m.dispose());
    renderer.dispose();
  };

  resize();

  return {
    load,
    setFinish: (f: Finish) => {
      setFinish(f);
    },
    pose,
    setPose: (p: Partial<Pose>) => Object.assign(pose, p),
    resize,
    render,
    project,
    dispose,
    get model() {
      return current;
    },
    canvas,
    debug: {scene, MATS, groups: () => groups, renderer},
  };
}

// Simulated B-mode image computed from the same analytic anatomy and probe pose as the 3D view.
// Pure: returns grayscale + a structure-index map. No DOM, no camera input.
import { inBox, type Vec3 } from './sdf';
import type { ProbePose, Tissue } from './types';
import type { PreparedScene } from './views';

interface Acoustic { echo: number; speckle: number; atten: number; edge: number; block?: 'bone' | 'air' | 'gas' | 'metal' }
export const ACOUSTIC: Record<Tissue, Acoustic> = {
  soft: { echo: 0.3, speckle: 0.5, atten: 0.05, edge: 0.12 },
  skin: { echo: 0.62, speckle: 0.3, atten: 0.05, edge: 0.3 },
  fat: { echo: 0.2, speckle: 0.55, atten: 0.04, edge: 0.3 },
  muscle: { echo: 0.25, speckle: 0.6, atten: 0.06, edge: 0.3 },
  liver: { echo: 0.36, speckle: 0.42, atten: 0.055, edge: 0.4 },
  spleen: { echo: 0.4, speckle: 0.38, atten: 0.055, edge: 0.4 },
  cortex: { echo: 0.28, speckle: 0.42, atten: 0.05, edge: 0.45 },
  sinus: { echo: 0.72, speckle: 0.35, atten: 0.07, edge: 0.2 },
  fluid: { echo: 0.012, speckle: 0.3, atten: 0, edge: 0.5 },
  urine: { echo: 0.012, speckle: 0.3, atten: 0, edge: 0.55 },
  vein: { echo: 0.02, speckle: 0.4, atten: 0.005, edge: 0.5 },
  artery: { echo: 0.022, speckle: 0.4, atten: 0.005, edge: 0.78 },
  bone: { echo: 0.02, speckle: 0.5, atten: 0.5, edge: 1, block: 'bone' },
  lung: { echo: 0.1, speckle: 0.8, atten: 0.3, edge: 1, block: 'air' },
  gas: { echo: 0.2, speckle: 0.9, atten: 0.3, edge: 0.9, block: 'gas' },
  nerve: { echo: 0.58, speckle: 0.9, atten: 0.05, edge: 0.35 },
  fascia: { echo: 0.86, speckle: 0.2, atten: 0.06, edge: 0.6 },
  myocardium: { echo: 0.36, speckle: 0.45, atten: 0.06, edge: 0.4 },
  metal: { echo: 1, speckle: 0.05, atten: 0.1, edge: 1, block: 'metal' },
  catheter: { echo: 0.92, speckle: 0.1, atten: 0.1, edge: 0.9 },
};

const hash = (a: number, b: number, c: number) => {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};

/** Structure index owning a world point, or -1 (generic soft tissue). */
export function structureAt(scene: PreparedScene, p: Vec3): number {
  const st = scene.structures;
  for (let i = 0; i < st.length; i++) if (inBox(p, st[i].box) && st[i].sdf(p) < 0) return i;
  return -1;
}

/** Curvilinear probes fan from a virtual apex behind the face. */
export const apexOffset = (pose: ProbePose) => (pose.footprint === 'curvilinear' ? 3.5 : 0);
export const RAYS = 168;
export const SAMPLES = 232;

/** World point for ray i (0..RAYS-1) at depth d (cm). */
export function rayPoint(pose: ProbePose, i: number, d: number): Vec3 {
  const f = i / (RAYS - 1) - 0.5, o = pose.origin, b = pose.beam, l = pose.lat;
  if (pose.footprint === 'linear') { const u = f * pose.width; return [o[0] + l[0] * u + b[0] * d, o[1] + l[1] * u + b[1] * d, o[2] + l[2] * u + b[2] * d]; }
  const th = f * pose.fov, r0 = apexOffset(pose), c = Math.cos(th), s = Math.sin(th), r = r0 + d;
  return [o[0] + b[0] * (c * r - r0) + l[0] * s * r, o[1] + b[1] * (c * r - r0) + l[1] * s * r, o[2] + b[2] * (c * r - r0) + l[2] * s * r];
}

/** Image-plane coordinates of a world point: u (cm toward screen right), d (cm depth along beam), e (cm off-plane). */
export function planeCoords(pose: ProbePose, p: Vec3) {
  const x = p[0] - pose.origin[0], y = p[1] - pose.origin[1], z = p[2] - pose.origin[2];
  return { u: x * pose.lat[0] + y * pose.lat[1] + z * pose.lat[2], d: x * pose.beam[0] + y * pose.beam[1] + z * pose.beam[2], e: x * pose.elev[0] + y * pose.elev[1] + z * pose.elev[2] };
}
/** Whether in-plane coordinates fall inside the insonated footprint. */
export function inFootprint(pose: ProbePose, u: number, d: number): boolean {
  if (pose.footprint === 'linear') return Math.abs(u) <= pose.width / 2 && d >= 0 && d <= pose.depth;
  const r0 = apexOffset(pose), r = Math.hypot(u, d + r0), th = Math.atan2(u, d + r0);
  return Math.abs(th) <= pose.fov / 2 && r - r0 >= 0 && r - r0 <= pose.depth;
}

export interface RayBuffer { gray: Float32Array; ids: Int16Array; counts: Int32Array }

/** March every ray once: tissue echo, interface brightness, attenuation, shadowing, enhancement, reverberation. */
export function scanRays(scene: PreparedScene, pose: ProbePose, time = 0): RayBuffer {
  const gray = new Float32Array(RAYS * SAMPLES), ids = new Int16Array(RAYS * SAMPLES).fill(-1), counts = new Int32Array(scene.structures.length);
  const dz = pose.depth / SAMPLES, cu = pose.depth * 0.0065, cd = pose.depth * 0.0034, slide = scene.lungSliding ? Math.sin(time * 2.4) * 0.35 : 0, shimmer = scene.lungSliding ? Math.floor(time * 9) : 0;
  for (let i = 0; i < RAYS; i++) {
    let trans = 1, prev = -2, blockKind: Acoustic['block'] | undefined, blockIdx = -1, d0 = 0, edgeLeft = 0, edgeAmp = 0, tail = 0;
    for (let j = 0; j < SAMPLES; j++) {
      const d = (j + 0.5) * dz, p = rayPoint(pose, i, d), o = i * SAMPLES + j;
      const idx = structureAt(scene, p), tissue: Tissue = idx < 0 ? 'soft' : scene.structures[idx].tissue, ac = ACOUSTIC[tissue];
      const pc = planeCoords(pose, p);
      const n = 0.5 * hash(Math.floor(pc.u / cu), Math.floor(pc.d / cd), Math.floor(pc.e / 0.2)) + 0.5 * hash(Math.floor(pc.u / (cu * 2)) + 91, Math.floor(pc.d / (cd * 1.6)), Math.floor(pc.e / 0.2));
      if (blockKind === 'bone' || blockKind === 'air' || blockKind === 'gas') {
        const dd = d - d0;
        let v = 0;
        if (blockKind === 'bone') v = dd < 0.14 ? 0.95 : 0.012 * n;
        else if (blockKind === 'gas') v = dd < 0.12 ? 0.9 : 0.42 * n * Math.exp(-dd / 2.2);
        else {
          // Aerated lung: bright pleural interface, then A-line reverberations at multiples of its depth.
          const ns = scene.lungSliding !== undefined ? hash(Math.floor((pc.u + slide) / cu), Math.floor(pc.d / cd), shimmer * (dd < 0.5 ? 1 : 0)) : n;
          v = dd < 0.1 ? 0.97 : 0.3 * ns * Math.exp(-dd / 3.5);
          if (d0 > 0.6) for (let k = 2; k <= 4; k++) if (Math.abs(d - d0 * k) < 0.05) v += 0.5 / k;
        }
        gray[o] = v * trans;
        if (idx === blockIdx) { ids[o] = idx; counts[idx]++; }
        continue;
      }
      if (idx !== prev) {
        const pa = prev === -2 ? 0 : ACOUSTIC[prev < 0 ? 'soft' : scene.structures[prev].tissue].edge;
        if (prev !== -2) { edgeLeft = 2; edgeAmp = Math.max(pa, ac.edge); }
        prev = idx;
        if (ac.block && ac.block !== 'metal') { blockKind = ac.block; blockIdx = idx; d0 = d - dz / 2; gray[o] = 0.97 * trans; ids[o] = idx; if (idx >= 0) counts[idx]++; continue; }
        if (ac.block === 'metal') tail = 0.5;
      }
      let v = ac.echo * (1 - ac.speckle + 2 * ac.speckle * n);
      if (tissue === 'nerve') v = n > 0.45 ? 0.75 : 0.12;                                   // fascicular "honeycomb"
      if (tissue === 'muscle' && hash(Math.floor(pc.u / (pose.depth * 0.06)), Math.floor(pc.d / (pose.depth * 0.008)), 7) > 0.8) v += 0.16;   // perimysial striations
      if (tissue === 'fat' && hash(Math.floor(pc.u / (pose.depth * 0.08)), Math.floor(pc.d / (pose.depth * 0.01)), 3) > 0.84) v += 0.22;     // septa
      if (edgeLeft > 0) { v += edgeAmp * 0.8; edgeLeft--; }
      if (tail > 0 && tissue !== 'metal') { v += tail * (0.5 + 0.5 * Math.sin(d * 55)); tail -= dz * 1.6; }   // needle reverberation
      gray[o] = v * trans;
      if (idx >= 0) { ids[o] = idx; counts[idx]++; }
      // Time-gain compensation assumes soft tissue, so fluid shows posterior enhancement.
      trans *= Math.exp((0.05 - ac.atten) * dz);
      if (ac.block === 'metal') trans *= 0.985;
    }
  }
  return { gray, ids, counts };
}

export interface SonoFrame { w: number; h: number; gray: Uint8ClampedArray; ids: Int16Array; /** Pixel count per structure index. */ pixels: Int32Array; /** Pixel centroid per structure index (x,y) or NaN. */ anchors: Float32Array }

/** Image width in cm shown for a pose (isotropic pixels, near field up). */
export function imageWidthCm(pose: ProbePose) {
  if (pose.footprint === 'linear') return pose.width;
  return 2 * (apexOffset(pose) + pose.depth) * Math.sin(pose.fov / 2);
}
export const frameWidth = (pose: ProbePose, h: number) => Math.max(8, Math.round((h * imageWidthCm(pose)) / pose.depth));

/** Scan-convert the ray buffer to a w×h image. */
export function renderSonogram(scene: PreparedScene, pose: ProbePose, h: number, time = 0): SonoFrame {
  const w = frameWidth(pose, h), rb = scanRays(scene, pose, time), n = scene.structures.length;
  const gray = new Uint8ClampedArray(w * h), ids = new Int16Array(w * h).fill(-2), pixels = new Int32Array(n), sx = new Float64Array(n), sy = new Float64Array(n);
  const cm = pose.depth / h, r0 = apexOffset(pose), linear = pose.footprint === 'linear';
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = (x + 0.5 - w / 2) * cm, d = (y + 0.5) * cm;
    let ray: number, depth: number;
    if (linear) { ray = (u / pose.width + 0.5) * (RAYS - 1); depth = d; }
    else { const th = Math.atan2(u, d + r0); ray = (th / pose.fov + 0.5) * (RAYS - 1); depth = Math.hypot(u, d + r0) - r0; }
    const i = Math.round(ray), j = Math.floor((depth / pose.depth) * SAMPLES);
    if (i < 0 || i >= RAYS || j < 0 || j >= SAMPLES) continue;
    const o = i * SAMPLES + j, id = rb.ids[o], k = y * w + x;
    gray[k] = Math.min(255, Math.pow(Math.min(1, rb.gray[o] * 1.25), 0.8) * 255);
    ids[k] = id;
    if (id >= 0) { pixels[id]++; sx[id] += x; sy[id] += y; }
  }
  const anchors = new Float32Array(n * 2);
  for (let s = 0; s < n; s++) { anchors[s * 2] = pixels[s] ? sx[s] / pixels[s] : NaN; anchors[s * 2 + 1] = pixels[s] ? sy[s] / pixels[s] : NaN; }
  return { w, h, gray, ids, pixels, anchors };
}

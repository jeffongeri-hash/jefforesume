// Pure analytic geometry for the 3D Ultrasound Lab. One signed-distance model per structure feeds
// BOTH the 3D mesh (surface nets) and the simulated sonogram, so the two views cannot disagree.
// Units: centimetres. No React, no three.js.
export type Vec3 = readonly [number, number, number];
export type Sdf = (p: Vec3) => number;
export type Box = { min: Vec3; max: Vec3 };

export const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a: Vec3) => Math.hypot(a[0], a[1], a[2]);
export const norm = (a: Vec3): Vec3 => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const lerp = (a: Vec3, b: Vec3, t: number): Vec3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
/** Rotate v about unit axis k by angle (Rodrigues). */
export const rotate = (v: Vec3, k: Vec3, ang: number): Vec3 => {
  const c = Math.cos(ang), s = Math.sin(ang), kv = cross(k, v), kd = dot(k, v) * (1 - c);
  return [v[0] * c + kv[0] * s + k[0] * kd, v[1] * c + kv[1] * s + k[1] * kd, v[2] * c + kv[2] * s + k[2] * kd];
};
export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

// ---- primitives -------------------------------------------------------------------------------
export const sphere = (c: Vec3, r: number): Sdf => (p) => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]) - r;
/** Axis-aligned ellipsoid (first-order distance estimate, accurate near the surface). */
export const ellipsoid = (c: Vec3, r: Vec3): Sdf => (p) => {
  const x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2];
  const k0 = Math.hypot(x / r[0], y / r[1], z / r[2]);
  const k1 = Math.hypot(x / (r[0] * r[0]), y / (r[1] * r[1]), z / (r[2] * r[2]));
  return k1 < 1e-9 ? -Math.min(r[0], r[1], r[2]) : (k0 * (k0 - 1)) / k1;
};
/** Ellipsoid in an oriented orthonormal frame (u,v,w) with radii along each. */
export const orientedEllipsoid = (c: Vec3, u: Vec3, v: Vec3, w: Vec3, r: Vec3): Sdf => {
  const e = ellipsoid([0, 0, 0], r);
  return (p) => { const d = sub(p, c); return e([dot(d, u), dot(d, v), dot(d, w)]); };
};
/** Capsule with linearly tapering radius from a (ra) to b (rb). */
export const capsule = (a: Vec3, b: Vec3, ra: number, rb = ra): Sdf => {
  const ab = sub(b, a), l2 = dot(ab, ab) || 1e-9;
  return (p) => {
    const t = clamp(((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1] + (p[2] - a[2]) * ab[2]) / l2, 0, 1);
    return Math.hypot(p[0] - a[0] - ab[0] * t, p[1] - a[1] - ab[1] * t, p[2] - a[2] - ab[2] * t) - (ra + (rb - ra) * t);
  };
};
/** Tube along a polyline centreline; radius per point (or one radius). */
export const tube = (pts: Vec3[], r: number | number[]): Sdf => {
  const segs = pts.slice(1).map((b, i) => capsule(pts[i], b, typeof r === 'number' ? r : r[i], typeof r === 'number' ? r : r[i + 1]));
  return (p) => { let d = Infinity; for (const s of segs) { const v = s(p); if (v < d) d = v; } return d; };
};
export const roundBox = (c: Vec3, h: Vec3, round = 0): Sdf => (p) => {
  const x = Math.abs(p[0] - c[0]) - h[0] + round, y = Math.abs(p[1] - c[1]) - h[1] + round, z = Math.abs(p[2] - c[2]) - h[2] + round;
  return Math.hypot(Math.max(x, 0), Math.max(y, 0), Math.max(z, 0)) + Math.min(Math.max(x, y, z), 0) - round;
};
/** Half-space: negative where dot(p,n) < d. */
export const halfSpace = (n: Vec3, d: number): Sdf => (p) => dot(p, n) - d;

// ---- operators --------------------------------------------------------------------------------
export const union = (...s: Sdf[]): Sdf => (p) => { let d = Infinity; for (const f of s) { const v = f(p); if (v < d) d = v; } return d; };
export const intersect = (...s: Sdf[]): Sdf => (p) => { let d = -Infinity; for (const f of s) { const v = f(p); if (v > d) d = v; } return d; };
export const subtract = (a: Sdf, ...b: Sdf[]): Sdf => (p) => { let d = a(p); for (const f of b) { const v = -f(p); if (v > d) d = v; } return d; };
export const expand = (a: Sdf, r: number): Sdf => (p) => a(p) - r;
export const shell = (a: Sdf, t: number): Sdf => (p) => Math.abs(a(p)) - t;
export const smoothUnion = (k: number, ...s: Sdf[]): Sdf => (p) => {
  let d = s[0](p);
  for (let i = 1; i < s.length; i++) { const b = s[i](p), h = clamp(0.5 + (0.5 * (b - d)) / k, 0, 1); d = b + (d - b) * h - k * h * (1 - h); }
  return d;
};
export const mirrorX = (a: Sdf): Sdf => (p) => a([-p[0], p[1], p[2]]);
/** Flatten a shape toward a plane y = y0 by factor f (0<f<=1): used for probe compression of veins. */
export const squashY = (a: Sdf, y0: number, f: number): Sdf => (p) => a([p[0], y0 + (p[1] - y0) / f, p[2]]) * f;

// ---- bounds and meshing -----------------------------------------------------------------------
export const inBox = (p: Vec3, b: Box) => p[0] >= b.min[0] && p[0] <= b.max[0] && p[1] >= b.min[1] && p[1] <= b.max[1] && p[2] >= b.min[2] && p[2] <= b.max[2];

/** Conservative bounding box of {sdf<0} inside `within`, found by coarse sampling. Null when empty. */
export function boundsOf(sdf: Sdf, within: Box, cell = 0.5): Box | null {
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (let x = within.min[0]; x <= within.max[0] + 1e-6; x += cell)
    for (let y = within.min[1]; y <= within.max[1] + 1e-6; y += cell)
      for (let z = within.min[2]; z <= within.max[2] + 1e-6; z += cell)
        if (sdf([x, y, z]) < cell * 0.9) {
          if (x < lo[0]) lo[0] = x; if (y < lo[1]) lo[1] = y; if (z < lo[2]) lo[2] = z;
          if (x > hi[0]) hi[0] = x; if (y > hi[1]) hi[1] = y; if (z > hi[2]) hi[2] = z;
        }
  if (lo[0] === Infinity) return null;
  const pad = cell;
  return {
    min: [Math.max(within.min[0], lo[0] - pad), Math.max(within.min[1], lo[1] - pad), Math.max(within.min[2], lo[2] - pad)],
    max: [Math.min(within.max[0], hi[0] + pad), Math.min(within.max[1], hi[1] + pad), Math.min(within.max[2], hi[2] + pad)],
  };
}

export type SurfaceMesh = { positions: Float32Array; indices: Uint32Array; cell: number };

/** Naive surface nets: smooth watertight-ish triangle mesh of the zero level set inside `box`. */
export function surfaceNets(sdf: Sdf, box: Box, cellHint?: number, maxCells = cellHint ? 600000 : 110000): SurfaceMesh {
  const size = sub(box.max, box.min);
  let cell = cellHint ?? Math.max(size[0], size[1], size[2]) / 44;
  cell = Math.max(cell, 0.035);
  const count = () => Math.ceil(size[0] / cell + 1) * Math.ceil(size[1] / cell + 1) * Math.ceil(size[2] / cell + 1);
  while (count() > maxCells) cell *= 1.12;
  const nx = Math.ceil(size[0] / cell) + 2, ny = Math.ceil(size[1] / cell) + 2, nz = Math.ceil(size[2] / cell) + 2;
  const val = new Float32Array(nx * ny * nz);
  const at = (i: number, j: number, k: number) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++)
    val[at(i, j, k)] = sdf([box.min[0] + (i - 0.5) * cell, box.min[1] + (j - 0.5) * cell, box.min[2] + (k - 0.5) * cell]);
  const vert = new Int32Array(nx * ny * nz).fill(-1);
  const pos: number[] = [], idx: number[] = [];
  const corner = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
  const edges = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const v = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let neg = 0;
    for (let c = 0; c < 8; c++) { v[c] = val[at(i + corner[c][0], j + corner[c][1], k + corner[c][2])]; if (v[c] < 0) neg++; }
    if (neg === 0 || neg === 8) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of edges) {
      if ((v[a] < 0) === (v[b] < 0)) continue;
      const t = v[a] / (v[a] - v[b]);
      sx += corner[a][0] + (corner[b][0] - corner[a][0]) * t; sy += corner[a][1] + (corner[b][1] - corner[a][1]) * t; sz += corner[a][2] + (corner[b][2] - corner[a][2]) * t; n++;
    }
    vert[at(i, j, k)] = pos.length / 3;
    pos.push(box.min[0] + (i - 0.5 + sx / n) * cell, box.min[1] + (j - 0.5 + sy / n) * cell, box.min[2] + (k - 0.5 + sz / n) * cell);
  }
  const quad = (a: number, b: number, c: number, d: number, flip: boolean) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    if (flip) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d);
  };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s0 = val[at(i, j, k)] < 0;
    if (s0 !== val[at(i + 1, j, k)] < 0) quad(vert[at(i, j - 1, k - 1)], vert[at(i, j, k - 1)], vert[at(i, j, k)], vert[at(i, j - 1, k)], !s0);
    if (s0 !== val[at(i, j + 1, k)] < 0) quad(vert[at(i - 1, j, k - 1)], vert[at(i - 1, j, k)], vert[at(i, j, k)], vert[at(i, j, k - 1)], !s0);
    if (s0 !== val[at(i, j, k + 1)] < 0) quad(vert[at(i - 1, j - 1, k)], vert[at(i, j - 1, k)], vert[at(i, j, k)], vert[at(i - 1, j, k)], !s0);
  }
  return { positions: new Float32Array(pos), indices: new Uint32Array(idx), cell };
}

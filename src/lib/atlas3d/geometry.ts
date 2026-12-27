/**
 * Pure polyline maths shared by the nerve and circulation atlases.
 * Coordinates are metres in the reference model: +x = patient LEFT, +y = superior, +z = anterior.
 */
export type Vec3 = [number, number, number];

export const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s];
export const dist = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const lerp = (a: Vec3, b: Vec3, t: number): Vec3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const mirror = (p: Vec3): Vec3 => [-p[0], p[1], p[2]];

export function cumulative(points: Vec3[]): number[] {
  const out = [0];
  for (let i = 1; i < points.length; i++) out.push(out[i - 1] + dist(points[i - 1], points[i]));
  return out;
}

export const pathLength = (points: Vec3[]) => cumulative(points)[points.length - 1] ?? 0;

/** Point at arc length `s` (clamped). */
export function pointAt(points: Vec3[], lengths: number[], s: number): Vec3 {
  const total = lengths[lengths.length - 1];
  if (s <= 0 || points.length < 2) return points[0];
  if (s >= total) return points[points.length - 1];
  let lo = 0, hi = lengths.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (lengths[mid] <= s) lo = mid; else hi = mid;
  }
  const span = lengths[hi] - lengths[lo] || 1;
  return lerp(points[lo], points[hi], (s - lengths[lo]) / span);
}

/** Smooth curve through control points (Catmull-Rom), used for schematic paths. */
export function smooth(points: Vec3[], perSegment = 8): Vec3[] {
  if (points.length < 3) return points;
  const out: Vec3[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)], p1 = points[i], p2 = points[i + 1], p3 = points[Math.min(points.length - 1, i + 2)];
    for (let j = 0; j < perSegment; j++) {
      const t = j / perSegment, t2 = t * t, t3 = t2 * t;
      out.push([0, 1, 2].map((k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)) as Vec3);
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

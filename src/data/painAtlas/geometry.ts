export type Pt = [number, number];

const length = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** Point at a fraction (0–1) of a polyline's length. */
export function pointAt(pts: Pt[], fraction: number): Pt {
  const total = pts.slice(1).reduce((sum, p, i) => sum + length(pts[i], p), 0);
  let left = Math.max(0, Math.min(1, fraction)) * total;
  for (let i = 1; i < pts.length; i += 1) {
    const step = length(pts[i - 1], pts[i]);
    if (left <= step && step > 0) {
      const k = left / step;
      return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k];
    }
    left -= step;
  }
  return pts[pts.length - 1];
}

/** Catmull-Rom curve through the points. */
export function smoothPath(pts: Pt[]) {
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const [a, b, c, e] = [pts[i - 1] ?? pts[i], pts[i], pts[i + 1], pts[i + 2] ?? pts[i + 1]];
    d += ` C${b[0] + (c[0] - a[0]) / 6},${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6},${c[1] - (e[1] - b[1]) / 6} ${c[0]},${c[1]}`;
  }
  return d;
}

/** SVG viewBox for a magnified view centred on `focus`, kept inside the picture. */
export function viewBoxFor(w: number, h: number, focus: Pt | undefined, zoom: number): [number, number, number, number] {
  if (!focus || zoom <= 1) return [0, 0, w, h];
  const vw = w / zoom;
  const vh = h / zoom;
  return [Math.max(0, Math.min(w - vw, focus[0] - vw / 2)), Math.max(0, Math.min(h - vh, focus[1] - vh / 2)), vw, vh];
}

/** Mirror image-left points to image-right across a vertical midline. */
export const mirror = (pts: Pt[], mid: number): Pt[] => pts.map(([x, y]) => [2 * mid - x, y]);

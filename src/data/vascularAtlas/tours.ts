/** Pure timeline for the guided circulation tours: connected route, current segment, oxygenation and camera pose. */
import routes from '@/data/atlas3d/routes.json';
import { ORGANS } from '@/data/atlas3d/anchors';
import { cumulative, pointAt, lerp, dist, type Vec3 } from '@/lib/atlas3d/geometry';
import { ARTERIAL_LEGS, venousLegs, type Destination, type Drainage } from './tourLegs';
import { VESSEL_BY_ID } from './vessels';

export type TourKind = 'artery' | 'vein' | 'loop';
export type TourStep = {
  id: string; title: string; detail: string; points: Vec3[]; vessel: boolean;
  blood: 'oxygenated' | 'deoxygenated' | 'exchange-out' | 'exchange-in';
  /** viewing distance (m) */
  range: number;
};

type Leg = { id: string; points: number[][] };
const TOURS = routes.tours as unknown as Record<string, Leg[]>;

const CAPILLARY_TITLE: Record<Destination, string> = {
  brain: 'Cerebral arterioles → capillaries (blood–brain barrier)', arm: 'Hand arterioles → capillaries', leg: 'Foot arterioles → capillaries', kidney: 'Glomerular and peritubular capillaries', gut: 'Intestinal villus capillaries',
};

const toPoints = (p: number[][]) => p as Vec3[];

/** A winding schematic network between two points (capillary beds, sinusoids, lungs). */
function network(from: Vec3, to: Vec3, via?: Vec3, amplitude = 0.012): Vec3[] {
  return Array.from({ length: 33 }, (_, i) => {
    const t = i / 32;
    let p = lerp(from, to, t);
    if (via) p = t < 0.5 ? lerp(from, via, t * 2) : lerp(via, to, (t - 0.5) * 2);
    const envelope = Math.sin(Math.PI * t) * amplitude;
    return [p[0] + Math.sin(t * Math.PI * 9) * envelope, p[1] + Math.sin(t * Math.PI * 6) * envelope * 0.6, p[2] + Math.cos(t * Math.PI * 9) * envelope] as Vec3;
  });
}

function legsFor(kind: 'artery' | 'vein', dest: Destination, drainage: Drainage): Leg[] {
  return TOURS[kind === 'artery' ? `artery-${dest}` : `vein-${dest}-${drainage}`];
}

function describe(id: string, kind: 'artery' | 'vein') {
  const v = VESSEL_BY_ID.get(id)!;
  let detail = v.note ?? v.landmark ?? v.supplies ?? '';
  if (!detail) detail = kind === 'artery' ? 'Blood moving away from the heart.' : `${v.depth === 'superficial' ? 'Superficial' : 'Deep'} venous return toward the heart.`;
  return { title: v.name, detail };
}

function bloodIn(id: string): TourStep['blood'] {
  if (['lv', 'aortic-valve', 'la'].includes(id)) return 'oxygenated';
  if (['ra', 'rv'].includes(id)) return 'deoxygenated';
  const v = VESSEL_BY_ID.get(id)!;
  if (v.circuit === 'pulmonary') return v.kind === 'vein' ? 'oxygenated' : 'deoxygenated';
  return v.kind === 'vein' ? 'deoxygenated' : 'oxygenated';
}

const rangeFor = (id: string) => {
  const v = VESSEL_BY_ID.get(id);
  if (!v) return 0.55;
  if (v.region === 'head') return 0.55;
  if (v.region === 'thorax') return 0.7;
  if (v.region === 'abdomen' || v.region === 'pelvis') return 0.75;
  return 0.72;
};

function half(kind: 'artery' | 'vein', dest: Destination, drainage: Drainage): TourStep[] {
  const legs = legsFor(kind, dest, drainage);
  const venousStart = toPoints(legsFor('vein', dest, drainage)[1].points)[0];
  const arterial = legsFor('artery', dest, drainage);
  const arterialEnd = toPoints(arterial[arterial.length - 2].points).slice(-1)[0];
  const out: TourStep[] = [];
  legs.forEach((leg, i) => {
    const before = out[out.length - 1]?.points.slice(-1)[0];
    const after = legs[i + 1]?.points[0] as Vec3 | undefined;
    if (leg.points.length) {
      const points = toPoints(leg.points);
      // close any small joint between neighbouring meshes so the route never jumps
      const joined = before && dist(before, points[0]) > 0.002 ? [before, ...points] : points;
      out.push({ id: leg.id, ...describe(leg.id, kind), points: joined, vessel: true, blood: bloodIn(leg.id), range: rangeFor(leg.id) });
      return;
    }
    if (leg.id.startsWith('cap-')) {
      const from = kind === 'artery' ? before! : arterialEnd;
      const mid = lerp(from, venousStart, 0.5);
      const points = network(from, venousStart, [mid[0] + 0.018, mid[1] - 0.012, mid[2] + 0.02], 0.014);
      out.push({ id: leg.id, title: kind === 'artery' ? CAPILLARY_TITLE[dest] : 'Capillary bed → venules', detail: 'Schematic capillary network (not to scale). Gas and solute exchange happens here; oxygen leaves the blood.', points, vessel: false, blood: kind === 'artery' ? 'exchange-out' : 'exchange-in', range: 0.4 });
    } else if (leg.id === 'liver-sinusoids') {
      const points = network(before!, after!, ORGANS.liver.center, 0.022);
      out.push({ id: leg.id, title: 'Liver sinusoids (second capillary bed)', detail: 'Portal blood passes through sinusoids before reaching the hepatic veins: two capillary beds in series.', points, vessel: false, blood: 'deoxygenated', range: 0.55 });
    } else if (leg.id === 'lung-capillaries') {
      const c = ORGANS.lungL.center;
      const points = network(before!, after!, [c[0] + 0.015, c[1] - 0.02, c[2] - 0.01], 0.018);
      out.push({ id: leg.id, title: 'Pulmonary capillaries (lung bed)', detail: 'Schematic. Carbon dioxide leaves and oxygen enters: blood turns oxygen-rich here.', points, vessel: false, blood: 'exchange-in', range: 0.6 });
    }
  });
  return out;
}

export function buildTour(kind: TourKind, dest: Destination, drainage: Drainage): TourStep[] {
  if (kind === 'artery') return half('artery', dest, drainage);
  if (kind === 'vein') return half('vein', dest, drainage);
  const down = half('artery', dest, drainage);
  const back = half('vein', dest, drainage).slice(1); // the capillary bed is already in the arterial half
  const end = back[back.length - 1].points.slice(-1)[0];
  const start = down[0].points[0];
  const mitral: TourStep = { id: 'mitral', title: 'Mitral valve → left ventricle', detail: 'The loop closes: oxygen-rich blood refills the left ventricle.', points: [end, lerp(end, start, 0.5), start], vessel: false, blood: 'oxygenated', range: 0.55 };
  return [...down, ...back, mitral];
}

export type TourTimeline = { steps: TourStep[]; starts: number[]; seconds: number; path: { points: Vec3[]; lengths: number[] }[] };

export function timeline(steps: TourStep[]): TourTimeline {
  const path = steps.map((s) => ({ points: s.points, lengths: cumulative(s.points) }));
  // longer vessels take longer, but short chambers and valves stay readable
  const weights = path.map((p, i) => Math.max(steps[i].vessel ? 1.1 : 2.4, Math.pow(p.lengths[p.lengths.length - 1] * 100, 0.62)));
  const total = weights.reduce((a, b) => a + b, 0);
  const starts: number[] = [];
  let acc = 0;
  for (const w of weights) { starts.push(acc / total); acc += w; }
  return { steps, starts, seconds: total * 0.95, path };
}

export function stepAt(t: TourTimeline, progress: number) {
  let i = t.starts.length - 1;
  while (i > 0 && progress < t.starts[i]) i--;
  return i;
}

export function positionAt(t: TourTimeline, progress: number): Vec3 {
  const p = Math.min(1, Math.max(0, progress));
  const i = stepAt(t, p);
  const end = i + 1 < t.starts.length ? t.starts[i + 1] : 1;
  const f = (p - t.starts[i]) / (end - t.starts[i] || 1);
  const { points, lengths } = t.path[i];
  return pointAt(points, lengths, f * lengths[lengths.length - 1]);
}

/** Camera pose is a pure function of progress: a moving average keeps it smooth and on the current vessel. */
export function cameraAt(t: TourTimeline, progress: number): { position: Vec3; target: Vec3 } {
  const window = Math.min(0.03, 2.4 / t.seconds);
  const n = 9;
  const target: Vec3 = [0, 0, 0];
  let range = 0;
  for (let k = 0; k < n; k++) {
    const p = Math.min(1, Math.max(0, progress + (k / (n - 1) - 0.5) * 2 * window));
    const q = positionAt(t, p);
    for (let a = 0; a < 3; a++) target[a] += q[a] / n;
    range += t.steps[stepAt(t, p)].range / n;
  }
  return { target, position: [target[0] + range * 0.22, target[1] + range * 0.08, target[2] + range] };
}

export const BLOOD_COLOR = { oxygenated: '#ff5a52', deoxygenated: '#5b8cff' } as const;

export function bloodColorAt(step: TourStep, f: number) {
  if (step.blood === 'oxygenated' || step.blood === 'deoxygenated') return BLOOD_COLOR[step.blood];
  const out = step.blood === 'exchange-out';
  return (f < 0.5) === out ? BLOOD_COLOR.oxygenated : BLOOD_COLOR.deoxygenated;
}

export { ARTERIAL_LEGS, venousLegs };
export type { Destination, Drainage };

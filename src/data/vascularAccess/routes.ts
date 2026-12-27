/**
 * Catheter routes built from the reference model's own vein and artery centrelines, so a catheter
 * runs inside the vessel drawn around it. Skin entry points, subcutaneous tunnels, reservoirs and
 * the short extension into the right atrium have no mesh and are schematic.
 * Coordinates: metres, +x patient LEFT, +y superior, +z anterior. All devices are shown on the RIGHT.
 */
import routes from '@/data/atlas3d/routes.json';
import { cumulative, pointAt, smooth, type Vec3 } from '@/lib/atlas3d/geometry';

const V = routes.vessels as unknown as Record<string, Vec3[]>;

export const vessel = (id: string): Vec3[] => {
  const p = V[id];
  if (!p) throw new Error(`no centreline for ${id}`);
  return p;
};

/** Part of a centreline between two arc-length fractions (0..1); runs backwards when from > to. */
export function part(id: string, from: number, to: number): Vec3[] {
  const p = vessel(id), L = cumulative(p), total = L[L.length - 1];
  const n = Math.max(2, Math.ceil(Math.abs(to - from) * 40));
  return Array.from({ length: n + 1 }, (_, i) => pointAt(p, L, (from + (to - from) * (i / n)) * total));
}

/** Arc-length fraction at which a centreline first reaches height y. */
export function fractionAtY(id: string, y: number): number {
  const p = vessel(id), L = cumulative(p), total = L[L.length - 1];
  const rising = p[p.length - 1][1] > p[0][1];
  for (let i = 0; i <= 200; i++) {
    const at = pointAt(p, L, (i / 200) * total);
    if (rising ? at[1] >= y : at[1] <= y) return i / 200;
  }
  return 1;
}

/** Concatenate pieces, dropping points that nearly repeat the last one KEPT and always keeping the end. */
const join = (...pieces: Vec3[][]): Vec3[] => {
  const all = pieces.flat();
  const out = [all[0]];
  const near = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 0.002;
  for (const q of all.slice(1)) if (!near(q, out[out.length - 1])) out.push(q);
  const last = all[all.length - 1];
  if (out[out.length - 1] !== last) out[out.length - 1] = last;
  return out;
};

const BAS_MID = () => fractionAtY('basilic-v.r', 1.17);
export const BASILIC_PICC_START = () => part('basilic-v.r', BAS_MID(), BAS_MID())[0];

/** Where the SVC meets the right atrium in this model (the cavoatrial junction). */
export const CAJ: Vec3 = vessel('svc')[vessel('svc').length - 1];
export const MID_RA: Vec3 = [CAJ[0] - 0.006, CAJ[1] - 0.026, CAJ[2] + 0.012];
export const AXILLARY_FOLD_Y = 1.3;

const centralFromSubclavian = () => join(part('subclavian-v.r', 0, 1), part('bcv.r', 0, 1), part('svc', 0, 0.9));
const centralFromNeck = (y: number) => join(part('ijv.r', fractionAtY('ijv.r', y), 1), part('bcv.r', 0.3, 1), part('svc', 0, 0.9));

/** Intravenous course of a PICC from mid upper arm to the lower SVC. */
export const piccVeins = () => join(part('basilic-v.r', BAS_MID(), 1), part('axillary-v.r', 0, 1), centralFromSubclavian());

export type RouteSet = {
  /** Intravascular catheter, skin to tip. */
  inside: Vec3[];
  /** Outside the vessel: hub, external tail or subcutaneous tunnel, ending where `inside` begins. */
  outside: Vec3[];
  skin: Vec3;
  tip: Vec3;
  cuff?: Vec3;
  reservoir?: Vec3;
  focus: [Vec3, Vec3];
};

const skinNear = (p: Vec3, dx: number, dy: number, dz: number): Vec3 => [p[0] + dx, p[1] + dy, p[2] + dz];

function peripheral(id: string, from: number, to: number, out: [number, number, number], focusPad = 0.07): RouteSet {
  const inside = part(id, from, to);
  const start = inside[0], tip = inside[inside.length - 1];
  const skin = skinNear(start, out[0], out[1], out[2]);
  return { inside, outside: [skinNear(skin, -0.012, -0.03, 0.004), skin, start], skin, tip, focus: [[start[0] - focusPad, start[1] - focusPad, -0.06], [start[0] + focusPad, tip[1] + focusPad, 0.06]] };
}

const CHEST_BOX: [Vec3, Vec3] = [[-0.2, 1.2, -0.08], [0.08, 1.52, 0.12]];
const ARM_TO_CHEST: [Vec3, Vec3] = [[-0.27, 1.1, -0.08], [0.06, 1.46, 0.1]];

export const ROUTES: Record<string, () => RouteSet> = {
  'piv': () => peripheral('cephalic-v.r', fractionAtY('cephalic-v.r', 0.93), fractionAtY('cephalic-v.r', 0.965), [-0.012, -0.012, 0.012]),
  'extended': () => peripheral('basilic-v.r', fractionAtY('basilic-v.r', 0.99), fractionAtY('basilic-v.r', 1.055), [-0.012, -0.012, 0.018]),
  'midline': () => {
    const inside = part('basilic-v.r', BAS_MID(), fractionAtY('basilic-v.r', AXILLARY_FOLD_Y - 0.012));
    const skin = skinNear(inside[0], -0.008, -0.018, 0.032);
    return { inside, outside: [skinNear(skin, -0.02, -0.05, 0.012), skin, inside[0]], skin, tip: inside[inside.length - 1], focus: ARM_TO_CHEST };
  },
  'picc': () => {
    const inside = piccVeins();
    const skin = skinNear(inside[0], -0.008, -0.018, 0.032);
    return { inside, outside: [skinNear(skin, -0.022, -0.06, 0.012), skin, inside[0]], skin, tip: inside[inside.length - 1], focus: ARM_TO_CHEST };
  },
  'cvc-ij': () => {
    const inside = centralFromNeck(1.475);
    const skin: Vec3 = [-0.048, 1.49, 0.042];
    return { inside, outside: [[-0.082, 1.52, 0.05], skin, inside[0]], skin, tip: inside[inside.length - 1], focus: CHEST_BOX };
  },
  'cvc-sc': () => {
    const inside = join(part('axillary-v.r', 0.8, 1), centralFromSubclavian());
    const skin: Vec3 = [-0.12, 1.372, 0.062];
    return { inside, outside: [[-0.15, 1.34, 0.08], skin, inside[0]], skin, tip: inside[inside.length - 1], focus: CHEST_BOX };
  },
  'cvc-fem': () => {
    const inside = join(part('femoral-v.r', fractionAtY('femoral-v.r', 0.855), 1), part('external-iliac-v.r', 0, 1), part('common-iliac-v.r', 0, 1), part('ivc', 0, 0.55));
    const skin: Vec3 = [inside[0][0] - 0.002, inside[0][1] - 0.028, 0.068];
    return { inside, outside: [[skin[0] - 0.012, skin[1] - 0.06, 0.07], skin, inside[0]], skin, tip: inside[inside.length - 1], focus: [[-0.13, 0.76, -0.08], [0.08, 1.12, 0.11]] };
  },
  'tunneled': () => {
    const inside = centralFromNeck(1.455);
    const skin: Vec3 = [-0.062, 1.27, 0.125];
    const outside = smooth([[-0.07, 1.16, 0.135], skin, [-0.072, 1.33, 0.102], [-0.062, 1.405, 0.064], [-0.045, 1.448, 0.042], inside[0]], 8);
    return { inside, outside, skin, tip: inside[inside.length - 1], cuff: [-0.064, 1.3, 0.116], focus: [[-0.18, 1.14, -0.08], [0.09, 1.5, 0.14]] };
  },
  'port': () => {
    const inside = centralFromNeck(1.452);
    const reservoir: Vec3 = [-0.075, 1.345, 0.088];
    const outside = smooth([reservoir, [-0.07, 1.4, 0.07], [-0.045, 1.445, 0.044], inside[0]], 8);
    return { inside, outside, skin: [reservoir[0], reservoir[1], reservoir[2] + 0.012], tip: inside[inside.length - 1], reservoir, focus: CHEST_BOX };
  },
  'armport': () => {
    const inside = piccVeins();
    const reservoir: Vec3 = [inside[0][0] - 0.01, inside[0][1] - 0.02, inside[0][2] + 0.024];
    return { inside, outside: [reservoir, inside[0]], skin: [reservoir[0], reservoir[1], reservoir[2] + 0.01], tip: inside[inside.length - 1], reservoir, focus: ARM_TO_CHEST };
  },
  'hd-temp': () => {
    const inside = join(centralFromNeck(1.47), part('svc', 0.9, 1));
    const skin: Vec3 = [-0.048, 1.485, 0.042];
    return { inside, outside: [[-0.085, 1.51, 0.052], skin, inside[0]], skin, tip: inside[inside.length - 1], focus: CHEST_BOX };
  },
  'hd-tunneled': () => {
    const inside = join(centralFromNeck(1.45), part('svc', 0.9, 1), [MID_RA]);
    const skin: Vec3 = [-0.085, 1.285, 0.122];
    const outside = smooth([[-0.1, 1.18, 0.13], skin, [-0.085, 1.345, 0.1], [-0.062, 1.415, 0.062], [-0.045, 1.446, 0.042], inside[0]], 8);
    return { inside, outside, skin, tip: MID_RA, cuff: [-0.086, 1.312, 0.113], focus: [[-0.19, 1.14, -0.08], [0.09, 1.5, 0.14]] };
  },
  'art-radial': () => {
    const inside = part('radial-a.r', fractionAtY('radial-a.r', 0.885), fractionAtY('radial-a.r', 0.925));
    // the radial centreline runs from the elbow to the hand, so "proximal" is back up the arm
    const skin = skinNear(inside[0], -0.006, -0.012, 0.016);
    return { inside, outside: [skinNear(skin, -0.01, -0.035, 0.006), skin, inside[0]], skin, tip: inside[inside.length - 1], focus: [[-0.34, 0.82, -0.06], [-0.2, 0.98, 0.07]] };
  },
  'art-femoral': () => {
    const p = vessel('femoral-a.r');
    const near = (y: number) => p.reduce((best, q) => (Math.abs(q[1] - y) < Math.abs(best[1] - y) ? q : best), p[0]);
    const inside = [near(0.845), near(0.865), near(0.885), near(0.896)];
    const skin: Vec3 = [inside[0][0] - 0.004, inside[0][1] - 0.028, 0.07];
    return { inside, outside: [[skin[0] - 0.012, skin[1] - 0.05, 0.072], skin, inside[0]], skin, tip: inside[inside.length - 1], focus: [[-0.14, 0.76, -0.08], [0.03, 0.96, 0.11]] };
  },
  'io': () => {
    // humeral head (greater tubercle); no vein mesh is involved
    const skin: Vec3 = [-0.212, 1.372, 0.026];
    const tip: Vec3 = [-0.178, 1.374, -0.012];
    return { inside: [skin, tip], outside: [[-0.232, 1.37, 0.048], skin], skin, tip, focus: [[-0.27, 1.27, -0.08], [-0.08, 1.44, 0.08]] };
  },
};

/**
 * One small anatomy model per access site, shared by the simulated ultrasound image and the 3D
 * cutaway, so probe moves change both together. Pure and React-free.
 *
 * Millimetres. x = across the limb or neck (image left is negative in short axis), z = along the
 * vessel, d = depth below the skin. Shapes are teaching approximations, not patient anatomy.
 */
export type SiteId = 'arm' | 'infraclav' | 'neck' | 'femoral' | 'radial';
export type ScenarioId = 'normal' | 'dvt' | 'partial' | 'phlebitis' | 'catheter' | 'catheter-thrombus' | 'low-volume' | 'overlap';
export type Tissue = 'vein' | 'artery' | 'nerve' | 'bone' | 'pleura' | 'fascia' | 'muscle' | 'gland' | 'tendon';

type Curve = number | [z: number, v: number][];

export type Structure = {
  id: string;
  name: string;
  type: Tissue;
  x: Curve;
  d: Curve;
  r: Curve;
  /** present only between these z values */
  span?: [number, number];
};

export type Site = {
  id: SiteId;
  name: string;
  region: string;
  /** probe travel along the vessel */
  length: number;
  start: number;
  depth: number;
  width: number;
  target: string;
  /** +1 when venous blood flows toward increasing z */
  flow: 1 | -1;
  xLeft: string;
  xRight: string;
  zLow: string;
  zHigh: string;
  probeNote: string;
  stops: { z: number; label: string; note: string }[];
  scenarios: ScenarioId[];
  structures: Structure[];
  /** muscle begins below this depth */
  muscleFrom: number;
};

export function at(curve: Curve, z: number): number {
  if (typeof curve === 'number') return curve;
  if (z <= curve[0][0]) return curve[0][1];
  for (let i = 1; i < curve.length; i++) {
    const [z1, v1] = curve[i];
    if (z <= z1) { const [z0, v0] = curve[i - 1]; return v0 + (v1 - v0) * ((z - z0) / (z1 - z0)); }
  }
  return curve[curve.length - 1][1];
}

const s = (id: string, name: string, type: Tissue, x: Curve, d: Curve, r: Curve, span?: [number, number]): Structure => ({ id, name, type, x, d, r, span });

export const SITES: Site[] = [
  {
    id: 'arm', name: 'Upper arm (PICC / midline / deep PIV)', region: 'Right medial upper arm, arm abducted, palm up', length: 200, start: 110, depth: 40, width: 40,
    target: 'basilic', flow: 1, xLeft: 'Anterior (biceps)', xRight: 'Posterior (triceps)', zLow: 'Elbow', zHigh: 'Axilla',
    probeNote: 'High-frequency linear probe, light pressure, marker consistent.',
    stops: [
      { z: 10, label: 'Antecubital fossa', note: 'Survey only: a bending point, the ZIM red zone.' },
      { z: 60, label: 'Distal third (red)', note: 'Higher dislodgement risk from elbow movement.' },
      { z: 110, label: 'Mid-arm (green)', note: 'Preferred venepuncture and exit zone in ZIM.' },
      { z: 165, label: 'Proximal third (yellow)', note: 'Closer to the axilla and its skin flora; a tunnel can move the exit to the green zone.' },
      { z: 195, label: 'Toward axilla', note: 'Basilic and brachial veins join to form the axillary vein; follow it proximally.' },
    ],
    scenarios: ['normal', 'dvt', 'partial', 'phlebitis', 'catheter', 'catheter-thrombus'],
    muscleFrom: 13,
    structures: [
      s('fascia', 'Brachial (deep) fascia', 'fascia', 0, [[0, 11], [200, 12]], 0.45),
      s('basilic', 'Basilic vein', 'vein', [[0, -9], [110, -5], [170, 0], [200, 2]], [[0, 5], [70, 7], [110, 10], [160, 15], [200, 16]], [[0, 1.6], [110, 2.8], [200, 4.2]]),
      s('brachial-a', 'Brachial artery', 'artery', [[0, 6], [200, 5]], [[0, 16], [200, 19]], [[0, 2], [200, 2.7]]),
      s('brachial-v1', 'Brachial vein', 'vein', [[0, 2], [150, 1], [190, 2]], [[0, 16.5], [200, 17.5]], [[0, 1.2], [200, 1.8]], [0, 190]),
      s('brachial-v2', 'Brachial vein', 'vein', [[0, 10], [200, 10]], [[0, 16.5], [200, 20]], [[0, 1.2], [200, 1.7]]),
      s('median', 'Median nerve', 'nerve', [[0, 1.5], [100, 4.5], [200, 10]], [[0, 12.5], [110, 14.5], [200, 15]], 1.8),
      s('mabc', 'Medial antebrachial cutaneous nerve', 'nerve', [[0, -5], [110, -0.5], [160, 6]], [[0, 5], [110, 9.5], [160, 12]], 0.9, [0, 150]),
      s('ulnar', 'Ulnar nerve', 'nerve', [[0, 15], [200, 13]], [[0, 17], [200, 24]], 1.6),
      s('humerus', 'Humerus', 'bone', 6, 44, 11),
    ],
  },
  {
    id: 'infraclav', name: 'Infraclavicular axillary → subclavian', region: 'Right chest below the clavicle', length: 60, start: 22, depth: 42, width: 44,
    target: 'axillary-v', flow: 1, xLeft: 'Cephalad', xRight: 'Caudad', zLow: 'Lateral', zHigh: 'Medial (under clavicle)',
    probeNote: 'Short axis of the vein with the probe in a near-sagittal plane.',
    stops: [
      { z: 8, label: 'Deltopectoral', note: 'Artery and cords are close; identify each structure.' },
      { z: 22, label: 'Cephalic confluence', note: 'The cephalic arch joins here; valves and turbulence are common and a wire can turn.' },
      { z: 40, label: 'Lateral to first rib', note: 'Axillary vein becomes subclavian at the lateral border of the first rib.' },
      { z: 56, label: 'Under the clavicle', note: 'Acoustic shadow: the vein cannot be compressed or seen here.' },
    ],
    scenarios: ['normal', 'dvt', 'partial', 'catheter'],
    muscleFrom: 7,
    structures: [
      s('fascia', 'Clavipectoral fascia', 'fascia', 0, 15, 0.4),
      s('clavicle', 'Clavicle', 'bone', -1, [[42, 4], [50, 11]], [[42, 1], [52, 8.5]], [44, 60]),
      s('cephalic', 'Cephalic vein (arch)', 'vein', [[4, -4], [26, 4]], [[4, 9], [16, 12], [27, 21]], 1.8, [4, 27]),
      s('axillary-a', 'Axillary artery', 'artery', -5.5, [[0, 24], [60, 25]], 3.8),
      s('axillary-v', 'Axillary / subclavian vein', 'vein', 5, [[0, 22], [60, 23]], [[0, 4.4], [60, 5.6]]),
      s('cords', 'Brachial plexus cords', 'nerve', [[0, -12], [60, -15]], 22, 2.4),
      s('pleura', 'Pleura', 'pleura', 0, 34, 0.5),
      s('rib', 'Rib', 'bone', 13, 36, 5),
    ],
  },
  {
    id: 'neck', name: 'Neck: internal jugular and carotid', region: 'Right neck, head turned slightly left', length: 80, start: 42, depth: 36, width: 40,
    target: 'ijv', flow: -1, xLeft: 'Lateral', xRight: 'Medial (trachea)', zLow: 'Clavicle', zHigh: 'Jaw',
    probeNote: 'Keep pressure minimal: the jugular collapses under the probe.',
    stops: [
      { z: 6, label: 'Supraclavicular', note: 'Jugular meets subclavian; pleura is close. Check here for a PICC wire that turned upward.' },
      { z: 42, label: 'Mid neck', note: 'Vein usually anterolateral to the carotid, with variation.' },
      { z: 72, label: 'High neck', note: 'Vein smaller; overlap with the artery changes with head rotation.' },
    ],
    scenarios: ['normal', 'overlap', 'low-volume', 'dvt', 'partial', 'catheter', 'catheter-thrombus'],
    muscleFrom: 40,
    structures: [
      s('scm', 'Sternocleidomastoid', 'muscle', [[0, -2], [80, -7]], 7, 6.5),
      s('ijv', 'Internal jugular vein', 'vein', [[0, -3], [42, -2.5], [80, -5]], [[0, 15], [80, 13.5]], [[0, 6.6], [42, 5.4], [80, 4.2]]),
      s('carotid', 'Common carotid artery', 'artery', 6.2, 18.5, 3.5),
      s('vagus', 'Vagus nerve', 'nerve', [[0, 1.2], [80, 1.2]], 21.5, 1.3),
      s('phrenic', 'Phrenic nerve (on anterior scalene)', 'nerve', -10, 23, 0.8, [0, 45]),
      s('thyroid', 'Thyroid', 'gland', 17, 15, 7, [5, 60]),
      s('pleura', 'Pleura (lung apex)', 'pleura', 0, 30, 0.5, [0, 16]),
      s('spine', 'Vertebral transverse process', 'bone', 10, 36, 6, [16, 80]),
    ],
  },
  {
    id: 'femoral', name: 'Groin: common femoral vein', region: 'Right groin below the inguinal ligament', length: 70, start: 42, depth: 40, width: 46,
    target: 'cfv', flow: 1, xLeft: 'Lateral', xRight: 'Medial', zLow: 'Distal', zHigh: 'Inguinal ligament',
    probeNote: 'Marker lateral: nerve, artery, vein from left to right.',
    stops: [
      { z: 10, label: 'Distal', note: 'Artery has branched and can lie over the vein: poor place to puncture.' },
      { z: 26, label: 'Saphenofemoral junction', note: 'Great saphenous vein joins from the medial side.' },
      { z: 44, label: 'Common femoral', note: 'Usual puncture level: vein medial to a single artery.' },
      { z: 66, label: 'At the ligament', note: 'Above it, bleeding tracks into the retroperitoneum.' },
    ],
    scenarios: ['normal', 'overlap', 'dvt', 'partial', 'catheter', 'catheter-thrombus'],
    muscleFrom: 26,
    structures: [
      s('fascia', 'Fascia lata', 'fascia', 0, 11, 0.45),
      s('fem-nerve', 'Femoral nerve', 'nerve', -13, 19, 2.7),
      s('cfa', 'Femoral artery', 'artery', [[0, -2], [22, 0]], [[0, 18], [22, 19]], [[0, 3.2], [20, 3.4], [26, 4.5]]),
      s('profunda', 'Deep femoral artery', 'artery', [[0, -6], [20, -1]], [[0, 26], [20, 21]], 2.6, [0, 22]),
      s('cfv', 'Femoral vein', 'vein', [[0, 3], [20, 7], [34, 9.5]], [[0, 26], [30, 22], [70, 21]], [[0, 4.6], [44, 5.8]]),
      s('gsv', 'Great saphenous vein', 'vein', [[14, 19], [28, 11]], [[14, 9], [22, 12], [29, 20]], 2, [14, 29]),
      s('pubis', 'Superior pubic ramus', 'bone', 14, 44, 9, [46, 70]),
    ],
  },
  {
    id: 'radial', name: 'Wrist: radial artery', region: 'Right volar wrist, extended gently', length: 60, start: 24, depth: 16, width: 22,
    target: 'radial-a', flow: 1, xLeft: 'Lateral (radial)', xRight: 'Medial', zLow: 'Hand', zHigh: 'Elbow',
    probeNote: 'Very light pressure; shallow depth.',
    stops: [
      { z: 8, label: 'At the styloid', note: 'Artery is mobile and dividing.' },
      { z: 24, label: 'Proximal to the wrist crease', note: 'Usual cannulation level.' },
      { z: 52, label: 'Mid forearm', note: 'Deeper, under brachioradialis.' },
    ],
    scenarios: ['normal', 'dvt', 'catheter'],
    muscleFrom: 8,
    structures: [
      s('fascia', 'Antebrachial fascia', 'fascia', 0, [[0, 2.6], [60, 4]], 0.25),
      s('radial-a', 'Radial artery', 'artery', 0, [[0, 4.6], [60, 7.5]], [[0, 1.2], [60, 1.5]]),
      s('rv1', 'Vena comitans', 'vein', -2.3, [[0, 4.8], [60, 7.6]], 0.6),
      s('rv2', 'Vena comitans', 'vein', 2.3, [[0, 4.8], [60, 7.6]], 0.6),
      s('sbrn', 'Superficial radial nerve', 'nerve', -7.5, [[0, 3], [60, 7]], 0.8),
      s('fcr', 'Flexor carpi radialis tendon', 'tendon', 6.5, [[0, 3.6], [60, 6]], 2.1),
      s('radius', 'Radius', 'bone', -2, 17, 6.5),
    ],
  },
];

export const SITE_BY_ID = new Map(SITES.map((x) => [x.id, x]));

export const SCENARIOS: Record<ScenarioId, { label: string; read: string; pitfall: string }> = {
  normal: { label: 'Normal', read: 'Vein: thin wall, anechoic, flattens completely with light pressure, flow that varies with breathing. Artery: round, thick wall, pulsatile, keeps its shape.', pitfall: 'Firm pressure flattens arteries in shock, and central veins can look pulsatile. Use shape, compression, Doppler and continuity together.' },
  dvt: { label: 'Occlusive thrombosis', read: 'Lumen filled with echoes, does not flatten, no flow in that segment. Acute thrombus can be nearly black, so compression matters more than brightness.', pitfall: 'Do not press hard or repeatedly once thrombus is seen. Define the proximal extent with a formal duplex study.' },
  partial: { label: 'Partial (non-occlusive) thrombosis', read: 'Echogenic material along one wall; the vein only partly flattens; colour flows around it.', pitfall: 'Colour filling can bleed over a thrombus. Compare compression in short axis.' },
  phlebitis: { label: 'Superficial thrombophlebitis', read: 'Non-compressible superficial vein with a thick wall and bright, oedematous fat around it.', pitfall: 'Measure how close it extends to the deep system: that changes management.' },
  catheter: { label: 'Catheter in the vein', read: 'Two bright parallel lines in long axis; a bright ring or double dot in short axis.', pitfall: 'Seeing the catheter here says nothing about where its tip is.' },
  'catheter-thrombus': { label: 'Catheter-related thrombus', read: 'Echogenic material wrapping the catheter with reduced compression and flow.', pitfall: 'Central segments under the clavicle and in the chest are hidden from ultrasound.' },
  'low-volume': { label: 'Low venous filling', read: 'Small jugular that collapses with inspiration.', pitfall: 'A collapsing target raises the chance of posterior-wall puncture and air entry.' },
  overlap: { label: 'Artery–vein overlap', read: 'Vein and artery stacked along the needle path.', pitfall: 'Change probe position, head rotation or level until the needle path does not continue into the artery.' },
};

export type SonoState = {
  site: SiteId;
  scenario: ScenarioId;
  /** probe position along the vessel */
  z: number;
  /** 0 = short axis, 45 = oblique, 90 = long axis */
  angle: number;
  /** probe shift across the vessel (mm) */
  offset: number;
  /** fan (short axis) or beam steer (long axis), degrees; positive aims toward the high-z end */
  tilt: number;
  /** probe pressure 0..1 */
  pressure: number;
  needle: null | { advance: number };
};

export const initialState = (site: SiteId): SonoState => {
  const cfg = SITE_BY_ID.get(site)!;
  return { site, scenario: 'normal', z: cfg.start, angle: 0, offset: targetX(cfg, cfg.start), tilt: 0, pressure: 0, needle: null };
};

const present = (x: Structure, z: number) => !x.span || (z >= x.span[0] && z <= x.span[1]);
export const structure = (site: Site, id: string) => site.structures.find((x) => x.id === id)!;
export const targetX = (site: Site, z: number) => at(structure(site, site.target).x, z);

export type Shape = { x: number; d: number; rx: number; rd: number; r: number; thrombus: 'none' | 'full' | 'partial' };

/** Position and squashed radii of a structure in the current state (breath 0..1 for low filling). */
export function shapeOf(site: Site, item: Structure, state: Pick<SonoState, 'scenario' | 'pressure'>, z: number, breath = 0): Shape {
  let x = at(item.x, z), d = at(item.d, z), r = at(item.r, z);
  const isTarget = item.id === site.target;
  const sc = state.scenario;
  let thrombus: Shape['thrombus'] = 'none';
  if (isTarget && (sc === 'dvt' || (sc === 'phlebitis' && item.type === 'vein'))) { thrombus = 'full'; r *= 1.15; }
  if (isTarget && (sc === 'partial' || sc === 'catheter-thrombus')) thrombus = 'partial';
  if (isTarget && sc === 'low-volume') r *= 0.78 - 0.3 * breath;
  if (sc === 'overlap' && isTarget) {
    const artery = site.structures.find((k) => k.type === 'artery' && k.id !== 'profunda')!;
    x = x + (at(artery.x, z) - x) * 0.82;
    d = Math.max(at(artery.d, z) - at(artery.r, z) - r * 0.85, r + 4);
  }
  let squash = 0;
  if (item.type === 'vein') squash = thrombus === 'full' ? 0.08 : thrombus === 'partial' ? 0.55 : 0.97;
  else if (item.type === 'artery') squash = 0.12;
  // nothing under bone can be compressed
  if (isShadowed(site, x, z, d)) squash = 0;
  const f = Math.max(0.03, 1 - squash * Math.min(1, state.pressure * (item.type === 'artery' ? 1 : 1.12)));
  // a strap muscle is wide and flat in cross-section
  const [wide, tall] = item.type === 'muscle' ? [2.3, 0.55] : [1, 1];
  return { x, d: d + (1 - f) * r * 0.15, rx: r * wide * (1 + 0.22 * (1 - f)), rd: r * tall * f, r, thrombus };
}

function isShadowed(site: Site, x: number, z: number, d: number) {
  return site.structures.some((b) => b.type === 'bone' && present(b, z) && Math.abs(x - at(b.x, z)) < at(b.r, z) * 0.95 && d > at(b.d, z));
}

export const visibleStructures = (site: Site, z: number) => site.structures.filter((x) => present(x, z));

/** Image coordinates (u across the screen, d deep) → anatomy point. */
export function planePoint(state: SonoState, u: number, d: number): { x: number; z: number } {
  const a = (state.angle * Math.PI) / 180;
  const fan = state.angle < 90 ? d * Math.tan((state.tilt * Math.PI) / 180) * Math.cos(a) : 0;
  return { x: state.offset + u * Math.cos(a), z: state.z + u * Math.sin(a) + fan };
}

/* ── Needle ─────────────────────────────────────────────── */
export const NEEDLE_ANGLE = 40;

export type NeedleGeometry = {
  x: number;
  entry: { z: number; d: number };
  tip: { z: number; d: number };
  /** distance along z from the short-axis plane; positive = the tip has passed it */
  pastPlane: number;
  status: 'short' | 'tenting' | 'lumen' | 'through' | 'artery' | 'nerve';
};

/** A needle fixed at the site's usual puncture level, advancing toward the heart; advance 1 = centre of the target. */
export function needleGeometry(site: Site, state: SonoState): NeedleGeometry | null {
  if (!state.needle) return null;
  const target = structure(site, site.target);
  const shape = shapeOf(site, target, { scenario: state.scenario, pressure: 0 }, site.start);
  const a = (NEEDLE_ANGLE * Math.PI) / 180;
  const reach = shape.d / Math.sin(a);
  // arterial cannulation at the wrist points up the arm (+z); venous punctures point with venous flow
  const dir = site.id === 'radial' ? 1 : site.flow;
  const entryZ = site.start - dir * Math.cos(a) * reach;
  const travel = reach * state.needle.advance;
  const tip = { z: entryZ + dir * Math.cos(a) * travel, d: Math.sin(a) * travel };
  const x = shape.x;
  let status: NeedleGeometry['status'] = 'short';
  const hit = (item: Structure) => {
    const k = shapeOf(site, item, { scenario: state.scenario, pressure: 0 }, tip.z);
    return { k, rho: Math.hypot((x - k.x) / k.rx, (tip.d - k.d) / k.rd) };
  };
  const t = hit(target);
  if (tip.d > t.k.d + t.k.rd) status = 'through';
  else if (t.rho < 1) status = 'lumen';
  else if (t.rho < 1.35) status = 'tenting';
  for (const item of visibleStructures(site, tip.z)) {
    if (item.id === site.target) continue;
    if ((item.type === 'artery' || item.type === 'nerve') && hit(item).rho < 1) status = item.type;
  }
  return { x, entry: { z: entryZ, d: 0 }, tip, pastPlane: (tip.z - state.z - tip.d * Math.tan((state.tilt * Math.PI) / 180)) * dir, status };
}

export const NEEDLE_STATUS: Record<NeedleGeometry['status'], string> = {
  short: 'Tip is superficial to the vessel.',
  tenting: 'Tip is indenting the near wall.',
  lumen: 'Tip is in the target lumen.',
  through: 'Tip has passed through the far (posterior) wall.',
  artery: 'Tip is in an artery.',
  nerve: 'Tip is in a nerve.',
};

/** What the operator can see of the needle in the current image. */
export function needleSighting(site: Site, state: SonoState): 'none' | 'tip' | 'shaft' | 'off-axis' {
  const n = needleGeometry(site, state);
  if (!n || !state.needle || state.needle.advance <= 0) return 'none';
  if (state.angle === 90) return Math.abs(state.offset - n.x) < 1.6 ? 'tip' : 'off-axis';
  if (state.angle === 0) {
    if (n.pastPlane < -1.2) return 'none';
    return n.pastPlane <= 1.2 ? 'tip' : 'shaft';
  }
  return n.pastPlane < -4 ? 'none' : Math.abs(n.pastPlane) < 2.5 ? 'tip' : 'shaft';
}

/* ── Tissue sampling ────────────────────────────────────── */
export type Sample = { kind: Tissue | 'lumen' | 'wall' | 'thrombus' | 'catheter' | 'needle' | 'soft' | 'skin' | 'aline'; item?: Structure; echo: number; radial?: number };

/** What lies at anatomy point (x, z, d). */
export function sample(site: Site, state: SonoState, x: number, z: number, d: number, breath = 0, needle = needleGeometry(site, state)): Sample {
  if (needle && needle.tip.d > 0) {
    const az = needle.tip.z - needle.entry.z, ad = needle.tip.d;
    const t = Math.max(0, Math.min(1, ((z - needle.entry.z) * az + d * ad) / (az * az + ad * ad)));
    if (Math.hypot(x - needle.x, z - (needle.entry.z + az * t), d - ad * t) < 0.75) return { kind: 'needle', echo: 1 };
  }
  if (d < 1.1) return { kind: 'skin', echo: 0.72 };
  let found: Sample | null = null;
  for (const item of site.structures) {
    if (!present(item, z)) continue;
    if (item.type === 'fascia') {
      const fd = at(item.d, z) + Math.sin(x * 0.19) * 0.7;
      if (!found && Math.abs(d - fd) < at(item.r, z)) found = { kind: 'fascia', item, echo: 0.74 };
      continue;
    }
    if (item.type === 'pleura') {
      const pd = at(item.d, z);
      if (Math.abs(d - pd) < 0.6) return { kind: 'pleura', item, echo: 0.95 };
      continue;
    }
    const k = shapeOf(site, item, state, z, breath);
    const rho = Math.hypot((x - k.x) / k.rx, (d - k.d) / Math.max(0.05, k.rd));
    if (item.type === 'bone') {
      // only the near cortex reflects; everything behind it is shadow
      if (rho < 1) return { kind: 'bone', item, echo: d < k.d && d - (k.d - k.rd * Math.sqrt(Math.max(0, 1 - ((x - k.x) / k.rx) ** 2))) < 1.3 ? 0.96 : 0.07 };
      continue;
    }
    if (item.type === 'vein' || item.type === 'artery') {
      const wall = item.type === 'artery' ? Math.max(0.3, k.r * 0.22) : state.scenario === 'phlebitis' && item.id === site.target ? 1 : Math.min(0.45, k.r * 0.16);
      const inCatheter = item.id === site.target && (state.scenario === 'catheter' || state.scenario === 'catheter-thrombus');
      if (inCatheter && rho < 1) {
        const cr = Math.min(k.r * 0.34, 1.3), cd = k.d + k.rd * 0.25, c = Math.hypot(x - k.x, d - cd);
        if (c < cr) return { kind: 'catheter', item, echo: c > cr * 0.55 ? 0.96 : 0.12 };
      }
      if (rho < 1) {
        const lower = (d - k.d) / k.rd;
        if (k.thrombus === 'full' || (k.thrombus === 'partial' && (state.scenario === 'catheter-thrombus' ? rho > 0.38 && lower > -0.35 : lower > 0.05 - 0.3 * Math.sin((x - k.x) * 0.9)))) return { kind: 'thrombus', item, echo: 0.36 };
        return { kind: 'lumen', item, echo: 0.035, radial: rho };
      }
      if (Math.hypot((x - k.x) / (k.rx + wall), (d - k.d) / (k.rd + wall)) < 1) return { kind: 'wall', item, echo: item.type === 'artery' ? 0.74 : 0.5 };
      continue;
    }
    if (rho < 1) {
      if (item.type === 'nerve') {
        const cell = Math.sin(x * 4.6) * Math.sin(d * 4.6 + x * 1.3);
        found = { kind: 'nerve', item, echo: rho > 0.82 ? 0.76 : cell > 0.25 ? 0.18 : 0.66 };
      } else if (item.type === 'tendon') found = { kind: 'tendon', item, echo: rho > 0.85 ? 0.62 : 0.56 + 0.2 * Math.sin(d * 9) };
      else if (item.type === 'gland') found = { kind: 'gland', item, echo: 0.5 };
      else if (item.type === 'muscle') found = { kind: 'muscle', item, echo: rho > 0.9 ? 0.6 : 0.2 };
    }
  }
  if (found) return found;
  const septa = Math.sin(d * 2.1 + Math.sin(x * 0.55) * 2.4 + Math.sin(x * 0.21 + d) * 1.7 + z * 0.02) > 0.9 && Math.sin(x * 0.83 + d * 1.9) > -0.35;
  if (d < site.muscleFrom) return { kind: 'soft', echo: 0.24 + (septa ? 0.2 : 0) + (state.scenario === 'phlebitis' && site.id === 'arm' && Math.abs(d - at(structure(site, site.target).d, z)) < 6 && Math.abs(x - at(structure(site, site.target).x, z)) < 8 ? 0.22 : 0) };
  // muscle: fine dots across the fibres, lines along them
  const lines = state.angle === 90
    ? (Math.sin(d * 3.3 + Math.sin(z * 0.08) * 1.5 + Math.sin(z * 0.31 + d * 0.7)) > 0.86 && Math.sin(z * 0.45 + d * 2.2) > -0.4 ? 0.26 : 0)
    : Math.sin(x * 2.3 + Math.sin(d * 1.3) * 2.2) * Math.sin(d * 2.9 + Math.sin(x * 0.9 + d * 0.4) * 2.1) > 0.7 ? 0.2 : 0;
  return { kind: 'muscle', echo: 0.19 + lines };
}

/* ── Doppler ────────────────────────────────────────────── */
/** Signed flow component toward the probe (-1..1); 0 when the beam crosses the vessel at a right angle. */
export function dopplerComponent(site: Site, state: SonoState, item: Structure): number {
  if (item.type !== 'vein' && item.type !== 'artery') return 0;
  const along = item.type === 'vein' ? site.flow : site.id === 'neck' ? 1 : -1;
  return -along * Math.sin((state.tilt * Math.PI) / 180);
}

export type FlowKind = 'artery' | 'peripheral-vein' | 'central-vein';

export function flowKind(site: Site, item: Structure): FlowKind {
  return item.type === 'artery' ? 'artery' : site.id === 'neck' || site.id === 'infraclav' ? 'central-vein' : 'peripheral-vein';
}

/** Relative velocity (0..1) at time t seconds; `squeezeAt` marks a distal augmentation manoeuvre. */
export function velocity(kind: FlowKind, t: number, opts: { squeezeAt?: number | null; proximalObstruction?: boolean; occluded?: boolean; breath?: number } = {}): number {
  if (opts.occluded) return 0;
  const beat = (t % 0.82) / 0.82;
  if (kind === 'artery') return beat < 0.12 ? 0.15 + 0.85 * Math.sin((beat / 0.12) * (Math.PI / 2)) : beat < 0.34 ? 1 - ((beat - 0.12) / 0.22) * 0.85 : beat < 0.46 ? 0.15 + 0.12 * Math.sin(((beat - 0.34) / 0.12) * Math.PI) : 0.14;
  const breath = Math.sin((t / 4) * 2 * Math.PI);
  let v: number;
  if (opts.proximalObstruction) v = 0.2; // flat, continuous: loss of phasicity
  else if (kind === 'central-vein') v = 0.34 + 0.16 * Math.sin(beat * 2 * Math.PI) + 0.1 * Math.sin(beat * 4 * Math.PI) + 0.14 * breath;
  else v = 0.24 + 0.17 * breath;
  const since = opts.squeezeAt === null || opts.squeezeAt === undefined ? -1 : t - opts.squeezeAt;
  if (since >= 0 && since < 1.4 && !opts.proximalObstruction) v += 0.62 * Math.sin((since / 1.4) * Math.PI);
  return Math.max(0, v);
}

/** Is flow absent in this structure right now? */
export function noFlow(site: Site, state: SonoState, item: Structure): boolean {
  const k = shapeOf(site, item, state, state.z);
  return k.thrombus === 'full' || (item.type === 'vein' && state.pressure > 0.75) || isShadowed(site, k.x, state.z, k.d);
}

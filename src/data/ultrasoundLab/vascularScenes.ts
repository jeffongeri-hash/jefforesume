// Analytic anatomy for the vascular access windows. Frame: skin at y = 0, depth = -y, cm. x and z lie on the skin.
import { capsule, ellipsoid, expand, intersect, roundBox, sphere, squashY, subtract, tube, union, add, mul, norm, sub, len, type Sdf, type Vec3 } from './sdf';
import type { DeviceStage, SceneModel, Structure, ViewId } from './types';

export type VascularView = Extract<ViewId, 'piv' | 'ij' | 'subclavian' | 'femoral'>;

export interface NeedlePlan {
  entry: Vec3;
  /** Unit direction of travel. */
  dir: Vec3;
  /** Needle length (cm) at which the tip sits in the centre of the target vein, uncompressed. */
  lumen: number;
  max: number;
  /** Unit horizontal direction of needle travel on the skin (long-axis probe orientation). */
  along: Vec3;
  /** Centreline the guidewire / catheter follows from the puncture toward the central veins. */
  wirePath: Vec3[];
}

const plan = (entry: Vec3, target: Vec3, beyond: Vec3[]): NeedlePlan => {
  const d = sub(target, entry);
  return { entry, dir: norm(d), lumen: len(d), max: len(d) + 1.0, along: norm([d[0], 0, d[2]]), wirePath: [target, ...beyond] };
};

export const NEEDLE_PLANS: Record<VascularView, NeedlePlan> = {
  piv: plan([0.96, 0, -1.5], [0.95, -1.02, 0], [[1.05, -1.05, 3.5], [1.2, -1.15, 7]]),
  ij: plan([-0.5, 0, 1.6], [-0.5, -1.9, 0], [[-0.45, -2.1, -3.5], [-0.4, -2.3, -7.5]]),
  subclavian: plan([-4.6, 0, -1.35], [-2, -2.69, -0.1], [[-0.5, -2.5, 0.8], [2, -2.3, 1.9], [4.8, -2.5, 2.7]]),
  femoral: plan([0.6, 0, -2.6], [0.6, -2.53, 0], [[0.5, -2.7, 3], [0.3, -3.4, 6]]),
};
export const NEEDLE_STEP = 0.2;
export const NEEDLE_START = 0.4;

const S = (id: string, name: string, tissue: Structure['tissue'], color: string, opacity: number, role: Structure['role'], sdf: Sdf, key: string, note: string, cell?: number): Structure =>
  ({ id, name, tissue, color, opacity, role, sdf, key, note, cell });
const slab = (y0: number, y1: number, hx = 5, hz = 7.5) => roundBox([0, (y0 + y1) / 2, 0], [hx, (y0 - y1) / 2, hz], 0.04);
const off = (pts: Vec3[], d: Vec3) => pts.map((p) => add(p, d));
const vfac = (c: number) => 1 - 0.9 * c;       // veins flatten almost completely
const afac = (c: number) => 1 - 0.12 * c;      // arteries resist the same pressure
const bounds = { min: [-5.2, -7.2, -7.8] as Vec3, max: [5.2, 0.2, 7.8] as Vec3 };

function devices(view: VascularView, needleLen: number, stage: DeviceStage): Structure[] {
  const p = NEEDLE_PLANS[view], out: Structure[] = [];
  if (stage === 'anatomy') return out;
  const L = stage === 'needle' ? needleLen : p.lumen;
  if (stage === 'wire') out.push(S('guidewire', 'Guidewire', 'metal', '#dfe6ea', 1, 'device', tube(p.wirePath, 0.07), `${view}-wire`, 'A wire seen inside the target vein in two planes, before dilation, confirms the vessel locally. It does not show where the tip of the wire or catheter ends.', 0.07));
  if (stage === 'catheter') out.push(S('catheter', 'Catheter', 'catheter', '#f3efe2', 1, 'device', tube([p.entry, ...p.wirePath], 0.15), `${view}-catheter`, 'Double-walled echo in the vein lumen. Final tip position and complications are assessed after placement per local protocol — not from this window.', 0.09));
  if (stage !== 'catheter') out.unshift(S('needle', 'Needle', 'metal', '#f4f7f9', 1, 'device', capsule(p.entry, add(p.entry, mul(p.dir, Math.max(L, 0.05))), 0.085), `${view}-needle-${L.toFixed(2)}`, 'Only the part of the needle inside the thin beam is seen. A dot in short axis may be shaft or tip; the tip is the dot that vanishes when the probe moves just beyond it.', 0.06));
  return out;
}

/** Medial upper arm: basilic vein, brachial artery with paired veins, median nerve. x medial (+), z proximal (+). */
export function pivScene(compression: number, needleLen: number, stage: DeviceStage): SceneModel {
  const vf = vfac(compression), af = afac(compression), ck = compression.toFixed(2);
  const basilicPts: Vec3[] = [[1.15, -1.0, -7.6], [1.0, -1.0, -3], [0.95, -1.02, 0], [1.05, -1.05, 3.5], [1.2, -1.15, 7.6]];
  const artPts: Vec3[] = [[-0.1, -1.75, -7.6], [0.05, -1.72, 0], [0.15, -1.7, 7.6]];
  const st: Structure[] = [
    ...devices('piv', needleLen, stage === 'needle' ? 'needle' : 'anatomy'),
    S('target-vein', 'Basilic vein', 'vein', '#3d63c7', 0.9, 'target', squashY(tube(basilicPts, 0.33), -1.02, vf), `piv-basilic-${ck}`, 'Thin-walled and easily compressed, running alone and medial, away from the artery and nerve. Trace it proximally in both planes before committing.', 0.07),
    S('artery', 'Brachial artery', 'artery', '#c8423f', 0.95, 'hazard', squashY(tube(artPts, 0.22), -1.72, af), `piv-artery-${ck}`, 'Round, thicker-walled, pulsatile and resistant to light pressure. Compression alone does not identify a vessel: a thrombosed vein will not collapse and a hypotensive artery may.', 0.06),
    S('brachial-veins', 'Brachial veins (paired)', 'vein', '#5676d0', 0.9, 'hazard', squashY(union(tube(off(artPts, [-0.43, 0.03, 0]), 0.14), tube(off(artPts, [0.44, 0.02, 0]), 0.15)), -1.72, vf), `piv-bv-${ck}`, 'Deep veins hugging the artery and nerve. Cannulating them risks arterial puncture and nerve injury; prefer the basilic.', 0.06),
    S('nerve', 'Median nerve', 'nerve', '#e6cf5c', 1, 'hazard', tube(off(artPts, [-0.1, 0.38, 0]), 0.16), 'piv-nerve', 'Honeycomb (fascicular) echotexture adjacent to the artery. It does not compress and does not pulsate.', 0.06),
    S('fascia', 'Deep (brachial) fascia', 'fascia', '#ead9c2', 0.35, 'landmark', slab(-0.66, -0.72), 'piv-fascia', 'Bright line separating subcutaneous fat from the neurovascular and muscle compartment.', 0.05),
    S('humerus', 'Humerus', 'bone', '#e6dcc3', 1, 'landmark', capsule([-1.3, -3.9, -7.6], [-1.2, -3.9, 7.6], 1.0), 'piv-humerus', 'Bright cortex with shadow deep in the field — a depth reference.'),
    S('biceps', 'Biceps / brachialis', 'muscle', '#b3645a', 0.45, 'landmark', intersect(ellipsoid([-2.2, -2.3, 0], [2.6, 1.5, 9]), slab(-0.72, -5.2)), 'piv-biceps', 'Striated muscle lateral to the neurovascular bundle.'),
    S('triceps', 'Triceps', 'muscle', '#a35b55', 0.45, 'landmark', intersect(ellipsoid([2.2, -3.6, 0], [2.7, 1.9, 9]), slab(-0.72, -6)), 'piv-triceps', 'Posterior compartment, deep to the basilic vein.'),
    S('fat', 'Subcutaneous fat', 'fat', '#d8c68f', 0.22, 'landmark', slab(-0.14, -0.66), 'piv-fat', 'Hypoechoic with fine septa. Depth to the vein changes with probe pressure.'),
    S('skin', 'Skin', 'skin', '#e2b8a2', 0.3, 'landmark', slab(0, -0.14), 'piv-skin', 'Use sterile gel and a probe cover per local policy.'),
  ];
  return { bounds, structures: st, focus: [0.6, -1.4, 0] };
}

export function centralScene(view: Exclude<VascularView, 'piv'>, compression: number, overlap: number, needleLen: number, stage: DeviceStage): SceneModel {
  const vf = vfac(compression), af = afac(compression), ck = `${compression.toFixed(2)}`;
  const dev = devices(view, needleLen, stage);
  const skin = [
    S('fat', 'Subcutaneous tissue', 'fat', '#d8c68f', 0.22, 'landmark', slab(-0.14, -0.45), `${view}-fat`, 'Near-field layer. Keep the footprint perpendicular to the skin so depth on screen is true depth.'),
    S('skin', 'Skin', 'skin', '#e2b8a2', 0.3, 'landmark', slab(0, -0.14), `${view}-skin`, 'Full sterile barriers, sterile probe cover and sterile gel for the procedure.'),
  ];
  if (view === 'ij') {
    const ax = 0.75 - 1.05 * overlap, ok = overlap.toFixed(2);
    const ijv: Vec3[] = [[-0.5, -1.6, 7.6], [-0.5, -1.9, 0], [-0.4, -2.3, -7.6]];
    const car: Vec3[] = [[ax + 0.1, -2.75, 7.6], [ax, -2.85, 0], [ax + 0.05, -3.05, -7.6]];
    const tp = union(...[-6, -3.6, -1.2, 1.2, 3.6, 6].map((z) => sphere([-0.9, -4.5, z], 0.55)));
    return { bounds, focus: [0, -2, 0], structures: [
      ...dev,
      S('target-vein', 'Internal jugular vein', 'vein', '#3d63c7', 0.9, 'target', squashY(tube(ijv, 0.62), -1.9, vf), `ij-vein-${ck}`, 'Oval, thin-walled, compressible, enlarges with Valsalva or head-down tilt. Usually anterolateral to the carotid — but the relationship varies.', 0.1),
      S('artery', 'Common carotid artery', 'artery', '#c8423f', 0.95, 'hazard', squashY(tube(car, 0.38), -2.85, af), `ij-carotid-${ok}-${ck}`, 'Round, thick-walled, pulsatile. With head rotation the vein can lie directly over the artery, so a posterior-wall pass reaches the carotid.', 0.08),
      S('nerve', 'Vagus nerve', 'nerve', '#e6cf5c', 1, 'hazard', tube(off(car, [-0.42, 0.42, 0]), 0.11), `ij-vagus-${ok}`, 'Small fascicular dot in the carotid sheath between and posterior to the vessels.', 0.05),
      S('scm', 'Sternocleidomastoid', 'muscle', '#b3645a', 0.45, 'landmark', intersect(ellipsoid([-0.4, -0.85, 0], [2.4, 0.4, 9]), slab(-0.45, -1.3)), 'ij-scm', 'Strap of muscle superficial to the carotid sheath; the vein lies deep to it between its two heads low in the neck.'),
      S('thyroid', 'Thyroid lobe', 'soft', '#c58a6b', 0.8, 'landmark', ellipsoid([2.3, -1.95, -1.5], [0.9, 0.85, 2.3]), 'ij-thyroid', 'Homogeneous gland medial to the carotid.'),
      S('trachea', 'Trachea (air)', 'gas', '#c9caa6', 0.5, 'landmark', capsule([3.9, -2.4, -7.6], [3.9, -2.3, 7.6], 0.95), 'ij-trachea', 'Midline air column with shadowing: the medial limit of the field.'),
      S('pleura', 'Lung apex / pleura', 'lung', '#9db3c6', 0.6, 'hazard', ellipsoid([-0.6, -4.9, -7.9], [3.3, 2.3, 3.4]), 'ij-pleura', 'The pleural dome rises above the clavicle. Low, deep or caudally directed passes risk pneumothorax.'),
      S('clavicle', 'Clavicle', 'bone', '#e6dcc3', 1, 'landmark', capsule([-5, -0.85, -6.6], [4.5, -0.8, -6.0], 0.55), 'ij-clavicle', 'Caudal bony limit of the window.'),
      S('prevertebral', 'Scalene / prevertebral muscles', 'muscle', '#a35b55', 0.4, 'landmark', ellipsoid([-0.5, -3.75, 0], [2.7, 0.5, 9]), 'ij-scalene', 'Deep muscular floor posterior to the carotid sheath.'),
      S('spine', 'Cervical transverse processes', 'bone', '#e6dcc3', 1, 'landmark', union(tp, capsule([1.5, -5.2, -7.6], [1.5, -5.2, 7.6], 1.3)), 'ij-spine', 'Deep bony shadows — a depth reference, well beyond the target.'),
      ...skin,
    ] };
  }
  if (view === 'subclavian') {
    const v: Vec3[] = [[-5.2, -3.0, -1.7], [-2.5, -2.75, -0.4], [-0.5, -2.5, 0.8], [2, -2.3, 1.9], [5.2, -2.5, 2.8]];
    const a = off(v, [0, -0.5, 1.05]);
    const lateral = (f: Sdf): Sdf => (p) => Math.max(f(p), p[0] - 0.4);
    return { bounds, focus: [-0.5, -2.2, 0.5], structures: [
      ...dev,
      S('target-vein', 'Axillary → subclavian vein', 'vein', '#3d63c7', 0.9, 'target', squashY(tube(v, [0.5, 0.55, 0.6, 0.65, 0.65]), -2.6, 1 - 0.55 * compression), `sc-vein-${ck}`, 'The axillary vein becomes the subclavian at the lateral border of the first rib and disappears under the clavicle. It is harder to compress here, so compressibility is a weaker check.', 0.1),
      S('artery', 'Axillary / subclavian artery', 'artery', '#c8423f', 0.95, 'hazard', tube(a, 0.4), 'sc-artery', 'Cephalad and posterior to the vein, pulsatile. Colour or pulsed Doppler helps distinguish them when anatomy is ambiguous.', 0.08),
      S('nerve', 'Brachial plexus cords', 'nerve', '#e6cf5c', 1, 'hazard', lateral(union(tube(off(a, [0, 0.5, 0.45]), 0.13), tube(off(a, [0, -0.5, 0.35]), 0.13), tube(off(a, [0, 0, 0.62]), 0.13))), 'sc-plexus', 'Cords cluster around the artery laterally. A lateral, cephalad needle path endangers them.', 0.06),
      S('cephalic', 'Cephalic vein', 'vein', '#5676d0', 0.9, 'landmark', tube([[-4.6, -0.9, 1.2], [-2.6, -1.7, 1.0], [-1.4, -2.35, 0.55]], 0.2), 'sc-cephalic', 'Superficial tributary joining the axillary vein through the clavipectoral fascia.', 0.07),
      S('clavicle', 'Clavicle', 'bone', '#e6dcc3', 1, 'landmark', capsule([-5.2, -0.9, 3.5], [5.2, -0.75, 2.2], 0.62), 'sc-clavicle', 'Its shadow hides the true subclavian segment — which is why the infraclavicular axillary vein is the ultrasound-guided target.'),
      S('first-rib', 'First rib', 'bone', '#e6dcc3', 1, 'landmark', capsule([0.9, -3.8, -0.9], [5.2, -3.4, 3.5], 0.6), 'sc-rib', 'Bony backstop beneath the vein medially. Lateral to it, only pleura lies deep to the vessels.'),
      S('pleura', 'Pleura / lung', 'lung', '#9db3c6', 0.6, 'hazard', ellipsoid([1.5, -6.6, 0], [6.8, 2.3, 8.2]), 'sc-pleura', 'Bright sliding line deep to the vessels. A needle tip that is not seen may be heading here.'),
      S('pec-minor', 'Pectoralis minor', 'muscle', '#a35b55', 0.45, 'landmark', ellipsoid([-2.9, -1.95, -2.6], [2.1, 0.33, 3.6]), 'sc-pecminor', 'Crosses the second part of the axillary vessels laterally.'),
      S('pec-major', 'Pectoralis major', 'muscle', '#b3645a', 0.4, 'landmark', roundBox([0, -1.0, -2.7], [5.1, 0.5, 5], 0.2), 'sc-pecmajor', 'Thick superficial muscle the needle traverses.'),
      ...skin,
    ] };
  }
  const fv: Vec3[] = [[0.75, -3.5, -7.6], [0.65, -2.95, -4], [0.6, -2.55, -1], [0.6, -2.5, 1], [0.5, -2.7, 3], [0.3, -3.4, 6.2], [0.2, -3.9, 7.6]];
  const fa: Vec3[] = [[0.55, -2.5, -7.6], [0.2, -2.4, -4], [-0.45, -2.3, -1], [-0.5, -2.3, 1], [-0.55, -2.5, 3], [-0.6, -3.2, 6.2], [-0.6, -3.7, 7.6]];
  return { bounds, focus: [0, -2.3, 0], structures: [
    ...dev,
    S('target-vein', 'Common femoral vein', 'vein', '#3d63c7', 0.9, 'target', squashY(tube(fv, 0.55), -2.6, vf), `fem-vein-${ck}`, 'Medial to the artery just below the inguinal ligament. Distally the artery rolls over the vein, so the safest window is proximal — but always below the ligament.', 0.09),
    S('artery', 'Common / superficial femoral artery', 'artery', '#c8423f', 0.95, 'hazard', squashY(tube(fa, 0.42), -2.4, af), `fem-artery-${ck}`, 'Lateral to the vein proximally. Slide caudally and watch it move anterior to the vein: overlap increases with distance from the ligament and with hip position.', 0.08),
    S('profunda', 'Profunda femoris artery', 'artery', '#d0605c', 0.95, 'hazard', tube([[-0.45, -2.35, -1.3], [-0.9, -3.15, -3.6], [-1.3, -3.9, -7.6]], 0.3), 'fem-profunda', 'Posterolateral branch. Seeing two arteries means the probe is distal to the bifurcation.', 0.08),
    S('saphenous', 'Great saphenous vein', 'vein', '#5676d0', 0.9, 'landmark', squashY(tube([[2.4, -0.9, -5.5], [1.7, -1.3, -2.2], [1.05, -1.9, -0.7], [0.72, -2.2, -0.2]], 0.22), -1.5, vf), `fem-gsv-${ck}`, 'Joins the common femoral vein anteromedially ("Mickey Mouse" view with the artery).', 0.07),
    S('nerve', 'Femoral nerve', 'nerve', '#e6cf5c', 1, 'hazard', tube([[-1.75, -2.2, -7.6], [-1.65, -2.1, 0], [-1.6, -2.3, 5]], 0.2), 'fem-nerve', 'Lateral to the artery beneath the fascia iliaca: nerve, artery, vein from lateral to medial.', 0.07),
    S('ligament', 'Inguinal ligament', 'fascia', '#ead9c2', 0.9, 'landmark', capsule([-5.2, -1.0, 3.5], [5.2, -1.35, 2.2], 0.26), 'fem-ligament', 'Puncture below it. Above the ligament the vessel is the external iliac and bleeding is retroperitoneal and non-compressible.', 0.09),
    S('bowel', 'Peritoneum / bowel', 'gas', '#c9caa6', 0.5, 'hazard', ellipsoid([0, -1.75, 6.3], [4.2, 0.95, 1.5]), 'fem-bowel', 'Lies above the inguinal ligament — another reason not to puncture high.'),
    S('femoral-head', 'Femoral head', 'bone', '#e6dcc3', 1, 'landmark', sphere([-0.6, -5.6, 1.2], 2.3), 'fem-head', 'Curved bright cortex deep to the vessels: the level where they can be compressed against bone.'),
    S('iliopsoas', 'Iliopsoas', 'muscle', '#a35b55', 0.45, 'landmark', intersect(ellipsoid([-2.7, -3.7, 0], [1.9, 1.15, 9]), slab(-0.45, -7)), 'fem-iliopsoas', 'Lateral muscular floor of the femoral triangle beneath the nerve.'),
    S('pectineus', 'Pectineus', 'muscle', '#b3645a', 0.45, 'landmark', intersect(ellipsoid([2.5, -3.8, -1], [1.7, 1.0, 7]), slab(-0.45, -7)), 'fem-pectineus', 'Medial muscular floor beneath the vein.'),
    ...skin,
  ] };
}

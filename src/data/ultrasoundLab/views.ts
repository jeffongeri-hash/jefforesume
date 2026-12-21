// Pure registry and state logic for the 3D Ultrasound Lab: modules, windows, probe pose, scene building and teaching text.
import { add, boundsOf, clamp, cross, dot, mul, norm, rotate, sub, type Box, type Vec3 } from './sdf';
import { flankScene, lungScene, pelvisScene, subxiphoidScene } from './fastScenes';
import { centralScene, NEEDLE_PLANS, NEEDLE_START, pivScene, type VascularView } from './vascularScenes';
import type { AxisMode, DeviceStage, Footprint, LabState, ModuleId, ProbePose, SceneModel, Structure, ViewId } from './types';

export const LAB_PATH = '/ultrasound-lab';
export const POCUS_ATLAS_PATH = '/blog/pocus-atlas';
export const DISCLAIMER = 'Simulated schematic generated from a simplified geometric model — not patient data, not a diagnostic tool and not procedural certification. For supervised education only.';

export const REFERENCES = [
  { label: 'ACEP Sonoguide — FAST', url: 'https://www.acep.org/sonoguide/basic/fast' },
  { label: 'ACEP Sonoguide — Ultrasound-guided vascular access', url: 'https://www.acep.org/sonoguide/procedures/vascular-access' },
  { label: 'Saugel et al. Ultrasound-guided central venous catheter placement: a structured review (Crit Care 2017, PMC5572160)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5572160/' },
] as const;

export type ControlId = 'sweep' | 'tilt' | 'axis' | 'finding' | 'compression' | 'overlap' | 'needle' | 'stage';

export interface ViewSpec {
  id: ViewId;
  module: ModuleId;
  label: string;
  probe: { name: string; footprint: Footprint; fov: number; width: number; depth: number };
  origin: Vec3;
  beam: Vec3;
  lat: Vec3;
  /** Marker / screen-left convention shown on both views. */
  screenLeft: string;
  orientation: string;
  sweep: { dir: Vec3; range: number; label: string; lo: string; hi: string };
  tilt: { deg: number; label: string; lo: string; hi: string };
  /** Second probe axis (long axis / in-plane) for vascular windows. */
  axisB?: { origin: Vec3; lat: Vec3; sweep: ViewSpec['sweep']; screenLeft: string; tilt: { label: string; lo: string; hi: string } };
  axisLabels?: [string, string];
  controls: ControlId[];
  finding?: { normal: string; abnormal: string };
  stages?: DeviceStage[];
  acquisition: string[];
  find: string[];
  pitfalls: string[];
}

const deg = (d: number) => (d * Math.PI) / 180;
const CURVI = { name: 'Curvilinear (abdominal preset)', footprint: 'curvilinear' as const, fov: deg(66), width: 0, depth: 17 };
const flankText = {
  orientation: 'Coronal, marker cephalad (ED abdominal convention)',
  screenLeft: 'Cephalad',
};

function vascular(id: VascularView, label: string, depth: number, shortLat: Vec3, shortLeft: string, extra: Pick<ViewSpec, 'controls' | 'stages' | 'acquisition' | 'find' | 'pitfalls'> & { module: ModuleId }): ViewSpec {
  const p = NEEDLE_PLANS[id], target = add(p.entry, mul(p.dir, p.lumen));
  const perp = norm(cross(p.along, [0, 1, 0]));
  const mid: Vec3 = [(p.entry[0] + target[0]) / 2, 0, (p.entry[2] + target[2]) / 2];
  const ahead = dot(cross(norm(shortLat), [0, -1, 0]), p.along) > 0;   // direction the beam moves for positive fan
  return {
    id, label, module: extra.module,
    probe: { name: 'High-frequency linear', footprint: 'linear', fov: 0, width: 4.4, depth },
    origin: [target[0], 0, target[2]], beam: [0, -1, 0], lat: shortLat,
    screenLeft: shortLeft, orientation: 'Transverse to the vessel — short axis, needle out-of-plane',
    sweep: { dir: p.along, range: 3.2, label: 'Slide along the vessel', lo: 'Toward needle entry', hi: 'Ahead of the needle' },
    tilt: { deg: 18, label: 'Fan along the vessel', lo: ahead ? 'Toward needle entry' : 'Ahead of the needle', hi: ahead ? 'Ahead of the needle' : 'Toward needle entry' },
    axisB: { origin: mid, lat: p.along, screenLeft: 'Needle entry side', tilt: { label: 'Fan across the vessel', lo: 'Off-plane', hi: 'Off-plane' }, sweep: { dir: perp, range: 1.1, label: 'Slide across the vessel', lo: 'Off-plane', hi: 'Off-plane' } },
    axisLabels: ['Short axis · out-of-plane', 'Long axis · in-plane'],
    controls: extra.controls, stages: extra.stages, acquisition: extra.acquisition, find: extra.find, pitfalls: extra.pitfalls,
  };
}

const CENTRAL_COMMON = [
  'Full sterile barriers, sterile probe cover and gel; pre-scan before prepping to confirm a patent, adequately sized vein and its relation to the artery.',
  'Track the needle tip in real time. If the tip is not seen, stop advancing and find it.',
  'Confirm the guidewire inside the target vein in two planes before dilating. If uncertain, stop and reassess.',
  'After placement, assess catheter tip position and complications per local protocol. Seeing the wire here does not confirm where the tip ends.',
];

export const VIEWS: ViewSpec[] = [
  {
    id: 'ruq', module: 'fast', label: 'RUQ', probe: CURVI, origin: [-14.02, -1.8, 0.5], beam: norm([1, -0.12, 0]), lat: [0, 0, -1], ...flankText,
    sweep: { dir: [0, 0, 1], range: 5, label: 'Slide caudal ↔ cephalad', lo: 'Caudal liver tip', hi: 'Diaphragm' },
    tilt: { deg: 24, label: 'Fan anterior ↔ posterior', lo: 'Anterior', hi: 'Posterior' },
    controls: ['sweep', 'tilt', 'finding'], finding: { normal: 'No free fluid', abnormal: 'Free fluid' },
    acquisition: ['Right mid-to-posterior axillary line, about the 8th–11th interspaces, marker cephalad.', 'Fan anterior to posterior through the whole kidney, then slide caudally until the liver tip is on screen.', 'Slide cephalad to see the diaphragm and the pleural base.'],
    find: ["Morison's pouch: the liver–kidney interface should be a single bright line.", 'Caudal tip of the liver and the right paracolic gutter — fluid often appears here first.', 'Free fluid is anechoic, angular, and tracks between organs.'],
    pitfalls: ['Perinephric fat, the IVC, gallbladder and duodenal fluid mimic fluid: confirm in two planes.', 'Rib shadows hide the interface — rotate the probe along the interspace.', 'Stopping before the caudal tip misses small volumes.'],
  },
  {
    id: 'luq', module: 'fast', label: 'LUQ', probe: CURVI, origin: [14.02, -3.2, 2.1], beam: norm([-1, -0.04, 0]), lat: [0, 0, -1], ...flankText,
    sweep: { dir: [0, 0, 1], range: 5, label: 'Slide caudal ↔ cephalad', lo: 'Lower pole', hi: 'Subphrenic space' },
    tilt: { deg: 24, label: 'Fan posterior ↔ anterior', lo: 'Posterior', hi: 'Anterior' },
    controls: ['sweep', 'tilt', 'finding'], finding: { normal: 'No free fluid', abnormal: 'Free fluid' },
    acquisition: ['Left posterior axillary line, higher and more posterior than the right — knuckles on the bed.', 'Marker cephalad; fan through the spleen and kidney.', 'Slide cephalad until the spleen–diaphragm interface fills the screen.'],
    find: ['Subphrenic and perisplenic space: fluid collects between spleen and diaphragm first.', 'Splenic tip and the splenorenal interface.', 'Left pleural base above the diaphragm.'],
    pitfalls: ['Stomach contents and gas anteriorly — move posterior.', 'The window is smaller than the liver window; the splenorenal recess alone is not enough.', 'Perinephric fat and the splenic hilum vessels are not free fluid.'],
  },
  {
    id: 'pelvis-sag', module: 'fast', label: 'Pelvis · sagittal', probe: { ...CURVI, depth: 15 }, origin: [0, 8.04, 2.5], beam: norm([0, -1, -0.24]), lat: [0, 0, -1],
    screenLeft: 'Cephalad', orientation: 'Longitudinal (sagittal), marker cephalad',
    sweep: { dir: [1, 0, 0], range: 3.6, label: 'Slide right ↔ left', lo: 'Patient right', hi: 'Patient left' },
    tilt: { deg: 20, label: 'Fan left ↔ right', lo: 'Patient left', hi: 'Patient right' },
    controls: ['sweep', 'tilt', 'finding'], finding: { normal: 'No free fluid', abnormal: 'Free fluid' },
    acquisition: ['Probe just cephalad to the pubic symphysis in the midline, marker cephalad, angled into the pelvis.', 'Sweep side to side through the entire bladder.', 'Scan before the bladder is emptied when possible.'],
    find: ['Bladder: anechoic urine enclosed by a continuous wall.', 'Free fluid posterior and cephalad to the bladder (rectovesical pouch; behind the uterus in the pouch of Douglas).', 'Fluid between bowel loops above the dome.'],
    pitfalls: ['Posterior acoustic enhancement hides small collections — reduce far gain.', 'An empty bladder removes the window.', 'Seminal vesicles, a uterus or an ovarian cyst seen in one plane only.'],
  },
  {
    id: 'pelvis-trans', module: 'fast', label: 'Pelvis · transverse', probe: { ...CURVI, depth: 15 }, origin: [0, 8.04, 3.0], beam: norm([0, -1, -0.1]), lat: [1, 0, 0],
    screenLeft: 'Patient right', orientation: 'Transverse, marker to patient right',
    sweep: { dir: [0, 0, 1], range: 2.2, label: 'Slide caudal ↔ cephalad', lo: 'Caudal', hi: 'Cephalad' },
    tilt: { deg: 28, label: 'Fan cephalad ↔ caudal', lo: 'Dome', hi: 'Bladder base' },
    controls: ['sweep', 'tilt', 'finding'], finding: { normal: 'No free fluid', abnormal: 'Free fluid' },
    acquisition: ['Rotate 90° from the sagittal view so the marker points to the patient’s right.', 'Fan from the bladder base to the dome.', 'Use this plane to confirm anything seen in the sagittal plane.'],
    find: ['Rounded-rectangular bladder with symmetric walls.', 'Fluid posterior and lateral to the bladder, outside the wall.', 'Rectum posteriorly with gas shadow.'],
    pitfalls: ['Urine is intraluminal: it has a wall on every side in both planes.', 'Bowel gas cephalad to the dome scatters the beam.', 'Side-lobe artifact inside the bladder is not debris or clot.'],
  },
  {
    id: 'subxiphoid', module: 'fast', label: 'Subxiphoid cardiac', probe: { name: 'Phased array or curvilinear', footprint: 'phased', fov: deg(84), width: 0, depth: 19 },
    origin: [0.3, 7.52, -3.6], beam: norm(sub([2.2, 2.6, 5.4], [0.3, 7.52, -3.6])), lat: [1, 0, 0],
    screenLeft: 'Patient right', orientation: 'Marker to patient right (abdominal preset), aimed at the left shoulder',
    sweep: { dir: [1, 0, 0], range: 2.6, label: 'Slide right ↔ left', lo: 'Patient right', hi: 'Patient left' },
    tilt: { deg: 16, label: 'Flatten ↔ steepen', lo: 'Flatter', hi: 'Steeper' },
    controls: ['sweep', 'tilt', 'finding'], finding: { normal: 'No effusion', abnormal: 'Pericardial effusion' },
    acquisition: ['Probe below the xiphoid, almost flat on the abdomen, overhand grip, aimed toward the left shoulder.', 'Use the liver as the window; slide slightly to the patient’s right if gas intervenes.', 'Increase depth until the posterior pericardium is seen.'],
    find: ['Four chambers: RV nearest the probe, LV deeper and to screen right.', 'Pericardium as a single bright line around the heart.', 'Effusion: anechoic stripe between heart and pericardium, first between liver and RV.'],
    pitfalls: ['An effusion is not tamponade. Tamponade is clinical and haemodynamic.', 'An isolated anterior stripe is usually epicardial fat.', 'Too steep an angle hits the xiphoid; too shallow a depth cuts off the posterior pericardium.'],
  },
  ...(['right', 'left'] as const).map((side): ViewSpec => ({
    id: `pleural-${side}`, module: 'fast', label: `Pleural base · ${side}`, probe: CURVI,
    origin: side === 'right' ? [-14.02, -1.8, 4.4] : [14.02, -3.2, 4.7], beam: norm(side === 'right' ? [1, -0.12, 0] : [-1, -0.04, 0]), lat: [0, 0, -1], ...flankText,
    sweep: { dir: [0, 0, 1], range: 2.6, label: 'Slide caudal ↔ cephalad', lo: 'Below diaphragm', hi: 'Above diaphragm' },
    tilt: side === 'right' ? { deg: 22, label: 'Fan anterior ↔ posterior', lo: 'Anterior', hi: 'Posterior' } : { deg: 22, label: 'Fan posterior ↔ anterior', lo: 'Posterior', hi: 'Anterior' },
    controls: ['sweep', 'tilt', 'finding'], finding: { normal: 'No pleural fluid', abnormal: 'Pleural fluid' },
    acquisition: [`From the ${side === 'right' ? 'RUQ' : 'LUQ'} view, slide one or two interspaces cephalad, marker cephalad.`, 'Centre the diaphragm on screen.', 'Fan posteriorly: supine fluid layers posteriorly.'],
    find: ['Diaphragm first: pleural fluid lies above it, peritoneal fluid below it.', 'Normal: lung curtain and loss of the spine above the diaphragm.', 'Fluid: anechoic space above the diaphragm with the spine visible through it (spine sign).'],
    pitfalls: ['Calling sub-diaphragmatic fluid a haemothorax (or the reverse) without identifying the diaphragm.', 'Small supine effusions can be missed.', 'Mirror-image artifact of liver or spleen above the diaphragm is normal.'],
  })),
  ...(['right', 'left'] as const).map((side): ViewSpec => ({
    id: `lung-${side}`, module: 'fast', label: `Anterior lung · ${side}`, probe: { name: 'Linear (or curvilinear, shallow)', footprint: 'linear', fov: 0, width: 4.6, depth: 7 },
    origin: [0, 0, 0], beam: [0, -1, 0], lat: [0, 0, -1],
    screenLeft: 'Cephalad', orientation: 'Longitudinal, marker cephalad, mid-clavicular line',
    sweep: { dir: [0, 0, 1], range: 2.2, label: 'Slide caudal ↔ cephalad', lo: 'Onto lower rib', hi: 'Onto upper rib' },
    tilt: side === 'right' ? { deg: 14, label: 'Fan medial ↔ lateral', lo: 'Medial', hi: 'Lateral' } : { deg: 14, label: 'Fan lateral ↔ medial', lo: 'Lateral', hi: 'Medial' },
    controls: ['sweep', 'tilt', 'finding'], finding: { normal: 'Sliding present', abnormal: 'Sliding absent' },
    acquisition: [`${side === 'right' ? 'Right' : 'Left'} anterior chest, 2nd–3rd interspace, mid-clavicular line — the least dependent point when supine.`, 'Marker cephalad, perpendicular to the ribs, shallow depth.', 'Hold still and watch the pleural line through several breaths; scan more than one interspace.'],
    find: ['Two rib shadows with the bright pleural line between them.', 'Sliding: a shimmering to-and-fro at the pleural line with breathing.', 'A-lines: equally spaced horizontal reverberations of the pleural line.'],
    pitfalls: ['Absent sliding is nonspecific: apnoea, main-stem intubation, adhesions, bullae, consolidation.', side === 'left' ? 'On the left, cardiac motion transmits a lung pulse — which means the pleural layers are in contact.' : 'A single anterior interspace does not exclude a small or loculated pneumothorax.', 'Subcutaneous emphysema or a rib over the footprint hides the pleural line.'],
  })),
  vascular('piv', 'Upper arm · basilic vein', 4.2, [1, 0, 0], 'Lateral (toward the operator’s left)', {
    module: 'piv', controls: ['axis', 'sweep', 'tilt', 'compression', 'stage', 'needle'], stages: ['anatomy', 'needle'],
    acquisition: ['Linear probe on the medial upper arm, tourniquet high, arm abducted and externally rotated.', 'Short axis first: centre the vein, then compress and release, and trace it proximally.', 'Advance in small steps, moving the probe to keep the tip — not the shaft — in view.'],
    find: ['Basilic vein: superficial and medial, thin-walled, collapses with light pressure, runs away from the artery.', 'Brachial artery with paired veins and the median nerve as one deep bundle.', 'Needle tip: the bright dot that disappears when the probe slides just past it.'],
    pitfalls: ['Compression alone is insufficient: thrombosed veins do not collapse; arteries can. Add shape, wall, pulsatility, course and Doppler if needed.', 'A dot in short axis may be shaft — the tip may already be through the posterior wall.', 'In long axis, sliding a millimetre off-plane loses the needle entirely.'],
  }),
  vascular('ij', 'Right internal jugular', 4.6, [-1, 0, 0], 'Medial (patient left) — operator at the head', {
    module: 'central', controls: ['axis', 'sweep', 'tilt', 'compression', 'overlap', 'stage', 'needle'], stages: ['anatomy', 'needle', 'wire', 'catheter'],
    acquisition: ['Operator at the head of the bed, screen in line of sight; neck neutral or minimally rotated.', 'Short axis at the apex of the SCM triangle; choose the level with least vein–artery overlap.', ...CENTRAL_COMMON],
    find: ['IJ: oval, compressible, varies with respiration; usually anterolateral to the carotid.', 'Carotid: round, pulsatile, thicker wall; vagus nerve between and behind.', 'Pleural dome low in the neck.'],
    pitfalls: ['Head rotation increases overlap of vein on artery — use the overlap control.', 'Too much probe pressure collapses the vein and brings the posterior wall onto the carotid.', 'A caudal, deep trajectory approaches the pleura.'],
  }),
  vascular('subclavian', 'Infraclavicular axillary → subclavian', 5.4, norm(cross(NEEDLE_PLANS.subclavian.along, [0, -1, 0])), 'Cephalad (toward the clavicle)', {
    module: 'central', controls: ['axis', 'sweep', 'tilt', 'compression', 'stage', 'needle'], stages: ['anatomy', 'needle', 'wire', 'catheter'],
    acquisition: ['Probe below the lateral third of the clavicle; find vein and artery in short axis, then rotate to long axis.', 'In-plane approach from lateral keeps the whole needle and the pleura in one image.', ...CENTRAL_COMMON],
    find: ['Vein caudal and anterior; artery cephalad and posterior; plexus cords around the artery laterally.', 'Vein passing over the first rib and under the clavicle shadow.', 'Pleural line deep to the vessels.'],
    pitfalls: ['Lateral to the first rib nothing protects the pleura.', 'The vein is tethered and compresses poorly — do not rely on collapse.', 'The clavicle shadow hides the medial vein and any wire within it.'],
  }),
  vascular('femoral', 'Right common femoral', 5.6, [-1, 0, 0], 'Medial — operator facing cephalad', {
    module: 'central', controls: ['axis', 'sweep', 'tilt', 'compression', 'stage', 'needle'], stages: ['anatomy', 'needle', 'wire', 'catheter'],
    acquisition: ['Hip slightly abducted and externally rotated; probe transverse just below the inguinal ligament.', 'Slide caudally to see the saphenous junction and the arterial bifurcation, then return proximally.', ...CENTRAL_COMMON],
    find: ['Lateral to medial: nerve, artery, vein.', 'Common femoral vein medial to the artery, with the great saphenous joining anteromedially.', 'Inguinal ligament as the cephalad limit for puncture.'],
    pitfalls: ['Distally the artery overlies the vein; overlap also changes with hip position.', 'Puncture above the ligament risks non-compressible retroperitoneal bleeding.', 'Two arteries on screen means you are below the bifurcation.'],
  }),
];

export const MODULES: { id: ModuleId; label: string; blurb: string; limits: string[] }[] = [
  { id: 'fast', label: 'FAST / eFAST', blurb: 'Rule-in tool for free fluid and absent lung sliding in the unstable patient.',
    limits: ['A negative FAST does not exclude injury: small volumes, early bleeding, retroperitoneal, hollow-viscus, diaphragmatic and solid-organ injury without haemoperitoneum are missed.', 'Repeat the exam if the patient changes; a stable patient with a concerning mechanism still needs definitive imaging per protocol.', 'It cannot tell blood from ascites, urine or lavage fluid.'] },
  { id: 'piv', label: 'Peripheral IV', blurb: 'Vein selection and dynamic needle-tip tracking in the upper arm.',
    limits: ['Never advance a needle whose tip is not seen.', 'Identify the vessel by several features, not compression alone.', 'Deep upper-arm lines fail and infiltrate more often: choose catheter length for the depth, per local policy.'] },
  { id: 'central', label: 'Central line', blurb: 'Site anatomy, hazards and device stages for three central venous approaches.',
    limits: ['No fixed depths apply: anatomy varies between patients and with position.', 'Local wire visualisation is not final catheter-tip confirmation.', 'For supervised education only; follow institutional training, checklists and protocols.'] },
];

export const viewsOf = (m: ModuleId) => VIEWS.filter((v) => v.module === m);
export const getView = (id: string | null | undefined): ViewSpec => VIEWS.find((v) => v.id === id) ?? VIEWS[0];
export const isViewId = (id: string | null | undefined): id is ViewId => VIEWS.some((v) => v.id === id);
export const viewLink = (id: ViewId) => `${LAB_PATH}?view=${id}`;

export function defaultState(view: ViewId): LabState {
  return { view, sweep: 0, tilt: 0, axis: 'a', finding: false, compression: 0, overlap: 0.25, needle: NEEDLE_START, stage: view === 'piv' ? 'needle' : 'anatomy' };
}

/** Probe pose from the control state. The 3D camera is deliberately not an input. */
export function probePose(state: LabState): ProbePose {
  const v = getView(state.view);
  const b = state.axis === 'b' && v.axisB ? v.axisB : null;
  const sw = b ? b.sweep : v.sweep;
  const origin = add(b ? b.origin : v.origin, mul(sw.dir, clamp(state.sweep, -1, 1) * sw.range));
  let lat = b ? b.lat : v.lat;
  lat = norm(sub(lat, mul(v.beam, dot(lat, v.beam))));
  const beam = norm(rotate(v.beam, lat, deg(v.tilt.deg) * clamp(state.tilt, -1, 1)));
  return { origin, beam, lat, elev: norm(cross(lat, beam)), footprint: v.probe.footprint, fov: v.probe.fov, width: v.probe.width, depth: v.probe.depth };
}

export const screenLeftOf = (state: LabState) => { const v = getView(state.view); return state.axis === 'b' && v.axisB ? v.axisB.screenLeft : v.screenLeft; };
export const orientationOf = (state: LabState) => { const v = getView(state.view); return state.axis === 'b' && v.axisB ? 'Parallel to the vessel — long axis, needle in-plane' : v.orientation; };
export const hasAxis = (v: ViewSpec, axis: AxisMode) => axis === 'a' || !!v.axisB;

/** Anatomy for the current state. Depends on finding / compression / overlap / device state — never on probe or camera. */
export function buildScene(state: LabState): SceneModel {
  switch (state.view) {
    case 'ruq': return flankScene('right', state.finding ? 'abdominal' : 'none');
    case 'luq': return flankScene('left', state.finding ? 'abdominal' : 'none');
    case 'pleural-right': return flankScene('right', state.finding ? 'pleural' : 'none');
    case 'pleural-left': return flankScene('left', state.finding ? 'pleural' : 'none');
    case 'pelvis-sag': case 'pelvis-trans': return pelvisScene(state.finding);
    case 'subxiphoid': return subxiphoidScene(state.finding);
    case 'lung-right': return lungScene('right', state.finding);
    case 'lung-left': return lungScene('left', state.finding);
    case 'piv': return pivScene(state.compression, state.needle, state.stage);
    default: return centralScene(state.view, state.compression, state.overlap, state.needle, state.stage);
  }
}

export type PreparedStructure = Structure & { box: Box };
export interface PreparedScene extends Omit<SceneModel, 'structures'> { structures: PreparedStructure[] }

const boxCache = new Map<string, Box | null>();
/** Attach a cached bounding box to every structure (drops empty ones). */
export function prepareScene(scene: SceneModel): PreparedScene {
  if (boxCache.size > 600) boxCache.clear();
  const structures: PreparedStructure[] = [];
  for (const s of scene.structures) {
    let box = boxCache.get(s.key);
    if (box === undefined) { box = boundsOf(s.sdf, scene.bounds, 0.5); boxCache.set(s.key, box); }
    if (box) structures.push({ ...s, box });
  }
  return { ...scene, structures };
}

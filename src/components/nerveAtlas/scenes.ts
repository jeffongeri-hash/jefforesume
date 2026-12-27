/** Schematic 3D teaching scenes for the nerve atlas. Enlarged, simplified anatomy — not to scale. */
import * as THREE from 'three';
import type { SchematicScene } from '@/components/atlas3d/SchematicViewer';
import { bead, frac, mat, mesh, sphere, tube } from '@/components/atlas3d/kit3d';
import type { Label } from '@/components/atlas3d/AtlasViewer';
import type { Vec3 } from '@/lib/atlas3d/geometry';
import { FIBRE_SPEED, RECEPTORS, STIMULI, type ReceptorId, type StimulusId } from '@/data/nerveAtlas/receptors';
import { CONDUCTION, FIBRES, type BlockLevel } from '@/data/nerveAtlas/lidocaine';

const label = (id: string, position: Vec3, text: string, tone?: Label['tone']): Label => ({ id, position, text, tone });

/* ───────────────────── skin cutaway with receptors ───────────────────── */
export type SkinParams = { stimulus: StimulusId; selected: ReceptorId | null };

export function skinScene(): SchematicScene<SkinParams> {
  const group = new THREE.Group();
  const layer = (y0: number, y1: number, color: string, opacity: number) =>
    mesh(group, new THREE.BoxGeometry(3.6, y1 - y0, 1), mat(color, opacity), [-0.4, (y0 + y1) / 2, -0.35]);
  layer(0.82, 1.0, '#e8a58c', 0.55);
  layer(0.05, 0.82, '#f2c3b3', 0.26);
  layer(-0.75, 0.05, '#f3d77a', 0.22);
  for (let i = 0; i < 16; i++) sphere(group, [-2 + (i % 8) * 0.46 + (i > 7 ? 0.2 : 0), -0.5 + (i > 7 ? 0.22 : 0), -0.5], 0.19, mat('#f0cd62', 0.35));
  layer(-1.15, -0.75, '#a8433f', 0.45); // muscle
  // capillary loops
  for (const x of [-1.55, -0.3, 0.75]) {
    tube(group, [[x - 0.2, 0.2, -0.2], [x - 0.1, 0.55, -0.2], [x - 0.03, 0.78, -0.2]], 0.022, mat('#e0433f'));
    tube(group, [[x - 0.03, 0.78, -0.2], [x + 0.05, 0.76, -0.2], [x + 0.1, 0.5, -0.2], [x + 0.2, 0.2, -0.2]], 0.022, mat('#4f6fd8'));
  }
  tube(group, [[-2.2, 0.2, -0.2], [1.4, 0.2, -0.2]], 0.035, mat('#e0433f'));
  tube(group, [[-2.2, 0.1, -0.3], [1.4, 0.1, -0.3]], 0.04, mat('#4f6fd8'));
  // hair
  tube(group, [[-2.0, 0.15, 0.02], [-1.92, 0.7, 0.02], [-1.82, 1.05, 0.02], [-1.55, 1.55, 0.02]], 0.022, mat('#6b4a32'));
  sphere(group, [-2.0, 0.14, 0.02], 0.085, mat('#8a5a3c'));

  const PATH_END: Vec3[] = [[1.55, -0.1, 0.05], [2.1, 0.02, 0.05]];
  const drg: Vec3 = [2.1, 0.02, 0.05], horn: Vec3 = [2.75, 0.02, 0.05];
  sphere(group, drg, 0.17, mat('#e7c34a'), undefined);
  mesh(group, new THREE.CylinderGeometry(0.42, 0.42, 0.7, 32), mat('#d9d3c7', 0.55), [3.0, 0.02, -0.15]);
  mesh(group, new THREE.BoxGeometry(0.12, 0.72, 0.36), mat('#b9b0a0', 0.9), [2.9, 0.02, -0.12]);

  type Unit = { id: ReceptorId; ending: Vec3; material: THREE.MeshStandardMaterial[]; axon: Vec3[]; impulses: ReturnType<typeof bead>[]; speed: number; myelinated: boolean };
  const units: Unit[] = [];
  const addUnit = (id: ReceptorId, ending: Vec3, route: Vec3[], build: (m: (color?: string) => THREE.MeshStandardMaterial) => void, z: number) => {
    const receptor = RECEPTORS.find((r) => r.id === id)!;
    const materials: THREE.MeshStandardMaterial[] = [];
    const make = (color = '#f2d251') => { const m = mat(color) as THREE.MeshStandardMaterial; materials.push(m); return m; };
    build(make);
    const axon: Vec3[] = [ending, ...route, [PATH_END[0][0], PATH_END[0][1], z], drg, horn];
    const axonMat = make(receptor.myelinated ? '#e9e2c6' : '#d99a3f');
    tube(group, axon, receptor.myelinated ? 0.014 : 0.008, axonMat, id, 120);
    if (receptor.myelinated) {
      // myelin internodes leave visible nodes of Ranvier
      const curve = new THREE.CatmullRomCurve3(axon.map((p) => new THREE.Vector3(...p)));
      for (let i = 1; i < 14; i++) {
        const a = curve.getPointAt((i + 0.15) / 15), b = curve.getPointAt((i + 0.75) / 15);
        const segment = new THREE.LineCurve3(a, b);
        mesh(group, new THREE.TubeGeometry(segment, 2, 0.028, 10, false), axonMat, undefined, id);
      }
    }
    const impulses = [0, 1, 2].map(() => bead(group, axon, 0.045, '#ffffff'));
    units.push({ id, ending, material: materials, axon, impulses, speed: FIBRE_SPEED[receptor.fibre], myelinated: receptor.myelinated });
  };
  const branches = (at: Vec3, spread: number, up: number, m: THREE.Material, id: string) => {
    for (const dx of [-spread, -spread / 3, spread / 3, spread]) tube(group, [at, [at[0] + dx * 0.6, at[1] + up * 0.55, at[2]], [at[0] + dx, at[1] + up, at[2]]], 0.007, m, id, 20);
  };
  addUnit('nociceptor-adelta', [-1.25, 0.6, 0.05], [[-1.1, 0.25, 0.05], [0.2, -0.1, 0.1]], (m) => branches([-1.25, 0.6, 0.05], 0.14, 0.34, m(), 'nociceptor-adelta'), 0.1);
  addUnit('nociceptor-c', [-0.9, 0.62, 0.15], [[-0.8, 0.18, 0.15], [0.3, -0.18, 0.2]], (m) => branches([-0.9, 0.62, 0.15], 0.16, 0.37, m('#f59e0b'), 'nociceptor-c'), 0.18);
  addUnit('chemo-skin', [-0.55, 0.64, -0.02], [[-0.5, 0.2, 0], [0.4, -0.22, 0]], (m) => branches([-0.55, 0.64, -0.02], 0.1, 0.33, m('#c084fc'), 'chemo-skin'), -0.02);
  addUnit('cold', [-0.15, 0.55, 0.12], [[-0.1, 0.15, 0.12]], (m) => { sphere(group, [-0.15, 0.56, 0.12], 0.05, m('#60a5fa'), 'cold'); branches([-0.15, 0.55, 0.12], 0.08, 0.2, m('#60a5fa'), 'cold'); }, 0.12);
  addUnit('warm', [0.14, 0.5, 0.2], [[0.2, 0.1, 0.2]], (m) => { sphere(group, [0.14, 0.51, 0.2], 0.05, m('#fb7185'), 'warm'); branches([0.14, 0.5, 0.2], 0.08, 0.2, m('#fb7185'), 'warm'); }, 0.22);
  addUnit('merkel', [0.45, 0.8, 0.1], [[0.5, 0.35, 0.08]], (m) => { const d = m('#34d399'); for (const x of [0.36, 0.45, 0.54]) mesh(group, new THREE.SphereGeometry(0.05, 16, 10), d, [x, 0.84, 0.1], 'merkel').scale.set(1, 0.4, 1); }, 0.06);
  addUnit('meissner', [0.95, 0.66, 0.06], [[0.98, 0.3, 0.06]], (m) => { const d = m('#2dd4bf'); for (let i = 0; i < 6; i++) mesh(group, new THREE.TorusGeometry(0.075 - Math.abs(i - 2.5) * 0.008, 0.018, 8, 24), d, [0.95, 0.66 + i * 0.033, 0.06], 'meissner').rotation.x = Math.PI / 2 + (i % 2 ? 0.2 : -0.2); }, 0.02);
  addUnit('ruffini', [0.55, 0.3, 0.14], [[0.9, 0.2, 0.14]], (m) => { mesh(group, new THREE.SphereGeometry(0.1, 20, 14), m('#a3e635'), [0.45, 0.34, 0.14], 'ruffini').scale.set(2.1, 0.55, 0.7); }, -0.1);
  addUnit('pacinian', [1.1, -0.35, 0.12], [[1.35, -0.3, 0.12]], (m) => { const d = m('#22d3ee'); for (let i = 1; i <= 4; i++) mesh(group, new THREE.SphereGeometry(0.055 * i, 24, 16), mat('#7dd3fc', 0.22), [1.05, -0.35, 0.12], 'pacinian').scale.set(1.5, 0.85, 0.85); sphere(group, [1.05, -0.35, 0.12], 0.06, d, 'pacinian'); }, 0.04);
  addUnit('hair', [-1.98, 0.3, 0.02], [[-1.6, -0.25, 0.05], [0, -0.55, 0.1]], (m) => { const d = m('#fde047'); for (const y of [0.26, 0.34, 0.42]) mesh(group, new THREE.TorusGeometry(0.075, 0.012, 8, 24), d, [-1.975, y, 0.02], 'hair').rotation.x = Math.PI / 2; }, -0.06);
  addUnit('spindle', [-0.7, -0.95, 0.18], [[0.4, -0.85, 0.18], [1.3, -0.4, 0.15]], (m) => { mesh(group, new THREE.SphereGeometry(0.09, 20, 14), m('#fca5a5'), [-0.7, -0.95, 0.18], 'spindle').scale.set(3.4, 0.8, 0.8); }, 0.14);

  // stimulus probe
  const probe = new THREE.Group();
  const tip = mesh(probe, new THREE.ConeGeometry(0.09, 0.4, 20), mat('#e2e8f0'), [0, 0.2, 0]);
  tip.rotation.x = Math.PI;
  group.add(probe);
  const PROBE_AT: Record<StimulusId, { at: Vec3; color: string; motion: 'tap' | 'buzz' | 'hold' | 'slide' }> = {
    touch: { at: [0.95, 1.06, 0.1], color: '#e2e8f0', motion: 'tap' }, vibration: { at: [1.05, 1.06, 0.12], color: '#7dd3fc', motion: 'buzz' }, pressure: { at: [0.45, 0.98, 0.1], color: '#94a3b8', motion: 'hold' },
    stretch: { at: [0.45, 1.05, 0.14], color: '#bef264', motion: 'slide' }, hair: { at: [-1.6, 1.55, 0.02], color: '#fde047', motion: 'slide' }, cool: { at: [-0.15, 1.04, 0.12], color: '#60a5fa', motion: 'hold' },
    warm: { at: [0.14, 1.04, 0.2], color: '#fb7185', motion: 'hold' }, pinprick: { at: [-1.1, 1.0, 0.1], color: '#f8fafc', motion: 'tap' }, burn: { at: [-1.05, 1.04, 0.1], color: '#ef4444', motion: 'hold' },
    chemical: { at: [-0.55, 1.08, 0], color: '#c084fc', motion: 'tap' }, 'muscle-stretch': { at: [-0.7, -1.25, 0.2], color: '#fca5a5', motion: 'slide' },
  };

  return {
    group,
    camera: { position: [0.55, 0.85, 8.4], target: [0.5, 0.05, 0] },
    labels: (p) => {
      const active = STIMULI.find((s) => s.id === p.stimulus)!.activates;
      const chosen = p.selected ? [p.selected] : active;
      return [
        ...units.filter((u) => chosen.includes(u.id)).map((u) => label(u.id, [u.ending[0], u.ending[1] + 0.12, u.ending[2]], RECEPTORS.find((r) => r.id === u.id)!.name, 'strong')),
        label('epi', [-1.75, 0.91, 0.15], 'Epidermis'), label('derm', [-1.75, 0.45, 0.15], 'Dermis'), label('sub', [-1.75, -0.45, 0.15], 'Subcutis'), label('mus', [-1.75, -0.97, 0.15], 'Muscle'),
        label('drg', [drg[0], drg[1] - 0.25, drg[2]], 'Dorsal root ganglion'), label('horn', [3.0, 0.46, 0], 'Spinal cord'), label('cap', [0.75, 0.82, -0.2], 'Capillary loop'),
      ];
    },
    update: (time, p) => {
      const active = STIMULI.find((s) => s.id === p.stimulus)!.activates;
      for (const u of units) {
        const firing = active.includes(u.id);
        const highlighted = p.selected ? p.selected === u.id : firing;
        for (const m of u.material) { m.emissive.copy(m.color); m.emissiveIntensity = highlighted ? 0.55 : 0; }
        u.impulses.forEach((impulse, i) => {
          impulse.mesh.visible = firing;
          let at = frac(time * u.speed * 0.42 + i / 3);
          // saltatory conduction: the impulse jumps node to node
          if (u.myelinated) at = (Math.floor(at * 15) + Math.min(1, frac(at * 15) * 3)) / 15;
          impulse.set(at);
        });
      }
      const cfg = PROBE_AT[p.stimulus];
      const offset = cfg.motion === 'tap' ? Math.abs(Math.sin(time * 4)) * 0.18 : cfg.motion === 'buzz' ? Math.abs(Math.sin(time * 38)) * 0.05 : 0;
      probe.position.set(cfg.at[0] + (cfg.motion === 'slide' ? Math.sin(time * 2.4) * 0.14 : 0), cfg.at[1] + offset, cfg.at[2]);
      probe.rotation.z = p.stimulus === 'muscle-stretch' ? Math.PI : 0;
      (tip.material as THREE.MeshStandardMaterial).color.set(cfg.color);
    },
  };
}

/* ───────────────────── spinal cord cross-section ───────────────────── */
export type CordParams = { segment: 'cervical' | 'thoracic' | 'lumbar' | 'sacral'; highlight: string | null };

const SHAPES: Record<CordParams['segment'], { rx: number; rz: number; horn: number; lateral: boolean; dorsalColumns: 'both' | 'gracile' }> = {
  cervical: { rx: 1.45, rz: 1.0, horn: 1.25, lateral: false, dorsalColumns: 'both' },
  thoracic: { rx: 1.05, rz: 0.95, horn: 0.7, lateral: true, dorsalColumns: 'both' },
  lumbar: { rx: 1.15, rz: 1.05, horn: 1.3, lateral: false, dorsalColumns: 'gracile' },
  sacral: { rx: 0.9, rz: 0.85, horn: 1.05, lateral: false, dorsalColumns: 'gracile' },
};

export const CORD_PARTS: { id: string; name: string; text: string }[] = [
  { id: 'dorsal-horn', name: 'Dorsal horn', text: 'Sensory integration. Pain and temperature afferents synapse here.' },
  { id: 'ventral-horn', name: 'Ventral horn', text: 'Cell bodies of lower motor neurons.' },
  { id: 'lateral-horn', name: 'Lateral horn (T1–L2)', text: 'Preganglionic sympathetic neurons. Sacral S2–S4 gray holds preganglionic parasympathetic neurons.' },
  { id: 'dorsal-root', name: 'Dorsal root and ganglion', text: 'AFFERENT only. Cell bodies sit in the dorsal root ganglion.' },
  { id: 'ventral-root', name: 'Ventral root', text: 'EFFERENT only: somatic motor and, at T1–L2, sympathetic preganglionic fibres.' },
  { id: 'spinal-nerve', name: 'Mixed spinal nerve', text: 'Both roots join: every spinal nerve is mixed.' },
  { id: 'dorsal-ramus', name: 'Dorsal (posterior) ramus', text: 'Deep back muscles and paraspinal skin.' },
  { id: 'ventral-ramus', name: 'Ventral (anterior) ramus', text: 'Limbs and anterolateral trunk; ventral rami form the plexuses.' },
  { id: 'rami', name: 'Rami communicantes and sympathetic ganglion', text: 'White ramus carries preganglionic fibres in (T1–L2); gray ramus returns postganglionic fibres at every level.' },
  { id: 'dorsal-column', name: 'Dorsal columns', text: 'Ipsilateral vibration, proprioception, fine touch. Gracile (leg) is medial; cuneate (arm) is lateral, present above about T6.' },
  { id: 'corticospinal', name: 'Lateral corticospinal tract', text: 'Descending voluntary motor fibres for the same side of the body.' },
  { id: 'spinothalamic', name: 'Anterolateral (spinothalamic) system', text: 'Pain and temperature from the OPPOSITE side.' },
  { id: 'commissure', name: 'Anterior white commissure', text: 'Where second-order pain/temperature axons cross.' },
  { id: 'spinocerebellar', name: 'Spinocerebellar tracts', text: 'Unconscious proprioception to the cerebellum.' },
];

export function cordScene(segment: CordParams['segment']): SchematicScene<CordParams> {
  const group = new THREE.Group();
  const cfg = SHAPES[segment];
  const parts = new Map<string, THREE.MeshStandardMaterial[]>();
  const material = (id: string, color: string, opacity = 1) => {
    const m = mat(color, opacity) as THREE.MeshStandardMaterial;
    parts.set(id, [...(parts.get(id) ?? []), m]);
    return m;
  };
  // Shape coordinates are (x = patient left, -z = posterior); extruded along y.
  const extrude = (points: [number, number][], id: string, color: string, height: number, opacity = 1, curve = true) => {
    const shape = new THREE.Shape();
    shape.moveTo(points[0][0], points[0][1]);
    if (curve) shape.splineThru([...points.slice(1), points[0]].map((p) => new THREE.Vector2(p[0], p[1])));
    else points.slice(1).forEach((p) => shape.lineTo(p[0], p[1]));
    const m = mesh(group, new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false, curveSegments: 24 }), material(id, color, opacity), undefined, id);
    m.rotation.x = -Math.PI / 2; // shape +y → world -z (posterior)
    return m;
  };
  const { rx, rz } = cfg;
  const oval = Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * Math.PI * 2; return [Math.cos(a) * rx, Math.sin(a) * rz] as [number, number]; });
  extrude(oval, 'white', '#e9e4d6', 0.42, 0.92);
  const h = cfg.horn;
  for (const s of [1, -1]) {
    extrude([[s * 0.03, 0.1], [s * 0.2, 0.22], [s * 0.42, 0.55 * rz], [s * 0.56, 0.82 * rz], [s * 0.42, 0.8 * rz], [s * 0.2, 0.4], [s * 0.03, 0.14]], 'dorsal-horn', '#8d93c7', 0.47, 1, false);
    extrude([[s * 0.03, -0.1], [s * 0.24, -0.06], [s * 0.46 * h, -0.3], [s * 0.52 * h, -0.58 * rz], [s * 0.3 * h, -0.66 * rz], [s * 0.14, -0.42], [s * 0.03, -0.14]], 'ventral-horn', '#c98a8a', 0.47, 1, false);
    if (cfg.lateral) extrude([[s * 0.2, 0.08], [s * 0.45, 0.02], [s * 0.2, -0.08]], 'lateral-horn', '#b48ade', 0.485, 1, false);
    // tracts, drawn slightly proud of the white matter
    extrude([[s * 0.02, 0.22], [s * 0.14, 0.88 * rz], [s * 0.02, 0.93 * rz]], 'dorsal-column', '#4aa8d8', 0.45, 1, false);
    if (cfg.dorsalColumns === 'both') extrude([[s * 0.04, 0.24], [s * 0.34, 0.8 * rz], [s * 0.16, 0.9 * rz]], 'dorsal-column', '#86cdea', 0.45, 1, false);
    extrude([[s * 0.5 * rx, 0.12], [s * 0.82 * rx, 0.3 * rz], [s * 0.72 * rx, 0.55 * rz], [s * 0.48 * rx, 0.42 * rz]], 'corticospinal', '#e0a33e', 0.45);
    extrude([[s * 0.55 * rx, -0.22], [s * 0.82 * rx, -0.3 * rz], [s * 0.62 * rx, -0.66 * rz], [s * 0.4 * rx, -0.55 * rz]], 'spinothalamic', '#e2607a', 0.45);
    extrude([[s * 0.86 * rx, 0.36 * rz], [s * 0.97 * rx, 0.02], [s * 0.86 * rx, -0.36 * rz], [s * 0.82 * rx, 0]], 'spinocerebellar', '#76b877', 0.445);
  }
  extrude([[-0.1, -0.12], [0.1, -0.12], [0.1, -0.24], [-0.1, -0.24]], 'commissure', '#f7a8b8', 0.48, 1, false);
  mesh(group, new THREE.CylinderGeometry(0.05, 0.05, 0.5, 16), mat('#2b2f3a'), [0, 0.24, 0]);

  const flows: { beads: ReturnType<typeof bead>[]; offset: number }[] = [];
  for (const s of [1, -1]) {
    const x = (v: number) => s * v;
    const dorsal: Vec3[] = [[x(0.52), 0.24, -0.82 * rz], [x(1.1), 0.24, -0.95], [x(1.65), 0.24, -0.6], [x(2.15), 0.24, -0.15]];
    const ventral: Vec3[] = [[x(0.4 * h), 0.24, 0.6 * rz], [x(1.0), 0.24, 0.92], [x(1.7), 0.24, 0.55], [x(2.15), 0.24, -0.15]];
    for (const dy of [-0.07, 0, 0.07]) {
      tube(group, dorsal.map((p) => [p[0], p[1] + dy, p[2]] as Vec3), 0.035, material('dorsal-root', '#e8c85a'), 'dorsal-root');
      tube(group, ventral.map((p) => [p[0], p[1] + dy, p[2]] as Vec3), 0.035, material('ventral-root', '#d9a441'), 'ventral-root');
    }
    const g = mesh(group, new THREE.SphereGeometry(0.2, 24, 18), material('dorsal-root', '#f0d467'), [x(1.62), 0.24, -0.62], 'dorsal-root');
    g.scale.set(1.35, 0.9, 0.9);
    tube(group, [[x(2.15), 0.24, -0.15], [x(2.6), 0.24, -0.05]], 0.12, material('spinal-nerve', '#e2b53c'), 'spinal-nerve');
    tube(group, [[x(2.6), 0.24, -0.05], [x(2.75), 0.24, -0.75], [x(2.5), 0.24, -1.45]], 0.075, material('dorsal-ramus', '#d8a838'), 'dorsal-ramus');
    tube(group, [[x(2.6), 0.24, -0.05], [x(3.15), 0.24, 0.3], [x(3.45), 0.24, 1.0]], 0.095, material('ventral-ramus', '#d8a838'), 'ventral-ramus');
    sphere(group, [x(1.65), 0.24, 1.45], 0.24, material('rami', '#a78bfa'), 'rami');
    tube(group, [[x(1.65), -0.35, 1.45], [x(1.65), 0.85, 1.45]], 0.05, material('rami', '#8b6ee0'), 'rami');
    if (segment === 'thoracic' || segment === 'lumbar') tube(group, [[x(2.45), 0.3, -0.05], [x(2.25), 0.3, 0.75], [x(1.75), 0.26, 1.35]], 0.035, material('rami', '#f4f1ff'), 'rami');
    tube(group, [[x(2.7), 0.18, 0.02], [x(2.45), 0.18, 1.0], [x(1.85), 0.2, 1.5]], 0.035, material('rami', '#9ca3af'), 'rami');
    // afferent runs periphery → horn, efferent horn → periphery
    const inward: Vec3[] = [[x(3.45), 0.5, 1.0], [x(3.15), 0.5, 0.3], [x(2.6), 0.5, -0.05], [x(2.15), 0.5, -0.15], [x(1.65), 0.5, -0.6], [x(1.1), 0.5, -0.95], [x(0.45), 0.5, -0.75 * rz]];
    const outward: Vec3[] = [[x(0.4 * h), 0.5, 0.5 * rz], [x(1.0), 0.5, 0.92], [x(1.7), 0.5, 0.55], [x(2.15), 0.5, -0.15], [x(2.6), 0.5, -0.05], [x(3.15), 0.5, 0.3], [x(3.45), 0.5, 1.0]];
    flows.push({ beads: [bead(group, inward, 0.07, '#38bdf8'), bead(group, inward, 0.07, '#38bdf8')], offset: 0 });
    flows.push({ beads: [bead(group, outward, 0.07, '#fb7185'), bead(group, outward, 0.07, '#fb7185')], offset: 0.25 });
  }
  return {
    group,
    camera: { position: [0.6, 7.6, 4.4], target: [0, 0.2, 0.05] },
    labels: (p) => [
      label('post', [0, 0.5, -rz - 0.35], 'POSTERIOR'), label('ant', [0, 0.5, rz + 0.45], 'ANTERIOR'), label('lt', [3.3, 0.4, -0.5], 'Patient LEFT'), label('rt', [-3.3, 0.4, -0.5], 'Patient RIGHT'),
      ...[['dorsal-horn', [0.42, 0.52, -0.5 * rz]], ['ventral-horn', [0.38, 0.52, 0.45 * rz]], ['dorsal-root', [1.62, 0.45, -0.7]], ['ventral-root', [1.2, 0.3, 0.95]], ['spinal-nerve', [-2.4, 0.4, -0.1]], ['dorsal-ramus', [-2.6, 0.3, -1.35]], ['ventral-ramus', [-3.35, 0.3, 0.9]], ['rami', [-1.65, 0.45, 1.6]], ...(p.highlight ? [['dorsal-column', [-0.12, 0.5, -0.65 * rz]], ['corticospinal', [-0.65 * rx, 0.5, -0.33 * rz]], ['spinothalamic', [-0.62 * rx, 0.5, 0.42 * rz]], ['commissure', [0, 0.5, 0.18]], ['spinocerebellar', [-0.93 * rx, 0.5, 0]], ['lateral-horn', [-0.35, 0.52, 0]]] : [])]
        .filter(([id]) => (!p.highlight || id === p.highlight) && (id !== 'lateral-horn' || cfg.lateral))
        .map(([id, pos]) => label(id as string, pos as Vec3, CORD_PARTS.find((c) => c.id === id)!.name, p.highlight === id ? 'strong' : 'default')),
    ],
    update: (time, p) => {
      for (const [id, list] of parts) for (const m of list) { m.emissive.set(p.highlight === id ? '#ffcf33' : '#000000'); m.emissiveIntensity = p.highlight === id ? 0.65 : 0; }
      for (const f of flows) f.beads.forEach((b, i) => { b.mesh.visible = time > 0; b.set(frac(time * 0.22 + i / 2 + f.offset)); });
    },
  };
}

/* ───────────────────── lidocaine: nerve block in cross-section ───────────────────── */
export type BlockParams = { level: BlockLevel };

export function blockScene(): SchematicScene<BlockParams> {
  const group = new THREE.Group();
  const bundle: { id: string; y: number; z: number }[] = [{ id: 'aalpha', y: 0.42, z: 0 }, { id: 'abeta', y: 0.05, z: 0.28 }, { id: 'adelta', y: -0.3, z: 0 }, { id: 'c', y: -0.55, z: 0.22 }, { id: 'b', y: -0.2, z: 0.45 }];
  const shell = mesh(group, new THREE.CylinderGeometry(0.9, 0.9, 5.6, 40, 1, true, Math.PI * 0.95, Math.PI * 1.2), mat('#e7d7a6', 0.28));
  shell.rotation.z = Math.PI / 2;
  const drug = mesh(group, new THREE.CylinderGeometry(0.98, 0.98, 1.5, 40, 1, true), mat('#8b5cf6', 0.01));
  drug.rotation.z = Math.PI / 2;
  const lanes = bundle.map((lane) => {
    const fibre = FIBRES.find((f) => f.id === lane.id)!;
    const radius = fibre.diameter * 0.75;
    const axon = mesh(group, new THREE.CylinderGeometry(radius * 0.55, radius * 0.55, 5.6, 16), mat(fibre.color), [0, lane.y, lane.z]);
    axon.rotation.z = Math.PI / 2;
    if (fibre.myelinated) {
      const internode = lane.id === 'aalpha' ? 0.8 : lane.id === 'abeta' ? 0.62 : 0.45;
      for (let x = -2.75; x < 2.6; x += internode) {
        const sheath = mesh(group, new THREE.CylinderGeometry(radius, radius, internode - 0.09, 18), mat('#f4efe0', 0.55), [x + internode / 2, lane.y, lane.z]);
        sheath.rotation.z = Math.PI / 2;
      }
    }
    const impulses = [0, 1, 2, 3].map(() => sphere(group, [-2.8, lane.y, lane.z], Math.max(0.05, radius * 0.7), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthTest: false })));
    impulses.forEach((i) => { i.renderOrder = 5; });
    return { lane, fibre, impulses };
  });
  const channels = new THREE.Group();
  for (let i = 0; i < 36; i++) sphere(channels, [-0.7 + (i % 12) * 0.127, bundle[i % 5].y + 0.13, bundle[i % 5].z + 0.05], 0.035, mat('#a855f7'));
  group.add(channels);
  const speed: Record<string, number> = { aalpha: 0.62, abeta: 0.46, adelta: 0.28, c: 0.1, b: 0.16 };
  return {
    group,
    camera: { position: [1.1, 1.3, 8.6], target: [0, -0.02, 0] },
    labels: (p) => [
      ...lanes.map(({ lane, fibre }) => label(fibre.id, [1.25, lane.y, lane.z], `${fibre.label}: ${CONDUCTION[p.level][fibre.id]}`, CONDUCTION[p.level][fibre.id] === 'blocked' ? 'warn' : CONDUCTION[p.level][fibre.id] === 'partial' ? 'strong' : 'default')),
      label('drug', [0, 1.1, 0], p.level === 'none' ? 'Segment to be exposed' : 'Local anaesthetic: Na⁺ channels bound here'),
      label('dir', [-2.8, 0.9, 0], 'Impulses travel →'),
    ],
    update: (time, p) => {
      (drug.material as THREE.MeshStandardMaterial).opacity = { none: 0.03, low: 0.12, moderate: 0.2, high: 0.3 }[p.level];
      channels.visible = p.level !== 'none';
      channels.children.forEach((c, i) => { c.visible = i % 3 < ({ none: 0, low: 1, moderate: 2, high: 3 }[p.level]); });
      for (const { lane, fibre, impulses } of lanes) {
        const state = CONDUCTION[p.level][fibre.id];
        impulses.forEach((impulse, i) => {
          const cycle = time * speed[fibre.id] + i / 4;
          let x = -2.8 + frac(cycle) * 5.6;
          if (fibre.myelinated) { const jump = 0.56; x = -2.8 + (Math.floor((x + 2.8) / jump) + Math.min(1, frac((x + 2.8) / jump) * 3)) * jump; }
          // partial block: every other impulse fails; blocked: all fail at the exposed segment
          const passes = state === 'conducts' || (state === 'partial' && (Math.floor(cycle) + i) % 2 === 0);
          const failed = !passes && x > -0.75;
          impulse.visible = !failed;
          impulse.position.set(Math.min(2.8, x), lane.y, lane.z);
        });
      }
    },
  };
}

/* ───────────────────── taste bud and olfactory epithelium ───────────────────── */
export type ChemoSenseParams = { sense: 'taste' | 'smell' };

export function tasteScene(): SchematicScene<ChemoSenseParams> {
  const group = new THREE.Group();
  mesh(group, new THREE.BoxGeometry(3.4, 1.7, 0.5), mat('#e6a2a0', 0.2), [0, 0, -0.5]);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const cell = mesh(group, new THREE.SphereGeometry(0.2, 18, 14), mat(i % 3 ? '#f2c078' : '#e08f5b', 0.9), [Math.cos(a) * 0.34, -0.05, Math.sin(a) * 0.24]);
    cell.scale.set(0.8, 3.2, 0.8);
    cell.rotation.z = Math.cos(a) * 0.34;
    cell.rotation.x = -Math.sin(a) * 0.24;
  }
  mesh(group, new THREE.TorusGeometry(0.2, 0.07, 10, 30), mat('#c96d6a'), [0, 0.82, 0]).rotation.x = Math.PI / 2;
  const fibres: Vec3[][] = [-0.3, 0, 0.3].map((x) => [[x, -0.5, 0.05], [x * 0.5, -1.0, 0.1], [0.6, -1.35, 0.1], [1.9, -1.45, 0.1]]);
  fibres.forEach((f) => tube(group, f, 0.03, mat('#e8c85a')));
  const impulses = fibres.map((f) => bead(group, f, 0.07, '#ffffff'));
  const molecules = Array.from({ length: 6 }, () => sphere(group, [0, 1.5, 0], 0.055, mat('#60d394')));
  return {
    group,
    camera: { position: [0.2, 0.5, 5.6], target: [0.2, -0.1, 0] },
    labels: () => [label('pore', [0, 0.92, 0], 'Taste pore: tastants bind here'), label('cells', [-0.5, 0.25, 0.3], 'Receptor cells (specialised epithelium, not neurons)'), label('nerve', [1.6, -1.45, 0.1], 'Afferents: CN VII, IX, X → solitary nucleus'), label('epi', [-1.6, 0.6, 0], 'Tongue epithelium')],
    update: (time) => {
      molecules.forEach((m, i) => { const u = frac(time * 0.35 + i / 6); m.position.set(Math.sin(i * 2.1) * 0.45 * (1 - u), 1.6 - u * 0.95, Math.cos(i * 1.7) * 0.3 * (1 - u)); });
      impulses.forEach((b, i) => { b.mesh.visible = time > 0; b.set(frac(time * 0.4 + i / 3)); });
    },
  };
}

export function olfactionScene(): SchematicScene<ChemoSenseParams> {
  const group = new THREE.Group();
  mesh(group, new THREE.BoxGeometry(3.4, 0.55, 0.7), mat('#f0c6b6', 0.25), [0, -0.75, -0.2]);
  for (let i = 0; i < 9; i++) if (i % 2 === 0) mesh(group, new THREE.BoxGeometry(0.32, 0.18, 0.7), mat('#e6dcc3', 0.85), [-1.55 + i * 0.39, -0.05, -0.2]);
  const bulbs = [-0.8, 0, 0.8].map((x, i) => sphere(group, [x, 0.55, 0], 0.22, mat(['#7dd3fc', '#fca5a5', '#86efac'][i], 0.75)));
  const axons: { path: Vec3[]; color: string }[] = [];
  for (let i = 0; i < 12; i++) {
    const x = -1.45 + i * 0.26, type = i % 3;
    const cell = mesh(group, new THREE.SphereGeometry(0.085, 14, 10), mat(['#38bdf8', '#f87171', '#4ade80'][type]), [x, -0.72, 0.05]);
    cell.scale.y = 1.7;
    for (const dx of [-0.05, 0, 0.05]) tube(group, [[x, -0.85, 0.05], [x + dx, -1.12, 0.05]], 0.006, mat('#f8fafc'), undefined, 6);
    const path: Vec3[] = [[x, -0.6, 0.05], [x * 0.85, -0.1, 0], [[-0.8, 0, 0.8][type], 0.45, 0]];
    tube(group, path, 0.012, mat(['#38bdf8', '#f87171', '#4ade80'][type]));
    axons.push({ path, color: '#ffffff' });
  }
  const tract: Vec3[] = [[0, 0.75, 0], [0.7, 1.05, 0], [1.9, 1.1, -0.2]];
  tube(group, tract, 0.09, mat('#e8c85a'));
  bulbs.forEach((_, i) => tube(group, [[[-0.8, 0, 0.8][i], 0.7, 0], [0.7, 1.05, 0]], 0.02, mat('#e8c85a')));
  const impulses = axons.map((a) => bead(group, a.path, 0.04, a.color));
  const molecules = Array.from({ length: 10 }, (_, i) => sphere(group, [-1.4 + i * 0.3, -1.5, 0.1], 0.045, mat('#c084fc')));
  return {
    group,
    camera: { position: [0.2, 0.3, 5.8], target: [0.15, -0.15, 0] },
    labels: () => [label('air', [-1.4, -1.45, 0.2], 'Odorants dissolve in mucus'), label('osn', [1.5, -0.75, 0.1], 'Olfactory sensory neurons (with cilia)'), label('crib', [-1.6, -0.05, 0.2], 'Cribriform plate'), label('glom', [-0.95, 0.75, 0], 'Olfactory bulb glomeruli'), label('tract', [1.85, 1.1, -0.2], 'Olfactory tract → cortex (CN I)')],
    update: (time) => {
      molecules.forEach((m, i) => { const u = frac(time * 0.3 + i / 10); m.position.y = -1.55 + u * 0.42; });
      impulses.forEach((b, i) => { b.mesh.visible = time > 0; b.set(frac(time * 0.25 + (i % 4) / 4)); });
    },
  };
}

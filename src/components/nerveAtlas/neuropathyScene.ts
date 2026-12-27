/** Enlarged, schematic nerve: fascicle cross-section plus a healthy and a lesioned fibre side by side. */
import * as THREE from 'three';
import type { SchematicScene } from '@/components/atlas3d/SchematicViewer';
import { capsule, frac, mat, mesh, sphere, tube } from '@/components/atlas3d/kit3d';
import type { Label } from '@/components/atlas3d/AtlasViewer';
import type { Vec3 } from '@/lib/atlas3d/geometry';
import { WALLERIAN_DAYS, type NerveLesion, type Severity } from '@/data/nerveAtlas/conduction';

export type NerveParams = { lesion: NerveLesion; severity: Severity; days: number; system: 'pns' | 'cns' };

const label = (id: string, position: Vec3, text: string, tone?: Label['tone']): Label => ({ id, position, text, tone });
const INTERNODES = 8;
const START = -2.6, END = 2.6, STEP = (END - START) / INTERNODES;
const HEALTHY_Y = 0.55, LESION_Y = -0.65;
const seeded = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

/** Which internodes of the lesioned fibre are stripped / squeezed, and where the axon is broken. */
function damage({ lesion, severity, days }: NerveParams) {
  const bare = new Set<number>();
  if (lesion === 'segmental') [[3], [2, 5], [1, 3, 5, 6]][severity - 1].forEach((i) => bare.add(i));
  if (lesion === 'mixed') [[3], [2, 4], [1, 3, 4]][severity - 1].forEach((i) => bare.add(i));
  /** internode index from which the axon has degenerated; INTERNODES = intact */
  let lostFrom = INTERNODES, cut: number | null = null;
  if (lesion === 'axonotmesis' || lesion === 'ischaemic' || (lesion === 'mixed' && severity === 3)) {
    cut = lesion === 'mixed' ? 6 : 4;
    if (days >= WALLERIAN_DAYS || lesion !== 'axonotmesis') lostFrom = cut;
  }
  if (lesion === 'dying-back') lostFrom = [7, 6, 4][severity - 1];
  const squeeze = lesion === 'neurapraxia' ? [0.75, 0.55, 0.38][severity - 1] : 1;
  const thin = lesion === 'diffuse' ? [0.75, 0.6, 0.48][severity - 1] : lesion === 'remyelination' ? 0.68 : 1;
  return { bare, lostFrom, cut, squeeze, thin };
}

export function nerveScene(): SchematicScene<NerveParams> {
  const group = new THREE.Group();
  const pns = new THREE.Group(), cns = new THREE.Group();
  group.add(pns, cns);

  /* cross-section block */
  const trunk = new THREE.Group();
  trunk.position.set(-4.2, 0, -0.4);
  trunk.rotation.y = 0.55;
  pns.add(trunk);
  const cylinder = (parent: THREE.Object3D, r: number, length: number, color: string, opacity: number, position: Vec3, open = false) => {
    const g = new THREE.CylinderGeometry(r, r, length, 40, 1, open);
    g.rotateZ(Math.PI / 2);
    return mesh(parent, g, mat(color, opacity), position);
  };
  cylinder(trunk, 1.35, 1.5, '#e7c58b', 0.28, [0, 0, 0], true);
  const fascicles: [number, number, number][] = [[0.55, 0.45, 0.48], [-0.5, 0.5, 0.42], [-0.15, -0.55, 0.55], [0.72, -0.38, 0.32]];
  const dots: { m: THREE.Mesh; fascicle: number }[] = [];
  fascicles.forEach(([y, z, r], f) => {
    cylinder(trunk, r, 1.62, '#b07a4a', 0.45, [0, y, z], true);
    cylinder(trunk, r * 0.96, 0.04, '#f6dfc0', 0.85, [0.78, y, z]);
    for (let i = 0; i < Math.round(r * r * 110); i++) {
      const rr = Math.sqrt(seeded(i, f + 1)) * r * 0.86, a = seeded(i, f + 9) * Math.PI * 2;
      const at: Vec3 = [0.81, y + Math.cos(a) * rr, z + Math.sin(a) * rr];
      const ring = mesh(trunk, new THREE.TorusGeometry(0.042, 0.018, 6, 14), mat('#fff8e1'), at);
      ring.rotation.y = Math.PI / 2;
      dots.push({ m: sphere(trunk, at, 0.026, mat('#c99700')), fascicle: f });
    }
  });
  const artery = tube(trunk, [[-0.85, 1.12, 0.1], [-0.2, 1.05, 0.35], [0.35, 1.18, 0.05], [0.9, 1.1, 0.2]], 0.06, mat('#e0433f'));
  tube(trunk, [[-0.85, 0.05, 0.02], [-0.1, 0.02, -0.12], [0.5, 0.12, -0.05], [0.9, 0.05, 0.05]], 0.035, mat('#e0433f'));
  tube(trunk, [[-0.85, -1.1, 0.3], [0, -1.18, 0.05], [0.9, -1.08, 0.25]], 0.06, mat('#4f6fd8'));
  const clot = sphere(trunk, [0.1, 1.11, 0.22], 0.13, mat('#3b0a0a'));

  /* two longitudinal fibres */
  const fibre = (y: number) => {
    const g = new THREE.Group();
    pns.add(g);
    sphere(g, [START - 0.32, y, 0], 0.24, mat('#d9a441'));
    const pieces = Array.from({ length: INTERNODES }, (_, i) => {
      const x = START + STEP * (i + 0.5);
      const axon = cylinder(g, 0.055, STEP + 0.02, '#f2c94c', 1, [x, y, 0]);
      const myelin = new THREE.Mesh(capsule(0.17, STEP - 0.45, 6), mat('#f3efe2', 0.62));
      myelin.rotation.z = Math.PI / 2;
      myelin.position.set(x, y, 0);
      g.add(myelin);
      const nucleus = sphere(g, [x, y + 0.18, 0.04], 0.065, mat('#8b6fc9'));
      const channels = Array.from({ length: 7 }, (_, k) => sphere(g, [x - STEP / 2 + 0.09 + k * ((STEP - 0.18) / 6), y + 0.065, 0.02], 0.022, mat('#22d3ee')));
      const debris = Array.from({ length: 3 }, (_, k) => {
        const d = sphere(g, [x - 0.18 + k * 0.18, y + (seeded(i, k) - 0.5) * 0.12, 0], 0.07, mat('#a8883c'));
        d.scale.set(1.2, 0.75, 0.75);
        return d;
      });
      return { axon, myelin, nucleus, channels, debris };
    });
    const muscle = new THREE.Mesh(capsule(0.3, 0.45), mat('#c0564f'));
    muscle.position.set(END + 0.45, y, 0);
    g.add(muscle);
    const pulse = sphere(g, [START, y, 0], 0.12, new THREE.MeshBasicMaterial({ color: '#67e8f9', transparent: true, depthTest: false }));
    pulse.renderOrder = 6;
    return { pieces, muscle, pulse };
  };
  const healthy = fibre(HEALTHY_Y);
  const lesioned = fibre(LESION_Y);
  const clamp = new THREE.Group();
  pns.add(clamp);
  mesh(clamp, new THREE.BoxGeometry(0.55, 0.22, 0.6), mat('#64748b'), [0, LESION_Y + 0.3, 0]);
  mesh(clamp, new THREE.BoxGeometry(0.55, 0.22, 0.6), mat('#64748b'), [0, LESION_Y - 0.3, 0]);
  const macrophages = Array.from({ length: 4 }, (_, i) => sphere(pns, [0, LESION_Y - 0.34, 0.1], 0.14, mat('#7dd3a8', 0.9)));

  /* central nervous system: one oligodendrocyte, many axons */
  const cnsAxons = [0.75, 0, -0.75].map((y, a) => {
    cylinder(cns, 0.06, 6, '#f2c94c', 1, [0, y, 0]);
    return Array.from({ length: 5 }, (_, i) => {
      const myelin = new THREE.Mesh(capsule(0.16, 0.65, 6), mat('#f3efe2', 0.65));
      myelin.rotation.z = Math.PI / 2;
      myelin.position.set(-2.4 + i * 1.2, y, 0);
      cns.add(myelin);
      return { myelin, plaque: a < 2 && (i === 2 || (a === 0 && i === 3)) };
    });
  });
  for (const x of [-1.2, 1.2]) {
    sphere(cns, [x, 0.38, 0.7], 0.24, mat('#8b6fc9'));
    for (const y of [0.75, 0, -0.75]) for (const dx of [-1.2, 0]) if (Math.abs(x + dx) <= 2.4) tube(cns, [[x, 0.38, 0.7], [x + dx * 0.6, (y + 0.38) / 2, 0.45], [x + dx, y, 0.14]], 0.022, mat('#8b6fc9'), undefined, 24);
  }
  const lymphocytes = Array.from({ length: 6 }, (_, i) => sphere(cns, [0.1 + seeded(i, 3) * 1.2, 0.2 + seeded(i, 4) * 0.8, 0.35], 0.11, mat('#38bdf8')));
  const cnsPulses = [0.75, 0, -0.75].map((y) => {
    const p = sphere(cns, [-3, y, 0], 0.11, new THREE.MeshBasicMaterial({ color: '#67e8f9', transparent: true, depthTest: false }));
    p.renderOrder = 6;
    return p;
  });

  /** x position of an impulse: hops over myelin, crawls over bare axon, stops at a block. */
  const travel = (time: number, durations: number[], blockAt: number) => {
    const total = durations.reduce((a, b) => a + b, 0);
    let t = frac(time / (total + 0.5)) * (total + 0.5);
    for (let i = 0; i < durations.length; i++) {
      if (i >= blockAt) return { x: START + STEP * blockAt, fade: true };
      if (t <= durations[i]) {
        const u = t / durations[i];
        // saltatory: dwell at the node, then jump
        const eased = durations[i] <= 0.2 ? (u < 0.6 ? u * 0.15 : 0.09 + ((u - 0.6) / 0.4) * 0.91) : u;
        return { x: START + STEP * (i + eased), fade: false };
      }
      t -= durations[i];
    }
    return { x: END + 0.2, fade: false };
  };

  return {
    group,
    camera: { position: [0.4, 1.1, 12.5], target: [-0.9, 0, 0] },
    labels: (p) => {
      if (p.system === 'cns') return [label('oligo', [-1.2, 0.62, 0.7], 'One oligodendrocyte wraps several axons', 'strong'), label('plaque', [0.6, 1.05, 0], 'MS plaque: central demyelination', 'warn'), label('cax', [-2.6, -0.95, 0], 'CNS axons')];
      const d = damage(p);
      return [
        label('epi', [-4.2, 1.6, -0.4], 'Epineurium with vasa nervorum'),
        label('peri', [-3.7, -0.9, 0.1], 'Perineurium → fascicle'),
        label('endo', [-3.45, 0.5, 0.1], 'Endoneurium: axons + myelin'),
        label('healthy', [START + 0.2, HEALTHY_Y + 0.48, 0], 'Healthy reference fibre', 'strong'),
        label('node', [START + STEP * 2, HEALTHY_Y - 0.22, 0], 'Node of Ranvier'),
        label('schwann', [START + STEP * 5.5, HEALTHY_Y + 0.34, 0], 'Schwann cell (one per internode)'),
        label('muscle', [END + 0.45, HEALTHY_Y + 0.55, 0], 'Muscle'),
        ...(p.lesion === 'healthy' ? [] : [label('lesion', [START + 0.2, LESION_Y - 0.55, 0], 'Lesioned fibre', 'warn')]),
        ...(d.bare.size ? [label('bare', [START + STEP * ([...d.bare][0] + 0.5), LESION_Y + 0.3, 0], 'Stripped internode: Na⁺ channels spread', 'warn')] : []),
        ...(p.lesion === 'neurapraxia' ? [label('clamp', [0, LESION_Y - 0.5, 0], 'Compression: conduction block', 'warn')] : []),
        ...(d.cut !== null ? [label('cut', [START + STEP * d.cut, LESION_Y - 0.45, 0], d.lostFrom < INTERNODES ? 'Injury; distal axon degenerating' : 'Axon cut; distal stump still excitable', 'warn')] : []),
        ...(p.lesion === 'dying-back' ? [label('dying', [START + STEP * d.lostFrom, LESION_Y - 0.45, 0], 'Far end dies back first', 'warn')] : []),
        ...(p.lesion === 'ischaemic' ? [label('vasa', [-4.0, 1.25, -0.2], 'Occluded nutrient artery', 'warn')] : []),
        ...(p.lesion === 'remyelination' ? [label('remy', [0, LESION_Y - 0.45, 0], 'Thinner, shorter new myelin', 'strong')] : []),
      ];
    },
    update: (time, p) => {
      pns.visible = p.system === 'pns';
      cns.visible = p.system === 'cns';
      if (p.system === 'cns') {
        cnsAxons.forEach((list) => list.forEach((m) => { m.myelin.visible = !m.plaque; }));
        lymphocytes.forEach((l, i) => l.position.setY(0.2 + seeded(i, 4) * 0.8 + Math.sin(time * 1.5 + i) * 0.05));
        cnsPulses.forEach((pulse, a) => {
          const slow = a < 2 ? 1 : 0;
          const u = frac(time / (slow ? 4.5 : 2.2));
          const x = -3 + u * 6;
          const inPlaque = slow && x > -0.6 && x < 1.8;
          pulse.position.x = a === 0 && x > 0.6 ? 0.6 : x;
          (pulse.material as THREE.MeshBasicMaterial).opacity = a === 0 && x > 0.6 ? 0.15 : inPlaque ? 0.55 : 1;
        });
        return;
      }
      const d = damage(p);
      const dress = (f: typeof healthy, isLesion: boolean) => f.pieces.forEach((piece, i) => {
        const gone = isLesion && i >= d.lostFrom;
        const bare = isLesion && d.bare.has(i);
        const squeezed = isLesion && p.lesion === 'neurapraxia' && (i === 3 || i === 4) ? d.squeeze : 1;
        const thin = isLesion ? d.thin : 1;
        piece.axon.visible = !gone && !(isLesion && d.cut === i);
        piece.axon.scale.set(1, squeezed, squeezed);
        piece.myelin.visible = !gone && !bare;
        piece.myelin.scale.set(squeezed * thin, isLesion && p.lesion === 'remyelination' ? 0.72 : 1, squeezed * thin);
        piece.nucleus.visible = !gone && !bare;
        piece.channels.forEach((c) => { c.visible = bare; });
        piece.debris.forEach((o) => { o.visible = gone && p.lesion !== 'dying-back'; });
      });
      dress(healthy, false);
      dress(lesioned, true);
      lesioned.muscle.scale.setScalar(d.lostFrom < INTERNODES && p.days >= 30 ? 0.62 : 1);
      clamp.visible = p.lesion === 'neurapraxia';
      clot.visible = p.lesion === 'ischaemic';
      (artery.material as THREE.MeshStandardMaterial).color.set(p.lesion === 'ischaemic' ? '#7f4a4a' : '#e0433f');
      const share = p.lesion === 'ischaemic' ? [0.3, 0.55, 0.8][p.severity - 1] : ['axonotmesis', 'dying-back', 'mixed'].includes(p.lesion) ? [0.25, 0.45, 0.7][p.severity - 1] : 0;
      dots.forEach((dot, i) => { (dot.m.material as THREE.MeshStandardMaterial).color.set(seeded(i, 21) < share && (p.lesion !== 'ischaemic' || dot.fascicle < 2) ? '#4b3b2a' : '#c99700'); });
      const activeMacrophages = d.bare.size > 0 || d.lostFrom < INTERNODES && p.lesion !== 'dying-back';
      macrophages.forEach((m, i) => {
        m.visible = activeMacrophages;
        const at = d.bare.size ? [...d.bare][i % d.bare.size] + 0.5 : d.lostFrom + 0.4 + i * 0.8;
        m.position.set(START + STEP * Math.min(INTERNODES - 0.4, at) + Math.sin(time + i * 2) * 0.12, LESION_Y - 0.34, 0.1);
      });

      const normal = Array<number>(INTERNODES).fill(0.18);
      healthy.pulse.position.x = travel(time, normal, INTERNODES).x;
      const durations = normal.map((v, i) => (d.bare.has(i) ? 0.75 : p.lesion === 'diffuse' ? v / d.thin ** 2 : p.lesion === 'remyelination' ? 0.26 : p.lesion === 'mixed' ? 0.26 : v));
      let blockAt = INTERNODES;
      if (p.lesion === 'neurapraxia') blockAt = p.severity === 1 && frac(time / 4) < 0.5 ? INTERNODES : 3;
      if (p.lesion === 'segmental' && p.severity === 3) blockAt = 5;
      if (d.cut !== null) blockAt = Math.min(blockAt, d.cut);
      if (d.lostFrom < blockAt) blockAt = d.lostFrom;
      const at = travel(time, durations, blockAt);
      lesioned.pulse.position.x = at.x;
      (lesioned.pulse.material as THREE.MeshBasicMaterial).opacity = at.fade ? 0.2 : 1;
    },
  };
}

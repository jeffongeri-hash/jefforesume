import * as THREE from 'three';
import type { SchematicScene } from '@/components/atlas3d/SchematicViewer';
import { capsule, frac, mat, mesh, sphere, tube } from '@/components/atlas3d/kit3d';
import { STAGES, type StageId } from '@/data/strokeAtlas/window';

export type CellParams = { stage: StageId };

const seeded = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

/** One neuron, its synapse and a capillary with its barrier. Enlarged and schematic, not to scale. */
export function tissueCellScene(): SchematicScene<CellParams> {
  const group = new THREE.Group();
  const soma = new THREE.Group();
  soma.position.set(-0.4, 0.55, 0);
  group.add(soma);
  const membrane = mat('#e9b4a6', 0.62);
  const body = sphere(soma, [0, 0, 0], 0.9, membrane);
  const nucleus = sphere(soma, [0.05, 0, 0], 0.32, mat('#8b5a7a'));
  const processes = mat('#d9a092');
  for (const points of [
    [[-0.75, 0.4, 0], [-1.5, 0.9, 0.2], [-2.2, 1.0, 0.1]], [[-0.8, -0.2, 0], [-1.6, -0.1, -0.3], [-2.3, 0.25, -0.2]],
    [[-0.3, 0.8, 0], [-0.5, 1.5, -0.2], [-0.2, 2.0, -0.3]],
  ] as [number, number, number][][]) tube(soma, points, 0.09, processes);
  tube(soma, [[0.8, 0.1, 0], [1.6, 0.35, 0], [2.3, 0.2, 0]], 0.11, processes);
  const terminal = sphere(group, [2.25, 0.75, 0], 0.34, mat('#c99bd6', 0.85));
  const fragments = Array.from({ length: 16 }, (_, i) => sphere(group, [-0.4 + (seeded(i, 1) - 0.5) * 2.3, 0.55 + (seeded(i, 2) - 0.5) * 1.8, (seeded(i, 3) - 0.5) * 1.4], 0.09 + seeded(i, 4) * 0.14, mat('#6b3352')));

  // Na+/K+ pumps sit on the membrane
  const working = mat('#22c55e'), failed = mat('#6b7280');
  const pumps = Array.from({ length: 12 }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / 12, r = Math.sqrt(1 - y * y), a = i * 2.4;
    const at = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
    const pump = mesh(soma, capsule(0.055, 0.14), working, [at.x * 0.93, at.y * 0.93, at.z * 0.93]);
    pump.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), at);
    return pump;
  });

  const particles = (count: number, color: string, size: number) => Array.from({ length: count }, () => sphere(group, [0, 0, 0], size, new THREE.MeshBasicMaterial({ color })));
  const sodium = particles(34, '#facc15', 0.055);
  const calcium = particles(18, '#22d3ee', 0.065);
  const glutamate = particles(24, '#a855f7', 0.06);
  const water = particles(30, '#60a5fa', 0.045);
  const plasma = particles(34, '#fde68a', 0.05);

  // capillary: endothelial rings; some open when the barrier fails
  const wall = mat('#e2777a', 0.5);
  const segments = Array.from({ length: 14 }, (_, i) => {
    const ring = new THREE.CylinderGeometry(0.36, 0.36, 0.36, 28, 1, true);
    ring.rotateZ(Math.PI / 2);
    return mesh(group, ring, wall, [-2.43 + i * 0.374, -1.3, 0]);
  });
  const reds = particles(18, '#b91c1c', 0.15);
  const leaked = particles(9, '#b91c1c', 0.13);

  const order = STAGES.map((s) => s.id);
  return {
    group,
    camera: { position: [0.2, 0.7, 9.6], target: [0, 0.1, 0] },
    labels: ({ stage }) => {
      const at = order.indexOf(stage);
      return [
        { id: 'capillary', position: [-2.1, -1.85, 0], text: stage === 'barrier' ? 'Barrier open: plasma and red cells leak' : 'Capillary and blood–brain barrier', tone: stage === 'barrier' ? 'warn' : 'default' },
        { id: 'neuron', position: [-0.4, 1.75, 0], text: stage === 'death' || stage === 'barrier' ? 'Dead neuron' : stage === 'cytotoxic' ? 'Swollen neuron' : stage === 'penumbra' ? 'Silent but alive' : 'Neuron', tone: at >= 4 ? 'warn' : 'strong' },
        ...(at < 2 ? [{ id: 'pump', position: [-1.45, 0.3, 0.6] as [number, number, number], text: 'Na⁺/K⁺ pumps working' }] : at < 5 ? [{ id: 'pump', position: [-1.45, 0.3, 0.6] as [number, number, number], text: 'Pumps failed: Na⁺ enters', tone: 'warn' as const }] : []),
        ...(stage === 'excito' ? [{ id: 'glu', position: [2.3, 1.4, 0] as [number, number, number], text: 'Glutamate released; Ca²⁺ enters', tone: 'warn' as const }] : []),
      ];
    },
    update: (time, { stage }) => {
      const at = order.indexOf(stage);
      const dead = at >= order.indexOf('death');
      const swollen = stage === 'cytotoxic' ? 1.32 : stage === 'excito' ? 1.14 : stage === 'energy' ? 1.06 : 1;
      soma.scale.setScalar(dead ? 0.75 : 1);
      body.scale.setScalar(swollen);
      processes.color.set(dead ? '#8a5568' : '#d9a092');
      membrane.color.set(dead ? '#7a3d5c' : stage === 'penumbra' ? '#b7c99a' : '#e9b4a6');
      membrane.opacity = dead ? 0.45 : 0.62;
      nucleus.scale.setScalar(dead ? 0.6 : 1);
      fragments.forEach((f) => { f.visible = dead; });
      terminal.visible = !dead;
      pumps.forEach((p) => { p.visible = !dead; p.material = at >= order.indexOf('energy') ? failed : working; p.scale.setScalar(stage === 'penumbra' ? 0.85 : 1); });

      // Na+ waits outside while pumps work, then drifts in
      const inside = at >= order.indexOf('energy') && !dead;
      sodium.forEach((ion, i) => {
        ion.visible = !dead;
        const a = seeded(i, 5) * Math.PI * 2, b = Math.acos(2 * seeded(i, 6) - 1);
        const u = frac(time * 0.16 + seeded(i, 7));
        const r = inside ? 1.45 - u * 1.05 : 1.25 + 0.05 * Math.sin(time + i);
        ion.position.set(-0.4 + Math.sin(b) * Math.cos(a) * r, 0.55 + Math.cos(b) * r, Math.sin(b) * Math.sin(a) * r);
      });
      glutamate.forEach((g, i) => {
        g.visible = stage === 'excito';
        const u = frac(time * 0.3 + i / glutamate.length);
        g.position.set(2.1 - u * 1.5, 0.75 - u * 0.2 + (seeded(i, 8) - 0.5) * 0.6, (seeded(i, 9) - 0.5) * 0.7);
      });
      calcium.forEach((c, i) => {
        c.visible = stage === 'excito' || stage === 'cytotoxic';
        const u = frac(time * 0.2 + i / calcium.length);
        const a = seeded(i, 10) * Math.PI * 2;
        const r = 1.5 - u * 1.1;
        c.position.set(-0.4 + Math.cos(a) * r, 0.55 + Math.sin(a) * r, (seeded(i, 11) - 0.5) * 0.8);
      });
      water.forEach((w, i) => {
        w.visible = stage === 'cytotoxic';
        const u = frac(time * 0.22 + i / water.length), a = seeded(i, 12) * Math.PI * 2;
        const r = 1.9 - u * 1.2;
        w.position.set(-0.4 + Math.cos(a) * r, 0.55 + Math.sin(a) * r, (seeded(i, 13) - 0.5) * 1.1);
      });
      const leaking = stage === 'barrier';
      segments.forEach((s, i) => { s.visible = !leaking || (i !== 5 && i !== 9); });
      plasma.forEach((p, i) => {
        p.visible = leaking;
        const u = frac(time * 0.12 + seeded(i, 14));
        const gap = i % 2 ? 5 : 9;
        p.position.set(-2.43 + gap * 0.374 + (seeded(i, 15) - 0.5) * 1.6 * u, -1.0 + u * 1.3, (seeded(i, 16) - 0.5) * u);
      });
      leaked.forEach((r, i) => {
        r.visible = leaking;
        const gap = i % 2 ? 5 : 9;
        r.position.set(-2.43 + gap * 0.374 + (seeded(i, 17) - 0.5) * 0.8, -0.78 + seeded(i, 18) * 0.35, (seeded(i, 19) - 0.5) * 0.6);
      });
      const speed = stage === 'normal' || stage === 'barrier' ? 0.14 : stage === 'penumbra' ? 0.045 : 0;
      reds.forEach((r, i) => {
        r.visible = stage === 'normal' || stage === 'barrier' ? true : i % 3 === 0;
        r.position.set(-2.45 + frac(time * speed + i / reds.length) * 4.9, -1.3 + (seeded(i, 20) - 0.5) * 0.24, (seeded(i, 21) - 0.5) * 0.24);
      });
    },
  };
}

/** Magnified cutaways of each device's tip, cuff or reservoir. Schematic and not to scale between devices. */
import * as THREE from 'three';
import type { SchematicScene } from '@/components/atlas3d/SchematicViewer';
import type { Label } from '@/components/atlas3d/AtlasViewer';
import { bead, frac, mat, mesh, sphere, tube } from '@/components/atlas3d/kit3d';
import type { Vec3 } from '@/lib/atlas3d/geometry';

export type CloseupParams = { labels: boolean };

/** Open half-pipe so the inside of a vessel shows. */
function vesselShell(group: THREE.Group, radius: number, length: number, color: string, centre: Vec3 = [0, 0, 0]) {
  const geometry = new THREE.CylinderGeometry(radius, radius, length, 36, 1, true, Math.PI * 0.62, Math.PI * 1.36);
  const m = mesh(group, geometry, mat(color, 0.34), centre);
  m.rotation.z = Math.PI / 2;
  return m;
}

function catheter(group: THREE.Group, points: Vec3[], radius: number, color: string, opacity = 1) {
  return tube(group, points, radius, mat(color, opacity), undefined, 120);
}

const disc = (group: THREE.Group, radius: number, depth: number, color: string, position: Vec3, opacity = 1) => {
  const m = mesh(group, new THREE.CylinderGeometry(radius, radius, depth, 36), mat(color, opacity), position);
  m.rotation.z = Math.PI / 2;
  return m;
};

/** Cross-section of the catheter shaft showing its lumens, drawn beside the vessel. */
function lumenSection(group: THREE.Group, lumens: { y: number; z: number; r: number; color: string }[], outer: number, color: string, x: number, y: number) {
  disc(group, outer, 0.04, color, [x, y, 0]);
  for (const l of lumens) disc(group, l.r, 0.052, l.color, [x + 0.004, y + l.y, l.z]);
}

export function buildCloseup(device: string): SchematicScene<CloseupParams> {
  const group = new THREE.Group();
  const labels: Label[] = [];
  const note = (id: string, position: Vec3, text: string, tone?: Label['tone']) => labels.push({ id, position, text, tone });
  const flows: { set: (u: number) => void; speed: number; phase: number }[] = [];
  const stream = (points: Vec3[], color: string, count: number, speed: number, size = 0.028) => {
    for (let i = 0; i < count; i++) {
      const b = bead(group, points, size, color);
      flows.push({ set: b.set, speed, phase: i / count });
    }
  };
  const VEIN = '#3f73e0', PLASTIC = '#22d3ee', SKIN = '#e8b79a';
  const skinSlab = (y: number, width: number, x = 0) => mesh(group, new THREE.BoxGeometry(width, 0.07, 0.7), mat(SKIN, 0.55), [x, y, 0]);
  const hub = (at: Vec3, color: string) => disc(group, 0.11, 0.24, color, at);

  if (device === 'piv' || device === 'extended') {
    const long = device === 'extended';
    const depth = long ? 0.75 : 0.42, tipX = long ? 1.15 : 0.45;
    vesselShell(group, 0.26, 3.4, VEIN);
    skinSlab(depth, 3.4);
    catheter(group, [[-1.35, depth + 0.28, 0], [-0.95, depth, 0], [-0.45, 0.1, 0], [tipX, 0, 0]], 0.07, long ? '#fb923c' : '#f472b6');
    hub([-1.45, depth + 0.31, 0], long ? '#fb923c' : '#f472b6');
    stream([[-1.45, depth + 0.3, 0], [-0.95, depth, 0], [-0.45, 0.1, 0], [tipX, 0, 0], [1.7, -0.04, 0]], '#e0f2fe', 7, 0.3);
    stream([[-1.7, -0.14, 0.05], [1.7, -0.14, 0.05]], '#93c5fd', 8, 0.18);
    note('hub', [-1.45, depth + 0.42, 0], 'Hub at the skin'); note('skin', [1.4, depth + 0.06, 0], 'Skin'); note('vein', [-1.2, -0.27, 0], 'Vein'); note('tip', [tipX, 0.09, 0], long ? 'Tip: longer length held in vein' : 'Short tip, a few cm in', 'strong');
  } else if (device === 'midline') {
    vesselShell(group, 0.34, 3.6, VEIN);
    catheter(group, [[-1.8, 0.62, 0], [-1.35, 0.18, 0], [-0.8, 0.02, 0], [0.75, 0, 0]], 0.09, '#facc15');
    hub([-1.86, 0.68, 0], '#facc15');
    const fold = mesh(group, new THREE.TorusGeometry(0.5, 0.025, 10, 48), mat('#f8fafc', 0.8), [1.15, 0, 0]);
    fold.rotation.y = Math.PI / 2;
    stream([[-1.8, -0.16, 0], [1.8, -0.16, 0]], '#93c5fd', 10, 0.2);
    note('tip', [0.75, 0.12, 0], 'Tip stops short of the chest', 'strong'); note('fold', [1.15, 0.55, 0], 'Axillary level'); note('beyond', [1.6, 0, 0], 'Thorax beyond'); note('vein', [-0.4, -0.36, 0], 'Arm vein');
  } else if (device === 'picc' || device === 'cvc' || device === 'tunneled') {
    // tip in the superior vena cava, then the atrium
    vesselShell(group, 0.55, 2.6, VEIN, [-0.35, 0, 0]);
    const atrium = mesh(group, new THREE.SphereGeometry(0.85, 36, 24, 0, Math.PI * 2, 0, Math.PI), mat('#4d67b8', 0.18), [1.6, -0.05, -0.05]);
    atrium.scale.set(1, 0.95, 0.8);
    const junction = mesh(group, new THREE.TorusGeometry(0.56, 0.02, 10, 48), mat('#facc15'), [0.95, 0, 0]);
    junction.rotation.y = Math.PI / 2;
    const colour = device === 'picc' ? PLASTIC : device === 'cvc' ? '#a78bfa' : '#34d399';
    const radius = device === 'picc' ? 0.085 : 0.12;
    catheter(group, [[-1.65, 0.28, 0], [-1.0, 0.1, 0], [0, 0.02, 0], [0.85, 0, 0]], radius, colour, 0.86);
    sphere(group, [0.85, 0, 0], radius, mat(colour));
    if (device === 'cvc') {
      // staggered exit ports along a triple-lumen tip
      const ports: [number, string, string][] = [[0.85, '#f8fafc', 'Distal opening (end)'], [0.55, '#fbbf24', 'Middle opening'], [0.25, '#fb7185', 'Proximal opening']];
      ports.forEach(([x, c, text], i) => { sphere(group, [x, 0.02 + radius * 0.75, radius * 0.45], 0.05, mat(c)); note(`port${i}`, [x, [0.3, 0.52, 1.02][i], radius], text); stream([[x, 0.1, 0.06], [x + 0.5, 0.22 - i * 0.05, 0.1]], c, 3, 0.5, 0.022); });
      lumenSection(group, [{ y: 0.07, z: 0, r: 0.058, color: '#f8fafc' }, { y: -0.06, z: 0.075, r: 0.05, color: '#fbbf24' }, { y: -0.06, z: -0.075, r: 0.05, color: '#fb7185' }], 0.17, colour, -1.75, -0.55);
      note('section', [-1.75, -0.8, 0], 'Shaft cross-section: 3 lumens');
    } else {
      lumenSection(group, [{ y: 0, z: 0.055, r: 0.048, color: '#f8fafc' }, { y: 0, z: -0.055, r: 0.048, color: '#fbbf24' }], 0.13, colour, -1.75, -0.55);
      note('section', [-1.75, -0.85, 0], 'Cross-section: double lumen example');
      stream([[-1.65, 0.28, 0], [-1.0, 0.1, 0], [0.85, 0, 0], [1.6, -0.2, 0.1]], '#e0f2fe', 6, 0.3);
    }
    stream([[-1.65, -0.3, 0.12], [1.8, -0.2, 0.05]], '#93c5fd', 14, 0.32);
    note('svc', [-0.3, -0.42, 0.4], 'Superior vena cava'); note('caj', [0.95, 0.75, 0], 'Cavoatrial junction', 'strong'); note('ra', [1.9, -0.55, 0], 'Right atrium'); note('tip', [0.85, -0.14, 0], 'Tip', 'strong');
    if (device === 'tunneled') {
      skinSlab(0.95, 1.7, -2.05);
      catheter(group, [[-3.0, 1.35, 0], [-2.7, 0.95, 0], [-2.2, 0.72, 0], [-1.85, 0.5, 0], [-1.65, 0.28, 0]], radius, colour);
      const cuff = mesh(group, new THREE.CylinderGeometry(0.2, 0.2, 0.22, 28), mat('#f1f5f9'), [-2.4, 0.8, 0]);
      cuff.rotation.z = Math.PI / 2 - 0.42;
      hub([-3.05, 1.42, 0], colour);
      note('cuff', [-2.4, 0.3, 0], 'Dacron cuff: tissue grows in', 'strong'); note('exit', [-2.75, 1.05, 0], 'Exit site'); note('tunnel', [-2.0, 0.85, 0], 'Subcutaneous tunnel');
    }
  } else if (device === 'port' || device === 'armport') {
    skinSlab(0.62, 2.9, -0.35);
    const body = mesh(group, new THREE.CylinderGeometry(0.46, 0.62, 0.42, 40), mat(device === 'port' ? '#60a5fa' : '#818cf8', 0.45), [-0.9, 0.2, 0]);
    body.userData.pickId = 'reservoir';
    mesh(group, new THREE.CylinderGeometry(0.3, 0.3, 0.16, 36), mat('#f472b6', 0.8), [-0.9, 0.45, 0]); // septum
    mesh(group, new THREE.CylinderGeometry(0.36, 0.36, 0.18, 36), mat('#cbd5e1', 0.7), [-0.9, 0.12, 0]); // chamber
    catheter(group, [[-0.55, 0.1, 0], [0.1, 0.06, 0], [0.8, -0.3, 0], [1.6, -0.45, 0]], 0.08, '#60a5fa');
    catheter(group, [[-1.9, 1.45, 0], [-1.3, 1.45, 0], [-0.95, 1.3, 0], [-0.9, 0.9, 0], [-0.9, 0.14, 0]], 0.03, '#f8fafc');
    mesh(group, new THREE.BoxGeometry(0.32, 0.07, 0.3), mat('#fbbf24'), [-0.9, 1.12, 0]);
    vesselShell(group, 0.3, 1.5, VEIN, [1.45, -0.45, 0]);
    stream([[-1.9, 1.45, 0], [-0.95, 1.3, 0], [-0.9, 0.14, 0], [-0.55, 0.1, 0], [0.8, -0.3, 0], [1.6, -0.45, 0], [2.1, -0.5, 0]], '#e0f2fe', 8, 0.2);
    note('needle', [-1.6, 1.52, 0], 'Non-coring Huber needle'); note('septum', [-0.9, 0.55, 0.3], 'Self-sealing septum', 'strong'); note('res', [-1.35, 0.1, 0.5], 'Reservoir under skin'); note('skin', [0.6, 0.67, 0], 'Skin'); note('cath', [0.45, -0.1, 0], 'Catheter to central vein'); note('vein', [1.9, -0.75, 0], 'Vein');
  } else if (device === 'hd-temp' || device === 'hd-tunneled') {
    vesselShell(group, 0.66, 3.4, VEIN);
    // two D-shaped limbs side by side with staggered tips
    catheter(group, [[-1.8, 0.14, 0], [-0.4, 0.13, 0], [0.45, 0.13, 0]], 0.13, '#ef4444', 0.9);
    catheter(group, [[-1.8, -0.12, 0], [0, -0.12, 0], [1.15, -0.1, 0]], 0.13, '#3b82f6', 0.9);
    for (const [x, y] of [[0.3, 0.27], [0.1, 0.27], [1.0, -0.23], [0.82, -0.23]]) sphere(group, [x, y, 0.08], 0.04, mat('#0f172a'));
    stream([[1.4, 0.45, 0.1], [0.45, 0.14, 0.05], [-0.4, 0.14, 0], [-1.8, 0.15, 0]], '#fecaca', 9, 0.4);
    stream([[-1.8, -0.12, 0], [0, -0.12, 0], [1.15, -0.1, 0], [1.75, -0.25, 0]], '#bfdbfe', 9, 0.4);
    lumenSection(group, [{ y: 0.07, z: 0, r: 0.08, color: '#ef4444' }, { y: -0.07, z: 0, r: 0.08, color: '#3b82f6' }], 0.19, '#e2e8f0', -2.1, -0.5);
    if (device === 'hd-tunneled') {
      const cuff = mesh(group, new THREE.CylinderGeometry(0.3, 0.3, 0.2, 28), mat('#f1f5f9'), [-1.55, 0.01, 0]);
      cuff.rotation.z = Math.PI / 2;
      note('cuff', [-1.55, 0.42, 0], 'Cuff sits in the chest tunnel (shown close)');
    }
    note('a', [0.3, 0.45, 0], 'Red “arterial” limb: draws from the vein', 'strong'); note('v', [1.2, -0.38, 0], 'Blue “venous” limb: returns', 'strong'); note('vein', [-0.9, -0.68, 0], 'Central vein (both limbs)'); note('sec', [-2.1, -0.8, 0], 'Two large lumens');
  } else if (device === 'art-radial') {
    vesselShell(group, 0.24, 3.4, '#e5383f');
    skinSlab(0.45, 3.4);
    catheter(group, [[1.45, 0.75, 0], [1.0, 0.45, 0], [0.5, 0.1, 0], [-0.45, 0, 0]], 0.065, '#f8fafc');
    hub([1.52, 0.78, 0], '#ef4444');
    stream([[-1.8, -0.08, 0], [1.8, -0.08, 0]], '#fecaca', 10, 0.55);
    note('flow', [-1.3, -0.3, 0], 'Arterial flow toward the hand →'); note('tip', [-0.45, 0.1, 0], 'Tip faces into the flow', 'strong'); note('hub', [1.52, 0.92, 0], 'To pressure transducer'); note('warn', [0.3, -0.35, 0], 'No drugs', 'warn');
  } else {
    // intraosseous: cortex, marrow and needle
    const shell = mesh(group, new THREE.CylinderGeometry(0.62, 0.62, 2.6, 36, 1, true, Math.PI * 0.62, Math.PI * 1.36), mat('#e7dfcb', 0.95), [0, -0.4, 0]);
    shell.rotation.z = Math.PI / 2;
    const marrow = mesh(group, new THREE.CylinderGeometry(0.5, 0.5, 2.55, 36), mat('#b4535a', 0.28), [0, -0.4, 0]);
    marrow.rotation.z = Math.PI / 2;
    skinSlab(0.75, 2.6);
    mesh(group, new THREE.CylinderGeometry(0.055, 0.055, 1.5, 14), mat('#cbd5e1', 1, { metalness: 0.5 }), [0, 0.3, 0]);
    mesh(group, new THREE.CylinderGeometry(0.2, 0.14, 0.2, 24), mat('#fcd34d'), [0, 1.1, 0]);
    stream([[0, 1.2, 0], [0, -0.4, 0], [0.5, -0.5, 0.15], [1.2, -0.55, 0.1], [1.7, -0.9, 0]], '#e0f2fe', 9, 0.22);
    note('cortex', [-0.9, 0.2, 0], 'Bone cortex'); note('marrow', [-0.6, -0.55, 0.4], 'Marrow sinusoids', 'strong'); note('skin', [1.0, 0.8, 0], 'Skin and soft tissue'); note('out', [1.6, -0.95, 0], 'Drains to veins');
  }

  const wide = device === 'tunneled' ? -0.6 : 0;
  return {
    group,
    labels: ({ labels: on }) => (on ? labels : []),
    update: (time) => flows.forEach((f) => f.set(frac(time * f.speed + f.phase))),
    camera: { position: [wide + 0.6, 0.9, device === 'tunneled' ? 8.6 : device === 'hd-temp' || device === 'hd-tunneled' || device === 'picc' || device === 'cvc' ? 6.6 : 5.8], target: [wide, device === 'port' || device === 'armport' ? 0.35 : device === 'io' ? 0.1 : 0.1, 0] },
  };
}

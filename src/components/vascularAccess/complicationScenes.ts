/** Schematic tissue cutaways for each complication. Not to scale and not scans. */
import * as THREE from 'three';
import type { SchematicScene } from '@/components/atlas3d/SchematicViewer';
import type { Label } from '@/components/atlas3d/AtlasViewer';
import { bead, frac, mat, mesh, sphere, tube } from '@/components/atlas3d/kit3d';
import type { Vec3 } from '@/lib/atlas3d/geometry';
import type { CutScene } from '@/data/vascularAccess/complications';

export function buildCut(id: CutScene): SchematicScene<null> {
  const group = new THREE.Group();
  const labels: Label[] = [];
  const note = (key: string, position: Vec3, text: string, tone?: Label['tone']) => labels.push({ id: key, position, text, tone });
  const updates: ((t: number) => void)[] = [];
  const horizontal = (m: THREE.Mesh) => { m.rotation.z = Math.PI / 2; return m; };
  const shell = (radius: number, length: number, color: string, centre: Vec3, opacity = 0.34) =>
    horizontal(mesh(group, new THREE.CylinderGeometry(radius, radius, length, 36, 1, true, Math.PI * 0.62, Math.PI * 1.36), mat(color, opacity), centre));
  const slab = (y: number, h: number, color: string, opacity: number, width = 3.8) => mesh(group, new THREE.BoxGeometry(width, h, 0.9), mat(color, opacity), [0, y, -0.15]);
  const line = (points: Vec3[], radius: number, color: string, opacity = 1) => tube(group, points, radius, mat(color, opacity), undefined, 100);
  const stream = (points: Vec3[], color: string, count: number, speed: number, size = 0.03) => {
    for (let i = 0; i < count; i++) {
      const b = bead(group, points, size, color);
      updates.push((t) => b.set(frac(t * speed + i / count)));
    }
  };
  /** A collection that slowly enlarges and resets. */
  const collection = (centre: Vec3, size: Vec3, color: string, opacity: number) => {
    const m = sphere(group, centre, 1, mat(color, opacity));
    m.scale.set(...size);
    updates.push((t) => { const g = 0.45 + 0.55 * Math.min(1, frac(t / 7) * 1.35); m.scale.set(size[0] * g, size[1] * g, size[2] * g); });
    m.scale.set(...size);
    return m;
  };

  const VEIN = '#3f73e0', CATH = '#22d3ee';
  const base = () => {
    slab(0.95, 0.09, '#e8b79a', 0.75);
    slab(0.62, 0.5, '#f2d27a', 0.13);
    slab(-0.62, 0.55, '#a34a4a', 0.2);
    shell(0.34, 3.8, VEIN, [0, 0, 0]);
    note('skin', [-1.75, 1.03, 0.3], 'Skin');
    note('vein', [-1.7, -0.36, 0.2], 'Vein');
  };
  const piv = (tipX = 0.35) => {
    line([[-1.35, 1.28, 0], [-0.95, 0.98, 0], [-0.4, 0.12, 0], [tipX, 0, 0]], 0.075, CATH);
    note('cath', [-1.3, 1.34, 0], 'Catheter');
  };

  if (id === 'infiltration' || id === 'extravasation') {
    base(); piv(0.3);
    const vesicant = id === 'extravasation';
    const color = vesicant ? '#fb923c' : '#bae6fd';
    collection([0.45, 0.5, 0.05], [0.95, 0.36, 0.42], color, 0.45);
    stream([[-1.35, 1.28, 0], [-0.4, 0.12, 0], [0.3, 0.02, 0], [0.45, 0.45, 0.1], [1.0, 0.55, 0.15]], color, 12, 0.3, 0.04);
    if (vesicant) {
      const blanch = mesh(group, new THREE.CircleGeometry(0.6, 36), mat('#f8fafc', 0.9), [0.45, 1.01, 0]);
      blanch.rotation.x = -Math.PI / 2;
      note('blanch', [0.45, 1.12, 0], 'Blanched, painful skin', 'warn');
    }
    note('pool', [1.3, 0.55, 0.3], vesicant ? 'Vesicant in tissue' : 'Fluid in tissue', 'strong');
  } else if (id === 'phlebitis') {
    base(); piv(0.5);
    const inflamed = shell(0.42, 2.0, '#ef4444', [0.4, 0, 0], 0.3);
    updates.push((t) => { (inflamed.material as THREE.MeshStandardMaterial).opacity = 0.22 + 0.16 * (0.5 + 0.5 * Math.sin(t * 2)); });
    line([[-0.6, 0.99, 0.2], [0.4, 1.0, 0.2], [1.7, 0.99, 0.2]], 0.05, '#dc2626');
    note('wall', [0.7, -0.45, 0.2], 'Inflamed vein wall', 'warn'); note('streak', [1.4, 1.08, 0.2], 'Red, tender cord', 'strong');
  } else if (id === 'hematoma') {
    base();
    line([[-1.1, 1.5, 0], [-0.2, 0.3, 0], [0.05, -0.15, 0]], 0.035, '#f8fafc');
    collection([0.25, 0.48, 0.05], [0.7, 0.34, 0.45], '#7f1d1d', 0.82);
    stream([[0.0, 0.2, 0.15], [0.15, 0.45, 0.2], [0.55, 0.55, 0.2]], '#ef4444', 8, 0.4, 0.04);
    note('needle', [-1.0, 1.42, 0], 'Needle track'); note('clot', [0.9, 0.6, 0.3], 'Haematoma', 'warn');
  } else if (id === 'exit-infection') {
    base();
    line([[-1.7, 1.35, 0], [-1.25, 0.95, 0], [-0.55, 0.68, 0], [0.1, 0.5, 0], [0.45, 0.08, 0], [1.6, 0, 0]], 0.08, '#34d399');
    const cuff = horizontal(mesh(group, new THREE.CylinderGeometry(0.17, 0.17, 0.2, 24), mat('#f1f5f9'), [-0.7, 0.73, 0]));
    cuff.rotation.z = Math.PI / 2 - 0.35;
    const red = collection([-0.75, 0.78, 0.05], [0.85, 0.22, 0.32], '#ef4444', 0.42);
    red.rotation.z = -0.35;
    for (let i = 0; i < 16; i++) sphere(group, [-1.3 + (i % 8) * 0.17, 0.92 - (i % 8) * 0.05 + (i > 7 ? 0.09 : -0.05), 0.12], 0.028, mat('#fde047'));
    note('exit', [-1.3, 1.1, 0], 'Exit site', 'strong'); note('cuff', [-0.7, 0.45, 0.3], 'Cuff'); note('tunnel', [0.0, 0.8, 0.2], 'Inflamed tunnel', 'warn');
  } else if (id === 'bsi') {
    base(); line([[-1.9, 0.9, 0], [-1.2, 0.2, 0], [-0.3, 0, 0], [0.9, 0, 0]], 0.09, CATH, 0.7);
    stream([[-1.9, 0.9, 0], [-1.2, 0.2, 0], [-0.3, 0, 0], [0.9, 0, 0], [1.85, -0.05, 0]], '#fde047', 16, 0.16, 0.035);
    stream([[-1.9, -0.18, 0.1], [1.9, -0.16, 0.1]], '#fecaca', 10, 0.3, 0.03);
    note('hub', [-1.85, 1.02, 0], 'Hub contamination'); note('bug', [1.3, 0.14, 0], 'Organisms enter blood', 'warn');
  } else if (id === 'occlusion') {
    base(); line([[-1.8, 0.95, 0], [-1.1, 0.2, 0], [-0.2, 0, 0], [0.75, 0, 0]], 0.1, CATH, 0.6);
    const sleeve = horizontal(mesh(group, new THREE.CylinderGeometry(0.17, 0.14, 0.75, 24, 1, true), mat('#f9a8d4', 0.5), [0.5, 0, 0]));
    sleeve.userData.pickId = 'sleeve';
    sphere(group, [0.88, 0, 0], 0.13, mat('#7f1d1d'));
    stream([[-1.8, 0.95, 0], [-1.1, 0.2, 0], [-0.2, 0, 0], [0.72, 0, 0]], '#e0f2fe', 4, 0.05);
    note('sleeve', [0.35, 0.28, 0], 'Fibrin sheath', 'strong'); note('plug', [1.1, -0.12, 0], 'Clot at the tip', 'warn');
  } else if (id === 'dvt') {
    base(); line([[-1.8, 0.95, 0], [-1.1, 0.2, 0], [-0.2, 0.05, 0], [1.6, 0.05, 0]], 0.09, CATH);
    const clot = horizontal(mesh(group, new THREE.CylinderGeometry(0.3, 0.24, 1.7, 28), mat('#7c2d44', 0.72), [0.35, -0.02, -0.03]));
    updates.push((t) => { clot.scale.y = 0.6 + 0.4 * Math.min(1, frac(t / 8) * 1.4); });
    stream([[-1.9, -0.2, 0.2], [-0.7, -0.26, 0.2], [-0.5, -0.27, 0.2]], '#93c5fd', 5, 0.08);
    note('clot', [0.6, 0.42, 0.2], 'Thrombus around catheter', 'warn'); note('up', [1.7, -0.35, 0.2], 'Toward the heart');
  } else if (id === 'damage') {
    base(); line([[-1.9, 1.55, 0], [-1.45, 1.35, 0], [-1.2, 1.27, 0]], 0.09, CATH);
    line([[-1.03, 1.22, 0], [-0.7, 1.0, 0], [-0.25, 0.1, 0], [0.9, 0, 0]], 0.09, CATH);
    stream([[-1.12, 1.25, 0.05], [-1.0, 1.5, 0.25], [-0.75, 1.1, 0.4]], '#bae6fd', 7, 0.6, 0.035);
    const clamp = mesh(group, new THREE.BoxGeometry(0.14, 0.34, 0.34), mat('#f8fafc'), [-0.78, 1.08, 0]);
    clamp.rotation.z = 0.7;
    note('split', [-1.15, 1.62, 0.2], 'Split: leak and air entry', 'warn'); note('clamp', [-0.3, 1.2, 0.2], 'Clamp patient side', 'strong');
  } else if (id === 'air') {
    base(); line([[-1.9, 1.5, 0], [-1.2, 0.95, 0], [-0.55, 0.1, 0], [0.4, 0, 0]], 0.1, '#a78bfa', 0.55);
    stream([[-2.0, 1.6, 0], [-1.2, 0.95, 0], [-0.55, 0.1, 0], [0.4, 0, 0], [1.9, 0.05, 0]], '#ffffff', 14, 0.25, 0.06);
    note('open', [-1.8, 1.6, 0], 'Open hub, patient upright', 'warn'); note('air', [1.3, 0.3, 0], 'Air travels to right heart', 'strong');
  } else if (id === 'pneumothorax' || id === 'hemothorax') {
    const blood = id === 'hemothorax';
    for (let i = 0; i < 4; i++) { const rib = mesh(group, new THREE.TorusGeometry(1.25, 0.07, 10, 60, Math.PI), mat('#e7dfcb', 0.75), [0, 0.75 - i * 0.48, 0]); rib.rotation.set(Math.PI / 2, 0, Math.PI); }
    const lung = sphere(group, [-0.1, 0.0, 0.25], 1, mat('#f4a3b4', 0.7));
    lung.scale.set(0.82, 0.95, 0.55);
    if (blood) {
      const pool = mesh(group, new THREE.SphereGeometry(1, 36, 18, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat('#991b1b', 0.8), [0, -0.5, 0.25]);
      updates.push((t) => pool.scale.set(1.02, 0.25 + 0.5 * Math.min(1, frac(t / 8) * 1.4), 0.7));
      pool.scale.set(1.02, 0.6, 0.7);
      note('blood', [0.9, -0.85, 0.5], 'Blood or infusate in pleura', 'warn');
    } else {
      updates.push((t) => { const c = 1 - 0.45 * Math.min(1, frac(t / 8) * 1.4); lung.scale.set(0.82 * c, 0.95 * c, 0.55 * c); lung.position.x = -0.1 - (1 - c) * 0.5; });
      note('air', [0.95, 0.3, 0.5], 'Air in pleural space', 'warn');
    }
    line([[1.9, 1.55, 0.6], [1.0, 1.0, 0.45], [0.42, 0.62, 0.35]], 0.03, '#f8fafc');
    note('needle', [1.75, 1.6, 0.6], 'Needle from clavicle region'); note('lung', [-0.7, 0.45, 0.8], 'Lung', 'strong'); note('rib', [-1.25, 0.8, 0.2], 'Ribs');
  } else if (id === 'irritation') {
    shell(0.36, 1.8, VEIN, [-1.1, 0.35, 0]);
    const ra = sphere(group, [0.7, -0.05, -0.05], 0.95, mat('#4d67b8', 0.24));
    updates.push((t) => { const beat = frac(t / 1.6); ra.scale.setScalar(1 + 0.05 * Math.sin(t * 8) + (beat > 0.82 ? 0.08 : 0)); });
    line([[-2.1, 0.42, 0], [-0.7, 0.32, 0], [0.5, 0.05, 0], [1.3, -0.35, 0.1], [1.45, -0.55, 0.15]], 0.07, CATH);
    const spark = sphere(group, [1.48, -0.58, 0.16], 0.13, new THREE.MeshBasicMaterial({ color: '#fde047', transparent: true }));
    updates.push((t) => { spark.visible = frac(t / 1.6) > 0.78; });
    note('svc', [-1.6, -0.1, 0], 'Superior vena cava'); note('ra', [0.7, 0.98, 0], 'Right atrium'); note('touch', [1.6, -0.75, 0.2], 'Tip against the wall: ectopy', 'warn');
  } else if (id === 'pinch') {
    const bone = (y: number, label: string) => { mesh(group, new THREE.CylinderGeometry(0.3, 0.3, 1.1, 28), mat('#e7dfcb'), [0, y, 0]).rotation.x = Math.PI / 2; note(label, [0, y + (y > 0 ? 0.36 : -0.36), 0.55], label, 'strong'); };
    bone(0.48, 'Clavicle'); bone(-0.48, 'First rib');
    const inner = mesh(group, new THREE.CylinderGeometry(0.055, 0.055, 0.34, 16), mat('#60a5fa'), [0, 0, 0]);
    inner.rotation.z = Math.PI / 2;
    line([[-1.8, 0.45, 0], [-0.9, 0.15, 0], [-0.17, 0, 0]], 0.1, '#60a5fa');
    line([[0.17, 0, 0], [0.9, -0.12, 0], [1.8, -0.35, 0]], 0.1, '#60a5fa');
    stream([[-1.8, 0.45, 0.12], [-0.17, 0.0, 0.1], [0.17, 0, 0.1], [1.8, -0.35, 0.12]], '#e0f2fe', 6, 0.08);
    note('squeeze', [0.55, 0.15, 0.3], 'Pinched segment', 'warn');
  } else {
    slab(1.05, 0.09, '#e8b79a', 0.75);
    shell(0.36, 3.8, VEIN, [0, 0.3, 0]);
    shell(0.28, 3.8, '#e5383f', [0, -0.45, 0]);
    line([[-1.6, 1.65, 0], [-0.8, 1.05, 0], [-0.2, 0.3, 0], [0.2, -0.45, 0], [1.3, -0.45, 0]], 0.1, '#a78bfa');
    stream([[1.3, -0.45, 0.1], [0.2, -0.45, 0.1], [-0.2, 0.3, 0.1], [-0.8, 1.05, 0.1], [-1.6, 1.65, 0.1]], '#f87171', 14, 0.7, 0.045);
    note('v', [1.6, 0.72, 0], 'Vein'); note('a', [1.6, -0.82, 0], 'Artery', 'strong'); note('through', [0.5, -0.1, 0.3], 'Passed through the vein into artery', 'warn');
  }

  return {
    group,
    labels: () => labels,
    update: (time) => updates.forEach((u) => u(time)),
    camera: { position: [0.7, 1.3, 6.4], target: [0, 0.2, 0] },
  };
}

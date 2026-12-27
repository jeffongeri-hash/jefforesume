/** Schematic 3D cutaways for vessel physiology and pathology. Enlarged and simplified — not to scale, not imaging. */
import * as THREE from 'three';
import type { SchematicScene } from '@/components/atlas3d/SchematicViewer';
import { bead, frac, mat, mesh, sphere, tube } from '@/components/atlas3d/kit3d';
import type { Label } from '@/components/atlas3d/AtlasViewer';
import type { Vec3 } from '@/lib/atlas3d/geometry';
import { VESSEL_TYPES, poiseuille, type VesselType } from '@/data/vascularAtlas/physiology';
import type { PathologyId } from '@/data/vascularAtlas/pathology';

const label = (id: string, position: Vec3, text: string, tone?: Label['tone']): Label => ({ id, position, text, tone });

/** Cylindrical shell along +x with a wedge removed toward the viewer. `radius(x)` allows bulges and narrowings. */
function shell(x0: number, x1: number, inner: (x: number) => number, outer: (x: number) => number, material: THREE.Material, parent: THREE.Object3D, open = 0.62) {
  const nx = 48, na = 48;
  const positions: number[] = [], index: number[] = [];
  const start = Math.PI * open, span = Math.PI * (2 - open) ; // wedge faces +z/+y
  const grid = (radius: (x: number) => number) => {
    const base = positions.length / 3;
    for (let i = 0; i <= nx; i++) {
      const x = x0 + ((x1 - x0) * i) / nx, r = radius(x);
      for (let j = 0; j <= na; j++) {
        const a = start * 0.5 + (span * j) / na + Math.PI / 4;
        positions.push(x, Math.cos(a) * r, Math.sin(a) * r);
      }
    }
    for (let i = 0; i < nx; i++) for (let j = 0; j < na; j++) {
      const p = base + i * (na + 1) + j, q = p + na + 1;
      index.push(p, q, p + 1, p + 1, q, q + 1);
    }
    return base;
  };
  const a = grid(outer), b = grid(inner);
  // close the cut edges and both ends
  for (let i = 0; i < nx; i++) for (const j of [0, na]) {
    const p = a + i * (na + 1) + j, q = p + na + 1, r = b + i * (na + 1) + j, s = r + na + 1;
    index.push(p, r, q, q, r, s);
  }
  for (const i of [0, nx]) for (let j = 0; j < na; j++) {
    const p = a + i * (na + 1) + j, r = b + i * (na + 1) + j;
    index.push(p, p + 1, r, r, p + 1, r + 1);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return mesh(parent, geometry, material);
}

const bump = (x: number, width: number) => Math.exp(-((x / width) ** 2));

function redCells(parent: THREE.Object3D, count: number, size: number, color = '#d92d2d') {
  return Array.from({ length: count }, () => {
    const cell = mesh(parent, new THREE.SphereGeometry(size, 14, 10), mat(color));
    cell.scale.set(0.55, 1, 1);
    return cell;
  });
}

/* ───────────────────── six vessel walls side by side ───────────────────── */
export type WallParams = { focus: VesselType['id'] | 'all'; radius: number; expand: boolean };

export function wallScene(): SchematicScene<WallParams> {
  const group = new THREE.Group();
  const columns = VESSEL_TYPES.map((type, k) => {
    const holder = new THREE.Group();
    holder.position.set(((k % 3) - 1) * 3.1, k < 3 ? 1.05 : -1.05, 0);
    group.add(holder);
    return { type, holder, built: '', cells: [] as THREE.Mesh[] };
  });
  const rebuild = (c: (typeof columns)[number], p: WallParams) => {
    const { type, holder } = c;
    holder.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } });
    holder.clear();
    const active = p.focus === 'all' || p.focus === type.id;
    const radius = p.focus === type.id ? p.radius : 1;
    const lumen = type.lumen * radius;
    // constriction shortens and thickens smooth muscle (wall volume roughly conserved)
    const media = type.media ? Math.sqrt(lumen * lumen + (type.lumen + type.media) ** 2 - type.lumen ** 2) - lumen : 0;
    const step = p.expand && p.focus !== 'all' ? 0.34 : 0.14;
    const layers: { from: number; to: number; color: string; x1: number }[] = [];
    let r = lumen;
    const push = (thickness: number, color: string, x1: number) => { if (thickness > 0) { layers.push({ from: r, to: r + thickness, color, x1 }); r += thickness; } };
    push(type.intima, '#f7b7b2', 0.75 + step * 2);
    if (type.elastin === 'abundant' || type.elastin === 'laminae') push(0.02, '#f6d84c', 0.75 + step * 1.5);
    if (type.elastin === 'abundant') {
      for (let i = 0; i < 4; i++) { push(media / 4 - 0.012, '#b8464d', 0.75 + step); push(0.012, '#f6d84c', 0.75 + step); }
    } else push(media, '#b8464d', 0.75 + step);
    if (type.elastin === 'laminae') push(0.018, '#f6d84c', 0.75 + step * 0.5);
    push(type.adventitia, '#d8b98a', 0.75);
    if (type.id === 'capillary') layers.push({ from: r, to: r + 0.012, color: '#b9a6d9', x1: 0.9 });
    for (const l of layers) shell(-0.95, l.x1 - (l.color === '#f7b7b2' ? 0 : 0), () => l.from, () => l.to, mat(l.color, active ? 1 : 0.18), holder);
    // smooth muscle cells wrap circumferentially
    if (media > 0.05) for (let i = 0; i < 7; i++) {
      const ring = mesh(holder, new THREE.TorusGeometry(lumen + type.intima + 0.03 + media * 0.9, 0.012, 6, 60), mat('#7d2630', active ? 1 : 0.15), [0.77 + (i / 7) * Math.max(0, step - 0.03), 0, 0]);
      ring.rotation.y = Math.PI / 2;
    }
    if (type.valves) for (const sign of [1, -1]) {
      const cusp = mesh(holder, new THREE.SphereGeometry(lumen * 0.96, 20, 14, 0, Math.PI, 0, Math.PI / 2), mat('#f3c8c2', active ? 0.9 : 0.15), [-0.15, 0, 0]);
      cusp.scale.set(0.95, 0.5, 0.9);
      cusp.rotation.set(sign > 0 ? Math.PI : 0, 0, -Math.PI / 3 * 1);
    }
    c.cells = redCells(holder, type.id === 'capillary' ? 4 : 9, Math.min(0.09, lumen * 0.75), type.id === 'venule' || type.id === 'vein' ? '#8b2f4f' : '#e23a3a');
  };
  return {
    group,
    camera: { position: [1.7, 1.2, 13], target: [0, 0, 0] },
    labels: (p) => {
      if (p.focus === 'all') return columns.map((c, k) => label(c.type.id, [((k % 3) - 1) * 3.1 - 0.9, (k < 3 ? 1.05 : -1.05) + 0.88, 0], c.type.name, 'strong'));
      const k = columns.findIndex((c) => c.type.id === p.focus);
      const c = columns[k];
      const o: Vec3 = [((k % 3) - 1) * 3.1, k < 3 ? 1.05 : -1.05, 0];
      const outer = c.type.lumen + c.type.intima + c.type.media + c.type.adventitia;
      const s = p.expand ? 0.34 : 0.14;
      return [
        label('name', [o[0] - 0.9, o[1] + outer + 0.22, 0], c.type.name, 'strong'),
        label('lumen', [o[0] - 0.95, o[1], 0], 'Lumen'),
        label('intima', [o[0] + 0.75 + s * 2, o[1] + c.type.lumen * p.radius, 0], 'Intima (endothelium)'),
        ...(c.type.media ? [label('media', [o[0] + 0.75 + s, o[1] - c.type.lumen - c.type.intima - c.type.media * 0.6, 0.1], 'Media: smooth muscle' + (c.type.elastin === 'abundant' ? ' + elastic laminae' : ''))] : []),
        ...(c.type.adventitia ? [label('adv', [o[0] - 0.2, o[1] - outer - 0.06, 0], 'Adventitia')] : [label('bm', [o[0] + 0.6, o[1] - outer - 0.1, 0], 'Basement membrane; no media')]),
      ];
    },
    update: (time, p) => {
      for (const c of columns) {
        const key = `${p.focus}|${p.focus === c.type.id ? p.radius : 1}|${p.expand}`;
        if (c.built !== key) { rebuild(c, p); c.built = key; }
        const arterial = c.type.id === 'elastic' || c.type.id === 'muscular';
        const beat = arterial ? Math.max(0, Math.sin(time * 6.5)) ** 3 : 0;
        const stretch = 1 + beat * (c.type.id === 'elastic' ? 0.1 : 0.035); // elastic recoil is passive
        c.holder.scale.set(1, stretch, stretch);
        const lumen = c.type.lumen * (p.focus === c.type.id ? p.radius : 1);
        const flow = c.type.id === 'capillary' ? 0.16 : arterial ? 0.55 : c.type.id === 'arteriole' ? 0.3 * Math.min(3, poiseuille(p.focus === c.type.id ? p.radius : 1).flow) : 0.22;
        c.cells.forEach((cell, i) => {
          const u = frac(time * flow + beat * 0.02 + i / c.cells.length);
          const a = i * 2.4;
          const off = c.type.id === 'capillary' ? 0 : lumen * 0.45;
          cell.position.set(-1.15 + u * 2.1, Math.cos(a) * off, Math.sin(a) * off);
        });
      }
    },
  };
}

/* ───────────────────── capillary exchange and lymph ───────────────────── */
export type ExchangeParams = { state: 'normal' | 'pressure' | 'protein' | 'leak' | 'lymph' };

export function exchangeScene(): SchematicScene<ExchangeParams> {
  const group = new THREE.Group();
  const path: Vec3[] = [[-2.6, 0, 0], [-1.4, 0.25, 0], [-0.4, -0.15, 0], [0.6, 0.2, 0], [1.6, -0.1, 0], [2.6, 0, 0]];
  tube(group, path, 0.26, mat('#e98d86', 0.38));
  tube(group, path.slice(0, 2), 0.29, mat('#c23b45', 0.7));
  tube(group, path.slice(-2), 0.29, mat('#4d6fc4', 0.7));
  const tissue = mesh(group, new THREE.SphereGeometry(1, 40, 24), mat('#f4d9a8', 0.13), [0, -0.1, 0]);
  tissue.scale.set(2.5, 1.35, 0.9);
  const lymph: Vec3[] = [[-1.1, -0.95, 0.2], [0.2, -1.05, 0.2], [1.4, -1.0, 0.2], [2.7, -1.35, 0.2]];
  const lymphMat = mat('#58c783', 0.75) as THREE.MeshStandardMaterial;
  tube(group, lymph, 0.14, lymphMat);
  sphere(group, lymph[0], 0.14, lymphMat);
  const cells = redCells(group, 10, 0.11);
  const out = Array.from({ length: 26 }, () => sphere(group, [0, 0, 0], 0.045, mat('#7dd3fc')));
  const back = Array.from({ length: 10 }, () => sphere(group, [0, 0, 0], 0.045, mat('#86efac')));
  const curve = new THREE.CatmullRomCurve3(path.map((p) => new THREE.Vector3(...p)));
  return {
    group,
    camera: { position: [0.3, 0.3, 7.4], target: [0, -0.2, 0] },
    labels: (p) => [
      label('art', [-2.55, 0.42, 0], 'Arteriolar end: higher pressure'), label('ven', [2.55, 0.42, 0], 'Venular end'),
      label('filt', [-0.6, 0.85, 0], 'Net filtration along the capillary'),
      label('lymph', [0.9, -1.25, 0.2], p.state === 'lymph' ? 'Lymphatic blocked' : 'Lymphatic returns fluid', p.state === 'lymph' ? 'warn' : 'default'),
      ...(p.state === 'normal' ? [] : [label('oedema', [-1.2, -0.62, 0.4], 'Interstitial fluid accumulates (oedema)', 'warn')]),
    ],
    update: (time, p) => {
      const filtration = { normal: 0.55, pressure: 1, protein: 1, leak: 1, lymph: 0.55 }[p.state];
      tissue.scale.set(2.5, p.state === 'normal' ? 1.3 : 1.7, p.state === 'normal' ? 0.9 : 1.2);
      (tissue.material as THREE.MeshStandardMaterial).opacity = p.state === 'normal' ? 0.11 : 0.24;
      cells.forEach((c, i) => { const v = curve.getPointAt(frac(time * 0.09 + i / cells.length)); c.position.copy(v); });
      out.forEach((d, i) => {
        d.visible = i < out.length * filtration;
        const at = curve.getPointAt(0.08 + (i % 13) / 15);
        const u = frac(time * 0.3 + i * 0.137);
        const dir = i % 2 ? 1 : -1;
        d.position.set(at.x, at.y + dir * (0.28 + u * 0.55 * filtration), 0.12);
      });
      back.forEach((d, i) => {
        d.visible = p.state !== 'lymph';
        const u = frac(time * 0.16 + i / back.length);
        d.position.set(-1.1 + u * 3.6, -1.0 - Math.max(0, u - 0.7), 0.36);
      });
      lymphMat.color.set(p.state === 'lymph' ? '#6b7280' : '#58c783');
    },
  };
}

/* ───────────────────── calf muscle pump and venous valves ───────────────────── */
export type PumpParams = { valves: 'competent' | 'incompetent' };

export function pumpScene(): SchematicScene<PumpParams> {
  const group = new THREE.Group();
  const holder = new THREE.Group();
  holder.rotation.z = Math.PI / 2; // local +x is cephalad (up)
  group.add(holder);
  shell(-2.4, 2.4, () => 0.42, () => 0.52, mat('#5677c9', 0.55), holder);
  const cusps = [-1.0, 1.0].map((x) => [1, -1].map((sign) => {
    const leaf = new THREE.Group();
    leaf.position.set(x, sign * 0.4, 0);
    holder.add(leaf);
    mesh(leaf, new THREE.BoxGeometry(0.46, 0.045, 0.55), mat('#f6d4cf'), [0.2, 0, 0]);
    return { leaf, sign };
  }));
  const muscles = [-1, 1].map((sign) => {
    const belly = sphere(group, [sign * 1.05, 0, -0.15], 0.6, mat('#a8433f', 0.85));
    belly.scale.set(0.75, 2.5, 0.8);
    return { belly, sign };
  });
  const cells = redCells(holder, 18, 0.1, '#8b2f4f');
  return {
    group,
    camera: { position: [0.6, 0.4, 7.6], target: [0, 0, 0] },
    labels: (p) => [
      label('up', [0, 2.55, 0], 'Toward the heart ↑'), label('mus', [1.35, -0.8, 0], 'Calf muscle'),
      label('v1', [-0.45, 1.0, 0.3], p.valves === 'competent' ? 'Valve closes: no backflow' : 'Cusps fail to meet: reflux', p.valves === 'competent' ? 'default' : 'warn'),
      label('v2', [-0.45, -1.0, 0.3], 'Valve'),
    ],
    update: (time, p) => {
      const squeeze = Math.max(0, Math.sin(time * 1.8));
      muscles.forEach(({ belly, sign }) => { belly.position.x = sign * (1.08 - squeeze * 0.26); belly.scale.set(0.75 + squeeze * 0.25, 2.5 - squeeze * 0.45, 0.8 + squeeze * 0.15); });
      const open = squeeze > 0.15;
      for (const valve of cusps) for (const { leaf, sign } of valve) {
        const shut = p.valves === 'competent' ? 0.82 : 0.28;
        leaf.rotation.z = -sign * (open ? 0.12 : shut);
      }
      // blood advances during contraction; with leaky valves it slides back during relaxation
      const cycles = time * 1.8 / (Math.PI * 2);
      const phase = frac(cycles);
      const forward = Math.floor(cycles) + (phase < 0.5 ? (1 - Math.cos(phase * Math.PI * 2)) / 2 : 1);
      const slip = p.valves === 'incompetent' ? (phase > 0.5 ? (phase - 0.5) * 1.6 : 0) + Math.floor(cycles) * 0.8 : 0;
      cells.forEach((cell, i) => {
        const u = frac((forward - slip) * 0.16 + i / cells.length);
        const a = i * 2.4;
        cell.position.set(-2.4 + u * 4.8, Math.cos(a) * 0.19, Math.sin(a) * 0.19);
      });
    },
  };
}

/* ───────────────────── pathology insets (one distinct geometry each) ───────────────────── */
export type InsetParams = { variant: 'dilated' | 'constricted' };

export function pathologyScene(id: PathologyId): SchematicScene<InsetParams> {
  const group = new THREE.Group();
  const wall = (inner: (x: number) => number, outer: (x: number) => number, color = '#c25a5f', opacity = 0.9, x0 = -2.4, x1 = 2.4, parent: THREE.Object3D = group) => shell(x0, x1, inner, outer, mat(color, opacity), parent);
  let updaters: ((time: number, p: InsetParams) => void)[] = [];
  let labels: (p: InsetParams) => Label[] = () => [];
  const stream = (count: number, x0: number, x1: number, y: (x: number, i: number) => number, z: (x: number, i: number) => number, speed: number, color?: string, parent: THREE.Object3D = group, pace?: (x: number) => number) => {
    const cells = redCells(parent, count, 0.1, color);
    updaters.push((time) => cells.forEach((c, i) => {
      let u = frac(time * speed + i / count);
      if (pace) u = pace(u);
      const x = x0 + (x1 - x0) * u;
      c.position.set(x, y(x, i), z(x, i));
    }));
  };
  const radial = (r: (x: number) => number) => [(x: number, i: number) => Math.cos(i * 2.4) * r(x), (x: number, i: number) => Math.sin(i * 2.4) * r(x)] as const;

  switch (id) {
    case 'atherosclerosis': {
      wall(() => 0.62, () => 0.82);
      const plaque = (x: number) => 0.6 * bump(x, 0.75);
      // eccentric plaque on the lower wall
      const core = mesh(group, new THREE.SphereGeometry(0.55, 32, 20), mat('#e8c24a'), [0, -0.52, 0]);
      core.scale.set(1.8, 0.62, 0.95);
      const cap = mesh(group, new THREE.SphereGeometry(0.57, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2), mat('#f4e2c8', 0.55), [0, -0.52, 0]);
      cap.scale.set(1.85, 0.7, 1);
      stream(16, -2.4, 2.4, (x, i) => Math.cos(i * 2.4) * 0.25 + plaque(x) * 0.45, (_x, i) => Math.sin(i * 2.4) * 0.3, 0.2);
      labels = () => [label('a', [0, -0.55, 0.55], 'Lipid-rich core'), label('b', [0.7, -0.2, 0.3], 'Fibrous cap'), label('c', [-1.9, 0.8, 0], 'Arterial wall')];
      break;
    }
    case 'stenosis': {
      const r = (x: number) => 0.62 - 0.44 * bump(x, 0.5);
      wall(r, () => 0.82);
      wall(r, (x) => r(x) + 0.05 + 0.05 * bump(x, 0.5), '#e8c24a', 1, -1, 1);
      const [y, z] = radial((x) => r(x) * 0.55);
      // cells crowd through the throat quickly, then swirl beyond it
      stream(22, -2.4, 2.4, (x, i) => y(x, i) + (x > 0.5 ? Math.sin(x * 9 + i) * 0.18 : 0), (x, i) => z(x, i) + (x > 0.5 ? Math.cos(x * 7 + i) * 0.18 : 0), 0.2, undefined, group, (u) => u + 0.11 * Math.sin(u * Math.PI * 2) * -1);
      labels = () => [label('t', [0, 0.85, 0], 'Tight concentric narrowing', 'warn'), label('v', [0, -0.3, 0.4], 'Velocity rises'), label('p', [1.6, 0.6, 0], 'Turbulence, lower pressure')];
      break;
    }
    case 'embolism': {
      wall(() => 0.6, () => 0.74, '#c25a5f', 0.9, -2.4, 0.4);
      const branches: THREE.Group[] = [1, -1].map((s) => {
        const b = new THREE.Group(); b.position.set(0.35, s * 0.34, 0); b.rotation.z = s * 0.34; group.add(b);
        wall(() => 0.3, () => 0.4, '#c25a5f', 0.85, 0, 2.2, b);
        return b;
      });
      const clot = mesh(group, new THREE.IcosahedronGeometry(0.46, 1), mat('#4a0f16'), [0.35, 0, 0]);
      const pale = new THREE.Group(); group.add(pale);
      mesh(pale, new THREE.SphereGeometry(0.75, 24, 16), mat('#94a3b8', 0.35), [2.9, 0, 0]).scale.set(0.9, 1.6, 0.8);
      const cells = redCells(group, 12, 0.11);
      updaters.push((time) => {
        const travel = Math.min(1, frac(time * 0.14) * 1.7);
        clot.position.x = -2.2 + travel * 2.55;
        const lodged = travel >= 1;
        pale.visible = lodged;
        cells.forEach((c, i) => {
          const u = frac(time * 0.2 + i / cells.length);
          let x = -2.4 + u * 4.4;
          if (lodged && x > -0.2) x = -0.2 - (i % 3) * 0.12;
          c.position.set(x, x > 0.35 ? (i % 2 ? 1 : -1) * (0.34 + (x - 0.35) * 0.35) : Math.cos(i * 2.4) * 0.3, Math.sin(i * 2.4) * 0.15);
          c.visible = !(x > clot.position.x - 0.5 && x < clot.position.x + 0.5);
        });
      });
      void branches;
      labels = () => [label('c', [0.35, 0.55, 0.2], 'Embolus lodged at the bifurcation', 'warn'), label('d', [2.7, -1.1, 0], 'Distal ischaemia'), label('s', [-2.1, 0.75, 0], 'Source upstream (e.g. left atrium)')];
      break;
    }
    case 'aneurysm': {
      const r = (x: number) => 0.45 + 0.85 * bump(x, 0.85);
      wall(r, (x) => r(x) + 0.14 - 0.06 * bump(x, 0.85), '#c25a5f', 0.85);
      wall((x) => 0.5 + 0.28 * bump(x, 0.85), r, '#6d1f2b', 0.95, -1.2, 1.2);
      const [y, z] = radial((x) => 0.25 + 0.35 * bump(x, 0.8));
      stream(20, -2.4, 2.4, (x, i) => y(x, i) + Math.sin(x * 4 + i) * 0.12 * bump(x, 0.8), z, 0.14);
      labels = () => [label('s', [0, 1.45, 0], 'Dilated, thinned wall', 'warn'), label('m', [0.2, -0.8, 0.45], 'Laminated mural thrombus'), label('n', [-2.1, 0.62, 0], 'Normal calibre')];
      break;
    }
    case 'dissection': {
      wall(() => 0.82, () => 1.0);
      // the flap splits the channel: true lumen below, false lumen above, with entry and re-entry tears
      for (const [x0, x1] of [[-1.55, 1.55]]) {
        const flap = mesh(group, new THREE.BoxGeometry(x1 - x0, 0.09, 1.3), mat('#f2a69e'), [(x0 + x1) / 2, 0.14, -0.15]);
        flap.rotation.z = 0.015;
      }
      const falseLumen = mesh(group, new THREE.BoxGeometry(3, 0.48, 1.2), mat('#6b21a8', 0.22), [0, 0.45, -0.15]);
      void falseLumen;
      stream(12, -2.4, 2.4, (x, i) => (x > -1.55 && x < 1.55 ? -0.3 : 0) + Math.cos(i * 2.4) * 0.22, (_x, i) => Math.sin(i * 2.4) * 0.3, 0.2);
      stream(7, -1.75, 1.75, (x) => (x < -1.45 ? 0.1 + (x + 1.75) * 1.2 : x > 1.45 ? 0.45 - (x - 1.45) * 1.2 : 0.45), (_x, i) => Math.sin(i * 2.4) * 0.3, 0.09, '#a855f7');
      labels = () => [label('f', [0.2, 0.16, 0.55], 'Intimal flap', 'strong'), label('fl', [0.8, 0.68, 0.3], 'False lumen (slow flow)', 'warn'), label('tl', [0.3, -0.55, 0.4], 'True lumen'), label('e', [-1.55, 0.3, 0.55], 'Entry tear')];
      break;
    }
    case 'dvt':
    case 'phlebitis': {
      const deep = id === 'dvt';
      wall(() => (deep ? 0.6 : 0.45), () => (deep ? 0.72 : 0.6), deep ? '#5677c9' : '#7c8fd6', 0.75);
      if (!deep) {
        wall(() => 0.62, () => 0.75, '#e0574f', 0.45, -0.9, 1.4);
        mesh(group, new THREE.BoxGeometry(5.2, 0.16, 1.4), mat('#e8a58c', 0.55), [0, 1.0, -0.35]);
        mesh(group, new THREE.SphereGeometry(0.7, 30, 16), mat('#ef4444', 0.4), [0.2, 1.06, -0.3]).scale.set(1.7, 0.18, 0.8);
      } else {
        for (const s of [1, -1]) { const cusp = mesh(group, new THREE.BoxGeometry(0.55, 0.05, 0.8), mat('#f6d4cf'), [-1.05, s * 0.36, -0.1]); cusp.rotation.z = -s * 0.6; }
        mesh(group, new THREE.BoxGeometry(5.2, 0.6, 1.2), mat('#a8433f', 0.35), [0, -1.1, -0.35]);
      }
      const clot = new THREE.Group(); group.add(clot);
      for (let i = 0; i < 12; i++) {
        const x = (deep ? -0.9 : -0.8) + i * 0.19;
        const radius = (deep ? 0.42 - i * 0.018 : 0.42) * (0.9 + 0.12 * Math.sin(i * 2.1));
        sphere(clot, [x, deep ? -0.12 + i * 0.012 : 0, 0], radius, mat('#4a0f16'));
      }
      const tail = sphere(group, [1.5, 0.05, 0], 0.16, mat('#6d1f2b'));
      updaters.push((time) => { tail.position.y = 0.05 + Math.sin(time * 3) * (deep ? 0.12 : 0); tail.visible = deep; });
      stream(9, -2.4, -1.4, (_x, i) => Math.cos(i * 2.4) * 0.3, (_x, i) => Math.sin(i * 2.4) * 0.25, 0.06, '#8b2f4f');
      labels = () => deep
        ? [label('c', [0, 0.5, 0.3], 'Thrombus from a valve pocket', 'warn'), label('t', [1.55, 0.3, 0], 'Free tail can embolise'), label('v', [-1.2, -0.7, 0.3], 'Deep vein beside muscle'), label('h', [2.2, -0.75, 0], 'Toward the heart →')]
        : [label('s', [-1.6, 1.15, 0.2], 'Skin: redness and tenderness', 'warn'), label('c', [0.2, 0.0, 0.55], 'Palpable clotted cord'), label('w', [1.3, -0.72, 0.3], 'Inflamed superficial vein wall')];
      break;
    }
    case 'reflux': {
      const holder = new THREE.Group(); holder.rotation.z = Math.PI / 2; group.add(holder);
      const r = (x: number) => 0.42 + 0.3 * bump(x + 0.7, 0.45) + 0.26 * bump(x - 0.9, 0.35);
      shell(-2.3, 2.3, r, (x) => r(x) + 0.1, mat('#5677c9', 0.6), holder);
      for (const x of [-0.05, 1.55]) for (const s of [1, -1]) { const cusp = mesh(holder, new THREE.BoxGeometry(0.34, 0.045, 0.45), mat('#f6d4cf'), [x, s * (r(x) - 0.08), 0]); cusp.rotation.z = -s * 0.25; }
      const cells = redCells(holder, 16, 0.1, '#8b2f4f');
      updaters.push((time) => cells.forEach((c, i) => {
        const u = frac(-time * 0.09 + i / cells.length + Math.sin(time * 2.4) * 0.05);
        const x = -2.3 + u * 4.6, a = i * 2.4;
        c.position.set(x, Math.cos(a) * r(x) * 0.55, Math.sin(a) * r(x) * 0.5);
      }));
      tube(group, [[1.1, -2.3, 0], [1.6, -1.5, 0.3], [0.9, -0.8, 0.1], [1.7, 0, 0.3], [1.0, 0.8, 0], [1.6, 1.6, 0.25], [1.1, 2.3, 0]], 0.14, mat('#4d6fc4'));
      labels = () => [label('g', [0.3, 0, 0.5], 'Leaking valve cusps', 'warn'), label('d', [-0.75, -0.7, 0.2], 'Dilated segment'), label('t', [1.7, 0, 0.4], 'Tortuous tributary'), label('b', [0, -2.45, 0], 'Backflow on standing ↓')];
      break;
    }
    case 'pe': {
      wall(() => 0.62, () => 0.74, '#5b6fc0', 0.8, -2.4, 0.2);
      for (const s of [1, -1]) {
        const b = new THREE.Group(); b.position.set(0.15, s * 0.36, 0); b.rotation.z = s * 0.42; group.add(b);
        wall(() => 0.34, () => 0.43, '#5b6fc0', 0.8, 0, 1.9, b);
      }
      const saddle = new THREE.Group(); group.add(saddle);
      tube(saddle, [[0.95, 0.68, 0], [0.25, 0.3, 0], [0.02, 0, 0], [0.25, -0.3, 0], [0.95, -0.68, 0]], 0.24, mat('#4a0f16'));
      const lungs = [1, -1].map((s) => mesh(group, new THREE.SphereGeometry(0.75, 30, 18), mat('#94a3b8', 0.3), [2.65, s * 1.25, 0]));
      lungs.forEach((l) => l.scale.set(1.05, 1, 0.75));
      stream(12, -2.4, -0.25, (_x, i) => Math.cos(i * 2.4) * 0.3, (_x, i) => Math.sin(i * 2.4) * 0.25, 0.1, '#6d3b8f');
      labels = () => [label('c', [0.25, 0, 0.35], 'Thrombus straddling the branches', 'warn'), label('a', [-2.0, 0.75, 0], 'Pulmonary artery from the right ventricle'), label('l', [2.65, 1.95, 0], 'Ventilated but poorly perfused lung')];
      break;
    }
    case 'pad-cvi': {
      const artery = new THREE.Group(); artery.position.y = 1.0; group.add(artery);
      const vein = new THREE.Group(); vein.position.y = -1.0; group.add(vein);
      const r = (x: number) => 0.45 - 0.3 * bump(x + 0.8, 0.35) - 0.22 * bump(x - 0.7, 0.45);
      wall(r, () => 0.66, '#b0646a', 0.9, -2.4, 2.4, artery);
      for (let i = 0; i < 26; i++) { const x = -2 + i * 0.16; sphere(artery, [x, -(r(x) + 0.08), Math.sin(i) * 0.2], 0.055, mat('#f8fafc')); }
      const v = (x: number) => 0.55 + 0.18 * bump(x - 0.6, 0.5);
      wall(v, (x) => v(x) + 0.09, '#5677c9', 0.65, -2.4, 2.4, vein);
      for (const s of [1, -1]) { const cusp = mesh(vein, new THREE.BoxGeometry(0.45, 0.045, 0.6), mat('#f6d4cf'), [-0.2, s * 0.45, 0]); cusp.rotation.z = -s * 0.2; }
      stream(10, -2.4, 2.4, (_x, i) => Math.cos(i * 2.4) * 0.12, (_x, i) => Math.sin(i * 2.4) * 0.12, 0.07, undefined, artery);
      const back = redCells(vein, 14, 0.1, '#8b2f4f');
      updaters.push((time) => back.forEach((c, i) => { const u = frac(time * 0.03 + i / 14 + Math.sin(time * 2.4) * 0.07); c.position.set(-2.4 + u * 4.8, Math.cos(i * 2.4) * 0.3, Math.sin(i * 2.4) * 0.3); }));
      labels = () => [label('a', [-0.8, 1.85, 0], 'PAD: calcified, narrowed artery (inflow)', 'warn'), label('v', [0.6, -1.85, 0], 'Venous insufficiency: leaky dilated vein (outflow)', 'warn')];
      break;
    }
    default: { // shock
      const build = (variant: InsetParams['variant'], holder: THREE.Group) => {
        const lumen = variant === 'dilated' ? 0.78 : 0.22;
        wall(() => lumen, () => lumen + (variant === 'dilated' ? 0.12 : 0.42), '#b8464d', 0.92, -2.2, 2.2, holder);
        for (let i = 0; i < 9; i++) mesh(holder, new THREE.TorusGeometry(lumen + (variant === 'dilated' ? 0.13 : 0.43), 0.035, 8, 50), mat('#7d2630'), [-1.9 + i * 0.47, 0, 0]).rotation.y = Math.PI / 2;
      };
      const holders = (['dilated', 'constricted'] as const).map((variant) => { const h = new THREE.Group(); group.add(h); build(variant, h); return { variant, h }; });
      const cells = redCells(group, 20, 0.095);
      updaters.push((time, p) => {
        holders.forEach(({ variant, h }) => { h.visible = p.variant === variant; });
        const lumen = p.variant === 'dilated' ? 0.78 : 0.22;
        cells.forEach((c, i) => {
          c.visible = p.variant === 'dilated' || i % 3 === 0;
          const x = -2.2 + frac(time * (p.variant === 'dilated' ? 0.07 : 0.22) + i / cells.length) * 4.4;
          c.position.set(x, Math.cos(i * 2.4) * lumen * 0.6, Math.sin(i * 2.4) * lumen * 0.6);
        });
      });
      labels = (p) => p.variant === 'dilated'
        ? [label('l', [0, 1.1, 0], 'Dilated: resistance and pressure fall', 'warn'), label('m', [1.6, -0.95, 0], 'Relaxed smooth muscle')]
        : [label('l', [0, 0.85, 0], 'Constricted: resistance rises, skin flow falls', 'warn'), label('m', [1.6, -0.75, 0], 'Contracted, thickened media')];
    }
  }
  return {
    group,
    camera: { position: [0.9, 1.2, id === 'pe' || id === 'reflux' || id === 'pad-cvi' ? 8.6 : 7.2], target: [id === 'pe' || id === 'embolism' ? 0.35 : 0, 0, 0] },
    labels,
    update: (time, p) => updaters.forEach((u) => u(time, p)),
  };
}

export { bead };

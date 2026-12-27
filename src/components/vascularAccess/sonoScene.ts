/** 3D cutaway of an access site, built from the same model as the simulated image. 1 unit = 50 mm. */
import * as THREE from 'three';
import type { SchematicScene } from '@/components/atlas3d/SchematicViewer';
import type { Label } from '@/components/atlas3d/AtlasViewer';
import { SITE_BY_ID, at, needleGeometry, planePoint, shapeOf, visibleStructures, type SiteId, type SonoState, type Structure } from '@/data/vascularAccess/sono';
import { mat, mesh, sphere } from '@/components/atlas3d/kit3d';

const S = 0.02;
const RING = 18;

const COLOR: Record<Structure['type'], string> = { vein: '#3f73e0', artery: '#e5383f', nerve: '#f6d94b', bone: '#d8d0bc', pleura: '#f4a3b4', fascia: '#e2e8f0', muscle: '#a34a4a', gland: '#b98a5a', tendon: '#f1ead8' };

export type SonoSceneParams = { state: SonoState; labels: boolean };

export function buildSonoScene(siteId: SiteId): SchematicScene<SonoSceneParams> {
  const site = SITE_BY_ID.get(siteId)!;
  const group = new THREE.Group();
  const mid = (site.length / 2) * S;
  const world = (x: number, d: number, z: number): [number, number, number] => [x * S, -d * S, z * S - mid];

  // lofted tubes whose rings follow the model, so compression and overlap show in 3D too
  const lofts: { item: Structure; geometry: THREE.BufferGeometry; rings: number; z0: number; z1: number; material: THREE.MeshStandardMaterial }[] = [];
  const writeLoft = (l: (typeof lofts)[number], state: SonoState) => {
    const position = l.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < l.rings; i++) {
      const z = l.z0 + ((l.z1 - l.z0) * i) / (l.rings - 1);
      const k = shapeOf(site, l.item, state, z);
      for (let j = 0; j < RING; j++) {
        const a = (j / RING) * Math.PI * 2;
        position.setXYZ(i * RING + j, ...world(k.x + Math.cos(a) * k.rx, k.d + Math.sin(a) * k.rd, z));
      }
    }
    position.needsUpdate = true;
    l.geometry.computeVertexNormals();
    l.geometry.computeBoundingSphere();
    const clot = state.scenario !== 'normal' && l.item.id === site.target && ['dvt', 'partial', 'phlebitis', 'catheter-thrombus'].includes(state.scenario);
    l.material.color.set(clot ? '#7c3a5e' : COLOR[l.item.type]);
  };

  for (const item of site.structures) {
    if (item.type === 'fascia' || item.type === 'pleura') {
      const plane = new THREE.PlaneGeometry(site.width * S, ((item.span ? item.span[1] - item.span[0] : site.length)) * S);
      const m = mesh(group, plane, mat(COLOR[item.type], item.type === 'pleura' ? 0.45 : 0.16));
      m.rotation.x = -Math.PI / 2;
      const z = item.span ? (item.span[0] + item.span[1]) / 2 : site.length / 2;
      m.position.set(...world(0, at(item.d, z), z));
      continue;
    }
    const [z0, z1] = item.span ?? [0, site.length];
    const rings = Math.max(4, Math.round((z1 - z0) / 4));
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(rings * RING * 3), 3));
    const index: number[] = [];
    for (let i = 0; i < rings - 1; i++) for (let j = 0; j < RING; j++) {
      const a = i * RING + j, b = i * RING + ((j + 1) % RING), c = a + RING, d = b + RING;
      index.push(a, c, b, b, c, d);
    }
    geometry.setIndex(index);
    const material = mat(COLOR[item.type], item.type === 'muscle' ? 0.32 : item.type === 'gland' ? 0.55 : item.type === 'bone' ? 0.85 : 0.96);
    const l = { item, geometry, rings, z0, z1, material };
    lofts.push(l);
    mesh(group, geometry, material);
  }

  // skin surface and a faint tissue block
  const skin = mesh(group, new THREE.PlaneGeometry(site.width * S, site.length * S), mat('#e8b79a', 0.2), [0, 0, 0]);
  skin.rotation.x = -Math.PI / 2;
  const block = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(site.width * S, site.depth * S, site.length * S)), new THREE.LineBasicMaterial({ color: '#94a3b8', transparent: true, opacity: 0.35 }));
  block.position.set(0, -(site.depth * S) / 2, 0);
  group.add(block);

  // probe
  const probe = new THREE.Group();
  const probeWidth = Math.min(site.width, 38) * S;
  mesh(probe, new THREE.BoxGeometry(probeWidth, 9 * S, 10 * S), mat('#e2e8f0'), [0, 5 * S, 0]);
  mesh(probe, new THREE.BoxGeometry(probeWidth * 0.55, 16 * S, 9 * S), mat('#64748b'), [0, 17 * S, 0]);
  sphere(probe, [-probeWidth / 2 + 2 * S, 10 * S, 6 * S], 2.2 * S, new THREE.MeshBasicMaterial({ color: '#22d3ee' }));
  group.add(probe);

  // beam plane, mapped exactly as the image is
  const beam = new THREE.BufferGeometry();
  const BN = 12;
  beam.setAttribute('position', new THREE.BufferAttribute(new Float32Array((BN + 1) * (BN + 1) * 3), 3));
  const bi: number[] = [];
  for (let i = 0; i < BN; i++) for (let j = 0; j < BN; j++) { const a = i * (BN + 1) + j; bi.push(a, a + BN + 1, a + 1, a + 1, a + BN + 1, a + BN + 2); }
  beam.setIndex(bi);
  const beamMesh = mesh(group, beam, new THREE.MeshBasicMaterial({ color: '#67e8f9', transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false }));
  beamMesh.renderOrder = 4;

  // needle
  const needle = mesh(group, new THREE.CylinderGeometry(0.7 * S, 0.7 * S, 1, 10), mat('#f8fafc', 1, { metalness: 0.4 }));
  const tip = sphere(group, [0, 0, 0], 1.4 * S, new THREE.MeshBasicMaterial({ color: '#facc15', depthTest: false, transparent: true }));
  tip.renderOrder = 6;

  let written = '';
  const update = (_t: number, { state }: SonoSceneParams) => {
    const key = `${state.scenario}|${state.pressure}`;
    if (key !== written) { written = key; lofts.forEach((l) => writeLoft(l, state)); }
    probe.position.set(...world(state.offset, state.pressure * 1.5, state.z));
    probe.rotation.set(0, (-state.angle * Math.PI) / 180, 0);
    if (state.angle === 0) probe.rotateX((-state.tilt * Math.PI) / 180);
    const position = beam.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i <= BN; i++) for (let j = 0; j <= BN; j++) {
      const u = (i / BN - 0.5) * site.width, d = (j / BN) * site.depth;
      const p = planePoint(state, u, d);
      position.setXYZ(i * (BN + 1) + j, ...world(p.x, d, p.z));
    }
    position.needsUpdate = true;
    beam.computeBoundingSphere();
    const n = needleGeometry(site, state);
    needle.visible = tip.visible = !!n;
    if (n) {
      const dz = n.tip.z - n.entry.z, len = Math.max(0.01, Math.hypot(dz, n.tip.d));
      // extend 18 mm outside the skin so the hub is visible before puncture
      const back = 18;
      const start = new THREE.Vector3(...world(n.x, (-n.tip.d / len) * back, n.entry.z - (dz / len) * back));
      const end = new THREE.Vector3(...world(n.x, n.tip.d, n.tip.z));
      const length = start.distanceTo(end);
      needle.scale.y = length || 0.001;
      needle.position.copy(start).add(end).multiplyScalar(0.5);
      needle.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().sub(start).normalize());
      tip.position.copy(end);
    }
  };

  const labels = ({ state, labels: on }: SonoSceneParams): Label[] => {
    if (!on) return [];
    const list: Label[] = visibleStructures(site, state.z).filter((x) => x.type !== 'fascia').map((item) => {
      if (item.type === 'pleura') return { id: item.id, position: world(-site.width * 0.3, at(item.d, state.z), state.z), text: item.name };
      const k = shapeOf(site, item, state, state.z);
      return { id: item.id, position: world(k.x, k.d, state.z), text: item.name, tone: item.id === site.target ? 'strong' : 'default' };
    });
    list.push({ id: 'z0', position: world(0, 0, 0), text: site.zLow }, { id: 'z1', position: world(0, 0, site.length), text: site.zHigh });
    return list;
  };

  const distance = Math.max(2.6, (site.length * S) * 1.4);
  return { group, update, labels, camera: { position: [distance * 0.72, distance * 0.55, distance * 0.55], target: [0, -(site.depth * S) / 2.6, 0] } };
}

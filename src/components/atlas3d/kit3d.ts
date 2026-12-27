/** Small three.js builders for the code-native teaching scenes. */
import * as THREE from 'three';
import { cumulative, pointAt, type Vec3 } from '@/lib/atlas3d/geometry';

export const mat = (color: string, opacity = 1, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.6, transparent: opacity < 1, opacity, depthWrite: opacity >= 1, side: THREE.DoubleSide, ...extra });

export function mesh(parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, position?: Vec3, pickId?: string) {
  const m = new THREE.Mesh(geometry, material);
  if (position) m.position.set(...position);
  if (pickId) m.userData.pickId = pickId;
  parent.add(m);
  return m;
}

export function tube(parent: THREE.Object3D, points: Vec3[], radius: number, material: THREE.Material, pickId?: string, segments = 80) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  return mesh(parent, new THREE.TubeGeometry(curve, segments, radius, 10, false), material, undefined, pickId);
}

export const sphere = (parent: THREE.Object3D, position: Vec3, radius: number, material: THREE.Material, pickId?: string) =>
  mesh(parent, new THREE.SphereGeometry(radius, 20, 16), material, position, pickId);

/** A bead that travels along a path; `u` is 0..1. */
export function bead(parent: THREE.Object3D, points: Vec3[], radius: number, color: string) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const sampled = curve.getPoints(120).map((v) => [v.x, v.y, v.z] as Vec3);
  const lengths = cumulative(sampled);
  const m = sphere(parent, points[0], radius, new THREE.MeshBasicMaterial({ color, transparent: true, depthTest: false }));
  m.renderOrder = 5;
  return {
    mesh: m,
    length: lengths[lengths.length - 1],
    set(u: number) { m.position.set(...pointAt(sampled, lengths, Math.min(1, Math.max(0, u)) * lengths[lengths.length - 1])); },
  };
}

export const frac = (x: number) => ((x % 1) + 1) % 1;

/** Rounded cylinder along +y; the pinned three.js release has no CapsuleGeometry. */
export function capsule(radius: number, length: number, segments = 8, radial = 20) {
  const profile: THREE.Vector2[] = [];
  for (let i = 0; i <= segments; i++) { const a = -Math.PI / 2 + (i / segments) * (Math.PI / 2); profile.push(new THREE.Vector2(Math.max(0, Math.cos(a)) * radius, -length / 2 + Math.sin(a) * radius)); }
  for (let i = 0; i <= segments; i++) { const a = (i / segments) * (Math.PI / 2); profile.push(new THREE.Vector2(Math.max(0, Math.cos(a)) * radius, length / 2 + Math.sin(a) * radius)); }
  return new THREE.LatheGeometry(profile, radial);
}

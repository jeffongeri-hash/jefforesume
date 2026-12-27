import routes from '@/data/atlas3d/routes.json';
import { VESSEL_BY_ID, VESSEL_BY_MESH, type Vessel } from '@/data/vascularAtlas/vessels';
import { ORGANS } from '@/data/atlas3d/anchors';
import type { Vec3 } from '@/lib/atlas3d/geometry';
import type { Blob } from '@/components/atlas3d/AtlasViewer';

export const VESSEL_ROUTES = routes.vessels as unknown as Record<string, Vec3[]>;

export const VESSEL_COLORS = {
  artery: '#e5383f', vein: '#3f73e0', portal: '#9d6cf0', pulmonaryArtery: '#6d7fe8', pulmonaryVein: '#f4707a', leftHeart: '#c2464f', rightHeart: '#4d67b8',
  selected: '#facc15', tract: '#fde68a', bone: '#cfc7b4',
};

export function colourOfVessel(v: Vessel) {
  if (v.kind === 'chamber') return v.id === 'la' || v.id === 'lv' ? VESSEL_COLORS.leftHeart : VESSEL_COLORS.rightHeart;
  if (v.id === 'aortic-valve' || v.id === 'pulmonary-valve') return '#f3d6c8';
  if (v.circuit === 'portal') return VESSEL_COLORS.portal;
  if (v.circuit === 'pulmonary') return v.kind === 'artery' ? VESSEL_COLORS.pulmonaryArtery : VESSEL_COLORS.pulmonaryVein;
  return v.kind === 'artery' ? VESSEL_COLORS.artery : VESSEL_COLORS.vein;
}

export const pickVesselMesh = (name: string) => VESSEL_BY_MESH.get(name)?.id ?? null;

export const LUNG_BLOBS: Blob[] = [
  { id: 'lung-l', center: ORGANS.lungL.center, radius: ORGANS.lungL.radius, color: '#f4a3b4', opacity: 0.16, shape: 'lung-l' },
  { id: 'lung-r', center: ORGANS.lungR.center, radius: ORGANS.lungR.radius, color: '#f4a3b4', opacity: 0.16, shape: 'lung-r' },
];
export const ORGAN_BLOBS: Blob[] = [
  { id: 'liver', center: ORGANS.liver.center, radius: ORGANS.liver.radius, color: '#a8553a', opacity: 0.2 },
  { id: 'spleen', center: ORGANS.spleen.center, radius: ORGANS.spleen.radius, color: '#8e4a7d', opacity: 0.24 },
  { id: 'kidney-l', center: ORGANS.kidneyL.center, radius: ORGANS.kidneyL.radius, color: '#b4553f', opacity: 0.26, shape: 'kidney-l' },
  { id: 'kidney-r', center: ORGANS.kidneyR.center, radius: ORGANS.kidneyR.radius, color: '#b4553f', opacity: 0.26, shape: 'kidney-r' },
  { id: 'gut', center: ORGANS.gut.center, radius: ORGANS.gut.radius, color: '#d99a7c', opacity: 0.13 },
  { id: 'bladder', center: ORGANS.bladder.center, radius: ORGANS.bladder.radius, color: '#d8c35a', opacity: 0.2 },
];

export function routePoint(id: string, f: number): Vec3 {
  const p = VESSEL_ROUTES[id];
  if (!p) return [0, 1, 0];
  return p[Math.min(p.length - 1, Math.max(0, Math.round(f * (p.length - 1))))];
}

export const vesselName = (id: string) => VESSEL_BY_ID.get(id)?.name ?? id;

/** Surface pulse points, placed from the vessel centrelines (left side). */
export const PULSES: { id: string; name: string; position: Vec3 }[] = [
  { id: 'carotid', name: 'Carotid pulse', position: routePoint('cca.l', 0.8) },
  { id: 'temporal', name: 'Superficial temporal pulse', position: routePoint('temporal-a.l', 0.25) },
  { id: 'brachial', name: 'Brachial pulse', position: routePoint('brachial-a.l', 0.92) },
  { id: 'radial', name: 'Radial pulse', position: routePoint('radial-a.l', 0.9) },
  { id: 'ulnar', name: 'Ulnar pulse', position: routePoint('ulnar-a.l', 0.93) },
  { id: 'femoral', name: 'Femoral pulse', position: routePoint('femoral-a.l', 0.04) },
  { id: 'popliteal', name: 'Popliteal pulse', position: routePoint('popliteal-a.l', 0.4) },
  { id: 'pt', name: 'Posterior tibial pulse', position: routePoint('posterior-tibial-a.l', 0.93) },
  { id: 'dp', name: 'Dorsalis pedis pulse', position: routePoint('dorsalis-pedis.l', 0.2) },
];

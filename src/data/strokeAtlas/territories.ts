/**
 * Simplified arterial territory rules on model coordinates (metres; +x = patient left, +y up, +z anterior).
 * Real borders vary considerably between people. These drive teaching overlays only.
 */
import { TISSUE } from './slices';

export type Territory = 'aca' | 'mca-sup' | 'mca-inf' | 'mca-deep' | 'pca' | 'thalamic' | 'pons' | 'aica' | 'pica' | 'sca' | 'medulla';
export type Side = 'l' | 'r';

export const TERRITORY_INFO: Record<Territory, { name: string; color: [number, number, number] }> = {
  aca: { name: 'Anterior cerebral (ACA)', color: [74, 222, 128] },
  'mca-sup': { name: 'MCA superior division', color: [248, 113, 113] },
  'mca-inf': { name: 'MCA inferior division', color: [251, 146, 60] },
  'mca-deep': { name: 'Lenticulostriate (deep MCA)', color: [232, 121, 249] },
  pca: { name: 'Posterior cerebral (PCA)', color: [96, 165, 250] },
  thalamic: { name: 'Thalamoperforators', color: [45, 212, 191] },
  pons: { name: 'Basilar perforators (pons)', color: [250, 204, 21] },
  aica: { name: 'AICA', color: [163, 230, 53] },
  pica: { name: 'PICA', color: [192, 132, 252] },
  sca: { name: 'Superior cerebellar (SCA)', color: [244, 114, 182] },
  medulla: { name: 'Vertebral / spinal perforators', color: [253, 186, 116] },
};

/** ACA / MCA boundary: parasagittal distance from the midline, wider towards the vertex. */
const acaWidth = (y: number) => (y > 1.66 ? 0.023 : y > 1.64 ? 0.018 : 0.014);
/** MCA / PCA boundary runs obliquely, further back the more lateral you go. */
const pcaLine = (ax: number) => -0.046 - ax * 0.42;

/** Territory of a supratentorial surface point (cortex and subjacent white matter). */
export function cortexTerritory(x: number, y: number, z: number): Territory {
  const ax = Math.abs(x);
  // occipital lobe plus inferior and medial temporal lobe
  if (z < pcaLine(ax) || (y < 1.613 && z < 0.002 && ax < 0.042)) return 'pca';
  if (ax < acaWidth(y) + Math.max(0, z) * 0.05 && z > pcaLine(ax) && y > 1.6) return 'aca';
  return z > -0.008 ? 'mca-sup' : 'mca-inf';
}

/** Territory of one slice pixel, from its tissue label and position. */
export function sliceTerritory(label: number, x: number, y: number, z: number): Territory | null {
  const ax = Math.abs(x);
  switch (label) {
    case TISSUE.air: case TISSUE.bone: case TISSUE.csf: case TISSUE.ventricle: return null;
    case TISSUE.caudate: case TISSUE.putamen: case TISSUE.pallidum: return 'mca-deep';
    case TISSUE.thalamus: return 'thalamic';
    case TISSUE.brainstem: return 'pons';
    case TISSUE.cerebellum: return z > -0.052 && ax > 0.018 ? 'aica' : y > 1.59 ? 'sca' : 'pica';
    case TISSUE.insula: return z > -0.008 ? 'mca-sup' : 'mca-inf';
    default:
      if (y < 1.6) return z > -0.052 && ax > 0.018 ? 'aica' : 'pica';
      // internal capsule corridor between caudate/thalamus and lentiform nucleus
      if (y < 1.645 && ((ax - 0.019) / 0.013) ** 2 + ((z - 0.005) / 0.022) ** 2 < 1) return 'mca-deep';
      return cortexTerritory(x, y, z);
  }
}

/**
 * How far a point lies from the centre of the MCA territory (deep and insular tissue). Infarct core is
 * drawn there first: it is furthest from the ACA/PCA collateral supply.
 */
export const distanceFromCentre = (x: number, y: number, z: number) => Math.hypot(Math.abs(x) - 0.028, (y - 1.632) * 0.85, (z - 0.004) * 0.62);

export function isWatershed(x: number, y: number, z: number): 'aca-mca' | 'mca-pca' | null {
  if (y < 1.6) return null;
  const ax = Math.abs(x);
  if (z > pcaLine(ax) + 0.006 && Math.abs(ax - acaWidth(y) - Math.max(0, z) * 0.05) < 0.0055) return 'aca-mca';
  if (ax >= 0.026 && Math.abs(z - pcaLine(ax)) < 0.0065) return 'mca-pca';
  return null;
}

/** ASPECTS: ten MCA regions on two standard levels. */
export const ASPECTS_REGIONS = [
  { id: 'C', name: 'Caudate', level: 'ganglionic' },
  { id: 'L', name: 'Lentiform nucleus', level: 'ganglionic' },
  { id: 'IC', name: 'Internal capsule', level: 'ganglionic' },
  { id: 'I', name: 'Insular ribbon', level: 'ganglionic' },
  { id: 'M1', name: 'Anterior MCA cortex', level: 'ganglionic' },
  { id: 'M2', name: 'MCA cortex lateral to the insula', level: 'ganglionic' },
  { id: 'M3', name: 'Posterior MCA cortex', level: 'ganglionic' },
  { id: 'M4', name: 'Anterior MCA cortex above M1', level: 'supraganglionic' },
  { id: 'M5', name: 'Lateral MCA cortex above M2', level: 'supraganglionic' },
  { id: 'M6', name: 'Posterior MCA cortex above M3', level: 'supraganglionic' },
] as const;
export type AspectsId = (typeof ASPECTS_REGIONS)[number]['id'];

export const aspectsScore = (affected: Iterable<string>) => 10 - new Set([...affected].filter((id) => ASPECTS_REGIONS.some((r) => r.id === id))).size;

export function aspectsRegion(level: string, label: number, x: number, z: number): AspectsId | null {
  if (level !== 'ganglionic' && level !== 'supraganglionic') return null;
  const ax = Math.abs(x);
  if (level === 'ganglionic') {
    if (label === TISSUE.caudate) return 'C';
    if (label === TISSUE.putamen || label === TISSUE.pallidum) return 'L';
    if (label === TISSUE.insula) return 'I';
    if (label === TISSUE.white && ax > 0.01 && ax < 0.022 && z > -0.016 && z < 0.024) return 'IC';
  }
  // cortical ribbon, plus the white matter just beneath it at the lateral convexity
  const inner = level === 'ganglionic' ? 0.031 : 0.026;
  if (!(label === TISSUE.gray && ax > inner) && !(label === TISSUE.white && ax > inner + 0.013)) return null;
  if (z < -0.066) return null;
  const third = z > 0.012 ? 0 : z > -0.028 ? 1 : 2;
  return (level === 'ganglionic' ? (['M1', 'M2', 'M3'] as const) : (['M4', 'M5', 'M6'] as const))[third];
}

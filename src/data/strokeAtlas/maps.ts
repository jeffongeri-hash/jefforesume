/**
 * Turns core / hypoperfused volumes into a consistent tissue state per slice pixel, so every synthetic
 * map and number shown in the lab agrees. Deep and insular tissue fails first, then progressively toward
 * the ACA/PCA collateral borders.
 */
import { SLICES, SLICE_GRID, pixelToModel } from './slices';
import { distanceFromCentre, sliceTerritory, type Side } from './territories';
import { MCA_VOLUME, type TissueState } from './perfusion';

const SUPRATENTORIAL = ['ganglionic', 'supraganglionic', 'vertex'];
type Ranks = Map<string, Float32Array>;
const cache: Partial<Record<Side, Ranks>> = {};
const sortedScores: Partial<Record<Side, number[]>> = {};

/** Per slice: 0…1 vulnerability rank of each affected MCA pixel (0 = fails first); -1 elsewhere. */
export function mcaRanks(side: Side): Ranks {
  if (cache[side]) return cache[side]!;
  const pixels: { slice: string; index: number; score: number }[] = [];
  const out: Ranks = new Map();
  for (const slice of SLICES) {
    const ranks = new Float32Array(slice.labels.length).fill(-1);
    out.set(slice.id, ranks);
    if (!SUPRATENTORIAL.includes(slice.id)) continue;
    for (let index = 0; index < slice.labels.length; index++) {
      const [x, z] = pixelToModel(index % SLICE_GRID.width, Math.floor(index / SLICE_GRID.width));
      if ((x > 0 ? 'l' : 'r') !== side) continue;
      const territory = sliceTerritory(slice.labels[index], x, slice.y, z);
      if (territory !== 'mca-deep' && territory !== 'mca-sup' && territory !== 'mca-inf') continue;
      // lower score fails first
      const score = distanceFromCentre(x, slice.y, z);
      pixels.push({ slice: slice.id, index, score });
    }
  }
  pixels.sort((a, b) => a.score - b.score);
  pixels.forEach((p, i) => { out.get(p.slice)![p.index] = i / pixels.length; });
  sortedScores[side] = pixels.map((p) => p.score);
  cache[side] = out;
  return out;
}

/** The same ranking for a 3D surface point, so the brain surface agrees with the slices. */
export function surfaceRank(side: Side, x: number, y: number, z: number): number {
  mcaRanks(side);
  const scores = sortedScores[side]!, score = distanceFromCentre(x, y, z);
  let lo = 0, hi = scores.length;
  while (lo < hi) { const mid = (lo + hi) >> 1; if (scores[mid] < score) lo = mid + 1; else hi = mid; }
  return lo / scores.length;
}

export type PerfusionState = { core: number; hypoperfused: number; reperfused: boolean; infarct: number };

/** State of a pixel with vulnerability `rank` given the volumes in mL. */
export function stateAt(rank: number, s: PerfusionState): TissueState {
  if (rank < 0) return 'normal';
  if (s.reperfused) return rank < s.infarct / MCA_VOLUME ? 'core' : rank < (s.infarct + 40) / MCA_VOLUME ? 'reperfused' : 'normal';
  if (rank < s.core / MCA_VOLUME) return 'core';
  if (rank < s.hypoperfused / MCA_VOLUME) return 'penumbra';
  return rank < (s.hypoperfused + 45) / MCA_VOLUME ? 'oligemia' : 'normal';
}

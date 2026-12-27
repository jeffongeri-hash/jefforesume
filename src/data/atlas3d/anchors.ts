import type { Vec3 } from '@/lib/atlas3d/geometry';

/**
 * Anchor points (metres) measured on the self-hosted reference meshes; +x = patient LEFT, +y up, +z anterior.
 * Used only to place SCHEMATIC paths, markers and organ outlines that have no mesh of their own.
 */
export const VERTEBRA_Y: Record<string, number> = {
  C1: 1.543, C2: 1.526, C3: 1.509, C4: 1.494, C5: 1.479, C6: 1.464, C7: 1.451,
  T1: 1.438, T2: 1.422, T3: 1.4, T4: 1.376, T5: 1.351, T6: 1.323, T7: 1.293, T8: 1.26, T9: 1.234, T10: 1.203, T11: 1.175, T12: 1.143,
  L1: 1.106, L2: 1.076, L3: 1.045, L4: 1.015, L5: 0.986, S1: 0.955, S2: 0.93, S3: 0.905, S4: 0.885,
};

export const BRAIN = {
  cortexLeg: [0.012, 1.69, -0.022] as Vec3,
  cortexHand: [0.045, 1.676, -0.018] as Vec3,
  cortexFace: [0.058, 1.648, -0.006] as Vec3,
  motorHand: [0.042, 1.679, 0.002] as Vec3,
  motorLeg: [0.012, 1.694, -0.004] as Vec3,
  motorFace: [0.055, 1.652, 0.012] as Vec3,
  internalCapsule: [0.022, 1.627, -0.004] as Vec3,
  vpl: [0.018, 1.624, -0.016] as Vec3,
  vpm: [0.011, 1.623, -0.013] as Vec3,
  midbrain: [0.006, 1.608, -0.014] as Vec3,
  pons: [0.008, 1.588, -0.01] as Vec3,
  principalV: [0.01, 1.588, -0.016] as Vec3,
  spinalV: [0.007, 1.56, -0.024] as Vec3,
  trigeminalGanglion: [0.02, 1.588, 0.008] as Vec3,
  medulla: [0.006, 1.566, -0.018] as Vec3,
  gracileCuneate: [0.004, 1.55, -0.027] as Vec3,
  lemniscalCross: [0, 1.557, -0.019] as Vec3,
  pyramidCross: [0, 1.548, -0.015] as Vec3,
  nts: [0.004, 1.562, -0.025] as Vec3,
  ventrolateralMedulla: [0.009, 1.562, -0.011] as Vec3,
  olfactoryBulb: [0.006, 1.603, 0.052] as Vec3,
};

/** Approximate skull exit points for cranial nerves (left side). Markers are schematic. */
export const FORAMINA = {
  cribriform: { name: 'Cribriform plate', p: [0.004, 1.599, 0.052] as Vec3, nerves: 'I' },
  opticCanal: { name: 'Optic canal', p: [0.012, 1.595, 0.036] as Vec3, nerves: 'II' },
  sof: { name: 'Superior orbital fissure', p: [0.021, 1.59, 0.034] as Vec3, nerves: 'III, IV, V1, VI' },
  rotundum: { name: 'Foramen rotundum', p: [0.019, 1.579, 0.022] as Vec3, nerves: 'V2' },
  ovale: { name: 'Foramen ovale', p: [0.024, 1.572, 0.01] as Vec3, nerves: 'V3' },
  iam: { name: 'Internal acoustic meatus', p: [0.027, 1.58, -0.006] as Vec3, nerves: 'VII, VIII' },
  stylomastoid: { name: 'Stylomastoid foramen', p: [0.045, 1.556, -0.008] as Vec3, nerves: 'VII (exit)' },
  jugular: { name: 'Jugular foramen', p: [0.022, 1.565, -0.017] as Vec3, nerves: 'IX, X, XI' },
  hypoglossalCanal: { name: 'Hypoglossal canal', p: [0.014, 1.557, -0.012] as Vec3, nerves: 'XII' },
} as const;

export const ORGANS = {
  lungL: { center: [0.068, 1.3, 0.004] as Vec3, radius: [0.052, 0.125, 0.07] as Vec3 },
  lungR: { center: [-0.072, 1.31, 0.006] as Vec3, radius: [0.056, 0.118, 0.072] as Vec3 },
  liver: { center: [-0.055, 1.175, 0.025] as Vec3, radius: [0.085, 0.055, 0.062] as Vec3 },
  spleen: { center: [0.094, 1.165, -0.035] as Vec3, radius: [0.024, 0.05, 0.035] as Vec3 },
  kidneyL: { center: [0.052, 1.105, -0.022] as Vec3, radius: [0.026, 0.052, 0.022] as Vec3 },
  kidneyR: { center: [-0.052, 1.095, -0.022] as Vec3, radius: [0.026, 0.052, 0.022] as Vec3 },
  gut: { center: [-0.004, 1.035, 0.042] as Vec3, radius: [0.09, 0.07, 0.045] as Vec3 },
  bladder: { center: [0, 0.87, 0.015] as Vec3, radius: [0.035, 0.028, 0.028] as Vec3 },
};

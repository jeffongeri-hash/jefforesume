/**
 * Approximate surface maps painted on the body envelope. Dermatomes are SEGMENTAL (one spinal level);
 * peripheral territories belong to a NAMED NERVE. Both vary between people and overlap; boundaries are schematic.
 *
 * Coordinates per surface point: segment, side, t (0 proximal → 1 distal; height for head/neck/trunk),
 * angle in degrees (0 anterior/palmar/dorsum-of-foot, 90 lateral, 180 posterior/sole, 270 medial), digit 1–5.
 */
export type SurfacePoint = { segment: number; left: boolean; t: number; angle: number; digit: number; y: number; absX: number };

export const SEG = { head: 0, neck: 1, trunk: 2, arm: 3, forearm: 4, hand: 5, thigh: 6, leg: 7, foot: 8 } as const;

export function surfacePoint(codes: Uint8Array, offset: number, x: number, y: number): SurfacePoint {
  return {
    segment: codes[offset] % 16, left: codes[offset] >= 16, t: codes[offset + 1] / 255,
    angle: (codes[offset + 2] / 255) * 360, digit: codes[offset + 3], y, absX: Math.abs(x),
  };
}

const within = (a: number, lo: number, hi: number) => (lo <= hi ? a >= lo && a < hi : a >= lo || a < hi);
const isFront = (angle: number) => angle < 90 || angle >= 270;

function face(p: SurfacePoint): 'V1' | 'V2' | 'V3' | null {
  if (p.y > 1.655 && p.angle < 95) return 'V1';
  if (p.angle < 75 && p.absX < 0.062) {
    if (p.y >= 1.588) return 'V1';
    if (p.y >= 1.543) return 'V2';
    if (p.y >= 1.485) return 'V3';
  }
  if (within(p.angle, 75, 100) && p.y >= 1.56 && p.y < 1.655) return 'V3';
  return null;
}

/** Thoracic/abdominal bands: [lower bound of height (m) at the front, level]. Bands sit higher at the back. */
const TRUNK: [number, string][] = [
  [1.4, 'C4'], [1.37, 'T2'], [1.34, 'T3'], [1.3, 'T4'], [1.255, 'T5'], [1.205, 'T6'], [1.155, 'T7'], [1.105, 'T8'], [1.062, 'T9'], [1.012, 'T10'], [0.975, 'T11'], [0.945, 'T12'], [0.86, 'L1'],
];

export function dermatomeAt(p: SurfacePoint): string {
  const a = p.angle;
  switch (p.segment) {
    case SEG.head: return face(p) ?? (p.y < 1.53 && a > 75 ? 'C3' : 'C2');
    case SEG.neck: return face(p) ?? (p.y > 1.52 && a > 110 ? 'C2' : p.y < 1.465 ? 'C4' : 'C3');
    case SEG.trunk: {
      if (p.y < 0.93 && a > 110) return p.absX < 0.035 ? 'S3–S5' : p.y < 0.88 ? 'S2' : 'L2';
      if (p.y < 0.86) return p.absX < 0.035 ? 'S3–S5' : 'L1';
      const front = p.y - 0.03 * (a / 180);
      return TRUNK.find(([lo]) => front >= lo)?.[1] ?? 'L1';
    }
    case SEG.arm:
      if (within(a, 210, 335)) return p.t < 0.55 ? 'T2' : 'T1';
      if (within(a, 150, 210) && p.t > 0.55) return 'C7';
      return 'C5';
    case SEG.forearm:
      if (within(a, 140, 215)) return 'C7';
      if (within(a, 215, 345)) return p.t < 0.45 ? 'T1' : 'C8';
      return 'C6';
    case SEG.hand:
      if (p.digit === 1 || p.digit === 2) return 'C6';
      if (p.digit === 3) return 'C7';
      if (p.digit >= 4) return 'C8';
      return within(a, 20, 160) ? 'C6' : within(a, 200, 340) ? 'C8' : 'C7';
    case SEG.thigh:
      if (within(a, 135, 225)) return 'S2';
      return p.t < 0.45 ? 'L2' : 'L3';
    case SEG.leg:
      if (within(a, 215, 345)) return 'L4';
      if (within(a, 140, 215)) return p.t < 0.35 ? 'S2' : 'S1';
      if (within(a, 345, 40)) return p.t < 0.5 ? 'L4' : 'L5';
      return 'L5';
    default: // foot
      if (within(a, 250, 320) && p.t < 0.55) return 'L4';
      if (isFront(a) && !within(a, 55, 90)) return p.digit === 5 ? 'S1' : 'L5';
      return p.digit === 1 || p.digit === 2 ? (p.t < 0.2 ? 'S1' : 'L5') : 'S1';
  }
}

export function territoryAt(p: SurfacePoint): string {
  const a = p.angle;
  switch (p.segment) {
    case SEG.head:
    case SEG.neck: {
      const v = face(p);
      if (v) return { V1: 'Ophthalmic (V1)', V2: 'Maxillary (V2)', V3: 'Mandibular (V3)' }[v];
      if (p.y > 1.545 && a > 125) return 'Greater occipital';
      if (p.y > 1.56) return 'Lesser occipital';
      if (p.y > 1.515 && a > 60) return 'Great auricular';
      return a < 110 ? 'Transverse cervical' : 'Cervical dorsal rami';
    }
    case SEG.trunk:
      if (p.y < 0.93 && a > 110) return p.absX < 0.035 ? 'Pudendal and sacrococcygeal' : p.y < 0.88 ? 'Posterior femoral cutaneous' : 'Cluneal nerves';
      if (p.y > 1.385 && a < 135) return 'Supraclavicular';
      if (a > 140) return p.y < 0.98 ? 'Cluneal nerves' : 'Thoracic dorsal rami';
      if (p.y < 0.93) return p.absX < 0.035 && p.y < 0.86 ? 'Pudendal and sacrococcygeal' : 'Ilioinguinal';
      if (p.y < 0.98) return 'Iliohypogastric';
      return 'Intercostal';
    case SEG.arm:
      if (p.t < 0.07 && a < 160) return 'Supraclavicular';
      if (within(a, 30, 165) && p.t < 0.45) return 'Axillary';
      if (within(a, 30, 230)) return 'Radial';
      return p.t < 0.4 ? 'Intercostobrachial' : 'Medial brachial cutaneous';
    case SEG.forearm:
      if (within(a, 15, 145)) return 'Lateral antebrachial cutaneous';
      if (within(a, 145, 220)) return 'Posterior antebrachial cutaneous';
      return 'Medial antebrachial cutaneous';
    case SEG.hand: {
      const palmar = isFront(a), lateralHalf = a < 180;
      if (p.digit === 5) return 'Ulnar';
      if (p.digit === 4) return lateralHalf ? (palmar || p.t >= 0.65 ? 'Median' : 'Radial') : 'Ulnar';
      if (palmar) return p.digit === 0 && !lateralHalf ? 'Ulnar' : 'Median';
      if (p.digit === 0 && !lateralHalf) return 'Ulnar';
      return (p.digit === 2 || p.digit === 3) && p.t >= 0.65 ? 'Median' : 'Radial';
    }
    case SEG.thigh:
      if (within(a, 135, 230)) return 'Posterior femoral cutaneous';
      if (within(a, 45, 135)) return 'Lateral femoral cutaneous';
      if (within(a, 230, 320) && p.t > 0.3 && p.t < 0.75) return 'Obturator';
      return 'Femoral';
    case SEG.leg:
      if (within(a, 215, 355)) return 'Saphenous';
      if (within(a, 355, 20)) return p.t < 0.6 ? 'Saphenous' : 'Superficial fibular';
      if (within(a, 20, 145)) return p.t < 0.45 ? 'Lateral sural cutaneous' : 'Superficial fibular';
      return p.t < 0.45 ? 'Medial sural cutaneous' : 'Sural';
    default:
      if (within(a, 110, 250)) return p.t < 0.22 ? 'Calcaneal (tibial)' : p.digit >= 4 || (p.digit === 0 && a < 180) ? 'Lateral plantar' : 'Medial plantar';
      if (within(a, 60, 110)) return 'Sural';
      if (within(a, 250, 300)) return 'Saphenous';
      return p.t > 0.7 && (p.digit === 1 || p.digit === 2) && a < 60 ? 'Deep fibular' : 'Superficial fibular';
  }
}

export const DERMATOME_LEVELS = ['V1', 'V2', 'V3', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8', 'T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12', 'L1', 'L2', 'L3', 'L4', 'L5', 'S1', 'S2', 'S3–S5'];

const WHEEL: [number, number, number][] = [[231, 111, 81], [244, 162, 97], [233, 196, 106], [138, 177, 125], [42, 157, 143], [69, 123, 157], [123, 104, 160], [181, 101, 118]];
export const dermatomeColor = (level: string): [number, number, number] => WHEEL[Math.max(0, DERMATOME_LEVELS.indexOf(level)) % WHEEL.length];

export function territoryColor(name: string): [number, number, number] {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  const palette: [number, number, number][] = [[255, 190, 190], [255, 214, 153], [240, 240, 160], [180, 230, 170], [160, 225, 230], [170, 195, 255], [215, 180, 250], [250, 180, 225], [200, 200, 200], [190, 160, 130], [120, 200, 170], [235, 140, 140]];
  return palette[h % palette.length];
}

export type SegmentInfo = { level: string; sensory: string; myotome: string; reflex?: string };

/** Key levels for bedside localisation (ASIA-style key points and muscle groups). */
export const KEY_LEVELS: SegmentInfo[] = [
  { level: 'C5', sensory: 'Lateral upper arm', myotome: 'Elbow flexion / shoulder abduction', reflex: 'Biceps (C5–C6)' },
  { level: 'C6', sensory: 'Thumb', myotome: 'Wrist extension', reflex: 'Brachioradialis (C5–C6)' },
  { level: 'C7', sensory: 'Middle finger', myotome: 'Elbow extension', reflex: 'Triceps (C7)' },
  { level: 'C8', sensory: 'Little finger', myotome: 'Finger flexion' },
  { level: 'T1', sensory: 'Medial elbow', myotome: 'Finger abduction' },
  { level: 'T4', sensory: 'Nipple line', myotome: '—' },
  { level: 'T10', sensory: 'Umbilicus', myotome: 'Abdominal wall (Beevor sign assesses lower thoracic levels)' },
  { level: 'L2', sensory: 'Upper anterior thigh', myotome: 'Hip flexion' },
  { level: 'L3', sensory: 'Medial femoral condyle', myotome: 'Knee extension', reflex: 'Patellar (L2–L4)' },
  { level: 'L4', sensory: 'Medial malleolus', myotome: 'Ankle dorsiflexion', reflex: 'Patellar (L2–L4)' },
  { level: 'L5', sensory: 'Dorsum of foot', myotome: 'Great-toe extension' },
  { level: 'S1', sensory: 'Lateral heel/foot', myotome: 'Ankle plantar flexion', reflex: 'Achilles (S1)' },
];

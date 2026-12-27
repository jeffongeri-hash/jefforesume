/**
 * Ordered legs of each circulation tour. A leg is either a vessel id from `vessels.ts`
 * or a named connector through tissue that has no vessel mesh (drawn as a schematic network).
 */
export type Destination = 'brain' | 'arm' | 'leg' | 'kidney' | 'gut';
export type Drainage = 'superficial' | 'deep';

export const CONNECTORS = ['cap-brain', 'cap-arm', 'cap-leg', 'cap-kidney', 'cap-gut', 'liver-sinusoids', 'lung-capillaries', 'mitral'] as const;
export type Connector = (typeof CONNECTORS)[number];

const toAorta = ['lv', 'aortic-valve', 'asc-aorta', 'arch'];
const toBelly = [...toAorta, 'thoracic-aorta', 'abdominal-aorta'];

export const ARTERIAL_LEGS: Record<Destination, string[]> = {
  brain: [...toAorta, 'cca.l', 'ica.l', 'mca.l', 'cap-brain'],
  arm: [...toAorta, 'subclavian-a.l', 'axillary-a.l', 'brachial-a.l', 'radial-a.l', 'deep-palmar-arch.l', 'cap-arm'],
  leg: [...toBelly, 'common-iliac-a.l', 'external-iliac-a.l', 'femoral-a.l', 'popliteal-a.l', 'posterior-tibial-a.l', 'plantar-a.l', 'cap-leg'],
  kidney: [...toBelly, 'renal-a.l', 'intrarenal-a.l', 'cap-kidney'],
  gut: [...toBelly, 'sma', 'ileocolic-a', 'cap-gut'],
};

/** Right heart → lungs → left atrium, shared by every venous tour. */
export const PULMONARY_LEGS = ['ra', 'rv', 'pulmonary-valve', 'pulmonary-trunk', 'pulmonary-a.l', 'lobar-a.l', 'lung-capillaries', 'pv-tributaries.l', 'pv-li', 'la'];

const upperReturn = ['axillary-v.l', 'subclavian-v.l', 'bcv.l', 'svc'];
const lowerReturn = ['femoral-v.l', 'external-iliac-v.l', 'common-iliac-v.l', 'ivc', 'ivc-thoracic'];

export function venousLegs(dest: Destination, drainage: Drainage): string[] {
  const body: Record<Destination, string[]> = {
    brain: ['cap-brain', 'sss', 'transverse-sinus.l', 'ijv.l', 'bcv.l', 'svc'],
    arm: drainage === 'superficial'
      ? ['cap-arm', 'superficial-hand-v.l', 'cephalic-v.l', ...upperReturn]
      : ['cap-arm', 'deep-palmar-v.l', 'radial-v.l', 'brachial-v.l', ...upperReturn],
    leg: drainage === 'superficial'
      ? ['cap-leg', 'dorsal-foot-v.l', 'great-saphenous-v.l', ...lowerReturn]
      : ['cap-leg', 'plantar-v.l', 'posterior-tibial-v.l', 'popliteal-v.l', ...lowerReturn],
    kidney: ['cap-kidney', 'intrarenal-v.l', 'renal-v.l', 'ivc', 'ivc-thoracic'],
    gut: ['cap-gut', 'smv', 'portal-v', 'liver-sinusoids', 'hepatic-v', 'ivc-thoracic'],
  };
  return [...body[dest], ...PULMONARY_LEGS];
}

/** Every distinct leg list, keyed the way the generated geometry stores it. */
export function allTourRoutes(): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const d of Object.keys(ARTERIAL_LEGS) as Destination[]) {
    out[`artery-${d}`] = ARTERIAL_LEGS[d];
    for (const v of ['superficial', 'deep'] as const) out[`vein-${d}-${v}`] = venousLegs(d, v);
  }
  return out;
}

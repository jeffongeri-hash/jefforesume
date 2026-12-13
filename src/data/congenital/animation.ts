import type { CongenitalAnomaly } from './types';

export type CongenitalMotionKind =
  | 'cardiac-shunt'
  | 'great-artery-routing'
  | 'duct-dependent-flow'
  | 'obstructive-lesion'
  | 'neural-tube-closure'
  | 'csf-accumulation'
  | 'craniofacial-fusion'
  | 'cranial-growth'
  | 'airway-obstruction'
  | 'thoracic-herniation'
  | 'bowel-obstruction'
  | 'bowel-rotation'
  | 'abdominal-wall-defect'
  | 'duct-regression'
  | 'renal-development'
  | 'urinary-obstruction'
  | 'urogenital-development'
  | 'limb-positioning';

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const smooth = (value: number) => { const t = clamp(value); return t * t * (3 - 2 * t); };

export function congenitalMotionKind(anomaly: CongenitalAnomaly): CongenitalMotionKind {
  const focus = anomaly.art.focus;
  if (anomaly.system === 'Cardiac') {
    if (/tga|truncus|tapvr/.test(focus)) return 'great-artery-routing';
    if (/pda|hlhs|iaa|pulmonary-atresia/.test(focus)) return 'duct-dependent-flow';
    if (/coarctation|tof|tricuspid|ebstein/.test(focus)) return 'obstructive-lesion';
    return 'cardiac-shunt';
  }
  if (/rostral-neural|spina-bifida|encephalocele/.test(focus)) return 'neural-tube-closure';
  if (/ventricles-csf/.test(focus)) return 'csf-accumulation';
  if (/brain-growth/.test(focus)) return 'cranial-growth';
  if (/cranial-sutures|lip-palate|pinna/.test(focus)) return 'craniofacial-fusion';
  if (/choanae/.test(focus)) return 'airway-obstruction';
  if (/cdh/.test(focus)) return 'thoracic-herniation';
  if (/volvulus/.test(focus)) return 'bowel-rotation';
  if (/atresia|cloaca|aganglionic|foregut/.test(focus)) return 'bowel-obstruction';
  if (/omphalocele|gastroschisis/.test(focus)) return 'abdominal-wall-defect';
  if (/biliary/.test(focus)) return 'duct-regression';
  if (/ureteric-bud|mcdk|agenesis/.test(focus)) return 'renal-development';
  if (/upj|puv/.test(focus)) return 'urinary-obstruction';
  if (/hypospadias|testicular|exstrophy/.test(focus)) return 'urogenital-development';
  return 'limb-positioning';
}

export function congenitalAnimationState(anomaly: CongenitalAnomaly, time: number) {
  const t = clamp(time);
  const scaled = Math.min(3.999999, t * 4);
  const phase = Math.floor(scaled);
  return {
    phase,
    localProgress: smooth(scaled - phase),
    developmentProgress: smooth(t / 0.24),
    transitionProgress: smooth((t - 0.2) / 0.34),
    consequenceProgress: smooth((t - 0.46) / 0.32),
    careProgress: smooth((t - 0.74) / 0.25),
    flowOffset: (t * 180) % 36,
    kind: congenitalMotionKind(anomaly),
    stateKey: `${anomaly.id}:${congenitalMotionKind(anomaly)}:${phase}:${Math.round(t * 1000)}`,
  };
}

export const CONGENITAL_ANIMATION_COVERAGE = {
  staticComparison: true,
  playableCausalSequence: true,
  externalVideoRequired: false,
  label: 'Static normal/anomaly comparison + playable development/transition animation',
} as const;

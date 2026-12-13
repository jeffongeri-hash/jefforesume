import { ADVANCED_LESSON_IDS } from './advancedLessons';

export const BASE_ANATOMY_LESSON_IDS = [
  'hfref-systolic-heart-failure', 'hfpef-diastolic-heart-failure', 'hfmref-and-hfimpef',
  'hypertension', 'hyperlipidemia-dyslipidemia', 'asthma', 'copd-chronic-bronchitis', 'emphysema',
  'type-1-diabetes', 'type-2-diabetes', 'chronic-kidney-disease', 'urinary-retention',
  'benign-prostatic-hyperplasia', 'pelvic-organ-prolapse',
] as const;
export const BEHAVIORAL_HEALTH_LESSON_IDS = ['major-depressive-disorder', 'generalized-anxiety-disorder'] as const;
export const COMMON_DISEASE_LESSON_IDS = [...BASE_ANATOMY_LESSON_IDS, ...ADVANCED_LESSON_IDS, ...BEHAVIORAL_HEALTH_LESSON_IDS];
export const ANATOMY_LESSON_COUNT = BASE_ANATOMY_LESSON_IDS.length + ADVANCED_LESSON_IDS.length;

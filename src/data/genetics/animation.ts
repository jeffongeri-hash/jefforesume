import type { GeneticDisorder } from './types';

export type GeneticMotionKind =
  | 'chromosome-dosage'
  | 'repeat-expansion'
  | 'imprinting-switch'
  | 'channel-abnormality'
  | 'transport-dysfunction'
  | 'hemostatic-defect'
  | 'cell-deformation'
  | 'membrane-instability'
  | 'cyst-growth'
  | 'developmental-block'
  | 'clonal-expansion'
  | 'structural-remodeling'
  | 'protein-accumulation'
  | 'enzyme-block';

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const smooth = (value: number) => { const t = clamp(value); return t * t * (3 - 2 * t); };

export function geneticMotionKind(disorder: GeneticDisorder): GeneticMotionKind {
  const focus = disorder.art.focus;
  if (disorder.mechanism === 'Aneuploidy' || disorder.mechanism === 'Copy-number variant') return 'chromosome-dosage';
  if (disorder.mechanism === 'Repeat expansion' || disorder.mechanism === 'Protein/trinucleotide repeat') return 'repeat-expansion';
  if (disorder.mechanism === 'Imprinting / uniparental disomy') return 'imprinting-switch';
  if (/action-potential|rvot-repolarization/.test(focus)) return 'channel-abnormality';
  if (/cftr|motile-cilia/.test(focus)) return 'transport-dysfunction';
  if (/factor-viii|factor-ix|vwf-platelet/.test(focus)) return 'hemostatic-defect';
  if (/hbs-erythrocyte/.test(focus)) return 'cell-deformation';
  if (/rbc-membrane|g6pd-redox|beta-globin|hba-gene/.test(focus)) return 'membrane-instability';
  if (/cyst|gbm/.test(focus)) return 'cyst-growth';
  if (/trec-thymus|btk-b-cell|ureteric-bud|seminiferous/.test(focus)) return 'developmental-block';
  if (disorder.system === 'Cancer predisposition') return 'clonal-expansion';
  if (/aorta|arterial|collagen|growth-plate|sarcolemma|myelin|spliceopathy|motor-unit|synapse|striatum|mitochondria-dorsal|schwann|vestibular|cortical-tuber|ras-mapk/.test(focus)) return 'structural-remodeling';
  if (/lysosome|gm2|hepatocyte-copper|hepcidin|macrophage|podocyte|valve-airway|ldlr|serpina1/.test(focus)) return 'protein-accumulation';
  return 'enzyme-block';
}

export function geneticAnimationState(disorder: GeneticDisorder, time: number) {
  const t = clamp(time);
  const scaled = Math.min(3.999999, t * 4);
  const phase = Math.floor(scaled);
  return {
    phase,
    localProgress: smooth(scaled - phase),
    molecularProgress: smooth(t / 0.22),
    tissueProgress: smooth((t - 0.16) / 0.38),
    findingsProgress: smooth((t - 0.46) / 0.3),
    careProgress: smooth((t - 0.74) / 0.25),
    flowOffset: (t * 160) % 40,
    kind: geneticMotionKind(disorder),
    stateKey: `${disorder.id}:${geneticMotionKind(disorder)}:${phase}:${Math.round(t * 1000)}`,
  };
}

export const GENETIC_ANIMATION_COVERAGE = {
  staticComparison: true,
  playableCausalSequence: true,
  externalVideoRequired: false,
  label: 'Static normal/abnormal comparison + playable causal animation',
} as const;

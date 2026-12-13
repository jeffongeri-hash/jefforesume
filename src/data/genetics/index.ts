import { STRUCTURAL_NEUROLOGIC_DISORDERS } from './disordersStructuralNeurologic';
import { CARDIOPULMONARY_RENAL_DISORDERS } from './disordersCardiopulmonaryRenal';
import { METABOLIC_CANCER_IMMUNE_DISORDERS } from './disordersMetabolicCancerImmune';
import { GENETIC_REFERENCE_SOURCES, type GeneticDisorder, type DisorderArt } from './types';

export const GENETIC_DISORDERS: GeneticDisorder[] = [...STRUCTURAL_NEUROLOGIC_DISORDERS, ...CARDIOPULMONARY_RENAL_DISORDERS, ...METABOLIC_CANCER_IMMUNE_DISORDERS];
export const GENETIC_DISORDER_BY_ID = Object.fromEntries(GENETIC_DISORDERS.map(disorder => [disorder.id, disorder]));
export { GENETIC_REFERENCE_SOURCES };
export type { GeneticDisorder, DisorderArt };
export const geneticPhaseIndex = (time: number) => Math.min(3, Math.max(0, Math.floor(time * 4)));
export const GENETIC_PHASES = [
  { id: 'molecular', name: 'Variant and molecular mechanism', short: 'Variant → molecule' },
  { id: 'tissue', name: 'Tissue and organ pathophysiology', short: 'Molecule → tissue' },
  { id: 'findings', name: 'Variable findings and diagnostic confirmation', short: 'Tissue → findings' },
  { id: 'longitudinal', name: 'Surveillance, interventions and family care', short: 'Longitudinal care' },
];

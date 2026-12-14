import MolecularPathway from '@/components/dermatology/MolecularPathway';
import type { DiseasePathway } from '@/data/dermatologyPathways';
/** One renderer; key resets selected node/target when the lesson or scenario changes. */
export default function MechanismPathway({ pathway }: { pathway: DiseasePathway }) {
  return <MolecularPathway key={pathway.conditionId} conditionId={pathway.conditionId} providedPathway={pathway} />;
}

import AtlasShell from '@/components/atlas3d/AtlasShell';
import TerritoryView from '@/components/strokeAtlas/TerritoryView';
import PerfusionView from '@/components/strokeAtlas/PerfusionView';
import ImagingView from '@/components/strokeAtlas/ImagingView';
import ReperfusionView from '@/components/strokeAtlas/ReperfusionView';
import PharmacologyView from '@/components/strokeAtlas/PharmacologyView';
import PreventionView from '@/components/strokeAtlas/PreventionView';
import CasesView from '@/components/strokeAtlas/CasesView';
import { LINKS } from '@/data/strokeAtlas/guidelines';
import { DRUG_SOURCES } from '@/data/strokeAtlas/drugs';
import { WINDOW_SOURCES } from '@/data/strokeAtlas/window';

const TABS = [
  { id: 'territories', label: 'Anatomy & territories' }, { id: 'perfusion', label: 'Perfusion lab' }, { id: 'imaging', label: 'Imaging' },
  { id: 'reperfusion', label: 'Reperfusion' }, { id: 'pharmacology', label: 'Why the window? • Pharmacology' },
  { id: 'prevention', label: 'Haemorrhage, TIA & prevention' }, { id: 'cases', label: 'Cases' },
];

const REFERENCES = [
  { label: '2026 AHA/ASA acute ischemic stroke guideline', url: LINKS.ais },
  { label: 'Correction to the 2026 guideline', url: LINKS.aisCorrection },
  { label: '2026 guideline: top things to know', url: LINKS.aisTop },
  { label: '2026 AHA/ASA intracerebral hemorrhage guideline', url: LINKS.ich },
  { label: 'AHA statement on TIA in the emergency department', url: LINKS.tia },
  { label: '2021 AHA/ASA secondary prevention (ACC summary)', url: LINKS.prevention },
  { label: 'CT perfusion review (PMC6727131)', url: LINKS.ctpReview },
  { label: 'Acute stroke imaging chapter (NBK608608)', url: LINKS.imagingBook },
  ...Object.values(WINDOW_SOURCES).filter((s) => s.url !== LINKS.ais),
  ...Object.values(DRUG_SOURCES).filter((s) => ![LINKS.ais, LINKS.prevention].includes(s.url)),
  { label: 'BodyParts3D / Z-Anatomy model licence (CC BY-SA)', url: '/anatomy-models/License.txt' },
];

export default function StrokeAtlas() {
  return (
    <AtlasShell
      path="/stroke-atlas" title="Stroke Neuroanatomy, Imaging & Reperfusion Atlas" heading="Stroke Neuroanatomy, Imaging & Reperfusion Atlas"
      description="Rotatable 3D stroke atlas: arterial territories, syndromes, perfusion and collaterals, synthetic CT/CTA/CTP/MRI teaching images, reperfusion mechanisms and 2026 guideline summaries. Educational only."
      intro="Occlude an artery, see the territory and the findings, then follow it through imaging and treatment. Education only — not a diagnosis or treatment tool. Sudden focal deficit: activate your stroke team now."
      links={[{ to: '/nerve-atlas', label: 'Nerve Atlas' }, { to: '/nerve-atlas?view=neuropathy', label: 'Neuropathy lab' }, { to: '/vascular-atlas', label: 'Circulation Atlas' }, { to: '/pathophysiology-atlas/mca-ischemic-stroke', label: 'MCA stroke lesson' }, { to: '/pathophysiology-atlas/hemorrhagic-stroke', label: 'Haemorrhagic stroke lesson' }, { to: '/ct-atlas', label: 'CT Atlas' }]}
      tabs={TABS} references={REFERENCES}
      referenceNote="3D anatomy and slice shapes: BodyParts3D, © The Database Center for Life Science (CC BY-SA 2.1 Japan), adapted by Z-Anatomy (CC BY-SA 4.0); one adult reference body. CT, CTA, perfusion and MRI pictures are synthetic drawings, not patient scans. Territory borders, collaterals, volumes and animations are simplified and have not been clinically or radiologically validated."
    >
      {(view) => {
        if (view === 'perfusion') return <PerfusionView />;
        if (view === 'imaging') return <ImagingView />;
        if (view === 'reperfusion') return <ReperfusionView />;
        if (view === 'pharmacology') return <PharmacologyView />;
        if (view === 'prevention') return <PreventionView />;
        if (view === 'cases') return <CasesView />;
        return <TerritoryView />;
      }}
    </AtlasShell>
  );
}

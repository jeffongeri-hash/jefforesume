import { useSearchParams } from 'react-router-dom';
import AtlasShell from '@/components/atlas3d/AtlasShell';
import BodyView from '@/components/vascularAtlas/BodyView';
import TourView from '@/components/vascularAtlas/TourView';
import PhysiologyView from '@/components/vascularAtlas/PhysiologyView';
import PathologyView from '@/components/vascularAtlas/PathologyView';
import { VASCULAR_REFERENCES } from '@/data/vascularAtlas/pathology';

const TABS = [{ id: 'body', label: 'Vessel atlas' }, { id: 'tours', label: 'Circulation tours' }, { id: 'physiology', label: 'Vessel physiology' }, { id: 'pathology', label: 'Pathology' }];

export default function VascularAtlas() {
  const [search] = useSearchParams();
  return (
    <AtlasShell
      path="/vascular-atlas" title="Arterial & Venous Circulation Atlas" heading="Arterial & Venous Circulation Atlas"
      description="Rotatable 3D arterial, venous, pulmonary and portal circulation with guided blood-flow animations, vessel wall physiology and vascular pathology. Educational, not clinical decision support."
      intro="Trace real reference vessels, ride the circulation, open the vessel wall and compare disease states. For education, not diagnosis or treatment."
      links={[{ to: '/vascular-access-atlas', label: 'Vascular Access & Catheter Care Atlas →' }, { to: '/stroke-atlas', label: 'Stroke Atlas' }, { to: '/nerve-atlas', label: 'Neural Anatomy Atlas →' }, { to: '/ultrasound-lab', label: '3D Ultrasound Lab' }, { to: '/pathophysiology-atlas/arterial-venous-flow-avm', label: 'Arterial, venous & AVM flow lesson' }]}
      tabs={TABS} references={VASCULAR_REFERENCES}
      referenceNote="3D anatomy: BodyParts3D, © The Database Center for Life Science (CC BY-SA 2.1 Japan), adapted by Z-Anatomy (CC BY-SA 4.0); licence at /anatomy-models/License.txt. One adult male reference body; vascular variation is very common. Lungs and other organs, capillary networks, the body surface, lesions and all cutaways are schematic. Not a clinical segmentation, not cadaver-validated and not reviewed as medical imaging."
    >
      {(view) => {
        if (view === 'tours') return <TourView />;
        if (view === 'physiology') return <PhysiologyView />;
        if (view === 'pathology') return <PathologyView />;
        return <BodyView initial={search.get('pick')} />;
      }}
    </AtlasShell>
  );
}

import AtlasShell from '@/components/atlas3d/AtlasShell';
import DevicesView from '@/components/vascularAccess/DevicesView';
import SelectionView from '@/components/vascularAccess/SelectionView';
import ArticleView from '@/components/vascularAccess/ArticleView';
import SonoView from '@/components/vascularAccess/SonoView';
import TipView from '@/components/vascularAccess/TipView';
import CareView from '@/components/vascularAccess/CareView';
import ComplicationsView from '@/components/vascularAccess/ComplicationsView';
import { ALL_SOURCES } from '@/data/vascularAccess/sources';

const TABS = [
  { id: 'devices', label: 'Devices & 3D routes' }, { id: 'selection', label: 'Choosing a device' }, { id: 'pocus', label: 'ASRA PICC & POCUS' },
  { id: 'ultrasound', label: 'Ultrasound lab' }, { id: 'tip', label: 'Tip navigation' }, { id: 'care', label: 'Care & maintenance' }, { id: 'complications', label: 'Complications' },
];

export default function VascularAccessAtlas() {
  return (
    <AtlasShell
      path="/vascular-access-atlas" title="Vascular Access & Catheter Care Atlas" heading="Vascular Access & Catheter Care Atlas"
      description="IVs, midlines, PICCs, central lines, Hickman catheters, ports and dialysis lines on rotatable 3D anatomy, with a simulated ultrasound lab, tip navigation, care checklists and complications. Professional education."
      intro="Routes, devices, ultrasound, tip position, care and complications. Professional education only: not credentialing, not patient-specific advice and not a procedure guide for untrained people. Follow your hospital procedure and the device instructions, and involve vascular access, interventional radiology or nephrology teams."
      links={[{ to: '/vascular-atlas', label: 'Circulation Atlas' }, { to: '/ultrasound-lab?view=piv', label: 'SonoLab 3D Ultrasound' }, { to: '/blog/pocus-atlas', label: 'POCUS Atlas' }, { to: '/nerve-atlas', label: 'Nerve Atlas' }]}
      tabs={TABS} references={ALL_SOURCES}
      referenceNote="Sources checked December 2026; dates shown are the sources’ own. 3D anatomy: BodyParts3D, © The Database Center for Life Science (CC BY-SA 2.1 Japan), adapted by Z-Anatomy (CC BY-SA 4.0); one adult male reference body. Catheters, devices, cutaways and every ultrasound image are generated illustrations, not patient scans or manufacturer drawings. Not reviewed by a clinician or radiologist, and not clinically validated."
    >
      {(view) => {
        if (view === 'selection') return <SelectionView />;
        if (view === 'pocus') return <ArticleView />;
        if (view === 'ultrasound') return <SonoView />;
        if (view === 'tip') return <TipView />;
        if (view === 'care') return <CareView />;
        if (view === 'complications') return <ComplicationsView />;
        return <DevicesView />;
      }}
    </AtlasShell>
  );
}

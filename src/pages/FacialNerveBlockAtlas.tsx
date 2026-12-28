import AtlasShell from '@/components/atlas3d/AtlasShell';
import AnatomyView from '@/components/painAtlas/face/AnatomyView';
import PathwaysView from '@/components/painAtlas/face/PathwaysView';
import BlocksView from '@/components/painAtlas/face/BlocksView';
import { AgentsView, SafetyView } from '@/components/painAtlas/face/DrugsSafetyViews';
import { ANATOMY_CREDIT, LAST_REVIEWED, PICTURE_NOTE, SAFETY_NOTE, pickSources } from '@/data/painAtlas/sources';

const TABS = [
  { id: 'anatomy', label: 'Territories & anatomy' }, { id: 'pathways', label: 'Trigeminal pathways' }, { id: 'blocks', label: 'Block selector' },
  { id: 'agents', label: 'Agents & mg' }, { id: 'safety', label: 'Safety & LAST' },
];

export default function FacialNerveBlockAtlas() {
  return (
    <AtlasShell
      path="/atlas/facial-nerve-blocks" title="Facial Regional Nerve Block Atlas" heading="Facial Regional Nerve Blocks"
      description="Surface territories, trigeminal and cervical nerve pathways, animated facial and scalp blocks, local anesthetic arithmetic and LAST safety. Clinician education."
      intro={`Territory, depth and hazards for face, ear and scalp blocks. ${SAFETY_NOTE} Last reviewed ${LAST_REVIEWED}.`}
      links={[{ to: '/atlas/oral-maxillofacial-anesthesia', label: 'Oral & Maxillofacial Anesthesia' }, { to: '/atlas/acute-pain-pharmacology', label: 'Acute Pain Pharmacology' }, { to: '/nerve-atlas?view=cranial', label: 'Cranial nerves in 3D' }]}
      tabs={TABS} references={pickSources(['nysoraFace', 'asraLast', 'lidoLabel', 'articaineLabel', 'mepivacaineLabel', 'bupivacaineLabel', 'xylocaineLabel'])}
      referenceNote={`Last reviewed ${LAST_REVIEWED}. ${PICTURE_NOTE} ${ANATOMY_CREDIT} Original text; not reviewed by a clinician and not clinically validated.`}
    >
      {(view) => {
        if (view === 'pathways') return <PathwaysView />;
        if (view === 'blocks') return <BlocksView />;
        if (view === 'agents') return <AgentsView />;
        if (view === 'safety') return <SafetyView />;
        return <AnatomyView />;
      }}
    </AtlasShell>
  );
}

import AtlasShell from '@/components/atlas3d/AtlasShell';
import { MandibleView, MaxillaView, SurfaceView } from '@/components/painAtlas/oral/OralViews';
import { DiseaseView, OralSafetyView, TeethView } from '@/components/painAtlas/oral/TeethViews';
import { ANATOMY_CREDIT, LAST_REVIEWED, PICTURE_NOTE, SAFETY_NOTE, pickSources } from '@/data/painAtlas/sources';

const TABS = [
  { id: 'mouth', label: 'Mouth & landmarks' }, { id: 'mandible', label: 'Mandible & deep space' }, { id: 'maxilla', label: 'Maxilla & palate' },
  { id: 'teeth', label: 'Tooth & block selector' }, { id: 'disease', label: 'Pulp, abscess & airway' }, { id: 'safety', label: 'Advanced & safety' },
];

export default function OralAnesthesiaAtlas() {
  return (
    <AtlasShell
      path="/atlas/oral-maxillofacial-anesthesia" title="Oral & Maxillofacial Regional Anesthesia Atlas" heading="Oral & Maxillofacial Regional Anesthesia"
      description="Intraoral landmarks, mandible and maxilla views, a 32-tooth block selector, pulpitis and deep-space spread. Clinician education."
      intro={`Teeth, gums, jaws and the spaces between them. ${SAFETY_NOTE} Last reviewed ${LAST_REVIEWED}.`}
      links={[{ to: '/atlas/facial-nerve-blocks', label: 'Facial Nerve Blocks' }, { to: '/atlas/acute-pain-pharmacology?view=cases&case=dental', label: 'Dental pain case' }, { to: '/nerve-atlas?view=cranial', label: 'Cranial nerves in 3D' }]}
      tabs={TABS} references={pickSources(['nysoraOral', 'adaToothache', 'adaPulpitis', 'asraLast', 'lidoLabel', 'articaineLabel'])}
      referenceNote={`Last reviewed ${LAST_REVIEWED}. ${PICTURE_NOTE} ${ANATOMY_CREDIT} Original text; not reviewed by a clinician or dentist and not clinically validated.`}
    >
      {(view) => {
        if (view === 'mandible') return <MandibleView />;
        if (view === 'maxilla') return <MaxillaView />;
        if (view === 'teeth') return <TeethView />;
        if (view === 'disease') return <DiseaseView />;
        if (view === 'safety') return <OralSafetyView />;
        return <SurfaceView />;
      }}
    </AtlasShell>
  );
}

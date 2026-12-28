import AtlasShell from '@/components/atlas3d/AtlasShell';
import { CasesView, CautionsView, DrugView, NociceptionView, OrganView } from '@/components/painAtlas/pharm/PharmViews';
import { LAST_REVIEWED, PICTURE_NOTE, SAFETY_NOTE, pickSources } from '@/data/painAtlas/sources';

const TABS = [
  { id: 'nociception', label: 'Injury to perception' }, { id: 'drugs', label: 'Where drugs act' }, { id: 'organs', label: 'Organ risks' },
  { id: 'cases', label: 'ED cases' }, { id: 'cautions', label: 'Routes & cautions' },
];

export default function AcutePainAtlas() {
  return (
    <AtlasShell
      path="/atlas/acute-pain-pharmacology" title="Acute Pain Pharmacology Atlas" heading="Acute Pain Pharmacology"
      description="Animated nociception, drug sites of action, organ risks and emergency department pain cases, with AAFP, CDC and ADA sources. Clinician education."
      intro={`From injured tissue to perception, and where each analgesic acts. ${SAFETY_NOTE} Last reviewed ${LAST_REVIEWED}.`}
      links={[{ to: '/atlas/facial-nerve-blocks', label: 'Facial Nerve Blocks' }, { to: '/atlas/oral-maxillofacial-anesthesia', label: 'Oral & Maxillofacial Anesthesia' }, { to: '/nerve-atlas?view=lidocaine', label: 'Lidocaine block lab' }]}
      tabs={TABS} references={pickSources(['aafp', 'cdcRec', 'cdcNonopioid', 'adaToothache', 'adaPulpitis', 'fdaNsaidPregnancy', 'acetaminophenLabel', 'ketorolacLabel', 'xylocaineLabel', 'asraLast'])}
      referenceNote={`Last reviewed ${LAST_REVIEWED}. The AAFP review is from 2021; where newer CDC, ADA, FDA or labelling guidance differs, this page says so. ${PICTURE_NOTE} Original text; not reviewed by a clinician and not clinically validated.`}
    >
      {(view) => {
        if (view === 'drugs') return <DrugView />;
        if (view === 'organs') return <OrganView />;
        if (view === 'cases') return <CasesView />;
        if (view === 'cautions') return <CautionsView />;
        return <NociceptionView />;
      }}
    </AtlasShell>
  );
}

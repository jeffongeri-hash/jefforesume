import { useSearchParams } from 'react-router-dom';
import AtlasShell from '@/components/atlas3d/AtlasShell';
import BodyView from '@/components/nerveAtlas/BodyView';
import PlexusView from '@/components/nerveAtlas/PlexusView';
import CranialView from '@/components/nerveAtlas/CranialView';
import CordView from '@/components/nerveAtlas/CordView';
import ReceptorView from '@/components/nerveAtlas/ReceptorView';
import PathwaysView from '@/components/nerveAtlas/PathwaysView';
import LidocaineView from '@/components/nerveAtlas/LidocaineView';
import LesionView from '@/components/nerveAtlas/LesionView';
import NeuropathyView from '@/components/nerveAtlas/NeuropathyView';

const TABS = [
  { id: 'body', label: 'Nervous system' }, { id: 'plexus', label: 'Plexuses' }, { id: 'cranial', label: 'Cranial nerves' }, { id: 'cord', label: 'Spinal cord' },
  { id: 'receptors', label: 'Receptor lab' }, { id: 'pathways', label: 'Pathways & reflexes' }, { id: 'lidocaine', label: 'Lidocaine lab' }, { id: 'lesions', label: 'Lesions' }, { id: 'neuropathy', label: 'Neuropathy lab' },
];

const REFERENCES = [
  { label: 'OpenStax A&P 2e §13.4 — The peripheral nervous system', url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/13-4-the-peripheral-nervous-system' },
  { label: 'OpenStax A&P 2e §14.1 — Sensory perception', url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/14-1-sensory-perception' },
  { label: 'OpenStax A&P 2e §14.2 — Central processing', url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/14-2-central-processing' },
  { label: 'Local anaesthetic pharmacology (PMC7808030)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7808030/' },
  { label: 'StatPearls — Local anesthetic toxicity', url: 'https://www.ncbi.nlm.nih.gov/books/NBK499964/' },
  { label: 'StatPearls — Brachial plexus', url: 'https://www.ncbi.nlm.nih.gov/books/NBK531473/' },
  { label: 'ASIA/ISCoS — International spinal cord injury standards (key levels)', url: 'https://asia-spinalinjury.org/international-standards-neurological-classification-sci-isncsci-worksheet/' },
  { label: 'Diagnosis of peripheral neuropathy (PMC7650053)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7650053/' },
  { label: 'AAFP — Peripheral neuropathy: evaluation and differential diagnosis (2020)', url: 'https://www.aafp.org/afp/2020/1215/p732' },
  { label: 'BodyParts3D / Z-Anatomy model licence (CC BY-SA)', url: '/anatomy-models/License.txt' },
];

export default function NerveAtlas() {
  const [search] = useSearchParams();
  const pick = search.get('pick');
  return (
    <AtlasShell
      path="/nerve-atlas" title="Neural Anatomy & Pathophysiology Atlas" heading="Neural Anatomy & Pathophysiology Atlas"
      description="Rotatable 3D nervous system atlas: plexuses, cranial nerves, spinal cord, sensory receptors and pathways, lidocaine block physiology and lesion localisation. Educational, not clinical decision support."
      intro="Real reference meshes you can rotate, with linked pathways, receptor and local-anaesthetic labs. For education, not diagnosis or treatment."
      links={[{ to: '/vascular-atlas', label: 'Arterial & Venous Circulation Atlas →' }, { to: '/stroke-atlas', label: 'Stroke Atlas' }, { to: '/msk-anatomy-atlas', label: 'MSK Anatomy Atlas' }, { to: '/pathophysiology-atlas/spinal-cord-pathways-injury', label: 'Spinal cord injury lesson' }]}
      tabs={TABS} references={REFERENCES}
      referenceNote="3D anatomy: BodyParts3D, © The Database Center for Life Science (CC BY-SA 2.1 Japan), adapted by Z-Anatomy (CC BY-SA 4.0). One adult male reference body; variation is common. Cervical plexus, brachial lateral and medial cords, lumbar and sacral roots, several small nerves, tracts, body surface, dermatome borders and all cutaways are schematic. Not a clinical segmentation, not cadaver-validated and not reviewed as medical imaging."
    >
      {(view) => {
        if (view === 'plexus') return <PlexusView initial={pick} />;
        if (view === 'cranial') return <CranialView initial={pick} />;
        if (view === 'cord') return <CordView />;
        if (view === 'receptors') return <ReceptorView initial={pick} />;
        if (view === 'pathways') return <PathwaysView initial={search.get('path')} />;
        if (view === 'lidocaine') return <LidocaineView />;
        if (view === 'lesions') return <LesionView initial={pick} />;
        if (view === 'neuropathy') return <NeuropathyView initial={pick} />;
        return <BodyView initial={pick} />;
      }}
    </AtlasShell>
  );
}

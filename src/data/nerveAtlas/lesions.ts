import type { Vec3 } from '@/lib/atlas3d/geometry';
import { dermatomeAt, territoryAt, SEG, type SurfacePoint } from './skin';

export type Lesion = {
  id: string;
  name: string;
  site: string;
  structures: string[];
  markers: Vec3[];
  /** Skin painted as the typical sensory change. */
  deficit: (p: SurfacePoint) => boolean;
  deficitLabel: string;
  focus: { box: [Vec3, Vec3]; view: 'front' | 'back' | 'left' | 'oblique' };
  signs: string[];
  localisation: string;
  redFlags?: string;
};

const box = (x0: number, y0: number, x1: number, y1: number): [Vec3, Vec3] => [[x0, y0, -0.12], [x1, y1, 0.12]];
const WHOLE = box(-0.36, 0, 0.36, 1.72);
const UPPER = box(-0.02, 0.68, 0.36, 1.56);
const LOWER = box(-0.2, 0, 0.2, 1.1);
const HEAD = box(-0.12, 1.44, 0.12, 1.72);

export const LESIONS: Lesion[] = [
  {
    id: 'radiculopathy', name: 'Cervical and lumbar radiculopathy', site: 'Left C6 root (foramen) and left L5 root, shown together as two examples',
    structures: ['bp-roots.l', 'drg.l', 'trunk-upper.l', 'cauda', 'ls-trunk.l'], markers: [[0.022, 1.464, -0.014], [0.022, 0.99, -0.034]],
    deficit: (p) => p.left && (([3, 4, 5].includes(p.segment) && dermatomeAt(p) === 'C6') || ([7, 8].includes(p.segment) && dermatomeAt(p) === 'L5')), deficitLabel: 'C6 and L5 dermatomes', focus: { box: WHOLE, view: 'front' },
    signs: ['C6: neck pain radiating to the thumb, weak wrist extension/elbow flexion, reduced brachioradialis or biceps reflex.', 'L5: back pain radiating down the lateral leg, weak great-toe and foot dorsiflexion AND hip abduction/inversion; reflexes often normal.'],
    localisation: 'One dermatome + one myotome across different named nerves indicates a ROOT. L5 versus fibular nerve: L5 also weakens inversion and hip abduction.',
    redFlags: 'Progressive weakness, myelopathic signs, fever, cancer history, anticoagulation or cauda equina symptoms need urgent evaluation.',
  },
  {
    id: 'polyneuropathy', name: 'Diabetic distal symmetric polyneuropathy', site: 'Longest axons first: feet, then legs and hands (“stocking–glove”)',
    structures: ['tibial.l', 'tibial.r', 'deep-fibular.l', 'deep-fibular.r', 'superficial-fibular.l', 'superficial-fibular.r'], markers: [[0.085, 0.05, 0.02], [-0.085, 0.05, 0.02]],
    deficit: (p) => p.segment === SEG.foot || (p.segment === SEG.leg && p.t > 0.45) || p.segment === SEG.hand, deficitLabel: 'Stocking–glove distribution', focus: { box: WHOLE, view: 'front' },
    signs: ['Numbness, burning, loss of vibration and monofilament sensation beginning in the toes.', 'Reduced ankle reflexes; unnoticed ulcers; autonomic involvement can cause orthostasis or gastroparesis.'],
    localisation: 'Length-dependent and symmetric; does not follow one dermatome or one nerve. Asymmetry, rapid progression or prominent early weakness suggests another cause.',
  },
  {
    id: 'carpal-tunnel', name: 'Carpal tunnel syndrome', site: 'Left median nerve under the flexor retinaculum', structures: ['median.l'], markers: [[0.262, 0.855, 0.028]],
    deficit: (p) => p.left && p.segment === SEG.hand && p.digit > 0 && territoryAt(p) === 'Median', deficitLabel: 'Median digital territory (palm spared)', focus: { box: box(0.18, 0.68, 0.36, 1.02), view: 'front' },
    signs: ['Night paraesthesia in thumb, index, middle and radial half of ring finger.', 'Thenar weakness/wasting when advanced; Phalen and Tinel are supportive, not definitive.'],
    localisation: 'Sensation over the thenar palm is spared because the palmar cutaneous branch passes superficial to the retinaculum.',
    redFlags: 'Acute symptoms after wrist fracture or swelling can be acute carpal tunnel syndrome — urgent.',
  },
  {
    id: 'cubital-tunnel', name: 'Cubital tunnel syndrome', site: 'Left ulnar nerve behind the medial epicondyle', structures: ['ulnar.l'], markers: [[0.19, 1.1, -0.04]],
    deficit: (p) => p.left && p.segment === SEG.hand && territoryAt(p) === 'Ulnar', deficitLabel: 'Ulnar hand territory, palmar and dorsal', focus: { box: UPPER, view: 'front' },
    signs: ['Little and ulnar ring finger numbness, worse with elbow flexion.', 'Weak finger abduction, Froment sign, clawing when severe.'],
    localisation: 'Dorsal ulnar hand numbness places the lesion proximal to the wrist (dorsal branch arises in the forearm). Medial forearm sensation is spared — if lost, consider C8/T1 or medial cord.',
  },
  {
    id: 'radial-palsy', name: 'Radial nerve palsy (wrist drop)', site: 'Left radial nerve in the radial groove', structures: ['radial.l'], markers: [[0.195, 1.23, -0.05]],
    deficit: (p) => p.left && (p.segment === SEG.hand && territoryAt(p) === 'Radial'), deficitLabel: 'Dorsoradial hand', focus: { box: UPPER, view: 'back' },
    signs: ['Wrist and finger extensor weakness (“wrist drop”), weak brachioradialis.', 'Triceps usually spared at the groove; dorsal first web numbness.'],
    localisation: 'Triceps weakness places the lesion higher (axilla/posterior cord). Grip feels weak because the wrist cannot be stabilised.',
    redFlags: 'New palsy with a humeral shaft fracture, especially after reduction, needs orthopaedic review.',
  },
  {
    id: 'peroneal-palsy', name: 'Common fibular (peroneal) palsy (foot drop)', site: 'Left common fibular nerve at the fibular neck', structures: ['common-fibular.l', 'deep-fibular.l', 'superficial-fibular.l'], markers: [[0.115, 0.39, -0.045]],
    deficit: (p) => p.left && [SEG.leg, SEG.foot].includes(p.segment as 7) && ['Superficial fibular', 'Deep fibular', 'Lateral sural cutaneous'].includes(territoryAt(p)), deficitLabel: 'Lateral leg and dorsum of foot', focus: { box: LOWER, view: 'front' },
    signs: ['Foot drop with weak dorsiflexion and eversion; steppage gait.', 'Inversion (tibial nerve) and reflexes preserved.'],
    localisation: 'Preserved inversion and hip abduction argues against an L5 root or sciatic lesion.',
  },
  {
    id: 'sciatica', name: 'Sciatica (lumbosacral radicular pain)', site: 'Left L5/S1 roots, pain referred along the sciatic course', structures: ['sciatic.l', 'tibial.l', 'common-fibular.l', 'ls-trunk.l', 'sacral-roots.l', 'cauda'], markers: [[0.02, 0.97, -0.045]],
    deficit: (p) => p.left && [SEG.leg, SEG.foot, SEG.thigh].includes(p.segment as 6) && ['L5', 'S1', 'S2'].includes(dermatomeAt(p)), deficitLabel: 'L5–S2 pain/sensory distribution', focus: { box: LOWER, view: 'back' },
    signs: ['Buttock-to-leg pain, often below the knee; positive straight-leg raise supports root tension.', 'S1: weak plantar flexion, reduced ankle reflex, lateral foot numbness.'],
    localisation: 'Most sciatica is a root problem, not a lesion of the sciatic trunk itself.',
    redFlags: 'Bilateral symptoms, saddle anaesthesia or bladder/bowel change: treat as possible cauda equina compression.',
  },
  {
    id: 'cauda-equina', name: 'Cauda equina syndrome', site: 'Compression of lumbosacral roots below the conus', structures: ['cauda', 'sacral-roots.l', 'sacral-roots.r', 'pudendal.l', 'pudendal.r', 'pelvic-splanchnic.l', 'pelvic-splanchnic.r'], markers: [[0, 0.99, -0.045]],
    deficit: (p) => ['S3–S5', 'S2'].includes(dermatomeAt(p)) && [SEG.trunk, SEG.thigh, SEG.leg].includes(p.segment as 2), deficitLabel: 'Saddle and posterior S2 region', focus: { box: LOWER, view: 'back' },
    signs: ['Saddle anaesthesia, new urinary retention or incontinence, bowel change, sexual dysfunction.', 'Bilateral leg pain or weakness with reduced reflexes.'],
    localisation: 'Lower motor neuron pattern involving multiple roots. Conus lesions can look similar and may add upper motor neuron signs.',
    redFlags: 'EMERGENCY: urgent MRI and surgical evaluation. No single symptom or examination finding reliably excludes it.',
  },
  {
    id: 'bell', name: 'Facial palsy: Bell palsy versus stroke', site: 'Left facial nerve (peripheral). Compare: a RIGHT cortical/capsular stroke weakens the left lower face', structures: ['cn7.l'], markers: [[0.045, 1.556, -0.008]],
    deficit: (p) => p.left && p.segment <= SEG.neck && p.y > 1.49 && p.angle < 85 && p.y < 1.675, deficitLabel: 'Weak muscles (motor — facial skin sensation is CN V and intact)', focus: { box: HEAD, view: 'front' },
    signs: ['Peripheral: forehead and lower face weak, incomplete eye closure; may have hyperacusis or taste change.', 'Central: lower-face weakness with relative forehead sparing, often with arm/speech signs.'],
    localisation: 'Forehead sparing favours a central lesion but is NOT absolute: a pontine stroke can weaken the whole face. Bell palsy is a diagnosis of exclusion.',
    redFlags: 'Other neurological signs, sudden onset with vascular risk, gradual progression, bilateral weakness, ear vesicles or a parotid mass need further evaluation.',
  },
  {
    id: 'trigeminal-neuralgia', name: 'Trigeminal neuralgia', site: 'Left trigeminal root entry zone, commonly vascular contact; pain mostly V2/V3', structures: ['cn5.l', 'cn-v2.l', 'cn-v3.l'], markers: [[0.01, 1.588, -0.006]],
    deficit: (p) => p.left && p.segment <= SEG.neck && ['V2', 'V3'].includes(dermatomeAt(p)), deficitLabel: 'V2/V3 pain territory (sensation usually normal)', focus: { box: HEAD, view: 'front' },
    signs: ['Brief electric-shock pains triggered by touch, chewing or brushing teeth.', 'Neurological examination is usually normal between attacks.'],
    localisation: 'Sensory loss, bilateral pain or onset at a young age suggests a secondary cause (for example demyelination or a mass).',
  },
  {
    id: 'gbs', name: 'Guillain–Barré syndrome', site: 'Immune injury of peripheral nerves and roots (diffuse)', structures: ['ventral-root.l', 'ventral-root.r', 'tibial.l', 'tibial.r', 'common-fibular.l', 'common-fibular.r', 'sciatic.l', 'sciatic.r', 'femoral.l', 'femoral.r', 'median.l', 'median.r', 'ulnar.l', 'ulnar.r'], markers: [],
    deficit: (p) => p.segment >= SEG.leg || p.segment === SEG.hand, deficitLabel: 'Distal paraesthesia (weakness is the dominant feature)', focus: { box: WHOLE, view: 'front' },
    signs: ['Rapidly progressive, fairly symmetric weakness over days to 4 weeks, often ascending; areflexia or hyporeflexia.', 'Facial weakness, dysautonomia and back pain can occur; variants differ.'],
    localisation: 'Diffuse polyradiculoneuropathy. A sharp sensory level or early bladder involvement points to the spinal cord instead.',
    redFlags: 'EMERGENCY monitoring: respiratory muscle weakness (vital capacity), bulbar weakness and autonomic instability. Normal early CSF protein does not exclude it.',
  },
  {
    id: 'brown-sequard', name: 'Spinal cord hemisection (Brown-Séquard)', site: 'Left half of the thoracic cord at about T8', structures: ['cord'], markers: [[0.006, 1.26, -0.05]],
    deficit: (p) => !p.left && ((p.segment >= SEG.thigh) || (p.segment === SEG.trunk && p.y < 1.15)), deficitLabel: 'RIGHT-sided pain/temperature loss, beginning a level or two below the lesion', focus: { box: box(-0.28, 0, 0.28, 1.45), view: 'front' },
    signs: ['Same side (left), below the lesion: upper motor neuron weakness; loss of vibration and proprioception.', 'Opposite side (right): loss of pain and temperature starting 1–2 segments below.'],
    localisation: 'Dorsal columns and corticospinal tract have not yet crossed; spinothalamic fibres cross near their entry level. Pure hemisection is uncommon — partial pictures are usual.',
    redFlags: 'Trauma, penetrating injury or compression: immobilise and image urgently.',
  },
  {
    id: 'cord-compression', name: 'Spinal cord compression', site: 'Extrinsic compression of the thoracic cord at about T10', structures: ['cord'], markers: [[0, 1.203, -0.052]],
    deficit: (p) => (p.segment >= SEG.thigh) || (p.segment === SEG.trunk && p.y < 1.03), deficitLabel: 'Bilateral sensory level', focus: { box: WHOLE, view: 'front' },
    signs: ['Back pain (often worse lying or at night), bilateral leg weakness, sensory level.', 'Hyperreflexia and Babinski signs may be absent early (spinal shock); bladder/bowel dysfunction.'],
    localisation: 'The sensory level can sit several segments below the true compression; image widely enough.',
    redFlags: 'EMERGENCY: urgent whole-spine MRI and specialist management, especially with cancer, infection risk or anticoagulation.',
  },
];

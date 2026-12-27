/**
 * Neuropathy localisation: typical patterns painted on the body, muscles and reflexes.
 * Patterns are teaching generalisations; overlap, variants and mixed lesions are common.
 */
import type { Vec3 } from '@/lib/atlas3d/geometry';
import { SEG, dermatomeAt, territoryAt, type SurfacePoint } from './skin';

export type Reflex = 'normal' | 'reduced' | 'absent' | 'brisk';
export type ReflexId = 'biceps' | 'brachioradialis' | 'triceps' | 'patellar' | 'achilles';
export type Reflexes = Partial<Record<`${ReflexId}.${'l' | 'r'}`, Reflex>>;
/** 3D position of each tendon reflex (left side; mirrored for the right). */
export const REFLEX_POINTS: Record<ReflexId, Vec3> = { biceps: [0.2, 1.13, 0.005], brachioradialis: [0.245, 0.93, 0.02], triceps: [0.2, 1.14, -0.075], patellar: [0.09, 0.47, 0.05], achilles: [0.095, 0.11, -0.06] };

export type Weak = { muscle: string; side: 'l' | 'r'; action: string };
export type Pattern = {
  id: string;
  name: string;
  family: 'One nerve' | 'Several nerves' | 'Many nerves' | 'Root / plexus' | 'Central mimics';
  structures: string[];
  markers: Vec3[];
  markerLabel?: string;
  skin: (p: SurfacePoint) => boolean;
  muscles: Weak[];
  reflexes: Reflexes;
  focus: { box: [Vec3, Vec3]; view: 'front' | 'back' | 'left' | 'oblique' };
  motor: string; sensoryLoss: string; positive: string; autonomic: string; umnLmn: string; studies: string; course: string; pearls: string;
  redFlags?: string;
};

const box = (x0: number, y0: number, x1: number, y1: number): [Vec3, Vec3] => [[x0, y0, -0.12], [x1, y1, 0.12]];
export const WHOLE = box(-0.36, 0, 0.36, 1.72);
const UPPER = box(-0.02, 0.68, 0.36, 1.56);
const HAND = box(0.16, 0.66, 0.36, 1.2);
const LOWER = box(-0.2, 0, 0.2, 1.1);

const left = (p: SurfacePoint) => p.left;
const hand = (p: SurfacePoint, name: string) => p.segment === SEG.hand && territoryAt(p) === name;
const derm = (p: SurfacePoint, segments: number[], levels: string[]) => segments.includes(p.segment) && levels.includes(dermatomeAt(p));
const UP = [SEG.arm, SEG.forearm, SEG.hand] as number[], LOW = [SEG.thigh, SEG.leg, SEG.foot] as number[];
const weak = (side: 'l' | 'r', action: string, ...muscles: string[]): Weak[] => muscles.map((muscle) => ({ muscle, side, action }));
const both = (action: string, ...muscles: string[]): Weak[] => [...weak('l', action, ...muscles), ...weak('r', action, ...muscles)];
const reflex = (ids: ReflexId[], state: Reflex, sides: ('l' | 'r')[] = ['l', 'r']): Reflexes => Object.fromEntries(ids.flatMap((i) => sides.map((s) => [`${i}.${s}`, state]))) as Reflexes;
const stockingGlove = (p: SurfacePoint) => p.segment === SEG.foot || (p.segment === SEG.leg && p.t > 0.4) || p.segment === SEG.hand;

export const PATTERNS: Pattern[] = [
  {
    id: 'median', name: 'Median mononeuropathy (carpal tunnel)', family: 'One nerve', structures: ['median.l'], markers: [[0.262, 0.855, 0.028]],
    skin: (p) => left(p) && p.digit > 0 && hand(p, 'Median'), muscles: weak('l', 'Thumb abduction and opposition', 'Abductor pollicis brevis', 'Opponens pollicis muscle'), reflexes: {}, focus: { box: HAND, view: 'front' },
    motor: 'Thenar weakness (thumb abduction) when advanced; forearm flexors normal at the wrist level.', sensoryLoss: 'Thumb, index, middle and radial ring fingers. The thenar palm is SPARED (palmar cutaneous branch runs over the retinaculum).', positive: 'Night tingling, shaking the hand for relief.', autonomic: 'Minor sudomotor change possible.', umnLmn: 'Lower motor neuron, one nerve; reflexes normal.', studies: 'Slowed median sensory and motor conduction across the wrist.', course: 'Months; acute after fracture or swelling.',
    pearls: 'Versus C6/C7: no neck pain, no wrist-extension or elbow weakness, reflexes normal, forearm sensation normal.', redFlags: 'Acute carpal tunnel syndrome after wrist trauma is a surgical urgency.',
  },
  {
    id: 'c6', name: 'C6 radiculopathy', family: 'Root / plexus', structures: ['bp-roots.l', 'drg.l', 'trunk-upper.l'], markers: [[0.022, 1.464, -0.014]],
    skin: (p) => left(p) && derm(p, UP, ['C6']), muscles: weak('l', 'Elbow flexion and wrist extension', 'Long head of biceps brachii', 'Short head of biceps brachii', 'Brachioradialis muscle', 'Extensor carpi radialis longus', 'Extensor carpi radialis brevis'), reflexes: reflex(['biceps', 'brachioradialis'], 'reduced', ['l']), focus: { box: UPPER, view: 'front' },
    motor: 'Elbow flexion, wrist extension, forearm rotation.', sensoryLoss: 'Lateral forearm, thumb (and index).', positive: 'Neck pain shooting to the thumb, worse with extension toward the side (Spurling).', autonomic: 'None.', umnLmn: 'LMN at the level; look for brisk reflexes below (myelopathy).', studies: 'Sensory potentials usually NORMAL (lesion is proximal to the dorsal root ganglion); paraspinal and myotomal denervation on EMG.', course: 'Days to weeks.',
    pearls: 'Weakness crosses nerves (musculocutaneous + radial) but stays in one myotome.',
  },
  {
    id: 'c7', name: 'C7 radiculopathy', family: 'Root / plexus', structures: ['bp-roots.l', 'drg.l', 'trunk-middle.l'], markers: [[0.022, 1.45, -0.014]],
    skin: (p) => left(p) && derm(p, UP, ['C7']), muscles: weak('l', 'Elbow extension and wrist flexion', 'Long head of triceps brachii', 'Lateral head of triceps brachii', 'Medial head of triceps brachii', 'Flexor carpi radialis', 'Extensor digitorum'), reflexes: reflex(['triceps'], 'reduced', ['l']), focus: { box: UPPER, view: 'back' },
    motor: 'Elbow extension, wrist flexion, finger extension.', sensoryLoss: 'Middle finger and a posterior forearm strip.', positive: 'Neck and periscapular pain to the middle finger.', autonomic: 'None.', umnLmn: 'LMN at the level.', studies: 'Normal sensory potentials; myotomal denervation.', course: 'Days to weeks.',
    pearls: 'Versus radial palsy: C7 weakens WRIST FLEXION too; radial palsy spares it.',
  },
  {
    id: 'ulnar', name: 'Ulnar mononeuropathy (cubital tunnel)', family: 'One nerve', structures: ['ulnar.l'], markers: [[0.19, 1.1, -0.04]],
    skin: (p) => left(p) && hand(p, 'Ulnar'), muscles: weak('l', 'Finger abduction/adduction', 'Dorsal interossei muscles of hand', 'Palmar interossei muscles', 'Abductor digiti minimi of hand', 'Oblique head of adductor pollicis', 'Transverse head of adductor pollicis'), reflexes: {}, focus: { box: UPPER, view: 'front' },
    motor: 'Interossei and hypothenar weakness, Froment sign, clawing of ring and little fingers.', sensoryLoss: 'Little and ulnar ring fingers, palmar and DORSAL ulnar hand. Medial forearm spared.', positive: 'Tingling with elbow flexion.', autonomic: 'Minor.', umnLmn: 'LMN, one nerve.', studies: 'Slowing or block across the elbow.', course: 'Months.',
    pearls: 'Versus C8/T1 or lower trunk: those also weaken median thenar muscles and numb the MEDIAL FOREARM.',
  },
  {
    id: 'c8t1', name: 'C8–T1 root / lower trunk', family: 'Root / plexus', structures: ['bp-roots.l', 'trunk-lower.l', 'cord-medial.l'], markers: [[0.06, 1.42, -0.01]],
    skin: (p) => left(p) && derm(p, UP, ['C8', 'T1']), muscles: weak('l', 'All intrinsic hand muscles and finger flexion', 'Dorsal interossei muscles of hand', 'Palmar interossei muscles', 'Abductor digiti minimi of hand', 'Abductor pollicis brevis', 'Opponens pollicis muscle', 'Flexor digitorum profundus', 'Flexor pollicis longus'), reflexes: {}, focus: { box: UPPER, view: 'front' },
    motor: 'Both median and ulnar hand muscles; long finger flexors.', sensoryLoss: 'Little finger AND medial forearm.', positive: 'Medial arm pain.', autonomic: 'T1 involvement can add Horner syndrome.', umnLmn: 'LMN.', studies: 'Plexus: low medial antebrachial sensory potential. Root: sensory potentials preserved.', course: 'Variable.',
    pearls: 'Smoker with this pattern and Horner sign: think apical lung tumour.', redFlags: 'Horner syndrome, weight loss or severe pain needs urgent imaging.',
  },
  {
    id: 'radial', name: 'Radial mononeuropathy (wrist drop)', family: 'One nerve', structures: ['radial.l'], markers: [[0.195, 1.23, -0.05]],
    skin: (p) => left(p) && hand(p, 'Radial'), muscles: weak('l', 'Wrist, finger and thumb extension', 'Extensor carpi radialis longus', 'Extensor carpi radialis brevis', 'Extensor digitorum', 'Ulnar head of extensor carpi ulnaris', 'Humeral head of extensor carpi ulnaris', 'Extensor pollicis longus', 'Extensor pollicis brevis', 'Brachioradialis muscle'), reflexes: reflex(['brachioradialis'], 'reduced', ['l']), focus: { box: UPPER, view: 'back' },
    motor: 'Wrist and finger drop; triceps spared at the spiral groove.', sensoryLoss: 'Dorsum of the first web space and radial hand.', positive: 'Often painless after sleep or compression.', autonomic: 'None.', umnLmn: 'LMN; brachioradialis reflex may fall, triceps normal.', studies: 'Conduction block at the humerus in compression.', course: 'Hyperacute on waking; recovers over weeks.',
    pearls: 'Versus stroke: isolated wrist/finger extensor pattern with normal flexors after support, face and leg normal — but test carefully, a small cortical stroke can mimic it.',
  },
  {
    id: 'fibular', name: 'Common fibular mononeuropathy (foot drop)', family: 'One nerve', structures: ['common-fibular.l', 'deep-fibular.l', 'superficial-fibular.l'], markers: [[0.115, 0.39, -0.045]],
    skin: (p) => left(p) && LOW.includes(p.segment) && ['Superficial fibular', 'Deep fibular', 'Lateral sural cutaneous'].includes(territoryAt(p)), muscles: weak('l', 'Dorsiflexion, eversion, toe extension', 'Tibialis anterior muscle', 'Fibularis longus muscle', 'Fibularis brevis muscle', 'Extensor hallucis longus', 'Extensor digitorum longus'), reflexes: {}, focus: { box: LOWER, view: 'front' },
    motor: 'Foot drop; eversion weak; INVERSION and plantar flexion normal.', sensoryLoss: 'Lateral lower leg and dorsum of foot.', positive: 'Often little pain.', autonomic: 'None.', umnLmn: 'LMN; knee and ankle reflexes normal.', studies: 'Focal block at the fibular head.', course: 'Acute after crossing legs, casts, weight loss, surgery.',
    pearls: 'Versus L5: L5 also weakens inversion (tibialis posterior) and hip abduction (gluteus medius), with back pain.',
  },
  {
    id: 'l5', name: 'L5 radiculopathy', family: 'Root / plexus', structures: ['cauda', 'ls-trunk.l', 'sciatic.l'], markers: [[0.022, 0.99, -0.034]],
    skin: (p) => left(p) && derm(p, LOW, ['L5']), muscles: weak('l', 'Dorsiflexion, inversion, great-toe extension, hip abduction', 'Tibialis anterior muscle', 'Tibialis posterior muscle', 'Extensor hallucis longus', 'Fibularis longus muscle', 'Gluteus medius muscle', 'Gluteus minimus muscle'), reflexes: {}, focus: { box: LOWER, view: 'back' },
    motor: 'Great-toe extension, inversion AND eversion, hip abduction.', sensoryLoss: 'Lateral shin, dorsum of foot, great toe.', positive: 'Back-to-leg pain, straight-leg raise.', autonomic: 'None.', umnLmn: 'LMN; reflexes usually normal.', studies: 'Superficial fibular sensory potential preserved; myotomal and paraspinal denervation.', course: 'Days to weeks.',
    pearls: 'Inversion is the bedside discriminator from a fibular palsy.',
  },
  {
    id: 'sciatic', name: 'Sciatic mononeuropathy', family: 'One nerve', structures: ['sciatic.l', 'tibial.l', 'common-fibular.l'], markers: [[0.075, 0.82, -0.075]],
    skin: (p) => left(p) && (p.segment === SEG.foot || p.segment === SEG.leg) && territoryAt(p) !== 'Saphenous', muscles: weak('l', 'Knee flexion and everything below the knee', 'Tibialis anterior muscle', 'Fibularis longus muscle', 'Medial head of gastrocnemius', 'Lateral head of gastrocnemius', 'Soleus muscle', 'Tibialis posterior muscle', 'Extensor hallucis longus'), reflexes: reflex(['achilles'], 'absent', ['l']), focus: { box: LOWER, view: 'back' },
    motor: 'Hamstrings and all below-knee muscles; fibular division often worse.', sensoryLoss: 'Below the knee except the medial (saphenous) strip.', positive: 'Buttock and leg pain.', autonomic: 'Warm or dry foot possible.', umnLmn: 'LMN; ankle reflex lost, knee reflex preserved.', studies: 'Low tibial, fibular and sural responses; gluteal and paraspinal EMG normal.', course: 'Trauma, hip surgery, injection, prolonged pressure.',
    pearls: 'Gluteal muscles are spared (superior/inferior gluteal nerves leave above).',
  },
  {
    id: 'multiplex', name: 'Mononeuropathy multiplex (vasculitic)', family: 'Several nerves', structures: ['common-fibular.l', 'deep-fibular.l', 'ulnar.r', 'median.l'], markers: [[0.115, 0.39, -0.045], [-0.19, 1.1, -0.04], [0.235, 1.0, 0.0]], markerLabel: 'Ischaemic nerve infarct',
    skin: (p) => (p.left && LOW.includes(p.segment) && ['Superficial fibular', 'Deep fibular'].includes(territoryAt(p))) || (!p.left && hand(p, 'Ulnar')) || (p.left && p.digit > 0 && hand(p, 'Median')),
    muscles: [...weak('l', 'Foot dorsiflexion', 'Tibialis anterior muscle', 'Fibularis longus muscle', 'Extensor hallucis longus'), ...weak('r', 'Hand intrinsics', 'Dorsal interossei muscles of hand', 'Abductor digiti minimi of hand'), ...weak('l', 'Thumb abduction', 'Abductor pollicis brevis')],
    reflexes: {}, focus: { box: WHOLE, view: 'front' },
    motor: 'Separate named-nerve deficits, asymmetric, appearing at different times.', sensoryLoss: 'Patches matching individual nerves, not a length gradient.', positive: 'Deep aching and burning pain at onset is typical of vasculitis.', autonomic: 'Variable.', umnLmn: 'LMN, multifocal.', studies: 'Asymmetric axonal loss; nerve ± muscle biopsy for vasculitis.', course: 'Stepwise over days to months.',
    pearls: 'Differential: systemic or nerve-limited vasculitis, diabetes, sarcoid, HIV, hepatitis, Lyme or leprosy with exposure, lymphoma/amyloid. MMN is motor-predominant with conduction block; MADSAM (Lewis–Sumner) is a multifocal CIDP variant with sensory involvement. Late confluence can look like polyneuropathy.',
    redFlags: 'New painful multifocal deficits suggest active vasculitis: same-day specialist discussion.',
  },
  {
    id: 'length', name: 'Length-dependent polyneuropathy', family: 'Many nerves', structures: ['tibial.l', 'tibial.r', 'deep-fibular.l', 'deep-fibular.r', 'superficial-fibular.l', 'superficial-fibular.r'], markers: [],
    skin: stockingGlove, muscles: both('Toe and ankle movement', 'Extensor hallucis longus', 'Extensor digitorum brevis', 'Tibialis anterior muscle'), reflexes: { ...reflex(['achilles'], 'absent'), ...reflex(['patellar'], 'reduced') }, focus: { box: WHOLE, view: 'front' },
    motor: 'Late, distal: toe extensors first.', sensoryLoss: 'Stocking then glove; vibration lost early at the great toes.', positive: 'Burning, tingling, allodynia (or numbness only).', autonomic: 'Orthostasis, gastroparesis, sweating change, erectile dysfunction (notably diabetes, amyloid).', umnLmn: 'LMN. Upgoing toes plus absent ankles suggests myeloneuropathy (B12, copper).', studies: 'Low amplitudes (axonal); small-fibre-only disease can have normal studies.', course: 'Months to years.',
    pearls: 'Diabetes, B12 deficiency, alcohol and toxins, chemotherapy, kidney disease, paraprotein, amyloid, hereditary (CMT).',
  },
  {
    id: 'gbs', name: 'Guillain–Barré syndrome (polyradiculoneuropathy)', family: 'Many nerves', structures: ['ventral-root.l', 'ventral-root.r', 'drg.l', 'drg.r', 'cauda', 'femoral.l', 'femoral.r', 'tibial.l', 'tibial.r', 'cn7.l', 'cn7.r', 'phrenic.l', 'phrenic.r'], markers: [],
    skin: (p) => stockingGlove(p) || (p.segment === SEG.leg), muscles: both('Proximal and distal weakness, ascending', 'Rectus femoris muscle', 'Vastus lateralis muscle', 'Gluteus medius muscle', 'Tibialis anterior muscle', 'Acromial part of deltoid muscle', 'Long head of biceps brachii'), reflexes: reflex(['biceps', 'brachioradialis', 'triceps', 'patellar', 'achilles'], 'absent'), focus: { box: WHOLE, view: 'front' },
    motor: 'Ascending, symmetric, proximal and distal; facial and bulbar weakness; diaphragm at risk.', sensoryLoss: 'Often mild compared with weakness (AMAN is pure motor).', positive: 'Tingling and back or limb pain.', autonomic: 'Dysautonomia: arrhythmia, labile blood pressure, retention.', umnLmn: 'LMN and areflexic (early on reflexes may still be present).', studies: 'AIDP demyelinating; AMAN/AMSAN axonal. Early studies and CSF protein can be normal.', course: 'Days; nadir by 4 weeks.',
    pearls: 'CIDP progresses or relapses over at least 8 weeks. Measure vital capacity and inspiratory force; watch swallow and neck flexion.', redFlags: 'Rapidly progressive weakness, breathing or swallowing difficulty, autonomic instability: admit, monitored bed, urgent neurology.',
  },
  {
    id: 'small-fibre', name: 'Small-fibre neuropathy', family: 'Many nerves', structures: ['superficial-fibular.l', 'superficial-fibular.r'], markers: [],
    skin: (p) => p.segment === SEG.foot || (p.segment === SEG.leg && p.t > 0.65), muscles: [], reflexes: {}, focus: { box: WHOLE, view: 'front' },
    motor: 'Normal strength.', sensoryLoss: 'Pain and temperature (Aδ and C fibres). Vibration and position preserved.', positive: 'Burning feet, allodynia, worse at night.', autonomic: 'Sweating, flushing, gastrointestinal and bladder symptoms.', umnLmn: 'Reflexes normal.', studies: 'Routine nerve conduction and EMG can be NORMAL; skin biopsy or autonomic testing.', course: 'Months.',
    pearls: 'Impaired glucose tolerance, diabetes, amyloid, Sjögren, sarcoid, toxins; often idiopathic.',
  },
  {
    id: 'large-fibre', name: 'Large-fibre sensory / ganglionopathy', family: 'Many nerves', structures: ['drg.l', 'drg.r'], markers: [],
    skin: (p) => p.segment === SEG.hand || p.segment === SEG.forearm || p.segment === SEG.foot || p.segment === SEG.leg || (p.segment === SEG.head && p.angle < 75 && p.y < 1.55), muscles: [], reflexes: reflex(['biceps', 'brachioradialis', 'patellar', 'achilles'], 'absent'), focus: { box: WHOLE, view: 'front' },
    motor: 'Strength near normal; looks clumsy and ataxic.', sensoryLoss: 'Vibration and joint position; can be patchy and NOT length-dependent (hands or face early).', positive: 'Paraesthesia, pseudoathetosis.', autonomic: 'Sometimes.', umnLmn: 'Areflexic; Romberg positive.', studies: 'Sensory potentials widely reduced or absent.', course: 'Subacute to chronic.',
    pearls: 'Think paraneoplastic (anti-Hu), Sjögren, pyridoxine excess, platinum chemotherapy. B12 deficiency can also affect dorsal columns.',
  },
  {
    id: 'brachial', name: 'Brachial plexopathy', family: 'Root / plexus', structures: ['bp-roots.l', 'trunk-upper.l', 'trunk-middle.l', 'trunk-lower.l', 'cord-lateral.l', 'cord-medial.l', 'cord-posterior.l'], markers: [[0.11, 1.4, -0.015]],
    skin: (p) => left(p) && UP.includes(p.segment), muscles: weak('l', 'Weakness across several nerves and roots', 'Acromial part of deltoid muscle', 'Long head of biceps brachii', 'Long head of triceps brachii', 'Brachioradialis muscle', 'Extensor digitorum', 'Flexor digitorum profundus', 'Dorsal interossei muscles of hand'), reflexes: reflex(['biceps', 'brachioradialis', 'triceps'], 'reduced', ['l']), focus: { box: UPPER, view: 'front' },
    motor: 'Does not fit one root or one nerve.', sensoryLoss: 'Several dermatomes/territories.', positive: 'Severe shoulder pain before weakness suggests neuralgic amyotrophy.', autonomic: 'Possible.', umnLmn: 'LMN.', studies: 'SENSORY potentials reduced (lesion beyond the dorsal root ganglion); paraspinals spared.', course: 'Trauma (hyperacute), neuritis (days), tumour or radiation (months).',
    pearls: 'Plexus: low SNAP, normal paraspinals. Root: normal SNAP, abnormal paraspinals.', redFlags: 'Traumatic traction injury: check for vascular injury and root avulsion (Horner).',
  },
  {
    id: 'cauda', name: 'Cauda equina (polyradiculopathy)', family: 'Root / plexus', structures: ['cauda', 'sacral-roots.l', 'sacral-roots.r', 'pudendal.l', 'pudendal.r'], markers: [[0, 0.99, -0.045]],
    skin: (p) => [SEG.trunk, SEG.thigh, SEG.leg, SEG.foot].includes(p.segment as 2) && ['S1', 'S2', 'S3–S5'].includes(dermatomeAt(p)), muscles: both('Plantar flexion and hip extension', 'Medial head of gastrocnemius', 'Soleus muscle', 'Gluteus maximus muscle'), reflexes: reflex(['achilles'], 'absent'), focus: { box: LOWER, view: 'back' },
    motor: 'Asymmetric lower-limb weakness.', sensoryLoss: 'Saddle area and sacral dermatomes.', positive: 'Back and bilateral leg pain.', autonomic: 'Urinary retention or incontinence, bowel and sexual dysfunction.', umnLmn: 'LMN.', studies: 'Imaging first — do not wait for EMG.', course: 'Hours to weeks.',
    pearls: 'Plexus is usually one-sided with normal sphincters; cauda equina is bilateral or saddle.', redFlags: 'EMERGENCY: urgent MRI and spinal surgery.',
  },
  {
    id: 'myelopathy', name: 'Thoracic myelopathy (sensory level)', family: 'Central mimics', structures: ['cord'], markers: [[0, 1.2, -0.06]], markerLabel: 'Cord lesion (T10)',
    skin: (p) => LOW.includes(p.segment) || (p.segment === SEG.trunk && p.y < 1.04), muscles: both('Upper-motor-neuron leg weakness', 'Rectus femoris muscle', 'Tibialis anterior muscle', 'Gluteus medius muscle'), reflexes: reflex(['patellar', 'achilles'], 'brisk'), focus: { box: WHOLE, view: 'back' },
    motor: 'Spastic leg weakness, extensor plantar responses; acutely FLACCID (spinal shock).', sensoryLoss: 'A sensory level on the trunk, all modalities or dissociated.', positive: 'Band-like tightness, back pain.', autonomic: 'Bladder and bowel dysfunction.', umnLmn: 'UMN below the lesion.', studies: 'Emergency MRI.', course: 'Hyperacute (infarct), hours–days (compression, myelitis), months (spondylosis).',
    pearls: 'A level on the trunk is not neuropathy.', redFlags: 'New sensory level or bladder dysfunction: emergency imaging.',
  },
  {
    id: 'stroke', name: 'Cortical or subcortical stroke', family: 'Central mimics', structures: ['cortex', 'thalamus'], markers: [[-0.045, 1.668, 0]], markerLabel: 'Right hemisphere',
    skin: (p) => p.left, muscles: weak('l', 'Face–arm–leg pattern', 'Acromial part of deltoid muscle', 'Extensor digitorum', 'Long head of triceps brachii', 'Rectus femoris muscle', 'Tibialis anterior muscle'), reflexes: reflex(['biceps', 'triceps', 'patellar', 'achilles'], 'brisk', ['l']), focus: { box: WHOLE, view: 'front' },
    motor: 'Contralateral face, arm and leg in varying proportion.', sensoryLoss: 'Contralateral hemisensory; cortical loss affects discrimination.', positive: 'Usually negative (loss) symptoms.', autonomic: 'Variable.', umnLmn: 'UMN — but acute stroke is often flaccid and areflexic.', studies: 'Emergency brain and vessel imaging, not EMG.', course: 'SUDDEN.',
    pearls: 'Aphasia, neglect, field cut or gaze deviation point to brain, but their absence does not exclude stroke.', redFlags: 'Sudden focal deficit: activate the stroke team now.',
  },
];

export const PATTERN_BY_ID = new Map(PATTERNS.map((p) => [p.id, p]));

export const COMPARISONS: { id: string; name: string; a: string; b: string; rows: [string, string, string][] }[] = [
  { id: 'cts', name: 'Carpal tunnel vs C6', a: 'median', b: 'c6', rows: [['Thenar palm', 'Spared', 'Can be numb'], ['Elbow flexion / wrist extension', 'Normal', 'Weak'], ['Reflexes', 'Normal', 'Biceps/brachioradialis reduced'], ['Neck pain', 'No', 'Common'], ['Median SNAP', 'Abnormal', 'Normal']] },
  { id: 'cts7', name: 'Carpal tunnel vs C7', a: 'median', b: 'c7', rows: [['Triceps', 'Normal', 'Weak, reflex reduced'], ['Middle finger', 'Numb (palmar)', 'Numb, plus posterior forearm'], ['Night waking, shaking', 'Typical', 'Less typical']] },
  { id: 'ulnar', name: 'Cubital tunnel vs C8/T1', a: 'ulnar', b: 'c8t1', rows: [['Medial forearm', 'Spared', 'Numb'], ['Thumb abduction (median)', 'Normal', 'Weak'], ['Horner', 'No', 'Possible with T1']] },
  { id: 'radial', name: 'Radial palsy vs C7', a: 'radial', b: 'c7', rows: [['Wrist flexion', 'Normal', 'Weak'], ['Triceps', 'Spared at the groove', 'Weak'], ['Brachioradialis', 'Weak', 'Normal']] },
  { id: 'foot', name: 'Fibular palsy vs L5', a: 'fibular', b: 'l5', rows: [['Inversion', 'NORMAL', 'Weak'], ['Hip abduction', 'Normal', 'Weak'], ['Back pain', 'No', 'Common'], ['Superficial fibular SNAP', 'Reduced', 'Preserved']] },
  { id: 'sciatic', name: 'Sciatic nerve vs L5', a: 'sciatic', b: 'l5', rows: [['Ankle reflex', 'Lost', 'Usually normal'], ['Gluteus medius', 'Spared', 'Weak'], ['Plantar flexion', 'Weak', 'Normal'], ['Paraspinals', 'Normal', 'Denervated']] },
  { id: 'plexus', name: 'Brachial plexus vs C6 root', a: 'brachial', b: 'c6', rows: [['Territory', 'Many roots and nerves', 'One segment'], ['Sensory potentials', 'Reduced', 'Preserved'], ['Paraspinals', 'Normal', 'Denervated']] },
  { id: 'cauda', name: 'Cauda equina vs sciatic nerve', a: 'cauda', b: 'sciatic', rows: [['Sides', 'Often both', 'One'], ['Saddle / bladder', 'Affected', 'Normal'], ['Imaging', 'Emergency MRI', 'Guided by history']] },
];

export type TimeCourse = 'sudden' | 'acute' | 'subacute' | 'chronic';
export const TIME_COURSES: { id: TimeCourse; name: string; span: string; think: string }[] = [
  { id: 'sudden', name: 'Hyperacute', span: 'Seconds to minutes', think: 'Vascular until proven otherwise; trauma and acute compression.' },
  { id: 'acute', name: 'Acute', span: 'Hours to days', think: 'Inflammatory, compressive, toxic, ischaemic nerve.' },
  { id: 'subacute', name: 'Subacute', span: 'Days to weeks', think: 'Immune, infective, neoplastic, nutritional.' },
  { id: 'chronic', name: 'Chronic', span: 'Months to years', think: 'Metabolic, degenerative, hereditary, entrapment.' },
];

export const LOCATIONS = ['One nerve (mononeuropathy)', 'Several separate nerves (multiplex)', 'Many nerves (polyneuropathy)', 'Root, several roots or plexus', 'Spinal cord', 'Brain'] as const;

/** Location × time course. Guides the differential; it never fixes it. */
export const DDX: Record<(typeof LOCATIONS)[number], Record<TimeCourse, string>> = {
  'One nerve (mononeuropathy)': { sudden: 'Trauma, traction, acute compression', acute: 'Compression (radial, fibular), acute carpal tunnel, diabetic cranial or limb mononeuropathy', subacute: 'Compression, inflammatory, early multiplex', chronic: 'Entrapment (median, ulnar), nerve sheath tumour' },
  'Several separate nerves (multiplex)': { sudden: 'Multiple trauma; embolic strokes can mimic', acute: 'Vasculitis, diabetes', subacute: 'Vasculitis, Lyme, sarcoid, HIV, lymphoma', chronic: 'MMN, MADSAM, leprosy, amyloid, hereditary pressure palsies' },
  'Many nerves (polyneuropathy)': { sudden: 'Unusual: consider neurotoxins or a central cause', acute: 'GBS, toxins, porphyria, critical illness, (tick paralysis, botulism mimics)', subacute: 'Early CIDP, chemotherapy, thiamine or other deficiency, paraneoplastic', chronic: 'Diabetes, alcohol, B12, renal disease, paraprotein, amyloid, CIDP, CMT' },
  'Root, several roots or plexus': { sudden: 'Traction injury, acute disc herniation, cauda equina', acute: 'Disc, zoster, neuralgic amyotrophy, haematoma', subacute: 'Neoplasm, infection (abscess), inflammatory', chronic: 'Spondylosis, radiation plexopathy, stenosis' },
  'Spinal cord': { sudden: 'Cord infarct, haemorrhage, trauma', acute: 'Compression (tumour, abscess, haematoma), transverse myelitis', subacute: 'Myelitis, neoplasm, B12 or copper deficiency', chronic: 'Spondylotic myelopathy, hereditary, degenerative' },
  Brain: { sudden: 'STROKE or haemorrhage; seizure and migraine as mimics', acute: 'Infection, demyelination (MS), haemorrhage', subacute: 'Tumour, abscess, demyelination', chronic: 'Tumour, neurodegeneration' },
};

export const WORKUP: { phenotype: string; tests: string }[] = [
  { phenotype: 'Chronic length-dependent, symmetric', tests: 'Glucose/HbA1c (± tolerance test), B12 ± methylmalonic acid, serum protein electrophoresis with immunofixation (± light chains), CBC, metabolic panel, TSH. Add history-guided tests (HIV, hepatitis, drug levels) — not every test for everyone.' },
  { phenotype: 'Single entrapment', tests: 'Usually clinical; nerve conduction/EMG or ultrasound if atypical, severe, or before surgery. Consider diabetes and thyroid disease.' },
  { phenotype: 'Multifocal, painful or stepwise', tests: 'Urgent specialist input: ESR/CRP, ANCA, ANA, hepatitis B/C, HIV, cryoglobulins, urinalysis; EMG; nerve/muscle biopsy. Lyme or leprosy testing with exposure.' },
  { phenotype: 'Rapidly progressive weakness', tests: 'Bedside vital capacity and inspiratory force, cardiac monitoring, CSF, nerve conduction; exclude cord lesion, electrolyte disorder, botulism.' },
  { phenotype: 'Small-fibre symptoms', tests: 'Glucose testing, B12, immunofixation; skin biopsy and autonomic testing when it changes care.' },
];

export const NEURO_RED_FLAGS = [
  'Sudden focal deficit → stroke activation.',
  'Progressive weakness, breathing, swallowing or autonomic involvement → monitored admission.',
  'Saddle anaesthesia or new bladder dysfunction → emergency MRI.',
  'Sensory level, or upper-motor-neuron signs → cord emergency.',
  'Painful multifocal stepwise loss → possible vasculitis.',
];

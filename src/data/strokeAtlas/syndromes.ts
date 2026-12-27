/**
 * Occlusion → territory → bedside findings. Findings describe a TYPICAL complete lesion with a
 * left-dominant brain; partial syndromes, collateral supply and anatomical variants are common.
 */
import type { Vec3 } from '@/lib/atlas3d/geometry';
import type { Side, Territory } from './territories';

export type FieldCut = 'none' | 'hemianopia' | 'upper-quadrant' | 'lower-quadrant';
export type Deficits = {
  /** 0 spared · 1 mild/variable · 2 typical and marked */
  face: number; arm: number; leg: number; sensory: number;
  gaze: boolean; field: FieldCut; speech: 'none' | 'global aphasia' | 'non-fluent (Broca) aphasia' | 'fluent (Wernicke) aphasia' | 'transcortical aphasia' | 'dysarthria';
  neglect: boolean; ataxia: boolean; consciousness: boolean;
  /** side of the body affected by hemiparesis/sensory loss */
  body: Side | 'both' | 'none';
  /** ipsilateral cranial or cerebellar sign (crossed syndromes) */
  crossed?: string;
};

type Base = {
  id: string; name: string; group: 'Anterior circulation' | 'Posterior circulation' | 'Small vessel (lacunar)' | 'Watershed';
  territories: Territory[];
  /** reference mesh base names (side suffix added) that are occluded or highlighted */
  vessels: string[];
  /** left-side clot position; mirrored for the right */
  clot: Vec3 | null;
  syndrome: string; pearls: string; lvo: string;
  deficits: (side: Side) => Deficits;
};

const other = (s: Side): Side => (s === 'l' ? 'r' : 'l');
const NONE: Omit<Deficits, 'body'> = { face: 0, arm: 0, leg: 0, sensory: 0, gaze: false, field: 'none', speech: 'none', neglect: false, ataxia: false, consciousness: false };
const d = (side: Side, o: Partial<Deficits>): Deficits => ({ ...NONE, body: other(side), ...o });

export const OCCLUSIONS: Base[] = [
  {
    id: 'ica-t', name: 'Internal carotid terminus (carotid T)', group: 'Anterior circulation', territories: ['mca-sup', 'mca-inf', 'mca-deep', 'aca'], vessels: ['Internal carotid artery', 'Middle cerebral artery (M1-segment)', 'Anterior cerebral artery'], clot: [0.012, 1.605, 0.022],
    syndrome: 'Dense contralateral hemiplegia and sensory loss including the leg, forced gaze toward the lesion, hemianopia, global aphasia (dominant) or profound neglect (non-dominant), reduced arousal.',
    pearls: 'Leg as severe as face/arm suggests MCA + ACA involvement. Little collateral supply when the circle of Willis segments are blocked.', lvo: 'Large-vessel occlusion (intracranial ICA): a thrombectomy target in eligible patients.',
    deficits: (s) => d(s, { face: 2, arm: 2, leg: 2, sensory: 2, gaze: true, field: 'hemianopia', speech: s === 'l' ? 'global aphasia' : 'dysarthria', neglect: s === 'r', consciousness: true }),
  },
  {
    id: 'm1', name: 'MCA M1 (stem)', group: 'Anterior circulation', territories: ['mca-sup', 'mca-inf', 'mca-deep'], vessels: ['Middle cerebral artery (M1-segment)'], clot: [0.026, 1.611, 0.02],
    syndrome: 'Contralateral face and arm > leg weakness and sensory loss, gaze deviation toward the lesion, contralateral hemianopia, global aphasia (dominant) or neglect (non-dominant).',
    pearls: 'Proximal M1 includes the lenticulostriate perforators, so the deep nuclei and capsule are at early risk and the leg can be affected.', lvo: 'Classic large-vessel occlusion.',
    deficits: (s) => d(s, { face: 2, arm: 2, leg: 1, sensory: 2, gaze: true, field: 'hemianopia', speech: s === 'l' ? 'global aphasia' : 'dysarthria', neglect: s === 'r' }),
  },
  {
    id: 'm2-sup', name: 'MCA M2 superior division', group: 'Anterior circulation', territories: ['mca-sup'], vessels: ['Artery of precentral sulcus', 'Artery of central sulcus'], clot: [0.044, 1.632, 0.018],
    syndrome: 'Contralateral face and arm weakness/sensory loss, gaze preference; non-fluent aphasia if dominant.',
    pearls: 'Comprehension relatively preserved in Broca aphasia. NIHSS may be modest despite a disabling language deficit.', lvo: 'Proximal dominant M2 occlusion is a medium/large vessel: thrombectomy decisions are individualised.',
    deficits: (s) => d(s, { face: 2, arm: 2, sensory: 1, gaze: true, speech: s === 'l' ? 'non-fluent (Broca) aphasia' : 'dysarthria', neglect: s === 'r' }),
  },
  {
    id: 'm2-inf', name: 'MCA M2 inferior division', group: 'Anterior circulation', territories: ['mca-inf'], vessels: ['Temporal branches of middle cerebral artery', 'Parietal branches of middle cerebral artery'], clot: [0.046, 1.618, 0.004],
    syndrome: 'Fluent aphasia with poor comprehension (dominant) or neglect and visuospatial loss (non-dominant), contralateral upper-quadrant or hemianopic field loss; weakness may be minimal.',
    pearls: 'Easily mistaken for confusion or psychiatric illness: test comprehension, naming, repetition and both visual fields.', lvo: 'M2 occlusion; low NIHSS does not mean non-disabling.',
    deficits: (s) => d(s, { sensory: 1, field: 'upper-quadrant', speech: s === 'l' ? 'fluent (Wernicke) aphasia' : 'none', neglect: s === 'r' }),
  },
  {
    id: 'aca', name: 'Anterior cerebral artery', group: 'Anterior circulation', territories: ['aca'], vessels: ['Anterior cerebral artery', 'Pericallosal artery', 'Callosomarginal artery'], clot: [0.007, 1.615, 0.03],
    syndrome: 'Contralateral leg > arm weakness and sensory loss, abulia, urinary incontinence, grasp reflex; transcortical motor aphasia if dominant.',
    pearls: 'Leg-predominant weakness places the lesion medially on the homunculus.', lvo: 'Usually a distal/medium vessel.',
    deficits: (s) => d(s, { leg: 2, arm: 1, sensory: 1, speech: s === 'l' ? 'transcortical aphasia' : 'none' }),
  },
  {
    id: 'pca', name: 'Posterior cerebral artery (P2)', group: 'Posterior circulation', territories: ['pca'], vessels: ['Posterior cerebral artery', 'Parieto-occipital artery', 'Medial occipital artery', 'Lateral occipital artery'], clot: [0.018, 1.598, -0.012],
    syndrome: 'Contralateral homonymous hemianopia, often with macular sparing; alexia without agraphia (dominant, with splenium); memory disturbance; thalamic sensory loss if proximal.',
    pearls: 'An isolated field cut can score very low on NIHSS yet be highly disabling (driving, reading).', lvo: 'Posterior-circulation occlusion outside the basilar trials; individualised.',
    deficits: (s) => d(s, { field: 'hemianopia', sensory: 0 }),
  },
  {
    id: 'basilar', name: 'Basilar artery', group: 'Posterior circulation', territories: ['pons', 'sca', 'aica', 'pca', 'thalamic'], vessels: ['Basilar artery'], clot: [0, 1.59, 0.009],
    syndrome: 'Fluctuating or sudden quadriparesis, bulbar weakness, gaze palsies, pupillary change, vertigo and reduced consciousness; locked-in state with ventral pontine infarction.',
    pearls: 'May present as isolated coma or waxing-waning symptoms. NIHSS underestimates posterior-circulation severity.', lvo: 'Basilar occlusion: thrombectomy recommended up to 24 h in selected patients.',
    deficits: () => ({ ...NONE, body: 'both', face: 2, arm: 2, leg: 2, sensory: 1, gaze: true, speech: 'dysarthria', ataxia: true, consciousness: true }),
  },
  {
    id: 'pica', name: 'PICA / vertebral (lateral medulla, Wallenberg)', group: 'Posterior circulation', territories: ['pica', 'medulla'], vessels: ['Posterior inferior cerebellar artery', 'Vertebral artery'], clot: [0.008, 1.565, -0.006],
    syndrome: 'Vertigo, nystagmus, dysphagia, hoarseness; ipsilateral facial pain/temperature loss, Horner syndrome and limb ataxia; contralateral body pain/temperature loss. Usually no weakness.',
    pearls: 'NIHSS can be 0. Test swallow, gait and crossed pain/temperature sensation. Consider vertebral dissection with neck pain.', lvo: 'Vertebral occlusion; assess neck vessels.',
    deficits: (s) => d(s, { sensory: 1, ataxia: true, speech: 'dysarthria', crossed: `Ipsilateral (${s === 'l' ? 'left' : 'right'}) face pain/temperature loss, Horner, ataxia, palate weakness` }),
  },
  {
    id: 'aica', name: 'AICA (lateral pons)', group: 'Posterior circulation', territories: ['aica'], vessels: ['Anterior inferior cerebellar artery'], clot: [0.01, 1.583, -0.002],
    syndrome: 'Vertigo with sudden hearing loss or tinnitus, ipsilateral peripheral-pattern facial weakness and facial sensory loss, ataxia; contralateral body pain/temperature loss.',
    pearls: 'A lower-motor-neuron facial palsy WITH vertigo, hearing loss or ataxia is not Bell palsy.', lvo: 'May herald basilar thrombosis.',
    deficits: (s) => d(s, { sensory: 1, ataxia: true, crossed: `Ipsilateral (${s === 'l' ? 'left' : 'right'}) whole-face weakness, hearing loss and ataxia` }),
  },
  {
    id: 'sca', name: 'Superior cerebellar artery', group: 'Posterior circulation', territories: ['sca'], vessels: ['Superior cerebellar artery'], clot: [0.01, 1.598, 0.001],
    syndrome: 'Ipsilateral limb dysmetria, gait ataxia, dysarthria and nystagmus; vertigo less prominent than PICA.',
    pearls: 'Cerebellar oedema can compress the fourth ventricle days later: watch consciousness and consult neurosurgery.', lvo: 'Branch occlusion.',
    deficits: (s) => d(s, { ataxia: true, speech: 'dysarthria', body: 'none', crossed: `Ipsilateral (${s === 'l' ? 'left' : 'right'}) limb ataxia` }),
  },
  {
    id: 'lac-motor', name: 'Lacune: pure motor hemiparesis', group: 'Small vessel (lacunar)', territories: ['mca-deep'], vessels: ['Proximal lateral striate branches', 'Distal lateral striate branches'], clot: [0.022, 1.612, 0.012],
    syndrome: 'Face, arm and leg weakness of one side with no sensory, language or visual signs. Posterior limb of internal capsule or ventral pons.',
    pearls: 'Cortical signs (aphasia, neglect, field cut, gaze deviation) argue against a lacune. Lacunar strokes can fluctuate or worsen.', lvo: 'Not a thrombectomy lesion; thrombolysis eligibility still applies for disabling deficits.',
    deficits: (s) => d(s, { face: 2, arm: 2, leg: 2 }),
  },
  {
    id: 'lac-sensory', name: 'Lacune: pure sensory stroke', group: 'Small vessel (lacunar)', territories: ['thalamic'], vessels: ['Posterior cerebral artery'], clot: [0.009, 1.615, -0.006],
    syndrome: 'Numbness or paraesthesia of face, arm, trunk and leg on one side without weakness (ventral posterior thalamus).',
    pearls: 'Isolated sensory symptoms are often non-disabling; guideline preference in that case is antiplatelet therapy rather than thrombolysis.', lvo: 'Small vessel.',
    deficits: (s) => d(s, { sensory: 2 }),
  },
  {
    id: 'lac-ataxic', name: 'Lacune: ataxic hemiparesis', group: 'Small vessel (lacunar)', territories: ['pons'], vessels: ['Basilar artery'], clot: [0.006, 1.59, 0.006],
    syndrome: 'Weakness (often leg-predominant) with out-of-proportion ataxia on the same side. Basis pontis, internal capsule or corona radiata.',
    pearls: 'Ataxia and weakness on the same side, both contralateral to the lesion.', lvo: 'Small vessel; exclude basilar disease.',
    deficits: (s) => d(s, { arm: 1, leg: 1, ataxia: true }),
  },
  {
    id: 'lac-clumsy', name: 'Lacune: dysarthria–clumsy hand', group: 'Small vessel (lacunar)', territories: ['pons'], vessels: ['Basilar artery'], clot: [0.006, 1.594, 0.006],
    syndrome: 'Slurred speech with facial weakness and clumsiness of the hand on one side. Pons or internal capsule genu.',
    pearls: 'Dysarthria is a speech-motor problem; language (naming, comprehension) stays intact.', lvo: 'Small vessel.',
    deficits: (s) => d(s, { face: 1, arm: 1, speech: 'dysarthria', ataxia: true }),
  },
  {
    id: 'ws-aca', name: 'Watershed: ACA–MCA border', group: 'Watershed', territories: [], vessels: ['Anterior cerebral artery', 'Middle cerebral artery (M1-segment)'], clot: null,
    syndrome: 'Proximal arm and hip weakness (bilateral gives “man-in-a-barrel”), transcortical motor aphasia if dominant.',
    pearls: 'Think hypotension, cardiac arrest or severe carotid stenosis: perfusion failure at the far ends of two trees.', lvo: 'Look for proximal stenosis on vascular imaging.',
    deficits: (s) => d(s, { arm: 2, leg: 1, speech: s === 'l' ? 'transcortical aphasia' : 'none' }),
  },
  {
    id: 'ws-pca', name: 'Watershed: MCA–PCA border', group: 'Watershed', territories: [], vessels: ['Middle cerebral artery (M1-segment)', 'Posterior cerebral artery'], clot: null,
    syndrome: 'Visual processing problems, field loss, transcortical sensory aphasia if dominant.',
    pearls: 'Often bilateral after global hypoperfusion.', lvo: 'Treat the cause of hypoperfusion; assess the neck vessels.',
    deficits: (s) => d(s, { field: 'lower-quadrant', speech: s === 'l' ? 'transcortical aphasia' : 'none', neglect: s === 'r' }),
  },
];

export const OCCLUSION_BY_ID = new Map(OCCLUSIONS.map((o) => [o.id, o]));
export const clotFor = (o: Base, side: Side): Vec3 | null => (o.clot ? [side === 'l' ? o.clot[0] : -o.clot[0], o.clot[1], o.clot[2]] : null);

/** NIHSS items that would typically score, in scale order. Not a calculator. */
export function nihssItems(x: Deficits): string[] {
  const items: string[] = [];
  if (x.consciousness) items.push('1a–c Level of consciousness');
  if (x.gaze) items.push('2 Best gaze');
  if (x.field !== 'none') items.push('3 Visual fields');
  if (x.face) items.push('4 Facial palsy');
  if (x.arm) items.push('5 Motor arm');
  if (x.leg) items.push('6 Motor leg');
  if (x.ataxia) items.push('7 Limb ataxia');
  if (x.sensory) items.push('8 Sensory');
  if (x.speech.includes('aphasia')) items.push('9 Best language');
  if (x.speech === 'dysarthria' || x.speech === 'global aphasia') items.push('10 Dysarthria');
  if (x.neglect) items.push('11 Extinction and inattention');
  return items;
}

export const CROSSED_SYNDROMES = [
  { name: 'Weber (ventral midbrain)', finding: 'Ipsilateral CN III palsy + contralateral hemiparesis.' },
  { name: 'Millard–Gubler (ventral pons)', finding: 'Ipsilateral CN VI and VII (whole face) palsy + contralateral limb weakness.' },
  { name: 'Medial medullary', finding: 'Ipsilateral tongue weakness (XII) + contralateral arm/leg weakness and loss of vibration/position sense.' },
  { name: 'Lateral medullary (Wallenberg)', finding: 'Ipsilateral face, contralateral body pain/temperature loss; dysphagia, hoarseness, Horner, ataxia.' },
  { name: 'Lateral pontine (AICA)', finding: 'Ipsilateral facial weakness and deafness + contralateral body pain/temperature loss.' },
];

export const HOMUNCULUS: { part: string; position: Vec3; artery: string }[] = [
  { part: 'Leg and foot', position: [0.007, 1.699, -0.012], artery: 'ACA' },
  { part: 'Trunk', position: [0.022, 1.697, -0.012], artery: 'ACA/MCA border' },
  { part: 'Arm and hand', position: [0.043, 1.686, -0.004], artery: 'MCA' },
  { part: 'Face', position: [0.056, 1.662, 0.01], artery: 'MCA' },
  { part: 'Tongue and swallow', position: [0.058, 1.644, 0.018], artery: 'MCA' },
];

export const MIMICS = [
  'Hypoglycaemia or severe hyperglycaemia — check glucose immediately; treat and reassess.',
  'Seizure with postictal (Todd) paresis.',
  'Migraine with aura or hemiplegic migraine (spreading positive symptoms).',
  'Also: sepsis or metabolic recrudescence of an old stroke, tumour, subdural haematoma, functional neurological disorder.',
];

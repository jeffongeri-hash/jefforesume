import { BRAIN } from '@/data/atlas3d/anchors';
import { smooth, type Vec3 } from '@/lib/atlas3d/geometry';

/**
 * Sensory, motor and reflex circuits threaded through the reference brain and cord.
 * Positions of tracts, nuclei and synapses are conceptual; a LEFT-sided stimulus is shown.
 */
export type PathwaySegment = { points: Vec3[]; neuron: 1 | 2 | 3; note: string };
export type Pathway = {
  id: string; name: string; carries: string; fibres: string; segments: PathwaySegment[];
  stations: { position: Vec3; text: string }[]; crossing: string; lesion: string;
  focus: { box: [Vec3, Vec3]; view: 'front' | 'back' | 'left' | 'oblique' };
};

/** Approximate centre of the cord at a height (the reference cord curves with the spine). */
export function cordZ(y: number) {
  const table: [number, number][] = [[1.055, -0.05], [1.14, -0.056], [1.23, -0.072], [1.32, -0.074], [1.4, -0.058], [1.46, -0.033], [1.545, -0.022]];
  if (y <= table[0][0]) return table[0][1];
  for (let i = 1; i < table.length; i++) if (y <= table[i][0]) {
    const [y0, z0] = table[i - 1], [y1, z1] = table[i];
    return z0 + (z1 - z0) * ((y - y0) / (y1 - y0));
  }
  return table[table.length - 1][1];
}

const cordPath = (x: number, dz: number, from: number, to: number): Vec3[] => Array.from({ length: 9 }, (_, i) => {
  const y = from + ((to - from) * i) / 8;
  return [x, y, cordZ(y) + dz] as Vec3;
});
const s = (points: Vec3[]) => smooth(points, 6);

const HAND: Vec3 = [0.285, 0.8, 0.045];
const armAfferent: Vec3[] = [HAND, [0.262, 0.86, 0.022], [0.215, 1.08, -0.006], [0.165, 1.28, -0.012], [0.11, 1.4, -0.018], [0.05, 1.45, -0.02], [0.018, 1.462, -0.035]];
const whole: [Vec3, Vec3] = [[-0.12, 0.76, -0.12], [0.3, 1.73, 0.08]];
const stem: [Vec3, Vec3] = [[-0.07, 1.42, -0.08], [0.09, 1.72, 0.08]];

export const PATHWAYS: Pathway[] = [
  {
    id: 'spinothalamic', name: 'Body pain and temperature (anterolateral / spinothalamic)', carries: 'Pain, temperature, crude touch', fibres: 'Aδ and C',
    segments: [
      { neuron: 1, note: 'Receptor → dorsal root ganglion → dorsal horn (first synapse)', points: s([...armAfferent, [0.004, 1.462, cordZ(1.462) - 0.006]]) },
      { neuron: 2, note: 'Crosses in the anterior white commissure within a segment or two, ascends CONTRALATERALLY', points: s([[0.004, 1.462, cordZ(1.462) - 0.006], [0, 1.468, cordZ(1.468) + 0.005], ...cordPath(-0.006, 0.002, 1.48, 1.545), [-0.008, 1.566, -0.022], [-0.011, 1.59, -0.016], [-BRAIN.vpl[0], BRAIN.vpl[1], BRAIN.vpl[2]]]) },
      { neuron: 3, note: 'VPL thalamus → posterior limb of internal capsule → primary somatosensory cortex', points: s([[-BRAIN.vpl[0], BRAIN.vpl[1], BRAIN.vpl[2]], [-0.026, 1.64, -0.018], [-BRAIN.cortexHand[0], BRAIN.cortexHand[1], BRAIN.cortexHand[2]]]) },
    ],
    stations: [{ position: [0.016, 1.462, -0.036], text: 'DRG' }, { position: [0, 1.468, -0.025], text: 'Crosses here (cord level)' }, { position: [-0.018, 1.624, -0.016], text: 'VPL thalamus' }, { position: [-0.045, 1.676, -0.018], text: 'Sensory cortex' }],
    crossing: 'In the spinal cord, near the level of entry.', lesion: 'A cord lesion causes CONTRALATERAL pain/temperature loss below it.', focus: { box: whole, view: 'front' },
  },
  {
    id: 'dcml', name: 'Vibration, proprioception and fine touch (dorsal column–medial lemniscus)', carries: 'Vibration, joint position, discriminative touch', fibres: 'Aβ (large myelinated)',
    segments: [
      { neuron: 1, note: 'Receptor → DRG → ascends the SAME side in the dorsal column (cuneate for arm, gracile for leg)', points: s([...armAfferent, ...cordPath(0.003, -0.006, 1.47, 1.545), BRAIN.gracileCuneate]) },
      { neuron: 2, note: 'Cuneate nucleus → internal arcuate fibres cross in the MEDULLA → medial lemniscus', points: s([BRAIN.gracileCuneate, BRAIN.lemniscalCross, [-0.004, 1.572, -0.016], [-0.008, 1.592, -0.012], [-BRAIN.vpl[0], BRAIN.vpl[1], BRAIN.vpl[2]]]) },
      { neuron: 3, note: 'VPL thalamus → primary somatosensory cortex', points: s([[-BRAIN.vpl[0], BRAIN.vpl[1], BRAIN.vpl[2]], [-0.028, 1.642, -0.02], [-BRAIN.cortexHand[0], BRAIN.cortexHand[1], BRAIN.cortexHand[2]]]) },
    ],
    stations: [{ position: [0.016, 1.462, -0.036], text: 'DRG' }, { position: BRAIN.gracileCuneate, text: 'Cuneate nucleus' }, { position: BRAIN.lemniscalCross, text: 'Crosses here (medulla)' }, { position: [-0.018, 1.624, -0.016], text: 'VPL thalamus' }],
    crossing: 'In the caudal medulla.', lesion: 'A cord lesion causes IPSILATERAL loss of vibration and position sense.', focus: { box: whole, view: 'front' },
  },
  {
    id: 'trigeminal-pain', name: 'Face pain and temperature (spinal trigeminal)', carries: 'Facial pain and temperature', fibres: 'Aδ and C',
    segments: [
      { neuron: 1, note: 'Face → trigeminal ganglion → pons → DESCENDS in the spinal trigeminal tract', points: s([[0.038, 1.562, 0.07], [0.03, 1.575, 0.035], BRAIN.trigeminalGanglion, [0.012, 1.588, -0.008], [0.009, 1.575, -0.02], BRAIN.spinalV]) },
      { neuron: 2, note: 'Spinal trigeminal nucleus → crosses in the medulla → trigeminothalamic tract', points: s([BRAIN.spinalV, [0, 1.565, -0.019], [-0.008, 1.59, -0.012], [-BRAIN.vpm[0], BRAIN.vpm[1], BRAIN.vpm[2]]]) },
      { neuron: 3, note: 'VPM thalamus → face area of sensory cortex', points: s([[-BRAIN.vpm[0], BRAIN.vpm[1], BRAIN.vpm[2]], [-0.03, 1.64, -0.012], [-BRAIN.cortexFace[0], BRAIN.cortexFace[1], BRAIN.cortexFace[2]]]) },
    ],
    stations: [{ position: BRAIN.trigeminalGanglion, text: 'Trigeminal ganglion' }, { position: BRAIN.spinalV, text: 'Spinal trigeminal nucleus' }, { position: [-0.011, 1.623, -0.013], text: 'VPM thalamus' }],
    crossing: 'In the medulla, after descending.', lesion: 'A lateral medullary lesion can cause SAME-side face and OPPOSITE-side body pain/temperature loss.', focus: { box: stem, view: 'front' },
  },
  {
    id: 'trigeminal-touch', name: 'Face touch and vibration (principal trigeminal)', carries: 'Facial fine touch and pressure', fibres: 'Aβ',
    segments: [
      { neuron: 1, note: 'Face → trigeminal ganglion → principal sensory nucleus in the pons', points: s([[0.038, 1.562, 0.07], [0.03, 1.575, 0.035], BRAIN.trigeminalGanglion, BRAIN.principalV]) },
      { neuron: 2, note: 'Crosses in the pons → thalamus', points: s([BRAIN.principalV, [0, 1.592, -0.014], [-BRAIN.vpm[0], BRAIN.vpm[1], BRAIN.vpm[2]]]) },
      { neuron: 3, note: 'VPM thalamus → sensory cortex', points: s([[-BRAIN.vpm[0], BRAIN.vpm[1], BRAIN.vpm[2]], [-0.03, 1.642, -0.01], [-BRAIN.cortexFace[0], BRAIN.cortexFace[1], BRAIN.cortexFace[2]]]) },
    ],
    stations: [{ position: BRAIN.trigeminalGanglion, text: 'Trigeminal ganglion' }, { position: BRAIN.principalV, text: 'Principal sensory nucleus' }, { position: [-0.011, 1.623, -0.013], text: 'VPM thalamus' }],
    crossing: 'In the pons (most fibres).', lesion: 'Separate nuclei explain why facial pain and touch can dissociate.', focus: { box: stem, view: 'front' },
  },
  {
    id: 'corticospinal', name: 'Voluntary motor (corticospinal, lateral tract)', carries: 'Skilled voluntary movement', fibres: 'Upper then lower motor neuron (Aα)',
    segments: [
      { neuron: 1, note: 'Precentral gyrus → internal capsule → crosses in the medullary pyramids → lateral corticospinal tract', points: s([[-BRAIN.motorHand[0], BRAIN.motorHand[1], BRAIN.motorHand[2]], [-BRAIN.internalCapsule[0], BRAIN.internalCapsule[1], BRAIN.internalCapsule[2]], [-0.008, 1.6, -0.002], [-0.005, 1.572, -0.01], BRAIN.pyramidCross, ...cordPath(0.005, -0.001, 1.535, 1.462)]) },
      { neuron: 2, note: 'Ventral horn lower motor neuron → ventral root → plexus → muscle', points: s([[0.004, 1.462, cordZ(1.462) + 0.002], [0.018, 1.462, -0.02], [0.05, 1.45, -0.014], [0.11, 1.4, -0.012], [0.165, 1.28, -0.004], [0.215, 1.08, 0.002], [0.262, 0.86, 0.028], HAND]) },
    ],
    stations: [{ position: [-0.042, 1.679, 0.002], text: 'Motor cortex (opposite side)' }, { position: BRAIN.pyramidCross, text: 'Pyramidal decussation' }, { position: [0.004, 1.462, -0.031], text: 'Ventral horn' }],
    crossing: 'In the lower medulla (most fibres).', lesion: 'Above the decussation: opposite-side weakness. In the cord: same-side weakness. Upper motor neuron signs differ from lower motor neuron signs.', focus: { box: whole, view: 'front' },
  },
  {
    id: 'stretch-reflex', name: 'Reflex arc: patellar stretch reflex', carries: 'Muscle stretch → contraction', fibres: 'Ia afferent → Aα efferent (one synapse)',
    segments: [
      { neuron: 1, note: 'Muscle spindle → DRG → ventral horn at L2–L4 (monosynaptic)', points: s([[0.085, 0.47, 0.03], [0.07, 0.65, 0.035], [0.06, 0.9, 0.025], [0.035, 1.03, -0.02], [0.018, 1.075, -0.034], [0.003, 1.09, cordZ(1.09)]]) },
      { neuron: 2, note: 'Alpha motor neuron → quadriceps contracts', points: s([[0.003, 1.09, cordZ(1.09) + 0.004], [0.02, 1.06, -0.024], [0.045, 1.0, -0.004], [0.072, 0.9, 0.034], [0.085, 0.7, 0.042], [0.09, 0.56, 0.035]]) },
    ],
    stations: [{ position: [0.085, 0.47, 0.03], text: 'Tendon tap' }, { position: [0.003, 1.09, -0.052], text: 'Spinal segment (L2–L4)' }, { position: [0.09, 0.56, 0.035], text: 'Quadriceps' }],
    crossing: 'None: same side, same segments.', lesion: 'Lost reflex: break anywhere in the arc. Exaggerated reflex: loss of descending inhibition (upper motor neuron).', focus: { box: [[-0.14, 0.4, -0.12], [0.18, 1.16, 0.08]], view: 'front' },
  },
  {
    id: 'withdrawal-reflex', name: 'Reflex arc: withdrawal (nociceptive)', carries: 'Noxious stimulus → flexion withdrawal', fibres: 'Aδ/C afferent → interneurons → Aα efferent',
    segments: [
      { neuron: 1, note: 'Nociceptor in the hand → DRG → dorsal horn', points: s([...armAfferent, [0.004, 1.462, cordZ(1.462) - 0.006]]) },
      { neuron: 2, note: 'Spinal interneuron (polysynaptic)', points: s([[0.004, 1.462, cordZ(1.462) - 0.006], [0.0045, 1.465, cordZ(1.465) - 0.001], [0.004, 1.47, cordZ(1.47) + 0.003]]) },
      { neuron: 3, note: 'Motor neurons → flexors withdraw the limb before pain is perceived in cortex', points: s([[0.004, 1.47, cordZ(1.47) + 0.003], [0.02, 1.47, -0.018], [0.06, 1.445, -0.012], [0.12, 1.39, -0.006], [0.19, 1.22, 0.012], [0.205, 1.13, 0.018]]) },
    ],
    stations: [{ position: HAND, text: 'Sharp stimulus' }, { position: [0.004, 1.466, -0.035], text: 'Interneuron' }, { position: [0.205, 1.13, 0.018], text: 'Elbow flexors' }],
    crossing: 'Reflex stays ipsilateral (crossed extensor responses occur in the legs).', lesion: 'Separate from the ascending pain pathway: reflex withdrawal can persist below a complete cord lesion.', focus: { box: whole, view: 'front' },
  },
];

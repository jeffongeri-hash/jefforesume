/**
 * Nervous-system registry. `meshes` are exact glTF node names in the self-hosted reference model;
 * `schematic` points are hand-placed paths for structures that have no separate mesh and are always
 * drawn dashed/pale and labelled "schematic".
 */
import { smooth, mirror, type Vec3 } from '@/lib/atlas3d/geometry';

export type Division = 'cns' | 'pns';
export type AutonomicSystem = 'somatic' | 'sympathetic' | 'parasympathetic' | 'mixed-autonomic';
export type Fiber = 'motor' | 'sensory' | 'mixed' | 'integrative' | 'autonomic';
export type NerveGroup = 'brain' | 'brainstem' | 'cord' | 'roots' | 'cranial' | 'cervical' | 'brachial' | 'thoracic' | 'lumbar' | 'sacral' | 'autonomic';
export type NRegion = 'head' | 'thorax' | 'upper' | 'pelvis' | 'lower';
export type NSide = 'l' | 'r' | 'mid';

export type Structure = {
  id: string;
  base: string;
  name: string;
  side: NSide;
  group: NerveGroup;
  region: NRegion;
  division: Division;
  system: AutonomicSystem;
  fiber: Fiber;
  meshes: string[];
  schematic: Vec3[][];
  parents: string[];
  segments?: string;
  origin: string;
  termination: string;
  landmarks?: string;
  distribution: string;
  clinical?: string;
};

type Info = Pick<Structure, 'origin' | 'termination' | 'distribution'> & Partial<Pick<Structure, 'segments' | 'landmarks' | 'clinical' | 'division' | 'system' | 'fiber'>>;

const list: Structure[] = [];

function put(base: string, name: string, side: NSide, group: NerveGroup, region: NRegion, meshes: string[], schematic: Vec3[][], parents: string[], info: Info) {
  const peripheral = !['brain', 'brainstem', 'cord'].includes(group);
  list.push({
    base, id: side === 'mid' ? base : `${base}.${side}`, name: side === 'mid' ? name : `${side === 'l' ? 'Left' : 'Right'} ${name}`, side, group, region,
    division: info.division ?? (peripheral ? 'pns' : 'cns'), system: info.system ?? 'somatic', fiber: info.fiber ?? (peripheral ? 'mixed' : 'integrative'),
    meshes, schematic: schematic.map((p) => smooth(p)), parents, segments: info.segments, origin: info.origin, termination: info.termination,
    landmarks: info.landmarks, distribution: info.distribution, clinical: info.clinical,
  });
}

/** Paired structure: `{s}` in meshes/parents expands per side; schematic paths are given for the LEFT and mirrored. */
function pair(base: string, name: string, group: NerveGroup, region: NRegion, meshes: string[], parents: string[], info: Info, schematic: Vec3[][] = [], rightSchematic?: Vec3[][]) {
  for (const s of ['l', 'r'] as const) {
    const ex = (v: string) => v.replace('{s}', `.${s}`);
    put(base, name, s, group, region, meshes.map(ex), s === 'l' ? schematic : rightSchematic ?? schematic.map((p) => p.map(mirror)), parents.map(ex), info);
  }
}

const mid = (base: string, name: string, group: NerveGroup, region: NRegion, meshes: string[], parents: string[], info: Info) => put(base, name, 'mid', group, region, meshes, [], parents, info);

/* ─────────── Brain, brainstem, cord ─────────── */
const gyri = (...n: string[]) => n.flatMap((x) => [`${x}.l`, `${x}.r`]);
mid('cortex', 'Cerebral cortex', 'brain', 'head', gyri('Precentral gyrus', 'Postcentral gyrus', 'Superior frontal gyrus', 'Middle frontal gyrus', 'Inferior temporal gyrus', 'Middle temporal gyrus', 'Superior temporal gyrus (Lateral part)', 'Supramarginal gyrus', 'Angular gyrus', 'Superior parietal lobule', 'Precuneus', 'Cuneus', 'Lingual gyrus', 'Superior occipital gyri', 'Lateral occipital gyrus (Middle occipital gyrus*)', 'Orbital gyri', 'Straight gyrus (Gyrus rectus)', 'Triangular part of inferior frontal gyrus', 'Opercular part of inferior frontal gyrus', 'Orbital part of  inferior frontal gyrus', 'Temporal pole', 'Occipital pole', 'Lateral occipitotemporal gyrus', 'Medial occipitotemporal gyrus (Parahippocampal*)', 'Cingulate gyrus and sulcus (Middle anterior part)', 'Cingulate gyrus and sulcus (Middle posterior part)', 'Insula (Subcentral gyrus and ant. and post. sulci*)', 'Transverse temporal gyri', 'Paracentral gyrus and sulcus*', 'Inferior occipital gyrus and sulcus*', 'Transverse frontopolar gyrus and sulcus*', 'Orbital gyri (Frontomarginal gyrus and sulcus*)'), ['thalamus'], {
  origin: 'Forebrain (telencephalon)', termination: 'Corticospinal and corticobulbar output; receives thalamic input',
  distribution: 'Precentral gyrus = primary motor; postcentral gyrus = primary somatosensory (contralateral body, mapped as a homunculus).',
  clinical: 'A cortical lesion produces CONTRALATERAL deficits; face/arm vs leg predominance follows the homunculus and arterial territory.',
});
mid('thalamus', 'Thalamus and deep nuclei', 'brain', 'head', ['Thalamus.l', 'Thalamus.r', 'Hypothalamus', 'Caudate nucleus.l', 'Caudate nucleus.r', 'Putamen.l', 'Putamen.r', 'Globus pallidus.l', 'Globus pallidus.r'], ['midbrain'], {
  origin: 'Diencephalon', termination: 'Relays to cortex',
  distribution: 'VPL relays body sensation; VPM relays face sensation and taste. Hypothalamus is the autonomic control centre.',
});
mid('cerebellum', 'Cerebellum', 'brain', 'head', ['Anterior quadrangular lobule.l', 'Anterior quadrangular lobule.r', 'Posterior quadrangular lobule.l', 'Posterior quadrangular lobule.r', 'Superior semilunar lobule.l', 'Superior semilunar lobule.r', 'Inferior semilunar lobule.l', 'Inferior semilunar lobule.r', 'Gracile lobule.l', 'Gracile lobule.r', 'Biventral lobule.l', 'Biventral lobule.r', 'Tonsil of cerebellum.l', 'Tonsil of cerebellum.r', 'Flocculus.l', 'Flocculus.r', 'Culmen', 'Declive', 'Folium of vermis', 'Tuber of vermis', 'Pyramis of vermis', 'Uvula of vermis', 'Nodule of vermis', 'Central lobule', 'Lingula of cerebellum', 'Wing of central lobule.l', 'Wing of central lobule.r'], ['pons'], {
  origin: 'Posterior fossa', termination: 'Connects to brainstem by three peduncles',
  distribution: 'Coordinates movement and balance; deficits are predominantly IPSILATERAL.',
});
mid('midbrain', 'Midbrain', 'brainstem', 'head', ['Midbrain.l', 'Midbrain.r', 'Superior colliculus.l', 'Superior colliculus.r', 'Inferior colliculus.l', 'Inferior colliculus.r'], ['pons'], {
  origin: 'Upper brainstem', termination: 'Continuous with diencephalon', distribution: 'Nuclei of CN III and IV.',
});
mid('pons', 'Pons', 'brainstem', 'head', ['Pons.l', 'Pons.r'], ['medulla'], {
  origin: 'Middle brainstem', termination: 'Continuous with midbrain', distribution: 'CN V nuclei; CN VI, VII and VIII near the pontomedullary junction.',
});
mid('medulla', 'Medulla oblongata', 'brainstem', 'head', ['Medulla oblongata.l', 'Medulla oblongata.r', 'Olive.l', 'Olive.r', 'Pyramid of medulla oblongata.l', 'Pyramid of medulla oblongata.r'], ['cord'], {
  origin: 'Lower brainstem', termination: 'Continuous with the spinal cord at the foramen magnum',
  distribution: 'Pyramidal and lemniscal decussations; CN IX–XII nuclei; NTS; cardiorespiratory centres.',
});
mid('cord', 'Spinal cord', 'cord', 'thorax', ['White matter of spinal cord'], [], {
  origin: 'Medulla (foramen magnum)', termination: 'Conus medullaris, usually near L1–L2 in adults',
  distribution: 'Gray matter (dorsal and ventral horns) surrounded by ascending and descending white-matter tracts.',
  clinical: 'A sensory level and bilateral signs suggest cord disease rather than a single root or nerve.',
});
mid('cauda', 'Cauda equina', 'roots', 'pelvis', ['Cauda equina'], ['cord'], {
  division: 'pns', segments: 'L2–Co', origin: 'Lumbosacral cord segments at the conus', termination: 'Exit via lumbar and sacral foramina',
  distribution: 'Lumbar and sacral nerve roots.',
  clinical: 'Saddle anaesthesia, new urinary retention/incontinence or bowel change and bilateral leg symptoms are emergency red flags.',
});

/* ─────────── Roots, ganglia, spinal nerves ─────────── */
pair('dorsal-root', 'dorsal (posterior) roots', 'roots', 'thorax', ['Posterior root of spinal nerve{s}'], ['cord'], {
  fiber: 'sensory', origin: 'Dorsal root ganglion (cell bodies)', termination: 'Dorsal horn of the spinal cord', distribution: 'AFFERENT: all sensation from the body below the face. The reference model shows C1–L1 roots; lower levels run in the cauda equina.',
});
pair('ventral-root', 'ventral (anterior) roots', 'roots', 'thorax', ['Anterior root of spinal nerve{s}'], ['cord'], {
  fiber: 'motor', origin: 'Ventral horn and lateral gray (cell bodies)', termination: 'Join the dorsal root to form the mixed spinal nerve', distribution: 'EFFERENT: somatic motor, plus preganglionic sympathetic fibres at T1–L2.',
});
pair('drg', 'dorsal root ganglia', 'roots', 'thorax', ['Spinal ganglion{s}'], ['dorsal-root{s}'], {
  fiber: 'sensory', origin: 'Intervertebral foramina', termination: 'Central process → dorsal root; peripheral process → spinal nerve', distribution: 'Pseudounipolar first-order sensory neurons. No synapse occurs in the ganglion.',
});
pair('intercostal', 'intercostal nerves', 'thoracic', 'thorax', ['Intercostal nerves{s}'], ['ventral-root{s}'], {
  segments: 'T1–T11', origin: 'Ventral rami of thoracic spinal nerves', termination: 'Anterior chest and abdominal wall', landmarks: 'Run below each rib with the intercostal vein and artery.', distribution: 'Intercostal muscles, chest and abdominal wall skin (band-like dermatomes).',
  clinical: 'A band of pain or vesicles following one dermatome suggests root/ganglion disease such as zoster.',
});

/* ─────────── Cervical plexus (no separate meshes: schematic) ─────────── */
const C: Record<string, Vec3> = { c1: [0.016, 1.545, -0.015], c2: [0.018, 1.527, -0.014], c3: [0.019, 1.51, -0.012], c4: [0.02, 1.495, -0.012], c5: [0.022, 1.48, -0.012], l12: [0.031, 1.535, -0.008], l23: [0.033, 1.518, -0.006], l34: [0.035, 1.502, -0.006], erb: [0.053, 1.497, -0.004] };
pair('cervical-roots', 'cervical plexus roots and loops (C1–C4)', 'cervical', 'head', [], ['cord'], {
  segments: 'C1–C4', origin: 'Ventral rami C1–C4', termination: 'Cutaneous and motor branches', landmarks: 'Deep to sternocleidomastoid, anterior to levator scapulae and middle scalene.', distribution: 'Neck and posterior scalp skin, infrahyoid muscles and (with C5) the diaphragm.',
}, [[C.c1, C.l12, C.c2], [C.c2, C.l23, C.c3], [C.c3, C.l34, C.c4], [C.l12, C.l23, C.l34]]);
pair('lesser-occipital', 'lesser occipital nerve', 'cervical', 'head', [], ['cervical-roots{s}'], {
  fiber: 'sensory', segments: 'C2', origin: 'Cervical plexus', termination: 'Scalp behind the ear', distribution: 'Posterolateral scalp and upper ear.',
}, [[C.l23, C.erb, [0.062, 1.54, -0.035], [0.058, 1.59, -0.055]]]);
pair('great-auricular', 'great auricular nerve', 'cervical', 'head', [], ['cervical-roots{s}'], {
  fiber: 'sensory', segments: 'C2–C3', origin: 'Cervical plexus', termination: 'Skin over parotid, mastoid and ear lobe', landmarks: 'Winds around the posterior border of sternocleidomastoid.', distribution: 'Lower ear and angle of jaw.',
}, [[C.l23, C.erb, [0.062, 1.525, 0.005], [0.066, 1.56, -0.002]]]);
pair('transverse-cervical-n', 'transverse cervical nerve', 'cervical', 'head', [], ['cervical-roots{s}'], {
  fiber: 'sensory', segments: 'C2–C3', origin: 'Cervical plexus', termination: 'Anterior neck skin', distribution: 'Anterolateral neck.',
}, [[C.l23, C.erb, [0.048, 1.492, 0.028], [0.018, 1.482, 0.052]]]);
pair('supraclavicular', 'supraclavicular nerves', 'cervical', 'head', [], ['cervical-roots{s}'], {
  fiber: 'sensory', segments: 'C3–C4', origin: 'Cervical plexus', termination: 'Skin over clavicle and shoulder', distribution: 'Shoulder tip and upper chest; referred diaphragmatic pain is felt here (C3–C5).',
}, [[C.l34, C.erb, [0.05, 1.45, 0.02], [0.028, 1.405, 0.052]], [C.erb, [0.075, 1.455, 0.02], [0.085, 1.415, 0.04]], [C.erb, [0.1, 1.45, -0.005], [0.14, 1.425, 0.008]]]);
pair('ansa', 'ansa cervicalis', 'cervical', 'head', [], ['cervical-roots{s}'], {
  fiber: 'motor', segments: 'C1–C3', origin: 'C1 (travelling with CN XII) and C2–C3 loop', termination: 'Infrahyoid (strap) muscles', landmarks: 'Loop on the anterior carotid sheath.', distribution: 'Sternohyoid, sternothyroid, omohyoid.',
}, [[C.c1, [0.02, 1.535, 0.012], [0.028, 1.49, 0.026], [0.02, 1.455, 0.032]], [C.c3, [0.03, 1.49, 0.01], [0.028, 1.49, 0.026]]]);
pair('phrenic', 'phrenic nerve', 'cervical', 'thorax', [], ['cervical-roots{s}'], {
  segments: 'C3–C5', origin: 'Ventral rami C3, C4, C5', termination: 'Diaphragm', landmarks: 'Descends on the anterior surface of anterior scalene, then anterior to the lung root along the pericardium.', distribution: 'Sole motor supply of the diaphragm; sensory from central diaphragm, pericardium and mediastinal pleura.',
  clinical: 'High cervical cord injury above C3 threatens breathing. Interscalene block commonly causes temporary ipsilateral phrenic palsy.',
}, [[C.c4, [0.032, 1.47, 0.004], [0.034, 1.44, 0.012], [0.03, 1.405, 0.014], [0.036, 1.365, 0.032], [0.062, 1.32, 0.05], [0.086, 1.27, 0.05], [0.082, 1.232, 0.032]], [C.c3, [0.03, 1.488, -0.004], [0.032, 1.47, 0.004]], [C.c5, [0.03, 1.472, -0.006], [0.032, 1.47, 0.004]]],
  [[C.c4, [0.032, 1.47, 0.004], [0.034, 1.44, 0.012], [0.028, 1.405, 0.014], [0.036, 1.36, 0.028], [0.044, 1.31, 0.04], [0.048, 1.265, 0.03], [0.05, 1.235, 0.012]], [C.c3, [0.03, 1.488, -0.004], [0.032, 1.47, 0.004]], [C.c5, [0.03, 1.472, -0.006], [0.032, 1.47, 0.004]]].map((p) => p.map((q) => mirror(q as Vec3))));

/* ─────────── Brachial plexus ─────────── */
pair('bp-roots', 'brachial plexus roots (C5–T1)', 'brachial', 'upper', ['Roots of brachial plexus{s}'], ['cord'], {
  segments: 'C5–T1', origin: 'Ventral rami C5, C6, C7, C8, T1', termination: 'Three trunks', landmarks: 'Emerge between anterior and middle scalene.', distribution: 'Entire upper limb.',
  clinical: 'Root lesions follow a dermatome/myotome and often cause neck pain; paraspinal and serratus/rhomboid involvement points proximal to the trunks.',
});
pair('trunk-upper', 'superior trunk', 'brachial', 'upper', ['Superior trunk of brachial plexus{s}'], ['bp-roots{s}'], {
  segments: 'C5–C6', origin: 'C5 + C6 roots', termination: 'Anterior and posterior divisions', landmarks: 'Posterior triangle of the neck.', distribution: 'Shoulder abduction, external rotation and elbow flexion.',
  clinical: 'Upper-trunk traction (Erb pattern): adducted, internally rotated arm with extended elbow.',
});
pair('trunk-middle', 'middle trunk', 'brachial', 'upper', ['Middle trunk of brachial plexus{s}'], ['bp-roots{s}'], {
  segments: 'C7', origin: 'C7 root', termination: 'Anterior and posterior divisions', distribution: 'Contributes mainly to extensors and lateral cord.',
});
pair('trunk-lower', 'inferior trunk', 'brachial', 'upper', ['Inferior trunk of brachial plexus{s}'], ['bp-roots{s}'], {
  segments: 'C8–T1', origin: 'C8 + T1 roots', termination: 'Anterior and posterior divisions', landmarks: 'Rests on the first rib behind the subclavian artery.', distribution: 'Intrinsic hand muscles and medial forearm.',
  clinical: 'Lower-trunk lesion (Klumpke pattern) weakens hand intrinsics; T1 sympathetic involvement can add Horner syndrome.',
});
for (const [t, T] of [['upper', 'superior'], ['middle', 'middle'], ['lower', 'inferior']] as const) {
  pair(`antdiv-${t}`, `anterior division of ${T} trunk`, 'brachial', 'upper', [`Anterior division of ${T} trunk of brachial plexus{s}`], [`trunk-${t}{s}`], {
    origin: `${T[0].toUpperCase()}${T.slice(1)} trunk, behind the clavicle`, termination: t === 'lower' ? 'Medial cord' : 'Lateral cord', distribution: 'Flexor (preaxial) compartments.',
  });
  pair(`postdiv-${t}`, `posterior division of ${T} trunk`, 'brachial', 'upper', [`Posterior division of ${T} trunk of brachial plexus{s}`], [`trunk-${t}{s}`], {
    origin: `${T[0].toUpperCase()}${T.slice(1)} trunk, behind the clavicle`, termination: 'Posterior cord', distribution: 'Extensor (postaxial) compartments.',
  });
}
pair('cord-lateral', 'lateral cord', 'brachial', 'upper', [], ['antdiv-upper{s}', 'antdiv-middle{s}'], {
  segments: 'C5–C7', origin: 'Anterior divisions of superior and middle trunks', termination: 'Musculocutaneous nerve and lateral root of median', landmarks: 'Lateral to the axillary artery, behind pectoralis minor.', distribution: 'Lateral pectoral, musculocutaneous, half of median.',
}, [[[0.109, 1.4, -0.016], [0.128, 1.383, -0.006], [0.15, 1.355, -0.004], [0.176, 1.311, -0.009]], [[0.128, 1.383, -0.006], [0.14, 1.355, -0.012], [0.146, 1.335, -0.012]]]);
pair('cord-medial', 'medial cord', 'brachial', 'upper', [], ['antdiv-lower{s}'], {
  segments: 'C8–T1', origin: 'Anterior division of the inferior trunk', termination: 'Ulnar nerve and medial root of median', landmarks: 'Medial to the axillary artery.', distribution: 'Ulnar, half of median, medial pectoral and medial cutaneous nerves.',
}, [[[0.1, 1.398, -0.01], [0.116, 1.375, -0.022], [0.132, 1.35, -0.022], [0.146, 1.33, -0.02]], [[0.116, 1.375, -0.022], [0.132, 1.362, -0.012], [0.146, 1.335, -0.012]]]);
pair('cord-posterior', 'posterior cord', 'brachial', 'upper', ['Posterior cord of brachial plexus{s}'], ['postdiv-upper{s}', 'postdiv-middle{s}', 'postdiv-lower{s}'], {
  segments: 'C5–T1', origin: 'All three posterior divisions', termination: 'Axillary and radial nerves', landmarks: 'Behind the axillary artery.', distribution: 'Deltoid, teres minor, latissimus, subscapularis and all upper-limb extensors.',
});
pair('musculocutaneous', 'musculocutaneous nerve', 'brachial', 'upper', ['Musculocutaneous nerve{s}', 'Lateral antebrachial cutaneous nerve{s}'], ['cord-lateral{s}'], {
  segments: 'C5–C7', origin: 'Lateral cord', termination: 'Lateral antebrachial cutaneous nerve', landmarks: 'Pierces coracobrachialis.', distribution: 'Biceps, brachialis, coracobrachialis; lateral forearm sensation.',
});
pair('axillary', 'axillary nerve', 'brachial', 'upper', ['Axillary nerve{s}', 'Muscular branches of axillary nerve{s}', 'Superior lateral brachial cutaneous nerve{s}'], ['cord-posterior{s}'], {
  segments: 'C5–C6', origin: 'Posterior cord', termination: 'Deltoid, teres minor, “regimental badge” skin', landmarks: 'Quadrangular space around the surgical neck of the humerus.', distribution: 'Shoulder abduction and lateral shoulder sensation.',
  clinical: 'Check sensation over the lateral deltoid before and after shoulder reduction.',
});
pair('radial', 'radial nerve', 'brachial', 'upper', ['Radial nerve{s}', 'Deep branch of radial nerve{s}', 'Superficial branch of radial nerve{s}', 'Posterior interosseous nerve of forearm{s}', 'Muscular branches of radial nerve{s}', 'Posterior antebrachial cutaneous nerve{s}', 'Dorsal digital branches of radial nerve{s}', 'Inferior lateral brachial cutaneous nerve{s}'], ['cord-posterior{s}'], {
  segments: 'C5–T1', origin: 'Posterior cord', termination: 'Superficial branch (dorsal hand) and posterior interosseous nerve', landmarks: 'Radial groove of the humerus; anterior to the lateral epicondyle; supinator.', distribution: 'Triceps, wrist and finger extensors; dorsoradial hand sensation.',
  clinical: 'Humeral-shaft or “Saturday night” compression causes wrist drop; triceps is usually spared with lesions at the radial groove.',
});
pair('median', 'median nerve', 'brachial', 'upper', ['Median nerve{s}', 'Anterior interosseous nerve of forearm{s}', 'Palmar branch of median nerve{s}', 'Common palmar digital branches of median nerve{s}', 'Proper palmar digital branches of median nerve{s}', 'Muscular branches of median nerve{s}', '(Communicating branch of median nerve with ulnar nerve){s}'], ['cord-lateral{s}', 'cord-medial{s}'], {
  segments: 'C5/6–T1', origin: 'Lateral and medial roots from the lateral and medial cords', termination: 'Palmar digital nerves', landmarks: 'With the brachial artery; between heads of pronator teres; carpal tunnel under the flexor retinaculum.', distribution: 'Most forearm flexors, thenar muscles, palmar thumb–radial half of ring finger.',
  clinical: 'Carpal tunnel spares the palm over the thenar eminence (palmar branch runs superficial to the retinaculum).',
});
pair('ulnar', 'ulnar nerve', 'brachial', 'upper', ['Ulnar nerve{s}', 'Deep branch of ulnar nerve{s}', 'Superficial branch of ulnar nerve{s}', 'Dorsal branch of ulnar nerve{s}', 'Palmar branch of ulnar nerve{s}', 'Common palmar digital branches of ulnar nerve{s}', 'Proper palmar digital branches of ulnar nerve{s}', 'Dorsal digital branches of ulnar nerve{s}', 'Muscular branches of ulnar nerve{s}'], ['cord-medial{s}'], {
  segments: 'C8–T1 (often C7)', origin: 'Medial cord', termination: 'Superficial and deep terminal branches', landmarks: 'Cubital tunnel behind the medial epicondyle; Guyon canal lateral to the pisiform.', distribution: 'Flexor carpi ulnaris, medial FDP, most hand intrinsics; little finger and ulnar half of ring.',
});
pair('suprascapular', 'suprascapular nerve', 'brachial', 'upper', ['Suprascapular nerve{s}'], ['trunk-upper{s}'], {
  segments: 'C5–C6', origin: 'Superior trunk', termination: 'Supraspinatus and infraspinatus', landmarks: 'Suprascapular notch, under the transverse scapular ligament.', distribution: 'Initiation of abduction and external rotation.',
});
pair('long-thoracic', 'long thoracic nerve', 'brachial', 'upper', ['Long thoracic nerve{s}'], ['bp-roots{s}'], {
  fiber: 'motor', segments: 'C5–C7', origin: 'Roots', termination: 'Serratus anterior', landmarks: 'Descends on the lateral chest wall.', distribution: 'Scapular protraction.', clinical: 'Injury causes medial scapular winging.',
});
pair('dorsal-scapular', 'dorsal scapular nerve', 'brachial', 'upper', ['Dorsal scapular nerve{s}'], ['bp-roots{s}'], {
  fiber: 'motor', segments: 'C5', origin: 'C5 root', termination: 'Rhomboids, levator scapulae', distribution: 'Scapular retraction.',
});
pair('posterior-cord-branches', 'subscapular and thoracodorsal nerves', 'brachial', 'upper', ['Superior subscapular nerve{s}', 'Inferior subscapular nerve{s}', 'Thoracodorsal nerve{s}'], ['cord-posterior{s}'], {
  fiber: 'motor', segments: 'C5–C8', origin: 'Posterior cord', termination: 'Subscapularis, teres major, latissimus dorsi', distribution: 'Internal rotation and arm extension.',
});
pair('pectoral-n', 'pectoral nerves', 'brachial', 'upper', ['Lateral pectoral nerve{s}', 'Medial pectoral nerve{s}'], ['cord-lateral{s}', 'cord-medial{s}'], {
  fiber: 'motor', segments: 'C5–T1', origin: 'Lateral and medial cords', termination: 'Pectoralis major and minor', distribution: 'Arm adduction.',
});
pair('medial-cutaneous', 'medial brachial and antebrachial cutaneous nerves', 'brachial', 'upper', ['Medial brachial cutaneous nerve{s}', 'Medial antebrachial cutaneous nerve{s}', 'Anterior branch of medial antebrachial cutaneous nerve{s}', 'Posterior branch of medial antebrachial cutaneous nerve{s}'], ['cord-medial{s}'], {
  fiber: 'sensory', segments: 'C8–T1', origin: 'Medial cord', termination: 'Medial arm and forearm skin', distribution: 'Medial upper limb sensation; spared in ulnar neuropathy at the elbow.',
});

/* ─────────── Lumbar plexus ─────────── */
const L: Record<string, Vec3> = { l1: [0.016, 1.106, -0.032], l2: [0.017, 1.076, -0.028], l3: [0.018, 1.045, -0.027], l4: [0.019, 1.015, -0.026], l5: [0.02, 0.986, -0.031], p1: [0.032, 1.095, -0.026], p2: [0.038, 1.065, -0.018], p3: [0.042, 1.03, -0.016], p4: [0.044, 0.995, -0.018] };
pair('lumbar-roots', 'lumbar plexus roots (T12, L1–L4)', 'lumbar', 'pelvis', [], ['cord'], {
  segments: '(T12) L1–L4', origin: 'Ventral rami L1–L4, often with a T12 contribution', termination: 'Branches emerging from psoas major', landmarks: 'Formed within the substance of psoas major.', distribution: 'Groin, anterior and medial thigh, medial leg.',
  clinical: 'Psoas haematoma or abscess can compress the plexus and present as hip flexion pain with femoral weakness.',
}, [[L.l1, L.p1, L.p2], [L.l2, L.p2, L.p3], [L.l3, L.p3, L.p4], [L.l4, L.p4, [0.05, 0.96, -0.012]], [[0.016, 1.143, -0.038], L.p1]]);
pair('iliohypogastric', 'iliohypogastric and ilioinguinal nerves', 'lumbar', 'pelvis', ['Iliohypogastric nerve{s}', 'Ilio-inguinal nerve{s}'], ['lumbar-roots{s}'], {
  segments: 'L1 (±T12)', origin: 'L1 root', termination: 'Suprapubic and groin skin', landmarks: 'Cross quadratus lumborum, then run above the iliac crest; ilioinguinal traverses the inguinal canal.', distribution: 'Lower abdominal wall, mons/scrotum, medial upper thigh.',
});
pair('genitofemoral', 'genitofemoral nerve', 'lumbar', 'pelvis', ['Genitofemoral nerve{s}', 'Genital branch of genitofemoral nerve{s}', 'Femoral branch of genitofemoral nerve{s}'], ['lumbar-roots{s}'], {
  segments: 'L1–L2', origin: 'L1–L2 roots', termination: 'Genital and femoral branches', landmarks: 'Pierces the anterior surface of psoas.', distribution: 'Cremaster (afferent/efferent limb of cremasteric reflex), upper anterior thigh.',
});
pair('lfcn', 'lateral femoral cutaneous nerve', 'lumbar', 'lower', ['Lateral femoral cutaneous nerve{s}'], ['lumbar-roots{s}'], {
  fiber: 'sensory', segments: 'L2–L3', origin: 'L2–L3 roots', termination: 'Anterolateral thigh skin', landmarks: 'Passes under the inguinal ligament near the anterior superior iliac spine.', distribution: 'Lateral thigh sensation only.',
  clinical: 'Meralgia paraesthetica: burning lateral thigh with normal strength and reflexes.',
});
pair('femoral', 'femoral nerve', 'lumbar', 'lower', ['Femoral nerve{s}', 'Anterior cutaneous branches of femoral nerve{s}'], ['lumbar-roots{s}'], {
  segments: 'L2–L4', origin: 'Posterior divisions of L2–L4', termination: 'Muscular, anterior cutaneous and saphenous branches', landmarks: 'Emerges lateral to psoas; passes under the inguinal ligament lateral to the femoral artery.', distribution: 'Iliacus, quadriceps, sartorius; anterior thigh.',
  clinical: 'Quadriceps weakness and reduced knee reflex with preserved adduction favours femoral nerve over L3–L4 root.',
});
pair('saphenous', 'saphenous nerve', 'lumbar', 'lower', ['Saphenous nerve{s}', 'Infrapatellar branch of saphenous nerve{s}', 'Medial crural cutaneous branches of saphenous nerve{s}'], ['femoral{s}'], {
  fiber: 'sensory', segments: 'L3–L4', origin: 'Femoral nerve', termination: 'Medial leg and foot', landmarks: 'Adductor canal; accompanies the great saphenous vein.', distribution: 'Medial leg to the medial malleolus.',
});
pair('obturator', 'obturator nerve', 'lumbar', 'pelvis', ['Obturator nerve{s}', 'Anterior branch of obturator nerve{s}', 'Posterior branch of obturator nerve{s}'], ['lumbar-roots{s}'], {
  segments: 'L2–L4', origin: 'Anterior divisions of L2–L4', termination: 'Medial thigh', landmarks: 'Emerges medial to psoas; passes through the obturator canal.', distribution: 'Hip adductors; small medial-thigh patch.',
});

/* ─────────── Sacral plexus ─────────── */
const S: Record<string, Vec3> = { s1: [0.019, 0.948, -0.056], s2: [0.018, 0.923, -0.062], s3: [0.017, 0.902, -0.066], s4: [0.015, 0.884, -0.07], hub: [0.044, 0.915, -0.044], notch: [0.054, 0.898, -0.046] };
pair('ls-trunk', 'lumbosacral trunk (L4–L5)', 'sacral', 'pelvis', [], ['cord'], {
  segments: 'L4–L5', origin: 'Part of L4 with all of L5', termination: 'Sacral plexus', landmarks: 'Crosses the ala of the sacrum medial to psoas.', distribution: 'Carries L4–L5 fibres to the gluteal and sciatic nerves.',
}, [[L.l4, [0.03, 0.99, -0.028], [0.038, 0.955, -0.036], S.hub], [L.l5, [0.032, 0.965, -0.036], [0.038, 0.955, -0.036]]]);
pair('sacral-roots', 'sacral plexus roots (S1–S4)', 'sacral', 'pelvis', [], ['cord'], {
  segments: 'S1–S4', origin: 'Ventral rami via the anterior sacral foramina', termination: 'Sacral plexus on piriformis', landmarks: 'Anterior surface of piriformis.', distribution: 'Posterior thigh, leg, foot, gluteal region and perineum.',
}, [[S.s1, [0.032, 0.93, -0.05], S.hub], [S.s2, [0.032, 0.912, -0.055], S.hub], [S.s3, [0.032, 0.9, -0.058], S.hub], [S.s4, [0.028, 0.884, -0.06], [0.032, 0.9, -0.058]]]);
pair('sciatic', 'sciatic nerve', 'sacral', 'lower', ['Sciatic nerve{s}'], ['ls-trunk{s}', 'sacral-roots{s}'], {
  segments: 'L4–S3', origin: 'Sacral plexus', termination: 'Divides into tibial and common fibular nerves, usually above the popliteal fossa', landmarks: 'Leaves the pelvis through the greater sciatic notch, usually below piriformis; deep to gluteus maximus.', distribution: 'Hamstrings and everything below the knee except the saphenous territory.',
});
pair('tibial', 'tibial nerve', 'sacral', 'lower', ['Tibial nerve{s}', 'Medial plantar nerve{s}', 'Lateral plantar nerve{s}', 'Medial sural cutaneous nerve{s}', 'Sural nerve{s}', 'Common plantar digital branches of medial plantar nerve{s}', 'Proper plantar digital branches of medial plantar nerve{s}', 'Common plantar digital branches of lateral plantar nerve{s}', 'Proper plantar digital branches of lateral plantar nerve{s}'], ['sciatic{s}'], {
  segments: 'L4–S3', origin: 'Sciatic nerve', termination: 'Medial and lateral plantar nerves', landmarks: 'Popliteal fossa; tarsal tunnel behind the medial malleolus.', distribution: 'Plantar flexors, foot inversion, sole sensation.',
});
pair('common-fibular', 'common fibular nerve', 'sacral', 'lower', ['Common fibular nerve{s}', 'Sural communicating branch of common fibular nerve{s}'], ['sciatic{s}'], {
  segments: 'L4–S2', origin: 'Sciatic nerve', termination: 'Superficial and deep fibular nerves', landmarks: 'Winds superficially around the neck of the fibula — the classic compression site.', distribution: 'Ankle dorsiflexion and eversion.',
});
pair('deep-fibular', 'deep fibular nerve', 'sacral', 'lower', ['Deep fibular nerve{s}', 'Muscular branches of deep fibular nerve{s}', 'Dorsal digital branches of deep fibular nerve{s}'], ['common-fibular{s}'], {
  segments: 'L4–S1', origin: 'Common fibular nerve', termination: 'First web space', distribution: 'Ankle and toe dorsiflexors; first dorsal web space.',
});
pair('superficial-fibular', 'superficial fibular nerve', 'sacral', 'lower', ['Superficial fibular nerve{s}', 'Medial dorsal cutaneous nerve of foot{s}', 'Intermediate dorsal cutaneous nerve of foot{s}', 'Dorsal digital branches of superficial fibular nerve{s}'], ['common-fibular{s}'], {
  segments: 'L4–S1', origin: 'Common fibular nerve', termination: 'Dorsum of foot', distribution: 'Fibularis longus and brevis (eversion); most dorsal foot skin.',
});
pair('sup-gluteal', 'superior gluteal nerve', 'sacral', 'pelvis', ['Superior gluteal nerve{s}'], ['ls-trunk{s}', 'sacral-roots{s}'], {
  fiber: 'motor', segments: 'L4–S1', origin: 'Sacral plexus', termination: 'Gluteus medius, minimus, tensor fasciae latae', landmarks: 'Greater sciatic notch ABOVE piriformis.', distribution: 'Hip abduction.', clinical: 'Injury produces a Trendelenburg gait.',
});
pair('inf-gluteal', 'inferior gluteal nerve', 'sacral', 'pelvis', [], ['sacral-roots{s}', 'ls-trunk{s}'], {
  fiber: 'motor', segments: 'L5–S2', origin: 'Sacral plexus', termination: 'Gluteus maximus', landmarks: 'Greater sciatic notch below piriformis.', distribution: 'Hip extension.',
}, [[S.hub, S.notch, [0.066, 0.875, -0.064], [0.085, 0.855, -0.072]]]);
pair('pudendal', 'pudendal nerve', 'sacral', 'pelvis', ['Pudendal nerve{s}'], ['sacral-roots{s}'], {
  segments: 'S2–S4', origin: 'Sacral plexus', termination: 'Perineum', landmarks: 'Exits the greater and re-enters through the lesser sciatic foramen around the ischial spine; pudendal canal.', distribution: 'External sphincters and perineal sensation.',
});
pair('pfcn', 'posterior femoral cutaneous nerve', 'sacral', 'lower', ['Posterior femoral cutaneous nerve{s}', 'Anterior root of posterior femoral cutaneous nerve{s}', 'Posterior root of posterior femoral cutaneous nerve{s}'], ['sacral-roots{s}'], {
  fiber: 'sensory', segments: 'S1–S3', origin: 'Sacral plexus', termination: 'Posterior thigh skin', distribution: 'Buttock and posterior thigh.',
});
pair('short-hip', 'nerves to piriformis and quadratus femoris', 'sacral', 'pelvis', ['Nerve to piriformis muscle{s}', 'Nerve to quadratus femoris muscle{s}'], ['sacral-roots{s}'], {
  fiber: 'motor', segments: 'L4–S2', origin: 'Sacral plexus', termination: 'Deep hip muscles', distribution: 'External hip rotators.',
});

/* ─────────── Autonomic ─────────── */
pair('sympathetic-trunk', 'sympathetic trunk and ganglia', 'autonomic', 'thorax', ['Sympathetic trunk{s}', 'Ganglia of sympathetic trunk{s}'], ['sympathetic-rami{s}'], {
  fiber: 'autonomic', system: 'sympathetic', segments: 'Preganglionic T1–L2', origin: 'Intermediolateral column (T1–L2) via white rami', termination: 'Postganglionic fibres to vessels, sweat glands and viscera', landmarks: 'Paravertebral chain from skull base to coccyx (the reference model shows C3 to T12 levels).', distribution: '“Fight or flight”: pupils, heart, bronchi, vessels, sweat.',
  clinical: 'Interruption of the cervical chain causes Horner syndrome: ptosis, miosis, anhidrosis.',
});
pair('sympathetic-rami', 'sympathetic rami and splanchnic fibres', 'autonomic', 'thorax', ['Sympathetic nerves{s}'], ['ventral-root{s}'], {
  fiber: 'autonomic', system: 'sympathetic', segments: 'T1–L2', origin: 'Spinal nerves', termination: 'Sympathetic chain and prevertebral ganglia', distribution: 'White rami (preganglionic in) and gray rami (postganglionic out).',
});
pair('pelvic-splanchnic', 'pelvic splanchnic nerves', 'autonomic', 'pelvis', [], ['sacral-roots{s}'], {
  fiber: 'autonomic', system: 'parasympathetic', segments: 'S2–S4', origin: 'Sacral ventral rami', termination: 'Terminal ganglia in pelvic organ walls', distribution: 'Bladder emptying, hindgut motility, erection.',
}, [[S.s2, [0.02, 0.9, -0.03], [0.022, 0.875, 0]], [S.s3, [0.02, 0.89, -0.035], [0.02, 0.9, -0.03]]]);

/* ─────────── Cranial nerves (linked from cranial.ts) ─────────── */
const cn = (base: string, name: string, meshes: string[], parent: string, fiber: Fiber, system: AutonomicSystem = 'somatic', schematic: Vec3[][] = []) =>
  pair(base, name, 'cranial', 'head', meshes, [parent], { fiber, system, origin: 'See cranial nerve detail', termination: 'See cranial nerve detail', distribution: 'See the Cranial nerves view for origin, foramen, branches, bedside test and lesions.' }, schematic);
cn('cn1', 'olfactory nerve (I)', ['Olfactory nerve (I){s}'], 'cortex', 'sensory');
cn('cn2', 'optic nerve (II)', ['Optic nerve (II){s}', 'Optic chiasm{s}', 'Optic tract{s}'], 'thalamus', 'sensory');
cn('cn3', 'oculomotor nerve (III)', ['Oculomotor nerve (III){s}'], 'midbrain', 'motor', 'parasympathetic');
cn('cn4', 'trochlear nerve (IV)', ['Trochlear nerve (IV){s}'], 'midbrain', 'motor');
cn('cn5', 'trigeminal nerve (V)', ['Trigeminal nerve (V){s}', 'Sensory root of trigeminal nerve{s}', 'Motor root of trigeminal nerve{s}'], 'pons', 'mixed');
pair('cn-v1', 'ophthalmic division (V1)', 'cranial', 'head', ['Ophthalmic nerve{s}'], ['cn5{s}'], { fiber: 'sensory', origin: 'Trigeminal ganglion', termination: 'Forehead, upper lid, cornea, dorsum of nose', landmarks: 'Superior orbital fissure.', distribution: 'Afferent limb of the corneal reflex.' });
pair('cn-v2', 'maxillary division (V2)', 'cranial', 'head', ['Maxillary nerve{s}', 'Meningeal branch of maxillary nerve{s}'], ['cn5{s}'], { fiber: 'sensory', origin: 'Trigeminal ganglion', termination: 'Cheek, upper lip, maxillary teeth', landmarks: 'Foramen rotundum, then infraorbital canal.', distribution: 'Midface sensation.' });
pair('cn-v3', 'mandibular division (V3)', 'cranial', 'head', ['Anterior division of mandibular nerve{s}', 'Posterior division of mandibular nerve{s}', 'Lingual nerve{s}', 'Inferior alveolar nerve{s}', 'Mental nerve{s}', 'Buccal nerve{s}', 'Nerve to mylohyoid muscle{s}'], ['cn5{s}'], { fiber: 'mixed', origin: 'Trigeminal ganglion + motor root', termination: 'Lingual, inferior alveolar/mental, buccal and muscular branches', landmarks: 'Foramen ovale.', distribution: 'Jaw skin and teeth, general sensation of anterior tongue, muscles of mastication.' });
cn('cn6', 'abducens nerve (VI)', ['Abducens nerve (VI){s}'], 'pons', 'motor');
cn('cn7', 'facial nerve (VII)', ['Facial nerve (VII){s}', 'Chorda tympani{s}'], 'pons', 'mixed', 'parasympathetic');
cn('cn8', 'vestibulocochlear nerve (VIII)', ['Vestibulocochlear nerve (VIII){s}', 'Cochlear nerve{s}', 'Vestibular nerve{s}'], 'pons', 'sensory');
cn('cn9', 'glossopharyngeal nerve (IX)', ['Glossopharyngeal nerve (IX){s}'], 'medulla', 'mixed', 'parasympathetic');
cn('cn10', 'vagus nerve (X)', ['Vagus nerve (X){s}'], 'medulla', 'mixed', 'parasympathetic', [[[0.022, 1.565, -0.017], [0.028, 1.53, -0.008], [0.028, 1.47, 0.008], [0.026, 1.42, 0.006], [0.03, 1.37, -0.006], [0.018, 1.29, -0.016], [0.012, 1.22, -0.008], [0.014, 1.17, 0.006]]]);
cn('cn11', 'accessory nerve (XI)', ['Accessory nerve (XI){s}'], 'medulla', 'motor');
cn('cn12', 'hypoglossal nerve (XII)', ['Hypoglossal nerve (XII){s}'], 'medulla', 'motor');

// The source model leaves the right-hand version of these two meshes without a side suffix.
const UNSUFFIXED = ['Cochlear nerve', 'Common plantar digital branches of medial plantar nerve'];
for (const s of list) if (s.side === 'r') s.meshes = s.meshes.map((m) => (UNSUFFIXED.some((u) => m === `${u}.r`) ? m.slice(0, -2) : m));

export const STRUCTURES: Structure[] = list;
export const STRUCTURE_BY_ID = new Map(STRUCTURES.map((s) => [s.id, s]));
export const STRUCTURE_BY_MESH = new Map<string, Structure>(STRUCTURES.flatMap((s) => s.meshes.map((m) => [m, s] as const)));

const CHILDREN = new Map<string, string[]>();
for (const s of STRUCTURES) for (const p of s.parents) CHILDREN.set(p, [...(CHILDREN.get(p) ?? []), s.id]);

function walk(id: string, next: (id: string) => string[]) {
  const out = new Set<string>();
  const queue = [...next(id)];
  while (queue.length) {
    const cur = queue.shift()!;
    if (out.has(cur) || cur === id) continue;
    out.add(cur);
    queue.push(...next(cur));
  }
  return out;
}

/** Ancestors up to (and excluding) the spinal cord and brain, so a tract stays on its own side. */
export const ancestorsOf = (id: string) => walk(id, (x) => (STRUCTURE_BY_ID.get(x)?.parents ?? []).filter((p) => STRUCTURE_BY_ID.get(p)?.division !== 'cns'));
export const descendantsOf = (id: string) => walk(id, (x) => CHILDREN.get(x) ?? []);

/** The continuous tract for a selection: proximal parents, the structure, and every distal branch. */
export function tractOf(id: string): Set<string> {
  const s = STRUCTURE_BY_ID.get(id);
  if (!s) return new Set();
  if (s.division === 'cns') return new Set([id]);
  return new Set([id, ...ancestorsOf(id), ...descendantsOf(id)]);
}

/** Root → trunk → … → target, following the first listed parent, for impulse animation. */
export function traceTo(id: string): string[] {
  const out: string[] = [];
  let cur: string | undefined = id;
  while (cur && STRUCTURE_BY_ID.has(cur) && !out.includes(cur)) {
    out.unshift(cur);
    const parent: string | undefined = STRUCTURE_BY_ID.get(cur)!.parents[0];
    cur = parent && STRUCTURE_BY_ID.get(parent)?.division !== 'cns' ? parent : undefined;
  }
  return out;
}

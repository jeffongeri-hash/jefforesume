/**
 * Flow-ordered registry of the vessels in the self-hosted BodyParts3D / Z-Anatomy reference model.
 * `toward` is the neighbour one step closer to the heart: the SOURCE of an artery, the DRAINAGE TARGET of a vein.
 * `meshes` are exact glTF node names.
 */
export type VesselKind = 'artery' | 'vein' | 'chamber';
export type Circuit = 'systemic' | 'pulmonary' | 'portal' | 'coronary';
export type BodyRegion = 'head' | 'thorax' | 'abdomen' | 'pelvis' | 'upper' | 'lower';
export type Side = 'l' | 'r' | 'mid';

export type Vessel = {
  id: string;
  name: string;
  meshes: string[];
  kind: VesselKind;
  circuit: Circuit;
  region: BodyRegion;
  side: Side;
  toward: string | null;
  /** Additional connections (anastomoses, second source). */
  also: string[];
  depth?: 'superficial' | 'deep';
  note?: string;
  supplies?: string;
  landmark?: string;
};

type Opts = Partial<Pick<Vessel, 'also' | 'depth' | 'note' | 'supplies' | 'landmark' | 'circuit'>>;

const list: Vessel[] = [];
const SIDE_NAME = { l: 'Left', r: 'Right' } as const;

function add(id: string, name: string, meshes: string | string[], kind: VesselKind, region: BodyRegion, toward: string | null, opts: Opts = {}, side: Side = 'mid') {
  list.push({ id, name, meshes: Array.isArray(meshes) ? meshes : [meshes], kind, region, side, toward, also: opts.also ?? [], circuit: opts.circuit ?? 'systemic', depth: opts.depth, note: opts.note, supplies: opts.supplies, landmark: opts.landmark });
}

/** Paired vessel: `{s}` in mesh names and ids expands to .l / .r. */
function pair(id: string, name: string, meshes: string | string[], kind: VesselKind, region: BodyRegion, toward: string | null, opts: Opts | ((s: 'l' | 'r') => Opts) = {}) {
  for (const s of ['l', 'r'] as const) {
    const o = typeof opts === 'function' ? opts(s) : opts;
    const expand = (v: string) => v.replace('{s}', `.${s}`);
    add(`${id}.${s}`, `${SIDE_NAME[s]} ${name}`, (Array.isArray(meshes) ? meshes : [meshes]).map(expand), kind, region, toward && expand(toward), { ...o, also: o.also?.map(expand) }, s);
  }
}

const A = 'artery', V = 'vein';

/* ─────────── Heart ─────────── */
add('lv', 'Left ventricle', 'Left ventricle', 'chamber', 'thorax', null, { note: 'Ejects oxygen-rich blood through the aortic valve into the systemic circulation.' });
add('rv', 'Right ventricle', 'Right ventricle', 'chamber', 'thorax', null, { circuit: 'pulmonary', note: 'Ejects systemic venous blood through the pulmonary valve into the low-pressure pulmonary circulation.' });
add('la', 'Left atrium', 'Left atrium', 'chamber', 'thorax', null, { circuit: 'pulmonary', note: 'Receives oxygenated blood from the pulmonary veins; passes it through the mitral valve to the left ventricle.' });
add('ra', 'Right atrium', 'Right atrium', 'chamber', 'thorax', null, { note: 'Receives the superior and inferior venae cavae and the coronary sinus; passes blood through the tricuspid valve.' });
add('aortic-valve', 'Aortic valve', ['Left coronary leaflet', 'Right coronary leaflet', 'Non-coronary leaflet'], 'artery', 'thorax', 'lv', { note: 'Three semilunar cusps. The coronary ostia arise in the sinuses above the left and right cusps.' });

/* ─────────── Aorta and coronaries ─────────── */
add('asc-aorta', 'Ascending aorta', 'Ascending aorta', A, 'thorax', 'aortic-valve', { supplies: 'Coronary arteries, then the arch.' });
add('rca', 'Right coronary artery', 'Right coronary artery', A, 'thorax', 'asc-aorta', { circuit: 'coronary', supplies: 'Right ventricle and, commonly, the SA node, AV node and inferior wall (dominance varies).', landmark: 'Right atrioventricular groove.' });
add('rca-ilb', 'Right inferolateral branch of RCA', 'Right inferolateral branch of right coronary artery', A, 'thorax', 'rca', { circuit: 'coronary', supplies: 'Inferolateral wall branches.' });
add('lmca', 'Left main coronary artery', 'Left coronary artery', A, 'thorax', 'asc-aorta', { circuit: 'coronary', supplies: 'Divides into the LAD and left circumflex.' });
add('lad', 'Anterior interventricular artery (LAD)', ['Anterior interventricular artery', 'Septal branches of anterior interventricular artery'], A, 'thorax', 'lmca', { circuit: 'coronary', supplies: 'Anterior left ventricle, apex and anterior two-thirds of the septum.', landmark: 'Anterior interventricular groove.' });
add('lcx', 'Left circumflex artery', 'Circumflex artery of heart', A, 'thorax', 'lmca', { circuit: 'coronary', supplies: 'Left atrium and lateral/posterior left ventricle.', landmark: 'Left atrioventricular groove.' });
add('arch', 'Aortic arch', 'Aortic arch', A, 'thorax', 'asc-aorta', { note: 'Usual pattern: brachiocephalic trunk, left common carotid, left subclavian. Arch variants are common.' });
add('thoracic-aorta', 'Descending thoracic aorta', 'Thoracic aorta', A, 'thorax', 'arch', { supplies: 'Posterior intercostal, subcostal and visceral thoracic branches.' });
add('abdominal-aorta', 'Abdominal aorta', 'Abdominal aorta', A, 'abdomen', 'thoracic-aorta', { note: 'Begins at the aortic hiatus (about T12) and bifurcates near L4.', landmark: 'Anterior to the lumbar vertebrae, left of the IVC.' });
pair('intercostal-a', 'posterior intercostal arteries', ['Posterior intercostal arteries{s}', 'First posterior intercostal artery{s}', 'Second posterior intercostal artery{s}'], A, 'thorax', 'thoracic-aorta', { supplies: 'Intercostal spaces and chest wall; upper two usually arise from the costocervical trunk.' });
pair('subcostal-a', 'subcostal artery', 'Subcostal artery{s}', A, 'abdomen', 'thoracic-aorta');
add('phrenic-a', 'Phrenic arteries', ['Inferior phrenic artery', 'Superior phrenic arteries'], A, 'abdomen', 'abdominal-aorta', { supplies: 'Diaphragm.' });
pair('lumbar-a', 'lumbar arteries', 'Lumbar arteries{s}', A, 'abdomen', 'abdominal-aorta');
add('median-sacral-a', 'Median sacral artery', 'Median sacral artery', A, 'pelvis', 'abdominal-aorta');

/* ─────────── Arch branches, head and neck ─────────── */
add('brachiocephalic-trunk', 'Brachiocephalic trunk', 'Brachiocephalic trunk', A, 'thorax', 'arch', { supplies: 'Right subclavian and right common carotid arteries. There is no left-sided equivalent.' });
add('cca.r', 'Right common carotid artery', 'Right common carotid artery', A, 'head', 'brachiocephalic-trunk', { landmark: 'Carotid sheath, medial to the internal jugular vein; bifurcates near the upper thyroid cartilage.' }, 'r');
add('cca.l', 'Left common carotid artery', 'Left common carotid artery', A, 'head', 'arch', { landmark: 'Carotid sheath, medial to the internal jugular vein.' }, 'l');
add('subclavian-a.r', 'Right subclavian artery', 'Right subclavian artery', A, 'thorax', 'brachiocephalic-trunk', { landmark: 'Passes between anterior and middle scalene over the first rib.' }, 'r');
add('subclavian-a.l', 'Left subclavian artery', 'Left subclavian artery', A, 'thorax', 'arch', { landmark: 'Passes between anterior and middle scalene over the first rib.' }, 'l');
pair('ica', 'internal carotid artery', 'Internal carotid artery{s}', A, 'head', 'cca{s}', { supplies: 'Eye and anterior cerebral circulation; no branches in the neck.' });
pair('eca', 'external carotid artery', 'External carotid artery{s}', A, 'head', 'cca{s}', { supplies: 'Face, scalp, jaws and neck structures.' });
pair('facial-a', 'facial artery', ['Facial artery{s}', 'Angular artery{s}', 'Superior labial artery{s}', 'Inferior labial artery{s}', 'Submental artery{s}'], A, 'head', 'eca{s}', { landmark: 'Crosses the mandible at the anterior edge of masseter.' });
pair('maxillary-a', 'maxillary artery', ['Maxillary artery{s}', 'Inferior alveolar artery{s}', 'Middle meningeal artery{s}', 'Infra-orbital artery{s}', 'Descending palatine artery{s}', 'Buccal artery{s}'], A, 'head', 'eca{s}', { supplies: 'Deep face, teeth, nasal cavity and dura (middle meningeal).' });
pair('temporal-a', 'superficial temporal artery', ['Superficial temporal artery{s}', 'Transverse facial artery{s}', 'Frontal branch of superficial temporal artery{s}'], A, 'head', 'eca{s}', { landmark: 'Palpable just anterior to the ear.' });
pair('occipital-a', 'occipital artery', 'Occipital artery{s}', A, 'head', 'eca{s}');
pair('asc-pharyngeal-a', 'ascending pharyngeal artery', 'Ascending pharyngeal artery{s}', A, 'head', 'eca{s}');
pair('ophthalmic-a', 'ophthalmic artery', ['Ophthalmic artery{s}', 'Central retinal artery{s}', 'Lacrimal artery{s}', 'Supra-orbital artery{s}', 'Supratrochlear artery{s}'], A, 'head', 'ica{s}', { supplies: 'Orbit and retina.' });

/* Circle of Willis and posterior circulation */
pair('vertebral-a', 'vertebral artery', 'Vertebral artery{s}', A, 'head', 'subclavian-a{s}', { landmark: 'Ascends through cervical transverse foramina (usually from C6) and the foramen magnum.' });
add('basilar-a', 'Basilar artery', ['Basilar artery', 'Medial pontine branches of basilar artery.l', 'Medial pontine branches of basilar artery.r', 'Lateral pontine branches of basilar artery.l', 'Lateral pontine branches of basilar artery.r'], A, 'head', 'vertebral-a.l', { also: ['vertebral-a.r'], supplies: 'Pons; formed by the two vertebral arteries.' });
pair('pica', 'posterior inferior cerebellar artery', 'Posterior inferior cerebellar artery{s}', A, 'head', 'vertebral-a{s}');
pair('aica', 'anterior inferior cerebellar artery', 'Anterior inferior cerebellar artery{s}', A, 'head', 'basilar-a');
pair('sca', 'superior cerebellar artery', 'Superior cerebellar artery{s}', A, 'head', 'basilar-a');
pair('pca', 'posterior cerebral artery', ['Posterior cerebral artery{s}', 'Parieto-occipital artery{s}', 'Lateral occipital artery{s}', 'Medial occipital artery{s}'], A, 'head', 'basilar-a', (s) => ({ also: [`pcom.${s}`], supplies: 'Occipital and inferomedial temporal lobes.', note: 'Component of the circle of Willis.' }));
pair('pcom', 'posterior communicating artery', 'Posterior communicating artery{s}', A, 'head', 'ica{s}', (s) => ({ also: [`pca.${s}`], note: 'Links the internal carotid to the posterior cerebral artery (circle of Willis). Often hypoplastic.' }));
pair('mca', 'middle cerebral artery', ['Middle cerebral artery (M1-segment){s}', 'Temporal branches of middle cerebral artery{s}', 'Parietal branches of middle cerebral artery{s}', 'Artery of central sulcus{s}', 'Artery of precentral sulcus{s}'], A, 'head', 'ica{s}', { supplies: 'Lateral cerebral hemisphere and, via lenticulostriates, deep structures. Not part of the circle of Willis itself.' });
pair('aca', 'anterior cerebral artery', ['Anterior cerebral artery{s}', 'Pericallosal artery{s}', 'Callosomarginal artery{s}'], A, 'head', 'ica{s}', { also: ['acom'], supplies: 'Medial frontal and parietal lobes (leg area).', note: 'Component of the circle of Willis.' });
add('acom', 'Anterior communicating artery', 'Anterior communicating artery', A, 'head', 'aca.l', { also: ['aca.r'], note: 'Joins the two anterior cerebral arteries; a common aneurysm site.' });

// The source model names these two segments differently on each side.
list.find((v) => v.id === 'mca.l')!.meshes.push('Middle cerebral artery (M3 segment).l', 'Insular branches of middle cerebral artery (M2-segment).l');
list.find((v) => v.id === 'mca.r')!.meshes.push('Middle cerebral artery (M3-segment).r', 'Insular branches of middle cerebral artery (M2).r');

/* ─────────── Upper limb arteries ─────────── */
pair('thyrocervical', 'thyrocervical trunk', ['Thyrocervical trunk{s}', 'Inferior thyroid artery{s}', 'Suprascapular artery{s}', 'Transverse cervical artery{s}'], A, 'head', 'subclavian-a{s}');
pair('costocervical', 'costocervical trunk', ['Costocervical trunk{s}', 'Deep cervical artery{s}', 'Supreme intercostal artery{s}'], A, 'thorax', 'subclavian-a{s}');
pair('internal-thoracic-a', 'internal thoracic artery', ['Internal thoracic artery{s}', 'Superior epigastric artery{s}', 'Musculophrenic artery{s}'], A, 'thorax', 'subclavian-a{s}');
pair('axillary-a', 'axillary artery', 'Axillary artery{s}', A, 'upper', 'subclavian-a{s}', { landmark: 'Continuation of the subclavian at the lateral border of the first rib; surrounded by the brachial plexus cords.' });
pair('thoracic-branches', 'axillary branches', ['Thoraco-acromial artery{s}', 'Lateral thoracic artery{s}', 'Subscapular artery{s}', 'Thoracodorsal artery{s}', 'Circumflex scapular artery{s}', 'Anterior circumflex humeral artery{s}', 'Posterior circumflex humeral artery{s}', 'Pectoral branches of thoraco-acromial artery{s}'], A, 'upper', 'axillary-a{s}', { supplies: 'Chest wall, shoulder girdle and humeral head.' });
pair('brachial-a', 'brachial artery', 'Brachial artery{s}', A, 'upper', 'axillary-a{s}', { landmark: 'Medial arm with the median nerve; pulse medial to the biceps tendon at the elbow.' });
pair('deep-brachial-a', 'deep brachial artery', ['Deep brachial artery{s}', 'Radial collateral artery{s}', 'Middle collateral artery{s}'], A, 'upper', 'brachial-a{s}', { landmark: 'Runs with the radial nerve in the radial groove.' });
pair('ulnar-collateral-a', 'ulnar collateral arteries', ['Superior ulnar collateral artery{s}', 'Inferior ulnar collateral artery{s}'], A, 'upper', 'brachial-a{s}');
pair('radial-a', 'radial artery', 'Radial artery{s}', A, 'upper', 'brachial-a{s}', { landmark: 'Lateral forearm; pulse at the distal radius lateral to flexor carpi radialis.' });
pair('ulnar-a', 'ulnar artery', ['Ulnar artery{s}', '(Ulnar recurrent artery){s}'], A, 'upper', 'brachial-a{s}', { landmark: 'Medial forearm; crosses the wrist lateral to pisiform, superficial to the flexor retinaculum.' });
pair('interosseous-a', 'interosseous arteries', ['Common interosseous artery{s}', 'Posterior interosseous artery{s}', 'Recurrent interosseous artery{s}'], A, 'upper', 'ulnar-a{s}');
pair('deep-palmar-arch', 'deep palmar arch', ['Deep palmar arch{s}', 'Palmar metacarpal arteries{s}'], A, 'upper', 'radial-a{s}', (s) => ({ also: [`ulnar-a.${s}`], note: 'Mainly radial artery, completed by the deep ulnar branch.' }));
pair('superficial-palmar-arch', 'superficial palmar arch', ['Superficial palmar arch{s}', 'Common palmar digital arteries{s}', 'Proper palmar digital arteries{s}'], A, 'upper', 'ulnar-a{s}', (s) => ({ also: [`radial-a.${s}`], note: 'Mainly ulnar artery; completeness of the arches varies.' }));
pair('dorsal-hand-a', 'dorsal carpal and digital arteries', ['Dorsal carpal anastomosis{s}', 'Dorsal metacarpal arteries{s}', 'Dorsal digital arteries of hand{s}'], A, 'upper', 'radial-a{s}');

/* ─────────── Abdomen and pelvis arteries ─────────── */
add('celiac', 'Celiac trunk', 'Coeliac trunk', A, 'abdomen', 'abdominal-aorta', { supplies: 'Foregut: left gastric, splenic and common hepatic arteries.' });
add('left-gastric-a', 'Left gastric artery', 'Left gastric artery', A, 'abdomen', 'celiac', { supplies: 'Lesser curvature of stomach and distal esophagus.' });
add('splenic-a', 'Splenic artery', 'Splenic artery', A, 'abdomen', 'celiac', { supplies: 'Spleen, pancreas and part of the stomach.' });
add('common-hepatic-a', 'Common hepatic artery', 'Common hepatic artery', A, 'abdomen', 'celiac');
add('proper-hepatic-a', 'Proper hepatic artery', 'Proper hepatic artery', A, 'abdomen', 'common-hepatic-a', { supplies: 'Liver (with the portal vein) and gallbladder.' });
add('gastroduodenal-a', 'Gastroduodenal artery', ['Gastroduodenal artery', 'Anterior inferior pancreaticoduodenal artery'], A, 'abdomen', 'common-hepatic-a');
add('sma', 'Superior mesenteric artery', ['Superior mesenteric artery', 'Inferior pancreaticoduodenal artery'], A, 'abdomen', 'abdominal-aorta', { supplies: 'Midgut: distal duodenum to the proximal two-thirds of the transverse colon.' });
add('ileocolic-a', 'Ileocolic artery and branches', ['Ileocolic artery', 'Ileal branch of ileocolic artery', 'Colic branch of ileocolic artery', 'Appendicular artery'], A, 'abdomen', 'sma', { supplies: 'Terminal ileum, cecum and appendix.' });
add('right-middle-colic-a', 'Right and middle colic arteries', ['Right colic artery', 'Middle colic artery', 'Marginal artery'], A, 'abdomen', 'sma', { supplies: 'Ascending and transverse colon.' });
add('ima', 'Inferior mesenteric artery', ['Inferior mesenteric artery', 'Left colic artery', 'Ascending branch of left colic artery', 'Descending branch of left colic artery', 'Sigmoid arteries', 'Superior anorectal artery'], A, 'abdomen', 'abdominal-aorta', { supplies: 'Hindgut: distal transverse colon to upper rectum.' });
add('renal-a.l', 'Left renal artery', ['Left renal artery', 'Anterior branch of renal artery.l', 'Posterior branch of renal artery.l', 'Inferior suprarenal artery.l'], A, 'abdomen', 'abdominal-aorta', { supplies: 'Left kidney.' }, 'l');
add('renal-a.r', 'Right renal artery', ['Right renal artery', 'Anterior branch of renal artery.r', 'Posterior branch of renal artery.r', 'Inferior suprarenal artery.r'], A, 'abdomen', 'abdominal-aorta', { supplies: 'Right kidney; passes behind the IVC.' }, 'r');
add('intrarenal-a.l', 'Left intrarenal arteries', 'Intrarenal arteries of left kidney', A, 'abdomen', 'renal-a.l', { supplies: 'Segmental → interlobar → arcuate branches to glomeruli.' }, 'l');
add('intrarenal-a.r', 'Right intrarenal arteries', 'Intrarenal arteries of right kidney', A, 'abdomen', 'renal-a.r', {}, 'r');
add('gonadal-a.l', 'Left testicular (gonadal) artery', 'Left testicular artery', A, 'abdomen', 'abdominal-aorta', { note: 'The reference model is male; ovarian arteries have the same aortic origin.' }, 'l');
add('gonadal-a.r', 'Right testicular (gonadal) artery', 'Right testicular artery.r', A, 'abdomen', 'abdominal-aorta', {}, 'r');
pair('common-iliac-a', 'common iliac artery', 'Common iliac artery{s}', A, 'pelvis', 'abdominal-aorta');
pair('internal-iliac-a', 'internal iliac artery', ['Internal iliac artery{s}', 'Anterior division of internal iliac artery{s}', 'Posterior division of internal iliac artery{s}'], A, 'pelvis', 'common-iliac-a{s}', { supplies: 'Pelvic viscera, gluteal region and perineum.' });
pair('gluteal-a', 'gluteal and obturator arteries', ['Superior gluteal artery{s}', 'Inferior gluteal artery{s}', 'Obturator artery{s}', 'Internal pudendal artery{s}', 'Iliolumbar artery{s}'], A, 'pelvis', 'internal-iliac-a{s}', { supplies: 'Buttock, medial thigh and perineum.' });
pair('external-iliac-a', 'external iliac artery', ['External iliac artery{s}', 'Inferior epigastric artery{s}'], A, 'pelvis', 'common-iliac-a{s}', { landmark: 'Becomes the femoral artery under the inguinal ligament.' });

/* ─────────── Lower limb arteries ─────────── */
pair('femoral-a', 'femoral artery', 'Femoral artery{s}', A, 'lower', 'external-iliac-a{s}', { landmark: 'Mid-inguinal point; lateral to the femoral vein (nerve–artery–vein from lateral to medial).' });
pair('deep-femoral-a', 'deep femoral artery', ['Deep femoral artery{s}', 'Lateral circumflex femoral artery{s}', 'Medial circumflex femoral artery{s}', 'Perforating femoral arteries{s}'], A, 'lower', 'femoral-a{s}', { supplies: 'Thigh muscles and femoral head.' });
pair('popliteal-a', 'popliteal artery', ['Popliteal artery{s}', 'Superior lateral genicular artery{s}', 'Superior medial genicular artery{s}', 'Inferior lateral genicular artery{s}', 'Inferior medial genicular artery{s}', 'Middle genicular artery{s}'], A, 'lower', 'femoral-a{s}', { landmark: 'Deepest structure of the popliteal neurovascular bundle, behind the knee.' });
pair('anterior-tibial-a', 'anterior tibial artery', 'Anterior tibial artery{s}', A, 'lower', 'popliteal-a{s}', { supplies: 'Anterior compartment of the leg.' });
pair('dorsalis-pedis', 'dorsalis pedis artery', ['Dorsalis pedis artery{s}', 'Lateral tarsal artery{s}', 'Dorsal metatarsal arteries{s}', 'Dorsal digital arteries of foot{s}', 'Deep plantar artery{s}'], A, 'lower', 'anterior-tibial-a{s}', { landmark: 'Dorsum of foot lateral to extensor hallucis longus tendon (absent in some people).' });
pair('posterior-tibial-a', 'posterior tibial artery', ['Posterior tibial artery{s}', 'Calcaneal branches of posterior tibial artery{s}'], A, 'lower', 'popliteal-a{s}', { landmark: 'Behind the medial malleolus.' });
pair('fibular-a', 'fibular (peroneal) artery', ['Fibular artery{s}', 'Calcaneal branches of fibular artery{s}'], A, 'lower', 'posterior-tibial-a{s}', { supplies: 'Lateral and posterior compartments.' });
pair('plantar-a', 'plantar arteries and arch', ['Medial plantar artery{s}', 'Lateral plantar artery{s}', 'Superficial branch of medial plantar artery{s}', 'Plantar arch{s}', 'Plantar metatarsal arteries{s}', 'Common plantar digital arteries{s}', 'Proper plantar digital arteries{s}'], A, 'lower', 'posterior-tibial-a{s}', { supplies: 'Sole and toes.' });

/* ─────────── Superior vena cava territory ─────────── */
add('svc', 'Superior vena cava', 'Superior vena cava', V, 'thorax', 'ra');
add('bcv.l', 'Left brachiocephalic vein', 'Left brachiocephalic vein', V, 'thorax', 'svc', { note: 'Longer than the right; crosses the midline anterior to the arch branches.' }, 'l');
add('bcv.r', 'Right brachiocephalic vein', 'Right brachiocephalic vein', V, 'thorax', 'svc', {}, 'r');
pair('ijv', 'internal jugular vein', 'Internal jugular vein{s}', V, 'head', 'bcv{s}', { depth: 'deep', landmark: 'Lateral (often anterolateral) to the carotid artery in the carotid sheath; position varies with head rotation.' });
pair('ejv', 'external jugular vein', ['External jugular vein{s}', 'Posterior auricular vein{s}', 'Posterior division of retromandibular vein{s}', 'Anterior jugular vein{s}'], V, 'head', 'subclavian-v{s}', { depth: 'superficial', landmark: 'Crosses superficial to sternocleidomastoid.' });
pair('facial-v', 'facial and retromandibular veins', ['Facial vein{s}', 'Angular vein{s}', 'Common facial vein{s}', 'Retromandibular vein{s}', 'Anterior division of retromandibular vein{s}', 'Superficial temporal veins{s}', 'Maxillary veins{s}', 'Superior labial vein{s}', 'Submental vein{s}'], V, 'head', 'ijv{s}');
add('sss', 'Superior and inferior sagittal sinuses', ['Superior sagittal sinus', 'Inferior sagittal sinus', 'Straight sinus', 'Occipital sinus'], V, 'head', 'transverse-sinus.r', { also: ['transverse-sinus.l'], note: 'Dural venous sinuses: endothelium-lined channels between dural layers, without valves or muscle.' });
pair('transverse-sinus', 'transverse and sigmoid sinuses', ['Transverse sinus{s}', 'Sigmoid sinus{s}', 'Superior petrosal sinus{s}', 'Inferior petrosal sinus{s}'], V, 'head', 'ijv{s}', { note: 'Sigmoid sinus exits the jugular foramen as the internal jugular vein.' });
pair('cavernous', 'cavernous sinus and ophthalmic veins', ['Cavernous sinus{s}', 'Superior ophthalmic vein{s}', 'Inferior ophthalmic vein{s}'], V, 'head', 'transverse-sinus{s}', { note: 'Connects facial and orbital veins with the intracranial sinuses.' });
pair('vertebral-v', 'vertebral vein', 'Vertebral vein{s}', V, 'head', 'bcv{s}');
pair('thyroid-v', 'superior thyroid and lingual veins', ['Superior thyroid vein{s}', 'Lingual vein{s}'], V, 'head', 'ijv{s}');
pair('subclavian-v', 'subclavian vein', 'Left subclavian vein', V, 'thorax', 'bcv{s}');
list.filter((v) => v.id.startsWith('subclavian-v')).forEach((v) => {
  v.meshes = [`${v.side === 'l' ? 'Left' : 'Right'} subclavian vein`];
  v.depth = 'deep';
  v.landmark = 'Anterior to anterior scalene, behind the clavicle; joins the IJ to form the brachiocephalic vein.';
});
pair('axillary-v', 'axillary vein', ['Axillary vein{s}', 'Lateral thoracic vein{s}', 'Subscapular vein{s}', 'Thoracodorsal vein{s}', 'Circumflex scapular vein{s}', 'Anterior circumflex humeral vein{s}', 'Posterior circumflex humeral vein{s}'], V, 'upper', 'subclavian-v{s}', { depth: 'deep' });
pair('brachial-v', 'brachial veins', 'Brachial veins{s}', V, 'upper', 'axillary-v{s}', { depth: 'deep', landmark: 'Usually paired venae comitantes beside the brachial artery.' });
pair('basilic-v', 'basilic vein', 'Basilic vein{s}', V, 'upper', 'axillary-v{s}', (s) => ({ depth: 'superficial', also: [`brachial-v.${s}`], landmark: 'Medial arm; pierces deep fascia mid-arm to join the deep system.' }));
pair('cephalic-v', 'cephalic vein', 'Cephalic vein{s}', V, 'upper', 'axillary-v{s}', { depth: 'superficial', landmark: 'Lateral forearm and arm; deltopectoral groove.' });
pair('median-cubital-v', 'median cubital vein', 'Median cubital vein{s}', V, 'upper', 'basilic-v{s}', (s) => ({ depth: 'superficial', also: [`cephalic-v.${s}`], landmark: 'Anterior elbow; joins cephalic to basilic. Pattern is highly variable.' }));
pair('median-antebrachial-v', 'median antebrachial vein', 'Median antebrachial vein{s}', V, 'upper', 'median-cubital-v{s}', { depth: 'superficial' });
pair('radial-v', 'radial veins', 'Radial veins{s}', V, 'upper', 'brachial-v{s}', { depth: 'deep' });
pair('ulnar-v', 'ulnar veins', 'Ulnar veins{s}', V, 'upper', 'brachial-v{s}', { depth: 'deep' });
pair('deep-palmar-v', 'deep venous palmar arch', ['Deep venous palmar arch{s}'], V, 'upper', 'radial-v{s}', { depth: 'deep' });
pair('superficial-hand-v', 'hand venous network', ['Dorsal venous network of hand{s}', 'Superficial venous palmar arch{s}', 'Dorsal digital veins of hand{s}', 'Palmar digital veins{s}'], V, 'upper', 'cephalic-v{s}', (s) => ({ depth: 'superficial', also: [`basilic-v.${s}`] }));

/* Azygos and thoracic wall */
add('azygos', 'Azygos vein', 'Azygos vein', V, 'thorax', 'svc', { note: 'Collects the right posterior intercostals and hemiazygos system; arches over the right lung root into the SVC.' }, 'r');
add('hemiazygos', 'Hemiazygos vein', 'Hemi-azygos vein', V, 'thorax', 'azygos', { note: 'Lower left counterpart; crosses the vertebral column to the azygos. Highly variable.' }, 'l');
add('accessory-hemiazygos', 'Accessory hemiazygos vein', 'Accessory hemi-azygos vein', V, 'thorax', 'azygos', {}, 'l');
add('ascending-lumbar-v.r', 'Right ascending lumbar vein', ['Right ascending lumbar vein', 'Right subcostal vein'], V, 'abdomen', 'azygos', {}, 'r');
add('ascending-lumbar-v.l', 'Left ascending lumbar vein', ['Left ascending lumbar vein', 'Left subcostal vein'], V, 'abdomen', 'hemiazygos', {}, 'l');
add('superior-intercostal-v.l', 'Left superior intercostal vein', 'Left superior intercostal vein', V, 'thorax', 'bcv.l', {}, 'l');
add('superior-intercostal-v.r', 'Right superior intercostal vein', 'Right superior intercostal vein', V, 'thorax', 'azygos', {}, 'r');
pair('internal-thoracic-v', 'internal thoracic veins', ['Internal thoracic veins{s}', 'Superior epigastric veins{s}', 'Musculophrenic veins{s}'], V, 'thorax', 'bcv{s}');

/* Coronary venous return */
add('coronary-sinus', 'Coronary sinus', 'Coronary sinus', V, 'thorax', 'ra', { circuit: 'coronary', note: 'Main venous drainage of the heart; opens directly into the right atrium.' });
add('great-cardiac-v', 'Great cardiac vein', 'Great cardiac vein', V, 'thorax', 'coronary-sinus', { circuit: 'coronary' });
add('middle-cardiac-v', 'Middle cardiac and LV veins', ['Middle cardiac vein', 'Inferior vein of left ventricle', 'Inferior vein of left ventricle (//Posterior \'\')'], V, 'thorax', 'coronary-sinus', { circuit: 'coronary' });

/* ─────────── Inferior vena cava territory ─────────── */
add('ivc-thoracic', 'Inferior vena cava (thoracic)', 'Inferior vena cava (thoracic part)', V, 'thorax', 'ra');
add('ivc', 'Inferior vena cava (abdominal)', 'Inferior vena cava (abdominal part)', V, 'abdomen', 'ivc-thoracic', { landmark: 'Right of the aorta; formed by the common iliac veins at about L5.' });
add('hepatic-v', 'Hepatic veins', 'Hepatic veins', V, 'abdomen', 'ivc-thoracic', { note: 'Drain liver sinusoids, which receive both portal venous and hepatic arterial blood.' });
add('renal-v.l', 'Left renal vein', 'Left renal vein', V, 'abdomen', 'ivc', { note: 'Crosses anterior to the aorta (below the SMA); receives the left gonadal and suprarenal veins.' }, 'l');
add('renal-v.r', 'Right renal vein', 'Right renal vein', V, 'abdomen', 'ivc', {}, 'r');
add('intrarenal-v.l', 'Left intrarenal veins', 'Intrarenal veins of left kidney', V, 'abdomen', 'renal-v.l', {}, 'l');
add('intrarenal-v.r', 'Right intrarenal veins', 'Intrarenal veins of right kidney', V, 'abdomen', 'renal-v.r', {}, 'r');
add('gonadal-v.l', 'Left testicular (gonadal) vein', 'Left testicular vein', V, 'abdomen', 'renal-v.l', { note: 'Drains into the LEFT RENAL vein (the ovarian vein does the same on the left).' }, 'l');
add('gonadal-v.r', 'Right testicular (gonadal) vein', 'Right testicular vein', V, 'abdomen', 'ivc', { note: 'Drains directly into the IVC.' }, 'r');
pair('lumbar-v', 'lumbar veins', 'Lumbar veins{s}', V, 'abdomen', 'ivc');
pair('common-iliac-v', 'common iliac vein', 'Common iliac vein{s}', V, 'pelvis', 'ivc', (s) => ({ note: s === 'l' ? 'Passes behind the right common iliac artery, a compression site (May–Thurner anatomy).' : undefined }));
pair('external-iliac-v', 'external iliac vein', ['External iliac vein{s}', 'Inferior epigastric vein{s}'], V, 'pelvis', 'common-iliac-v{s}', { depth: 'deep' });
pair('internal-iliac-v', 'internal iliac vein', ['Internal iliac vein{s}', 'Superior gluteal veins{s}', 'Inferior gluteal veins{s}', 'Internal pudendal vein{s}', 'Lateral sacral veins{s}', 'Iliolumbar vein{s}'], V, 'pelvis', 'common-iliac-v{s}', { depth: 'deep' });
pair('femoral-v', 'femoral vein', 'Femoral vein{s}', V, 'lower', 'external-iliac-v{s}', { depth: 'deep', landmark: 'Medial to the femoral artery at the groin. “Superficial femoral vein” is a DEEP vein.' });
pair('deep-femoral-v', 'deep femoral vein', ['Deep femoral vein{s}', 'Lateral circumflex femoral veins{s}', 'Medial circumflex femoral veins{s}', 'Perforating veins{s}'], V, 'lower', 'femoral-v{s}', { depth: 'deep' });
pair('popliteal-v', 'popliteal vein', ['Popliteal vein{s}', 'Genicular veins{s}'], V, 'lower', 'femoral-v{s}', { depth: 'deep', landmark: 'Superficial to the popliteal artery when approached from behind.' });
pair('great-saphenous-v', 'great saphenous vein', ['Great saphenous vein{s}', 'External pudendal veins{s}', 'Superficial epigastric vein{s}'], V, 'lower', 'femoral-v{s}', { depth: 'superficial', landmark: 'Anterior to the medial malleolus, medial leg and thigh; joins the femoral vein at the saphenofemoral junction.' });
pair('small-saphenous-v', 'small saphenous vein', 'Small saphenous vein{s}', V, 'lower', 'popliteal-v{s}', { depth: 'superficial', landmark: 'Behind the lateral malleolus and up the posterior calf; termination varies, typically popliteal.' });
pair('posterior-tibial-v', 'posterior tibial veins', 'Posterior tibial veins{s}', V, 'lower', 'popliteal-v{s}', { depth: 'deep' });
pair('anterior-tibial-v', 'anterior tibial veins', 'Anterior tibial veins{s}', V, 'lower', 'popliteal-v{s}', { depth: 'deep' });
pair('fibular-v', 'fibular (peroneal) veins', 'Fibular veins{s}', V, 'lower', 'posterior-tibial-v{s}', { depth: 'deep' });
pair('plantar-v', 'plantar veins', ['Medial plantar veins{s}', 'Lateral plantar veins{s}', 'Plantar venous arch{s}', 'Plantar metatarsal veins{s}', 'Plantar digital veins{s}'], V, 'lower', 'posterior-tibial-v{s}', { depth: 'deep' });
pair('dorsal-foot-v', 'dorsal venous arch of foot', ['Dorsal venous arch of foot{s}', 'Dorsal metatarsal veins{s}', 'Dorsal digital veins of foot{s}', 'Intercapitular veins of foot{s}'], V, 'lower', 'great-saphenous-v{s}', (s) => ({ depth: 'superficial', also: [`small-saphenous-v.${s}`] }));

/* ─────────── Portal system ─────────── */
add('portal-v', 'Hepatic portal vein', 'Hepatic portal vein', V, 'abdomen', 'hepatic-v', { circuit: 'portal', note: 'Usually formed behind the pancreatic neck by the SMV and splenic vein. Carries nutrient-rich blood to liver sinusoids, not directly to the heart.' });
add('splenic-v', 'Splenic vein', ['Splenic vein', 'Left gastro-omental vein'], V, 'abdomen', 'portal-v', { circuit: 'portal' });
add('smv', 'Superior mesenteric vein', ['Superior mesenteric vein', 'Right colic vein', 'Middle colic vein', 'Right gastro-omental vein'], V, 'abdomen', 'portal-v', { circuit: 'portal' });
add('imv', 'Inferior mesenteric vein', ['Inferior mesenteric vein', 'Sigmoid veins'], V, 'abdomen', 'splenic-v', { circuit: 'portal', note: 'Usually joins the splenic vein; may join the SMV or the confluence.' });

/* ─────────── Pulmonary circulation ─────────── */
const PULM = { circuit: 'pulmonary' as const };
add('pulmonary-valve', 'Pulmonary valve', ['Anterior semilunar leaflet of pulmonary valve', 'Left semilunar leaflet of pulmonary valve', 'Right semilunar leaflet of pulmonary valve'], A, 'thorax', 'rv', PULM);
add('pulmonary-trunk', 'Pulmonary trunk', ['Pulmonary trunk', 'Bifurcation of pulmonary trunk'], A, 'thorax', 'pulmonary-valve', { ...PULM, note: 'Exception to the colour habit: an ARTERY (away from the heart) carrying DEOXYGENATED blood.' });
add('pulmonary-a.l', 'Left pulmonary artery', 'Left pulmonary artery', A, 'thorax', 'pulmonary-trunk', { ...PULM, note: 'Carries deoxygenated blood to the left lung.' }, 'l');
add('pulmonary-a.r', 'Right pulmonary artery', 'Right pulmonary artery', A, 'thorax', 'pulmonary-trunk', { ...PULM, note: 'Carries deoxygenated blood; passes behind the ascending aorta and SVC.' }, 'r');
add('lobar-a.l', 'Left segmental pulmonary arteries', ['Apical segmental artery of left lung', 'Anterior segmental artery of left lung', 'Posterior segmental artery of left lung', 'Superior lingular artery of left lung', 'Inferior lingular artery of left lung', 'Superior segmental artery of left lung', 'Anterior basal segmental artery of left lung', 'Lateral basal segmental artery of left lung', 'Medial basal segmental artery of left lung', 'Posterior basal segmental artery of left lung'], A, 'thorax', 'pulmonary-a.l', PULM, 'l');
add('lobar-a.r', 'Right lobar and segmental pulmonary arteries', ['Superior lobar artery of right lung', 'Middle lobar artery of right lung', 'Inferior lobar artery of right lung', 'Apical segmental artery of right lung', 'Anterior segmental artery of right lung', 'Posterior segmental artery of right lung', 'Lateral segmental artery of right lung', 'Medial segmental artery of right lung', 'Anterior basal segmental artery of right lung', 'Lateral basal segmental artery of right lung', 'Medial basal segmental artery of right lung', 'Posterior basal segmental artery of right lung', 'Superior segmental artery of right lung'], A, 'thorax', 'pulmonary-a.r', PULM, 'r');
for (const [id, name, mesh, side] of [
  ['pv-ls', 'Left superior pulmonary vein', 'Left superior pulmonary vein', 'l'],
  ['pv-li', 'Left inferior pulmonary vein', 'Left inferior pulmonary vein', 'l'],
  ['pv-rs', 'Right superior pulmonary vein', 'Right superior pulmonary vein', 'r'],
  ['pv-ri', 'Right inferior pulmonary vein', 'Right inferior pulmonary vein', 'r'],
] as const) add(id, name, mesh, V, 'thorax', 'la', { ...PULM, note: 'A VEIN (toward the heart) carrying OXYGENATED blood to the left atrium.' }, side);
add('pv-tributaries.l', 'Left pulmonary venous tributaries', ['Apicoposterior vein of left lung', 'Anterior vein of left lung', 'Lingular vein of left lung', 'Superior lingular vein of left lung', 'Inferior lingular vein of left lung', 'Superior vein of left lung', 'Superior basal vein of left lung', 'Inferior basal vein of left lung'], V, 'thorax', 'pv-ls', { ...PULM, also: ['pv-li'] }, 'l');
add('pv-tributaries.r', 'Right pulmonary venous tributaries', ['Apical vein of right lung', 'Anterior vein of right lung', 'Posterior vein of right lung', 'Lateral vein of right lung', 'Medial vein of right lung', 'Superior vein of right lung', 'Superior basal vein of right lung', 'Inferior basal vein of right lung'], V, 'thorax', 'pv-rs', { ...PULM, also: ['pv-ri'] }, 'r');

export const VESSELS: Vessel[] = list;
export const VESSEL_BY_ID = new Map(VESSELS.map((v) => [v.id, v]));
export const VESSEL_BY_MESH = new Map<string, Vessel>(VESSELS.flatMap((v) => v.meshes.map((m) => [m, v] as const)));

/** True when blood travels away from the heart in this vessel. */
export const isArterial = (v: Vessel) => v.kind === 'artery';

/** Chain from a vessel back to its cardiac chamber (inclusive). */
export function pathToHeart(id: string): string[] {
  const out: string[] = [];
  let cur: string | null = id;
  while (cur && VESSEL_BY_ID.has(cur) && !out.includes(cur)) {
    out.push(cur);
    cur = VESSEL_BY_ID.get(cur)!.toward;
  }
  return out;
}

/** Chain in the real direction of blood flow: heart→vessel for arteries, vessel→heart for veins. */
export function flowPath(id: string): string[] {
  const chain = pathToHeart(id);
  const v = VESSEL_BY_ID.get(id);
  return v && v.kind === 'artery' ? chain.reverse() : chain;
}

/** All branches (arteries) or tributaries (veins) further from the heart. */
export function branchesOf(id: string): string[] {
  const out: string[] = [];
  const queue = [id];
  while (queue.length) {
    const cur = queue.shift()!;
    for (const v of VESSELS) if (v.toward === cur && !out.includes(v.id) && v.id !== id) { out.push(v.id); queue.push(v.id); }
  }
  return out;
}

/** The complete continuous tract: route to the heart, the vessel, and everything beyond it. */
export function tractOf(id: string): Set<string> {
  const chambers = VESSEL_BY_ID.get(id)?.kind === 'chamber';
  return new Set([...pathToHeart(id), ...(chambers ? [] : branchesOf(id)), ...(VESSEL_BY_ID.get(id)?.also ?? [])]);
}

export function originAndEnd(id: string): { origin: string; end: string } {
  const v = VESSEL_BY_ID.get(id)!;
  const nb = (x: string) => VESSEL_BY_ID.get(x)?.name ?? x;
  const children = VESSELS.filter((c) => c.toward === id).map((c) => c.name);
  const distal = children.length ? children.join(', ') : 'Tissue capillary bed';
  if (v.kind === 'chamber') {
    const inflow = VESSELS.filter((c) => c.toward === id && c.kind === 'vein').map((c) => c.name);
    const outflow = VESSELS.filter((c) => c.toward === id && c.kind === 'artery').map((c) => c.name);
    return { origin: inflow.length ? `Receives: ${inflow.join(', ')}` : 'Receives blood through the atrioventricular valve', end: outflow.length ? `Ejects into: ${outflow.join(', ')}` : 'Empties into its ventricle' };
  }
  if (v.kind === 'artery') return { origin: `From ${v.toward ? nb(v.toward) : 'the heart'}${v.also.length ? ` (also connected to ${v.also.map(nb).join(', ')})` : ''}`, end: distal };
  return {
    origin: children.length ? `Tributaries: ${children.join(', ')}` : 'Tissue capillaries and venules',
    end: v.id === 'portal-v' ? 'Liver sinusoids, then the hepatic veins' : `Drains into ${v.toward ? nb(v.toward) : 'the heart'}${v.also.length ? ` (also communicates with ${v.also.map(nb).join(', ')})` : ''}`,
  };
}

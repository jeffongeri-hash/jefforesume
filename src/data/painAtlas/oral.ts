import { mirror, type Pt } from './geometry';

export const MOUTH_SIZE = [1248, 832] as const;
export const MAND_SIZE = [1280, 1024] as const;
export const MAXILLA_SIZE = [1280, 1024] as const;
export const PALATE_SIZE = [1024, 1024] as const;
export const TOOTH_SIZE = [1024, 1280] as const;

/* ---------- Teeth ---------- */

export type Arch = 'upper' | 'lower';
export type Side = 'right' | 'left';
export type Tooth = { key: string; arch: Arch; side: Side; position: number; name: string; universal: number; fdi: string };

const NAMES = ['central incisor', 'lateral incisor', 'canine', 'first premolar', 'second premolar', 'first molar', 'second molar', 'third molar'];

function tooth(arch: Arch, side: Side, position: number): Tooth {
  const universal = arch === 'upper' ? (side === 'right' ? 9 - position : 8 + position) : side === 'left' ? 25 - position : 24 + position;
  const quadrant = arch === 'upper' ? (side === 'right' ? 1 : 2) : side === 'left' ? 3 : 4;
  return { key: `${arch}-${side}-${position}`, arch, side, position, name: `${arch === 'upper' ? 'Upper' : 'Lower'} ${side} ${NAMES[position - 1]}`, universal, fdi: `${quadrant}${position}` };
}

export const TEETH: Tooth[] = (['upper', 'lower'] as Arch[]).flatMap((arch) => (['right', 'left'] as Side[]).flatMap((side) => NAMES.map((_, i) => tooth(arch, side, i + 1))));

export type Supply = { pulp: string; buccal: string; inner: string; note: string };

export function toothSupply({ arch, position }: Tooth): Supply {
  if (arch === 'upper') {
    if (position <= 3) return { pulp: 'Anterior superior alveolar (ASA)', buccal: 'ASA and infraorbital branches', inner: 'Palatal: nasopalatine', note: position === 3 ? 'Palatal supply near the canine overlaps with the greater palatine nerve.' : 'Central incisors can receive fibres across the midline.' };
    if (position <= 5) return { pulp: 'Middle superior alveolar (MSA) when present; otherwise the dental plexus from PSA/ASA', buccal: 'MSA / dental plexus', inner: 'Palatal: greater palatine', note: 'The MSA is often absent; do not rely on one named nerve.' };
    if (position === 6) return { pulp: 'Posterior superior alveolar (PSA); mesiobuccal root variably MSA', buccal: 'PSA', inner: 'Palatal: greater palatine', note: 'A PSA block can leave the mesiobuccal root sensitive.' };
    return { pulp: 'Posterior superior alveolar (PSA)', buccal: 'PSA', inner: 'Palatal: greater palatine', note: position === 8 ? 'Third molars may be absent, impacted or variably supplied.' : 'Pulp and buccal tissue; the palate needs a separate deposit.' };
  }
  if (position <= 3) return { pulp: 'Inferior alveolar, through its incisive branch', buccal: 'Mental (from inferior alveolar)', inner: 'Lingual', note: 'Fibres can cross the midline, so a block on one side may be incomplete for incisors.' };
  if (position <= 5) return { pulp: 'Inferior alveolar', buccal: 'Mental (from inferior alveolar)', inner: 'Lingual', note: 'Accessory supply (for example from the nerve to mylohyoid) can cause incomplete anesthesia.' };
  return { pulp: 'Inferior alveolar', buccal: 'Long buccal (not part of an inferior alveolar block)', inner: 'Lingual', note: position === 8 ? 'Third molars may be absent or impacted.' : 'Accessory supply and dense bone make failure more likely than in the upper jaw.' };
}

/* ---------- Blocks ---------- */

export type BlockId = 'infiltration' | 'psa' | 'msa' | 'asa' | 'gp' | 'np' | 'ian' | 'lingual' | 'buccal' | 'mental' | 'incisive' | 'gowgates' | 'akinosi';
export type OralBlock = { id: BlockId; label: string; arch: Arch | 'either'; pulp: number[]; partialPulp?: number[]; buccal: number[]; inner: number[]; bothSides?: boolean; soft: string; target: string; spread: string; limit: string };

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

export const ORAL_BLOCKS: OralBlock[] = [
  { id: 'infiltration', label: 'Supraperiosteal infiltration', arch: 'either', pulp: [], buccal: [], inner: [], soft: 'Gum beside the chosen tooth.', target: 'Beside the bone at the level of the root tip, in the fold of the cheek or lip.', spread: 'Soaks through thin cortex into the terminal dental plexus; it does not reach a named trunk.', limit: 'Works best in the upper jaw; dense mandibular bone and inflamed tissue reduce success.' },
  { id: 'psa', label: 'Posterior superior alveolar', arch: 'upper', pulp: [7, 8], partialPulp: [6], buccal: [6, 7, 8], inner: [], soft: 'Buccal gum of the upper molars.', target: 'Behind and above the upper tuberosity, above the second molar.', spread: 'Reaches PSA branches before they enter the back of the maxilla.', limit: 'First molar mesiobuccal root may be spared. Hematoma from the pterygoid venous plexus or maxillary artery.' },
  { id: 'msa', label: 'Middle superior alveolar', arch: 'upper', pulp: [4, 5], partialPulp: [6], buccal: [4, 5], inner: [], soft: 'Buccal gum of the upper premolars.', target: 'Above the second premolar root.', spread: 'Reaches the MSA or plexus at the premolars.', limit: 'The nerve is frequently absent; infiltration at the tooth often does the job.' },
  { id: 'asa', label: 'Anterior superior alveolar / infraorbital', arch: 'upper', pulp: [1, 2, 3], partialPulp: [4, 5, 6], buccal: [1, 2, 3], inner: [], soft: 'Upper lip, side of nose and lower eyelid.', target: 'Near, not into, the infraorbital foramen.', spread: 'Pressure encourages solution into the canal mouth toward the ASA origin.', limit: 'Never enter the canal; the orbit lies above. Premolar coverage varies.' },
  { id: 'gp', label: 'Greater palatine', arch: 'upper', pulp: [], buccal: [], inner: [4, 5, 6, 7, 8], soft: 'Hard palate mucosa behind the canine to the midline.', target: 'Just in front of the greater palatine foramen, medial to the second to third molar.', spread: 'Small volume under tightly bound palatal mucosa.', limit: 'Soft tissue only. Too far back can numb the soft palate; palatal injections are painful.' },
  { id: 'np', label: 'Nasopalatine', arch: 'upper', pulp: [], buccal: [], inner: [1, 2, 3], bothSides: true, soft: 'Anterior palate from canine to canine, both sides.', target: 'Beside the incisive papilla.', spread: 'Small volume near the incisive foramen reaches both nasopalatine nerves.', limit: 'Soft tissue only; painful; do not inject into the papilla itself.' },
  { id: 'ian', label: 'Inferior alveolar', arch: 'lower', pulp: range(1, 8), buccal: range(1, 5), inner: range(1, 8), soft: 'Lower lip and chin; the lingual nerve is usually included (tongue and lingual gum).', target: 'Pterygomandibular space beside the medial ramus, above the lingula, before the nerve enters bone.', spread: 'Spreads in the fatty space between ramus and medial pterygoid to bathe the inferior alveolar and lingual nerves.', limit: 'Molar buccal gum is NOT covered. Failure is common. Too far back enters the parotid and can weaken the face.' },
  { id: 'lingual', label: 'Lingual', arch: 'lower', pulp: [], buccal: [], inner: range(1, 8), soft: 'General sensation of the front two-thirds of that side of the tongue, floor of mouth and lingual gum.', target: 'In the pterygomandibular space, in front of and medial to the inferior alveolar nerve.', spread: 'Usually blocked while withdrawing from an inferior alveolar block.', limit: 'No tooth anesthesia. Taste fibres travel with it but belong to the chorda tympani (VII).' },
  { id: 'buccal', label: 'Long buccal', arch: 'lower', pulp: [], buccal: [6, 7, 8], inner: [], soft: 'Cheek mucosa and buccal gum beside the lower molars.', target: 'Just behind and outside the last molar, where the nerve crosses the front of the ramus.', spread: 'A small superficial deposit.', limit: 'No tooth (pulpal) anesthesia.' },
  { id: 'mental', label: 'Mental', arch: 'lower', pulp: [], buccal: [1, 2, 3, 4], inner: [], soft: 'Lower lip and chin in front of the mental foramen.', target: 'Beside the mental foramen near the premolar roots.', spread: 'Stays outside the bone.', limit: 'No predictable pulpal anesthesia.' },
  { id: 'incisive', label: 'Incisive', arch: 'lower', pulp: range(1, 5), buccal: range(1, 5), inner: [], soft: 'Lower lip, chin and buccal gum in front of the foramen.', target: 'Beside the mental foramen, with sustained finger pressure.', spread: 'Pressure drives solution into the foramen to reach the incisive branch in bone.', limit: 'Lingual gum is not covered; premolar and midline incisor results vary.' },
  { id: 'gowgates', label: 'Gow-Gates (specialist)', arch: 'lower', pulp: range(1, 8), buccal: range(1, 8), inner: range(1, 8), soft: 'Also tongue, floor of mouth and skin of cheek and temple on that side.', target: 'Neck of the mandibular condyle, near the V3 trunk, mouth wide open.', spread: 'High deposit catches inferior alveolar, lingual, buccal, mylohyoid and auriculotemporal nerves.', limit: 'Needs wide opening and training; slower onset.' },
  { id: 'akinosi', label: 'Vazirani-Akinosi (specialist)', arch: 'lower', pulp: range(1, 8), buccal: range(1, 8), inner: range(1, 8), soft: 'Tongue and floor of mouth.', target: 'Pterygomandibular space with the mouth closed, level with the upper molar gum margin.', spread: 'Diffuses downward to inferior alveolar, lingual and often long buccal nerves.', limit: 'The option when trismus limits opening. Trismus itself may signal deep infection that needs imaging and airway assessment first. Buccal coverage varies.' },
];

/** Validated URL state; infiltration always belongs to the selected tooth. */
export function teethSelection(search: URLSearchParams) {
  const block = ORAL_BLOCKS.find((b) => b.id === search.get('block')) ?? ORAL_BLOCKS.find((b) => b.id === 'ian')!;
  const selected = TEETH.find((t) => t.key === search.get('tooth')) ?? TEETH.find((t) => t.key === 'lower-right-6')!;
  const param = search.get('side');
  const side: Side = block.id === 'infiltration' ? selected.side : param === 'left' || param === 'right' ? param : selected.side;
  return { block, selected, side };
}

/** Preserve unrelated query parameters and explicit block side across selections. */
export function updateTeethSelection(search: URLSearchParams, next: { block?: string; tooth?: string; side?: Side }) {
  const current = teethSelection(search);
  const result = new URLSearchParams(search);
  result.set('view', 'teeth');
  result.set('block', next.block ?? current.block.id);
  result.set('tooth', next.tooth ?? current.selected.key);
  const param = search.get('side');
  result.set('side', next.side ?? (param === 'left' || param === 'right' ? param : current.side));
  const resolved = teethSelection(result);
  if (resolved.block.id === 'infiltration') {
    // A side click selects the corresponding tooth, never a contralateral deposit.
    if (next.side) result.set('tooth', `${resolved.selected.arch}-${next.side}-${resolved.selected.position}`);
    result.set('side', teethSelection(result).selected.side);
  }
  return result;
}

export type Coverage = { pulp: boolean; partialPulp: boolean; buccal: boolean; inner: boolean };

/** What a block on `side` is expected to numb at one tooth. Infiltration covers only the chosen tooth. */
export function coverage(block: OralBlock, side: Side, t: Tooth, selected?: string): Coverage {
  const none = { pulp: false, partialPulp: false, buccal: false, inner: false };
  if (block.id === 'infiltration') return t.key === selected ? { pulp: true, partialPulp: false, buccal: true, inner: false } : none;
  if (t.arch !== block.arch || (t.side !== side && !block.bothSides)) return none;
  return { pulp: block.pulp.includes(t.position), partialPulp: !!block.partialPulp?.includes(t.position), buccal: block.buccal.includes(t.position), inner: block.inner.includes(t.position) };
}

/* ---------- Intraoral surface (patient's right is on the left of the picture) ---------- */

export type Landmark = { id: string; label: string; at: Pt; side?: 'left' | 'right' | 'up' | 'down'; tone?: 'nerve' | 'bone' | 'target'; text: string };

export const MOUTH_LANDMARKS: Landmark[] = [
  { id: 'papilla', label: 'Incisive papilla', at: [622, 196], side: 'right', tone: 'target', text: 'Soft bump behind the central incisors over the incisive foramen, where the nasopalatine nerves arrive.' },
  { id: 'gp', label: 'Greater palatine area', at: [442, 318], side: 'right', tone: 'target', text: 'Palatal mucosa medial to the back molars; a soft depression marks the greater palatine foramen.' },
  { id: 'raphe', label: 'Pterygomandibular raphe', at: [356, 430], side: 'right', tone: 'nerve', text: 'The fold running from behind the upper last molar to behind the lower. The inferior alveolar target lies lateral to it.' },
  { id: 'notch', label: 'Coronoid notch (felt)', at: [268, 436], side: 'down', tone: 'bone', text: 'The deepest hollow on the front of the ramus, felt through the cheek. It sets the height and lateral limit for the inferior alveolar approach.' },
  { id: 'buccal', label: 'Long buccal site', at: [305, 508], side: 'down', tone: 'target', text: 'Mucosa just behind and outside the last lower molar, over the long buccal nerve.' },
  { id: 'psa', label: 'PSA approach (upper fold)', at: [292, 290], side: 'up', tone: 'target', text: 'The fold above the upper second molar, directed up, in and back behind the tuberosity.' },
  { id: 'mental', label: 'Mental / incisive fold', at: [388, 700], side: 'down', tone: 'target', text: 'The fold below the lower premolars, outside the teeth, above the mental foramen.' },
];
export const RAPHE: Pt[] = [[376, 362], [356, 430], [343, 505]];
export const MOUTH_PALATE_ZONES: Pt[][] = [[[438, 190], [520, 215], [615, 225], [615, 385], [520, 372], [440, 350], [425, 290]], [[810, 190], [728, 215], [633, 225], [633, 385], [728, 372], [808, 350], [823, 290]]];

/* ---------- Medial mandible (anterior is on the left) ---------- */

export const MAND_PATHS = {
  // Listed from the periphery toward the brain.
  ianCanal: [[370, 872], [470, 806], [560, 755], [650, 690], [730, 612], [800, 522], [852, 426]] as Pt[],
  ian: [[370, 872], [470, 806], [560, 755], [650, 690], [730, 612], [800, 522], [852, 426], [878, 385], [905, 292], [930, 170]] as Pt[],
  lingual: [[452, 642], [520, 646], [590, 665], [655, 680], [705, 645], [745, 580], [785, 495], [818, 400], [846, 295], [868, 160]] as Pt[],
  buccal: [[436, 573], [520, 522], [600, 490], [690, 442], [740, 390], [790, 300], [842, 212]] as Pt[],
  artery: [[316, 788], [372, 768], [430, 803], [520, 740], [610, 660], [700, 592], [790, 520], [830, 442], [890, 370], [945, 282], [972, 195]] as Pt[],
  mylohyoid: [[853, 414], [872, 470], [875, 542], [866, 606]] as Pt[],
};

export type MandSite = 'none' | 'ian' | 'lingual' | 'buccal' | 'gowgates' | 'akinosi';
export const MAND_SITES: { id: MandSite; label: string; spread: { at: Pt; r: number }[]; blocks: ('ian' | 'lingual' | 'buccal')[]; text: string }[] = [
  { id: 'none', label: 'No block', spread: [], blocks: [], text: 'All three nerves conduct.' },
  { id: 'ian', label: 'Inferior alveolar', spread: [{ at: [858, 385], r: 90 }], blocks: ['ian', 'lingual'], text: 'Deposit above the lingula, before the nerve enters bone: the lower teeth, lip and chin go numb. The lingual nerve just in front usually does too.' },
  { id: 'lingual', label: 'Lingual only', spread: [{ at: [815, 400], r: 58 }], blocks: ['lingual'], text: 'Numbs the side of the tongue and lingual gum; no tooth.' },
  { id: 'buccal', label: 'Long buccal', spread: [{ at: [612, 482], r: 62 }], blocks: ['buccal'], text: 'Numbs molar buccal gum and cheek mucosa where the nerve passes to the outer side; no tooth.' },
  { id: 'gowgates', label: 'Gow-Gates level', spread: [{ at: [925, 200], r: 115 }], blocks: ['ian', 'lingual', 'buccal'], text: 'High near the condylar neck: the branches are caught close to where they separate.' },
  { id: 'akinosi', label: 'Akinosi level', spread: [{ at: [828, 300], r: 110 }], blocks: ['ian', 'lingual', 'buccal'], text: 'Mid pterygomandibular space with the mouth closed; long buccal coverage is less certain.' },
];

/* ---------- Palate and lateral maxilla ---------- */

const gpRight: Pt[] = [[491, 218], [440, 280], [388, 366], [348, 470], [326, 606]];
export const PALATE_NERVES = {
  gp: [[...gpRight].reverse(), mirror([...gpRight].reverse(), 512)],
  np: [[[470, 215], [500, 180], [512, 150]], [[554, 215], [524, 180], [512, 150]], [[430, 170], [478, 155], [512, 150]], [[594, 170], [546, 155], [512, 150]]] as Pt[][],
};
export const PALATE_ZONES = {
  np: [[330, 190], [420, 125], [512, 108], [604, 125], [694, 190], [512, 255]] as Pt[],
  gpRight: [[350, 215], [506, 262], [506, 600], [360, 610], [320, 560], [345, 330]] as Pt[],
};

export const MAXILLA_NERVES = {
  infraorbital: [[796, 506], [772, 455], [700, 436], [600, 412], [500, 376], [430, 300]] as Pt[],
  psa: [[560, 748], [520, 660], [478, 570], [455, 470], [430, 300]] as Pt[],
  msa: [[752, 748], [735, 660], [695, 560], [660, 424], [600, 412]] as Pt[],
  asa: [[945, 750], [880, 690], [815, 580], [772, 455]] as Pt[],
  plexus: [[545, 742], [645, 758], [752, 752], [850, 765], [945, 752], [1035, 772]] as Pt[],
  face: [[[905, 435], [850, 505], [796, 506]], [[912, 560], [850, 562], [796, 506]], [[900, 650], [830, 610], [796, 506]]] as Pt[][],
};

/* ---------- Tooth disease ---------- */

export const PULP_NERVES: Pt[][] = [
  [[430, 320], [412, 400], [386, 500], [350, 620], [336, 780], [346, 900], [364, 1035], [362, 1105], [200, 1135]],
  [[590, 330], [610, 420], [655, 540], [682, 700], [668, 850], [645, 960], [640, 1090], [700, 1150], [825, 1178]],
];
export const PULP_CHAMBER: Pt[] = [[372, 262], [420, 250], [500, 300], [600, 265], [650, 250], [668, 330], [620, 450], [515, 405], [415, 450], [368, 330]];
export const DISEASE = [
  { title: 'Healthy tooth', text: 'Enamel and dentin protect a living pulp. Cold gives a brief, sharp sensation that stops at once.', pain: 'No spontaneous pain.', care: 'Nothing to treat.' },
  { title: 'Reversible pulpitis', text: 'Decay or a crack reaches dentin. The pulp is irritated and mildly inflamed but can recover if the cause is removed.', pain: 'Sensitivity to cold or sweet that settles within seconds.', care: 'Dental restoration. Analgesia only bridges to it.' },
  { title: 'Irreversible pulpitis', text: 'Inflammation in a rigid chamber raises pressure and sensitizes nociceptors; the pulp cannot heal.', pain: 'Spontaneous or lingering pain, often worse at night or with heat.', care: 'Root canal treatment or extraction. Antibiotics do not treat it.' },
  { title: 'Necrosis and apical periodontitis', text: 'The pulp dies and bacterial products leave the root tips, inflaming the surrounding ligament and bone.', pain: 'Pain on biting or tapping; cold may no longer register.', care: 'Definitive dental treatment to remove the source.' },
  { title: 'Abscess and spread', text: 'Pus collects at the apex and tracks through bone along the easiest path, sometimes into the deep spaces of the face and neck.', pain: 'Throbbing pain and swelling; fever suggests systemic spread.', care: 'Drainage and source control; antibiotics when spreading or systemic, as an addition. Danger signs need emergency care.' },
];

export const DANGER_SIGNS = [
  'Trismus (difficulty opening)', 'Raised or firm floor of mouth, tongue pushed up or back', 'Muffled or changed voice', 'Difficulty or pain swallowing, drooling',
  'Stridor, breathlessness, unable to lie flat', 'Rapidly spreading face or neck swelling, or swelling around the eye', 'Fever, tachycardia, toxic appearance, immunocompromise',
];

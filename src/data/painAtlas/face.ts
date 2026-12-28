/**
 * Facial regional blocks. Coordinates are in the pixel space of each picture in
 * src/assets/pain-atlas. "Right" means the patient's right (screen left in front views).
 * Nerve paths run from the skin toward the brain, so impulses travel the sensory direction.
 */
import { mirror, type Pt } from './geometry';

export const SIZE = { front: [1024, 1280], side: [1280, 1024], back: [1024, 1024], square: [1024, 1024], pathway: [1280, 1024] } as const;

export type Angle = 'front' | 'side' | 'back';
export type NerveLine = { id: string; pts: Pt[]; dashed?: boolean; stopAt?: number };
export type Area = { id: string; label: string; color: string; pts: Pt[] };
export type Spot = { id: string; label: string; at: Pt; tone?: 'nerve' | 'bone' | 'vessel' | 'caution' | 'target'; side?: 'left' | 'right' | 'up' | 'down' };

export const DIVISION_COLOR = { v1: '#38bdf8', v2: '#a78bfa', v3: '#34d399', c23: '#fb923c', c2d: '#f472b6', vagal: '#facc15' };

/* ---------- Territories (approximate; neighbouring nerves overlap and vary) ---------- */

const MID = 512;
const v1Front: Pt[] = [[215, 450], [240, 300], [330, 190], [512, 160], [695, 190], [785, 300], [810, 450], [800, 600], [745, 645], [660, 625], [590, 645], [565, 720], [575, 820], [512, 848], [449, 820], [459, 720], [434, 645], [364, 625], [280, 645], [225, 600]];
const v2Right: Pt[] = [[225, 610], [280, 650], [364, 665], [434, 650], [459, 720], [449, 820], [512, 852], [512, 975], [424, 988], [384, 965], [334, 885], [264, 805], [212, 720]];
const v3Right: Pt[] = [[182, 500], [214, 470], [204, 600], [212, 725], [264, 810], [334, 890], [384, 970], [424, 992], [512, 980], [512, 1158], [430, 1135], [350, 1070], [280, 990], [268, 900], [205, 790], [178, 660]];
const c23Right: Pt[] = [[205, 800], [266, 900], [278, 992], [350, 1074], [430, 1138], [512, 1162], [512, 1230], [200, 1210], [248, 1090], [240, 990], [196, 880]];
const both = (pts: Pt[]) => [pts, mirror(pts, MID)];

export const TERRITORIES: Record<Angle, Area[]> = {
  front: [
    { id: 'v1', label: 'V1 ophthalmic', color: DIVISION_COLOR.v1, pts: v1Front },
    ...both(v2Right).map((pts, i) => ({ id: `v2-${i}`, label: 'V2 maxillary', color: DIVISION_COLOR.v2, pts })),
    ...both(v3Right).map((pts, i) => ({ id: `v3-${i}`, label: 'V3 mandibular', color: DIVISION_COLOR.v3, pts })),
    ...both(c23Right).map((pts, i) => ({ id: `c23-${i}`, label: 'C2–3 cervical plexus', color: DIVISION_COLOR.c23, pts })),
  ],
  side: [
    { id: 'v1', label: 'V1', color: DIVISION_COLOR.v1, pts: [[640, 52], [860, 105], [965, 240], [995, 390], [1062, 545], [1012, 570], [985, 480], [950, 420], [870, 440], [815, 400], [760, 240]] },
    { id: 'v2', label: 'V2', color: DIVISION_COLOR.v2, pts: [[870, 446], [950, 426], [985, 484], [1010, 575], [1050, 580], [1012, 640], [1018, 668], [965, 690], [885, 650], [800, 560], [785, 440], [815, 405]] },
    { id: 'v3', label: 'V3', color: DIVISION_COLOR.v3, pts: [[765, 245], [812, 400], [780, 440], [796, 562], [882, 654], [965, 694], [1018, 690], [1005, 760], [995, 830], [960, 860], [880, 860], [800, 820], [740, 770], [700, 660], [685, 480], [695, 330]] },
    { id: 'c23', label: 'C2–3 (great auricular)', color: DIVISION_COLOR.c23, pts: [[698, 665], [738, 775], [800, 825], [760, 940], [720, 1010], [300, 1010], [400, 800], [425, 640], [520, 640], [640, 670]] },
    { id: 'gon', label: 'Greater occipital (C2 dorsal ramus)', color: DIVISION_COLOR.c2d, pts: [[640, 48], [430, 110], [330, 240], [292, 420], [330, 520], [440, 480], [520, 330], [640, 170]] },
    { id: 'lon', label: 'Lesser occipital', color: '#fbbf24', pts: [[330, 525], [445, 482], [540, 350], [590, 390], [505, 450], [500, 640], [420, 640], [365, 600]] },
    { id: 'ear', label: 'Ear: mixed supply', color: DIVISION_COLOR.vagal, pts: [[520, 420], [640, 408], [690, 470], [685, 650], [600, 660], [520, 600]] },
  ],
  back: [
    ...[[[512, 60], [650, 100], [720, 230], [690, 410], [600, 505], [512, 500]] as Pt[]].flatMap((p) => both(p)).map((pts, i) => ({ id: `gon-${i}`, label: 'Greater occipital', color: DIVISION_COLOR.c2d, pts })),
    ...both([[725, 235], [775, 320], [775, 460], [735, 600], [668, 600], [605, 505], [692, 412]]).map((pts, i) => ({ id: `lon-${i}`, label: 'Lesser occipital', color: '#fbbf24', pts })),
    ...both([[735, 605], [775, 470], [760, 640], [722, 720], [660, 700], [668, 604]]).map((pts, i) => ({ id: `gan-${i}`, label: 'Great auricular', color: DIVISION_COLOR.c23, pts })),
  ],
};

/* ---------- Anatomy overlays ---------- */

const supraorbital: Pt[][] = [[[318, 290], [352, 420], [385, 552], [400, 600], [416, 626]], [[430, 250], [400, 420], [385, 552], [400, 600], [416, 626]]];
const supratrochlear: Pt[] = [[465, 330], [446, 470], [432, 574], [424, 608], [416, 626]];
const infraorbital: Pt[][] = [[[335, 716], [360, 748], [378, 797], [392, 770], [400, 735]], [[452, 838], [418, 815], [378, 797], [392, 770], [400, 735]], [[448, 955], [402, 880], [378, 797], [392, 770], [400, 735]]];
const mental: Pt[][] = [[[470, 1032], [430, 1062], [402, 1083], [360, 1070], [320, 1010]], [[478, 1132], [440, 1100], [402, 1083], [360, 1070], [320, 1010]], [[424, 1016], [412, 1050], [402, 1083], [360, 1070], [320, 1010]]];

export const FRONT_NERVES: (NerveLine & { division: 'v1' | 'v2' | 'v3' })[] = [
  ...[...supraorbital, supratrochlear].map((pts, i) => ({ id: `v1-${i}`, division: 'v1' as const, pts })),
  ...infraorbital.map((pts, i) => ({ id: `v2-${i}`, division: 'v2' as const, pts })),
  ...mental.map((pts, i) => ({ id: `v3-${i}`, division: 'v3' as const, pts })),
].flatMap((n) => [n, { ...n, id: `${n.id}-l`, pts: mirror(n.pts, MID) }]);

const facialArtery: Pt[] = [[290, 1085], [355, 1000], [425, 925], [452, 860], [440, 775], [430, 690], [440, 625]];
export const FRONT_VESSELS: NerveLine[] = [{ id: 'facial-r', pts: facialArtery }, { id: 'facial-l', pts: mirror(facialArtery, MID) }];
export const PUPIL_LINES: NerveLine[] = [{ id: 'pupil-r', pts: [[357, 470], [402, 1140]] }, { id: 'pupil-l', pts: [[667, 470], [622, 1140]] }];

export const FRONT_LANDMARKS: Spot[] = [
  { id: 'son', label: 'Supraorbital notch / foramen', at: [385, 552], side: 'left', tone: 'nerve' },
  { id: 'stn', label: 'Supratrochlear exit', at: [432, 574], side: 'up', tone: 'nerve' },
  { id: 'ion', label: 'Infraorbital foramen', at: [378, 797], side: 'left', tone: 'nerve' },
  { id: 'mf', label: 'Mental foramen (near premolars)', at: [402, 1083], side: 'left', tone: 'nerve' },
  { id: 'globe', label: 'Globe inside orbit', at: [660, 640], side: 'right', tone: 'caution' },
  { id: 'fa', label: 'Facial artery (approximate)', at: [594, 925], side: 'right', tone: 'vessel' },
];

export const SIDE_LANDMARKS: Spot[] = [
  { id: 'rim', label: 'Orbital rim', at: [945, 432], side: 'right' },
  { id: 'arch', label: 'Zygomatic arch', at: [755, 530], side: 'up' },
  { id: 'eam', label: 'Ear canal', at: [648, 527], side: 'left' },
  { id: 'tmj', label: 'Jaw joint', at: [697, 556], side: 'down' },
  { id: 'mastoid', label: 'Mastoid process', at: [580, 590], side: 'left' },
  { id: 'angle', label: 'Angle of mandible', at: [728, 738], side: 'down' },
  { id: 'mf', label: 'Mental foramen', at: [929, 792], side: 'right', tone: 'nerve' },
];

export const BACK_LANDMARKS: Spot[] = [
  { id: 'eop', label: 'External occipital protuberance', at: [512, 505], side: 'left' },
  { id: 'mastoid', label: 'Mastoid', at: [695, 562], side: 'down' },
  { id: 'gon', label: 'Greater occipital nerve', at: [571, 525], side: 'up', tone: 'nerve' },
];

export const BACK_NERVES: NerveLine[] = [
  [[592, 120], [582, 300], [572, 440], [571, 528], [548, 625], [522, 700]] as Pt[],
  [[650, 170], [600, 330], [572, 470], [571, 528], [548, 625], [522, 700]] as Pt[],
  [[728, 260], [712, 420], [694, 540], [650, 640], [610, 705]] as Pt[],
  [[768, 500], [735, 620], [680, 700], [625, 735]] as Pt[],
].flatMap((pts, i) => [{ id: `b-${i}`, pts }, { id: `b-${i}-l`, pts: mirror(pts, MID) }]);

export const SIDE_NERVES: NerveLine[] = [
  { id: 'at', pts: [[650, 210], [668, 340], [672, 450], [684, 545], [700, 610]] },
  { id: 'gan', pts: [[545, 620], [590, 680], [610, 780], [590, 870]] },
  { id: 'lon', pts: [[470, 250], [470, 420], [485, 640], [540, 820]] },
  { id: 'gon', pts: [[520, 90], [390, 230], [335, 420], [360, 560], [430, 660]] },
  { id: 'so', pts: [[860, 130], [935, 270], [975, 418], [930, 440]] },
  { id: 'io', pts: [[1030, 660], [985, 610], [975, 570], [930, 500]] },
  { id: 'mn', pts: [[1000, 750], [960, 780], [929, 792], [850, 800], [760, 700], [700, 590]] },
];

/* ---------- Block selector ---------- */

export type FaceBlock = {
  id: string; label: string; nerve: string;
  plate: 'orbit' | 'cheek' | 'chin' | 'ear' | 'back' | 'pathway';
  alt: string;
  nerves: NerveLine[]; vessels: NerveLine[]; marks: Spot[];
  target: Pt[]; spreadRadius: number;
  territory: { angle: Angle; areas: Pt[][]; color: string; note: string };
  anatomy: string; uses: string[]; landmark: string; ultrasound: string; boneGap: boolean; safety: string[];
};

const commonSafety = ['No consent, infection at the site, a true allergy to the agent, or distorted anatomy: stop and choose another plan.', 'Review bleeding disorders and anticoagulants, which raise hematoma risk.'];

export const FACE_BLOCKS: FaceBlock[] = [
  {
    id: 'supraorbital', label: 'Supraorbital & supratrochlear', nerve: 'Frontal nerve branches (V1)', plate: 'orbit',
    alt: 'Close-up render of the right orbit and brow with the supraorbital and supratrochlear nerves drawn over the upper rim.',
    nerves: [
      { id: 'so-a', pts: [[520, 45], [562, 200], [590, 340], [590, 434], [560, 500], [500, 560]], stopAt: 0.66 },
      { id: 'so-b', pts: [[410, 90], [490, 260], [590, 434], [560, 500], [500, 560]], stopAt: 0.7 },
      { id: 'st', pts: [[765, 85], [735, 300], [692, 486], [625, 545], [520, 575]], stopAt: 0.62 },
    ],
    vessels: [{ id: 'so-art', pts: [[618, 45], [612, 250], [610, 425], [580, 505]] }],
    marks: [
      { id: 'notch', label: 'Supraorbital notch', at: [590, 434], side: 'left', tone: 'nerve' },
      { id: 'st', label: 'Supratrochlear, medial', at: [692, 486], side: 'down', tone: 'nerve' },
      { id: 'art', label: 'Supraorbital vessels', at: [612, 250], side: 'right', tone: 'vessel' },
      { id: 'orbit', label: 'Orbit: globe sits here', at: [480, 660], side: 'down', tone: 'caution' },
    ],
    target: [[596, 398], [688, 448]], spreadRadius: 78,
    territory: { angle: 'front', areas: [[[330, 500], [340, 200], [512, 165], [505, 440], [520, 590], [440, 600], [360, 560]]], color: DIVISION_COLOR.v1, note: 'Forehead and front of scalp, medial upper lid and nasal root on the same side. Midline overlap means a wound crossing the midline usually needs both sides.' },
    anatomy: 'The frontal nerve runs in the roof of the orbit and splits into the supraorbital nerve, which leaves through a notch or foramen on the upper rim, and the smaller supratrochlear nerve nearer the nose.',
    uses: ['Forehead and brow lacerations', 'Anterior scalp wounds and minor procedures', 'Upper eyelid skin (medial and central part)'],
    landmark: 'Feel along the upper rim for the notch, roughly in line with the pupil in a forward gaze. That line is a guide, not a rule. Local anesthetic is placed superficially just above the rim with a finger guarding the orbit, not into the notch.',
    ultrasound: 'A linear probe held across the rim shows bone as a bright line with shadow; the notch or foramen is a break in that line. Colour Doppler looks for the vessels beside it.',
    boneGap: true,
    safety: ['Globe injury: keep the needle above the orbital rim and never aim into the orbit.', 'Do not enter the foramen; nerve compression or injury can follow.', 'Eyelid swelling and bruising are common; apply pressure.', ...commonSafety],
  },
  {
    id: 'infraorbital', label: 'Infraorbital', nerve: 'Terminal maxillary nerve (V2)', plate: 'cheek',
    alt: 'Close-up render of the right cheekbone and upper jaw with the infraorbital nerve emerging below the orbital rim.',
    nerves: [
      { id: 'io-lid', pts: [[470, 335], [526, 398], [548, 495], [502, 447], [442, 402]], stopAt: 0.5 },
      { id: 'io-nose', pts: [[775, 545], [665, 522], [548, 495], [502, 447], [442, 402]], stopAt: 0.55 },
      { id: 'io-lip', pts: [[650, 800], [592, 645], [548, 495], [502, 447], [442, 402]], stopAt: 0.62 },
    ],
    vessels: [{ id: 'io-art', pts: [[612, 760], [580, 610], [562, 505], [522, 455]] }],
    marks: [
      { id: 'rim', label: 'Orbital rim', at: [610, 405], side: 'right' },
      { id: 'foramen', label: 'Infraorbital foramen', at: [548, 495], side: 'left', tone: 'nerve' },
      { id: 'art', label: 'Infraorbital vessels', at: [580, 610], side: 'left', tone: 'vessel' },
      { id: 'canine', label: 'Canine', at: [655, 835], side: 'right' },
      { id: 'globe', label: 'Orbit and globe', at: [455, 250], side: 'left', tone: 'caution' },
    ],
    target: [[588, 548]], spreadRadius: 70,
    territory: { angle: 'front', areas: [[[260, 690], [360, 670], [440, 690], [450, 830], [505, 900], [505, 972], [420, 985], [340, 900], [280, 790]]], color: DIVISION_COLOR.v2, note: 'Lower eyelid, side of the nose, medial cheek and upper lip (skin and labial mucosa). The palate is not covered.' },
    anatomy: 'The maxillary nerve leaves the skull through foramen rotundum, crosses the pterygopalatine fossa, runs along the floor of the orbit in a groove and canal, and emerges below the rim as palpebral, nasal and superior labial branches.',
    uses: ['Upper lip lacerations without distorting the vermilion border', 'Side of nose, medial cheek and lower lid wounds'],
    landmark: 'Palpate below the middle of the lower rim. From the mouth, the lip is lifted and the needle goes through the fold above the canine or first premolar toward a finger held over the foramen. From the skin, approach without entering the canal.',
    ultrasound: 'Sliding medial to lateral along the lower rim shows the gap in the bright bone line; Doppler helps find the artery next to the nerve.',
    boneGap: true,
    safety: ['The canal is narrow and its roof is the thin floor of the orbit: entering it risks nerve compression and eye injury.', 'Intravascular injection into facial or infraorbital vessels.', 'Lip numbness invites biting and burns; warn the patient.', ...commonSafety],
  },
  {
    id: 'mental', label: 'Mental (and incisive)', nerve: 'Terminal inferior alveolar nerve (V3)', plate: 'chin',
    alt: 'Close-up render of the right mandible with the mental nerve leaving the mental foramen below the premolars.',
    nerves: [
      { id: 'mn-lip', pts: [[700, 540], [640, 596], [588, 652], [540, 690], [430, 655], [300, 570]], stopAt: 0.2 },
      { id: 'mn-chin', pts: [[668, 748], [624, 696], [588, 652], [540, 690], [430, 655], [300, 570]], stopAt: 0.2 },
      { id: 'mn-muc', pts: [[628, 515], [606, 590], [588, 652], [540, 690], [430, 655], [300, 570]], stopAt: 0.21 },
      { id: 'ian', pts: [[300, 570], [200, 495], [100, 390], [40, 215]], dashed: true },
      { id: 'incisive', pts: [[540, 690], [640, 735], [720, 758], [780, 720], [860, 560]], dashed: true },
    ],
    vessels: [{ id: 'mn-art', pts: [[745, 690], [660, 660], [595, 645]] }],
    marks: [
      { id: 'foramen', label: 'Mental foramen', at: [576, 638], side: 'left', tone: 'nerve' },
      { id: 'premolar', label: 'Premolars', at: [640, 470], side: 'up' },
      { id: 'incisive', label: 'Incisive branch, inside bone', at: [720, 758], side: 'down', tone: 'caution' },
      { id: 'art', label: 'Mental vessels', at: [720, 683], side: 'right', tone: 'vessel' },
      { id: 'canal', label: 'Inferior alveolar nerve in canal', at: [200, 495], side: 'down', tone: 'nerve' },
    ],
    target: [[612, 612]], spreadRadius: 64,
    territory: { angle: 'front', areas: [[[420, 990], [505, 985], [505, 1150], [420, 1125], [370, 1070]]], color: DIVISION_COLOR.v3, note: 'Lower lip and chin skin, and the labial mucosa in front of the foramen, on that side. It does NOT give reliable tooth (pulpal) anesthesia.' },
    anatomy: 'The inferior alveolar nerve runs inside the mandible and divides near the premolars. The mental nerve leaves through the mental foramen to the soft tissue; the incisive nerve stays in bone and supplies the front teeth.',
    uses: ['Lower lip and chin lacerations'],
    landmark: 'The foramen usually lies near the premolar roots, roughly on the line through the pupil, with real variation. It can be approached from the fold inside the lower lip or through skin, depositing beside the foramen rather than into it.',
    ultrasound: 'Scan between the upper and lower borders of the mandible for the single break in the bone line; Doppler helps locate the mental vessels.',
    boneGap: true,
    safety: ['Entering the foramen risks lasting nerve injury or vascular injection.', 'A mental block alone will not anesthetize a painful tooth: the incisive branch needs deliberate technique, and molars need an inferior alveolar block.', ...commonSafety],
  },
  {
    id: 'auriculotemporal', label: 'Auriculotemporal', nerve: 'Auriculotemporal nerve (V3)', plate: 'ear',
    alt: 'Close-up illustration of a right ear with the auriculotemporal nerve and superficial temporal artery in front of the tragus.',
    nerves: [{ id: 'at', pts: [[690, 60], [720, 210], [718, 380], [740, 520], [745, 700], [760, 900]], stopAt: 0.34 }],
    vessels: [{ id: 'sta', pts: [[830, 900], [790, 650], [772, 440], [792, 220], [815, 30]] }],
    marks: [
      { id: 'tragus', label: 'Tragus', at: [668, 478], side: 'left' },
      { id: 'at', label: 'Auriculotemporal nerve', at: [718, 300], side: 'left', tone: 'nerve' },
      { id: 'sta', label: 'Superficial temporal artery', at: [792, 220], side: 'down', tone: 'vessel' },
    ],
    target: [[716, 372]], spreadRadius: 75,
    territory: { angle: 'side', areas: [[[660, 260], [720, 250], [735, 420], [690, 470], [640, 408], [600, 395]]], color: DIVISION_COLOR.v3, note: 'Tragus, the upper front of the ear and nearby temple. The concha and canal have mixed supply, partly vagal, and are often spared.' },
    anatomy: 'A posterior-division branch of V3 that passes behind the jaw joint and through the parotid, then climbs in front of the ear with the superficial temporal artery over the root of the zygoma.',
    uses: ['Lacerations of the upper front of the ear and preauricular temple', 'Part of an auricular field block or a scalp block'],
    landmark: 'Superficial deposit just above and in front of the tragus over the back of the zygoma, after feeling the artery pulse and staying clear of it.',
    ultrasound: 'Not routinely needed. A probe in front of the tragus can identify the superficial temporal artery with Doppler; the small nerve is often not seen.',
    boneGap: false,
    safety: ['The superficial temporal artery is immediately adjacent.', 'Deeper spread near the parotid can weaken the facial nerve temporarily.', ...commonSafety],
  },
  {
    id: 'auricular', label: 'Great auricular & lesser occipital', nerve: 'Cervical plexus branches (C2–3)', plate: 'ear',
    alt: 'Close-up illustration of a right ear with the great auricular and lesser occipital nerves approaching from below and behind.',
    nerves: [
      { id: 'gan', pts: [[520, 700], [440, 790], [360, 890], [250, 990]], stopAt: 0.45 },
      { id: 'gan-b', pts: [[610, 800], [480, 860], [360, 890], [250, 990]], stopAt: 0.45 },
      { id: 'lon', pts: [[350, 130], [255, 330], [215, 560], [205, 760], [160, 940]], stopAt: 0.62 },
    ],
    vessels: [],
    marks: [
      { id: 'lobule', label: 'Lobule', at: [600, 790], side: 'right' },
      { id: 'gan', label: 'Great auricular nerve', at: [440, 790], side: 'left', tone: 'nerve' },
      { id: 'lon', label: 'Lesser occipital nerve', at: [255, 330], side: 'right', tone: 'nerve' },
      { id: 'concha', label: 'Concha: may stay sensate', at: [540, 470], side: 'up', tone: 'caution' },
    ],
    target: [[330, 640], [480, 900]], spreadRadius: 85,
    territory: { angle: 'side', areas: [[[505, 420], [560, 420], [540, 560], [600, 640], [690, 640], [700, 690], [640, 740], [520, 700], [500, 600]]], color: DIVISION_COLOR.c23, note: 'Back of the ear, lobule, lower front of the ear and skin behind it and over the jaw angle (great auricular and lesser occipital overlap).' },
    anatomy: 'Both arise from C2–3 and curve around the back of sternocleidomastoid. The great auricular nerve climbs to the lobule and angle of the jaw; the lesser occipital runs to skin behind the upper ear.',
    uses: ['Ear lobe and posterior auricle lacerations', 'Auricular hematoma drainage as part of a field block'],
    landmark: 'A superficial fan behind and below the ear over the mastoid. Combined with an anterior wheal it forms a ring around the auricle. Do not inject deep behind sternocleidomastoid for this purpose.',
    ultrasound: 'The great auricular nerve can be seen on the surface of sternocleidomastoid by trained operators; landmark field block is usual.',
    boneGap: false,
    safety: ['Deeper cervical spread can affect the phrenic or accessory nerve.', 'External jugular vein lies close to the great auricular nerve.', ...commonSafety],
  },
  {
    id: 'occipital', label: 'Greater occipital', nerve: 'C2 dorsal ramus (not trigeminal)', plate: 'back',
    alt: 'Illustration of the back of the head with the greater occipital nerve and occipital artery near the superior nuchal line.',
    nerves: [
      { id: 'gon-a', pts: [[592, 120], [582, 300], [572, 440], [571, 528], [548, 625], [522, 700]], stopAt: 0.62 },
      { id: 'gon-b', pts: [[660, 180], [604, 330], [573, 470], [571, 528], [548, 625], [522, 700]], stopAt: 0.58 },
    ],
    vessels: [{ id: 'occ', pts: [[645, 715], [605, 575], [596, 500], [622, 330], [668, 190]] }],
    marks: [
      { id: 'eop', label: 'Occipital protuberance', at: [512, 505], side: 'left' },
      { id: 'gon', label: 'Greater occipital nerve', at: [571, 528], side: 'left', tone: 'nerve' },
      { id: 'art', label: 'Occipital artery, lateral', at: [599, 500], side: 'right', tone: 'vessel' },
      { id: 'mastoid', label: 'Mastoid', at: [695, 562], side: 'down' },
    ],
    target: [[562, 520]], spreadRadius: 58,
    territory: { angle: 'back', areas: [[[512, 60], [650, 100], [720, 230], [690, 410], [600, 505], [512, 500]]], color: DIVISION_COLOR.c2d, note: 'Posterior scalp up to the vertex on that side. This is a spinal (C2 dorsal ramus) territory, separate from the trigeminal nerve.' },
    anatomy: 'The medial branch of the C2 dorsal ramus winds around obliquus capitis inferior, pierces semispinalis and trapezius, and becomes superficial just below the superior nuchal line, usually medial to the occipital artery.',
    uses: ['Posterior scalp wounds', 'Selected headache syndromes such as occipital neuralgia, after red flags are excluded'],
    landmark: 'About two-thirds of the way from the mastoid toward the occipital protuberance, medial to the palpable artery, directed onto bone. Position varies widely between people.',
    ultrasound: 'A trained operator can follow the nerve where it crosses obliquus capitis inferior at C2, a deeper approach with the vertebral artery nearby.',
    boneGap: false,
    safety: ['Occipital artery puncture and hematoma.', 'Never direct deeply between the skull base and C2: vertebral artery and spinal cord.', 'New or severe headache needs diagnosis before any block.', ...commonSafety],
  },
  {
    id: 'proximal', label: 'Proximal V2 / V3 (specialist)', nerve: 'Maxillary and mandibular trunks', plate: 'pathway',
    alt: 'Three-dimensional render of a translucent skull showing the trigeminal nerve and its maxillary and mandibular divisions.',
    nerves: [
      { id: 'p-v2', pts: [[1040, 470], [990, 512], [940, 470], [800, 430], [745, 345], [700, 330], [600, 320], [518, 273], [430, 300]], stopAt: 0.45 },
      { id: 'p-v3', pts: [[980, 945], [820, 840], [680, 715], [628, 630], [636, 520], [606, 420], [590, 340], [518, 273], [430, 300]], stopAt: 0.66 },
    ],
    vessels: [],
    marks: [
      { id: 'ppf', label: 'V2 in pterygopalatine fossa', at: [738, 342], side: 'up', tone: 'target' },
      { id: 'ovale', label: 'V3 below foramen ovale', at: [598, 388], side: 'left', tone: 'target' },
      { id: 'gg', label: 'Trigeminal ganglion', at: [425, 342], side: 'left', tone: 'nerve' },
    ],
    target: [[742, 348], [602, 396]], spreadRadius: 60,
    territory: { angle: 'front', areas: [[[260, 690], [440, 690], [450, 830], [505, 900], [505, 970], [330, 890]], [[200, 720], [330, 895], [420, 990], [505, 985], [505, 1150], [350, 1070], [240, 850]]], color: DIVISION_COLOR.v2, note: 'A maxillary (V2) block also covers upper teeth, palate and sinus; a mandibular (V3) block covers lower teeth, tongue sensation and jaw, and weakens chewing muscles.' },
    anatomy: 'Before branching, V2 can be reached in the pterygopalatine fossa and V3 just below foramen ovale. Both lie deep, beside the maxillary artery and skull base openings.',
    uses: ['Major maxillofacial surgery and selected refractory pain, performed by anesthesia or pain specialists'],
    landmark: 'Described suprazygomatic and infrazygomatic approaches exist. No procedural steps are given here: these are outside routine emergency practice.',
    ultrasound: 'Real-time guidance is used to see the fossa, the maxillary artery and the spread.',
    boneGap: false,
    safety: ['Arterial puncture, hematoma, eye or orbital spread, facial nerve weakness, spread toward the skull base and systemic toxicity.', ...commonSafety],
  },
];

export const BLOCK_PHASES = [
  { title: 'Baseline', text: 'Impulses travel from skin to brain. Test and record light touch and pinprick, and facial movement, before anything is injected.' },
  { title: 'Find the landmark and the hazards', text: 'Identify bone, the adjacent artery and vein, and what must not be entered: foramen, orbit, vessel or nerve.' },
  { title: 'Deposit beside the nerve', text: 'Solution is placed around the nerve in small increments with aspiration. It spreads through tissue; it is never pushed into the nerve or a foramen.' },
  { title: 'Sensory conduction stops', text: 'Sodium channels in the soaked segment are blocked, so impulses from the territory cannot pass. Pain usually fades before touch and pressure.' },
  { title: 'Reassess', text: 'Recheck the territory before cutting, note any patchy areas, keep monitoring, and give numb-lip or numb-skin safety advice. Sensation returns as the drug is carried away.' },
];
export const BLOCK_STARTS = [0, 0.2, 0.4, 0.62, 0.82];

export const SAFETY_FLOW = [
  { title: 'Baseline sensation and movement', text: 'Document the nerve territory and facial nerve function before the block, so a traumatic deficit is not blamed on (or hidden by) the anesthetic.' },
  { title: 'Consent, contraindications and risk', text: 'Infection at the site, refusal, allergy to the agent, anticoagulation or bleeding disorder, distorted anatomy, pregnancy, heart or liver disease and prior local anesthetic given today.' },
  { title: 'Sterile technique and monitoring', text: 'Clean skin or mucosa; have monitoring, airway equipment and lipid emulsion available in proportion to the dose and setting.' },
  { title: 'Minimum effective dose', text: 'Count every milligram from every route, including infiltration and topical products.' },
  { title: 'Aspirate, then inject in increments', text: 'A negative aspiration lowers but does not exclude vascular placement. Stop for pain or paresthesia, high resistance or blanching.' },
  { title: 'Never intraneural, intravascular or intraforaminal', text: 'Keep the tip beside the nerve. Head and neck arteries carry even small volumes directly to the brain.' },
  { title: 'Monitor and reassess', text: 'Talk with the patient, watch for toxicity, confirm the block and document agent, concentration, volume and total milligrams.' },
];

export const LAST_PHASES = [
  { title: 'Early warning', text: 'Metallic taste, numb tongue or lips, tinnitus, agitation, confusion or drowsiness. Severe toxicity can also begin without any of these.' },
  { title: 'Seizure', text: 'Stop injecting, call for help and the LAST kit, secure airway and ventilation with oxygen. A benzodiazepine is preferred; hypoxia and acidosis worsen toxicity.' },
  { title: 'Rhythm and pressure failure', text: 'Give 20% lipid emulsion early. Use smaller epinephrine doses than usual (start under 1 mcg/kg) and avoid vasopressin, calcium channel blockers, beta-blockers and further local anesthetic.' },
  { title: 'Arrest or persisting instability', text: 'CPR with the modified resuscitation above, repeat lipid bolus or increase infusion, consider cardiopulmonary bypass, and observe after recovery: at least 2 h after a seizure, 4–6 h after cardiovascular instability.' },
];
export const LAST_STARTS = [0, 0.25, 0.5, 0.75];

/* ---------- Agents and arithmetic ---------- */

export const AGENTS = [
  { agent: 'Lidocaine 2% with epinephrine', onset: 'Infiltration: under 2 min on average. Nerve block: 2–4 min.', duration: 'Pulp at least 60 min; soft tissue about 2½ h (infiltration).', source: 'lidoLabel' as const },
  { agent: 'Articaine 4% with epinephrine', onset: '1–9 min.', duration: 'About 1 h after infiltration; up to about 2 h after nerve block.', source: 'articaineLabel' as const },
  { agent: 'Mepivacaine 3% plain', onset: '30–120 s upper jaw; 1–4 min lower jaw.', duration: 'Operating anesthesia about 20 min upper jaw, 40 min lower jaw.', source: 'mepivacaineLabel' as const },
  { agent: 'Bupivacaine 0.5% with epinephrine', onset: 'Usually 2–10 min.', duration: 'Two to three times lidocaine or mepivacaine; in many patients up to 7 h.', source: 'bupivacaineLabel' as const },
];

/** 1% means 1 g per 100 mL, which is 10 mg in each mL. */
export const mgPerMl = (percent: number) => percent * 10;
export const milligrams = (percent: number, ml: number) => mgPerMl(percent) * ml;
export const cumulativeMg = (doses: { percent: number; ml: number }[]) => doses.reduce((sum, d) => sum + milligrams(d.percent, d.ml), 0);

/**
 * Device registry for the Vascular Access Atlas. Adult, educational. Durations and sizes are typical
 * ranges that vary by product and local policy; they are not selection rules.
 */
import type { SourceId } from './sources';

export type DeviceFamily = 'Peripheral' | 'Central' | 'Dialysis' | 'Artery & bone';

export type Device = {
  id: string;
  name: string;
  short: string;
  family: DeviceFamily;
  /** Where the tip ends decides peripheral versus central, whatever the insertion site. */
  central: boolean | 'none';
  color: string;
  variants?: { id: string; label: string; route: string }[];
  route: string;
  summary: string;
  path: string;
  tip: string;
  dwell: string;
  size: string;
  lumens: string;
  uses: string[];
  avoid: string[];
  risks: string[];
  identify: string;
  nearby: string;
  /** reference vessels tinted as context, and nerve meshes drawn in yellow */
  arteries: string[];
  nerves: string[];
  sources: SourceId[];
};

export const DEVICES: Device[] = [
  {
    id: 'piv', name: 'Short peripheral IV', short: 'PIV', family: 'Peripheral', central: false, color: '#f472b6', route: 'piv',
    summary: 'Catheter-over-needle in a superficial vein. The default for short or urgent therapy when the infusion is safe in a peripheral vein.',
    path: 'Dorsal hand or forearm veins (cephalic, basilic, median antebrachial). The antecubital fossa is used for emergencies and contrast; avoid bending points for longer use.',
    tip: 'A few centimetres beyond the skin, in the same arm vein. Never central.',
    dwell: 'Days. Inspect at least daily and remove when not needed or if it hurts, swells, reddens or fails. CDC: no need to replace adult PIVs more often than every 72–96 h; WHO 2024 accepts scheduled or clinically indicated removal.',
    size: 'About 14–24 gauge, a few centimetres long. A larger bore is a smaller gauge number.',
    lumens: 'One (some have an integrated extension with two ports).',
    uses: ['Routine hydration and most intravenous medicines', 'Blood transfusion', 'Rapid volume: a short, wide peripheral catheter in a large vein is preferred where feasible', 'Contrast injection, with a site and catheter rated for it', 'Brief, closely monitored peripheral vasopressor under local protocol while central access is arranged'],
    avoid: ['Infected, burned or injured skin at the site', 'Thrombosed, hard or sclerosed vein', 'Arm with an AV fistula or graft', 'Vein preservation needed in advanced kidney disease: prefer hand veins', 'Long courses of irritant or hyperosmolar infusions'],
    risks: ['Infiltration and extravasation', 'Phlebitis', 'Dislodgement', 'Occlusion', 'Haematoma', 'Infection (less often than central lines, but real)'],
    identify: 'Short, colour-coded hub right at the skin on the hand or forearm.',
    nearby: 'Superficial radial nerve at the lateral wrist; lateral and medial antebrachial cutaneous nerves; brachial artery and median nerve at the medial antecubital fossa.',
    arteries: ['radial-a.r', 'brachial-a.r'], nerves: ['Median nerve.r'],
    sources: ['who24', 'cdc', 'ssc', 'ins'],
  },
  {
    id: 'extended', name: 'Extended-dwell (long) peripheral catheter', short: 'Long PIV', family: 'Peripheral', central: false, color: '#fb923c', route: 'extended',
    summary: 'A longer peripheral catheter, usually placed with ultrasound into a deeper forearm or upper-arm vein so that enough catheter stays inside the vessel.',
    path: 'Basilic, cephalic or brachial vein in the forearm or arm.',
    tip: 'Peripheral, distal to the axilla.',
    dwell: 'Days to about two weeks depending on the product, its labelling and policy.',
    size: 'Longer than a standard PIV (often roughly 4.5–8 cm), commonly 18–22 gauge.',
    lumens: 'Usually one.',
    uses: ['Difficult venous access', 'A deeper target where a short catheter would pull out', 'Peripheral-compatible therapy expected to outlast a standard PIV'],
    avoid: ['Central-only infusions', 'Same local contraindications as a PIV', 'Vein too small for the catheter'],
    risks: ['Infiltration that is deep and noticed late', 'Thrombosis', 'Arterial or nerve injury in the upper arm', 'Dislodgement'],
    identify: 'Looks like a PIV with a longer catheter; check the label or insertion note, because it is easy to mistake for a midline.',
    nearby: 'Brachial artery and median nerve deep to the basilic vein.',
    arteries: ['brachial-a.r'], nerves: ['Median nerve.r', 'Ulnar nerve.r'],
    sources: ['ins', 'shm'],
  },
  {
    id: 'midline', name: 'Midline catheter', short: 'Midline', family: 'Peripheral', central: false, color: '#facc15', route: 'midline',
    summary: 'A peripheral catheter inserted in the upper arm whose tip stays at or below the axilla. It looks like a PICC from outside but is NOT a central line.',
    path: 'Upper-arm basilic (often), brachial or cephalic vein, ending before the thorax.',
    tip: 'At or below the axillary fold, in the arm or axillary vein.',
    dwell: 'Intermediate. MAGIC favours a midline over a PICC for peripherally compatible therapy of about 6–14 days.',
    size: 'Roughly 8–25 cm, 3–5 French.',
    lumens: 'One or two.',
    uses: ['Peripherally compatible antibiotics or fluids for an intermediate course', 'Difficult access without a central indication'],
    avoid: ['Continuous vesicant infusions, parenteral nutrition, or extremes of pH or osmolarity (INS)', 'Central-only medicines; follow the drug-specific policy', 'Kidney-failure vein preservation concerns', 'Known thrombosis in that arm or ipsilateral AV fistula or graft'],
    risks: ['Deep vein thrombosis', 'Occlusion', 'Extravasation that is masked in a deep vein', 'Phlebitis', 'Infection'],
    identify: 'External hub on the upper arm, often confused with a PICC. Check the documentation and length before infusing anything central-only; image the tip if unsure.',
    nearby: 'Brachial artery, median and ulnar nerves beside the deep arm veins.',
    arteries: ['brachial-a.r', 'axillary-a.r'], nerves: ['Median nerve.r', 'Ulnar nerve.r'],
    sources: ['ins', 'magic', 'midlineCohort', 'who24'],
  },
  {
    id: 'picc', name: 'Peripherally inserted central catheter (PICC)', short: 'PICC', family: 'Central', central: true, color: '#22d3ee', route: 'picc',
    summary: 'Enters an upper-arm vein and ends in a central vein. Central for infusion purposes, peripheral at the insertion site.',
    path: 'Basilic (often preferred) → axillary → subclavian → brachiocephalic → superior vena cava. Brachial veins run with the artery and median nerve; the cephalic route turns sharply at its junction with the axillary vein.',
    tip: 'Lower superior vena cava at or near the cavoatrial junction (adults).',
    dwell: 'Weeks to months.',
    size: 'About 50–60 cm before trimming; 3–6 French; one to three lumens. Use the fewest lumens needed.',
    lumens: 'One to three.',
    uses: ['Long antibiotic courses', 'Parenteral nutrition and many central-compatible or irritant infusions', 'Some chemotherapy', 'Frequent blood sampling with poor peripheral access'],
    avoid: ['CKD or kidney replacement therapy: talk to nephrology first (arm vein preservation)', 'Ipsilateral AV fistula or graft', 'Thrombosis or central venous stenosis on that side', 'Infection, burn or trauma at the site', 'Vein too small for the catheter', 'Active bacteraemia when the line can wait', 'Rapid large-volume resuscitation: long and narrow'],
    risks: ['Deep vein thrombosis', 'Malposition (ipsilateral neck vein, opposite side, coiling)', 'Bloodstream infection', 'Occlusion', 'Arterial or median-nerve injury', 'Catheter fracture or migration'],
    identify: 'Upper-arm exit with a long external segment or wings, clamps per lumen, securement device. Documentation gives trimmed length, external length and tip position.',
    nearby: 'Brachial artery and median nerve in the arm; axillary artery and brachial plexus in the axilla.',
    arteries: ['brachial-a.r', 'axillary-a.r', 'subclavian-a.r'], nerves: ['Median nerve.r', 'Ulnar nerve.r'],
    sources: ['asra', 'magic', 'acr', 'who24', 'kdoqi'],
  },
  {
    id: 'cvc', name: 'Non-tunnelled central venous catheter', short: 'CVC', family: 'Central', central: true, color: '#a78bfa', route: 'cvc-ij',
    variants: [{ id: 'ij', label: 'Internal jugular', route: 'cvc-ij' }, { id: 'sc', label: 'Subclavian / axillary', route: 'cvc-sc' }, { id: 'fem', label: 'Femoral', route: 'cvc-fem' }],
    summary: 'Short-term central access straight into a large vein, for urgent and critical care.',
    path: 'Internal jugular (beside the carotid artery and vagus, pleura below); subclavian or infraclavicular axillary (artery, pleura, clavicle and first rib); or common femoral below the inguinal ligament (artery and nerve lateral, with variation).',
    tip: 'Neck and chest approaches: lower SVC or cavoatrial junction. Femoral: inferior vena cava, according to catheter length and type.',
    dwell: 'Days to about two weeks; remove as soon as it is no longer essential. If placed without reliable asepsis, replace as soon as possible (CDC: within 48 h).',
    size: 'Commonly about 7 French and 15–30 cm for adult triple-lumen catheters; large-bore introducers differ.',
    lumens: 'One to five. Lumen colours and roles are NOT standardised: read the printed gauge and label.',
    uses: ['Vasopressors and other infusions that need central delivery', 'Incompatible infusions needing separate lumens', 'Haemodynamic monitoring and frequent sampling', 'No adequate peripheral access'],
    avoid: ['Infected or injured skin at the site', 'Thrombosed or stenosed target vein', 'Subclavian route in dialysis or advanced kidney disease (stenosis risk)', 'Coagulopathy or anticoagulation: weigh site (compressibility) against urgency; no single platelet cut-off applies', 'Do not delay time-critical therapy just to obtain central access'],
    risks: ['Arterial puncture or cannulation', 'Pneumothorax or haemothorax (chest and neck)', 'Arrhythmia from wire or tip', 'Air embolism', 'Thrombosis', 'Bloodstream infection', 'Retained guidewire'],
    identify: 'Short catheter sutured or secured at the neck, below the clavicle or in the groin, with several clamped extension legs.',
    nearby: 'Carotid artery, vagus and phrenic nerves, pleura; subclavian/axillary artery and brachial plexus; femoral artery and nerve.',
    arteries: ['cca.r', 'subclavian-a.r', 'axillary-a.r', 'femoral-a.r'], nerves: ['Vagus nerve (X).r', 'Femoral nerve.r'],
    sources: ['cdc', 'who26', 'acr', 'shm', 'ssc'],
  },
  {
    id: 'tunneled', name: 'Tunnelled cuffed catheter (Hickman, Broviac, Leonard)', short: 'Hickman', family: 'Central', central: true, color: '#34d399', route: 'tunneled',
    summary: 'An external central catheter that travels under the skin before it enters a vein. A fabric (Dacron) cuff in the tunnel lets tissue grow in.',
    path: 'Chest-wall exit site → subcutaneous tunnel with cuff → venotomy (usually internal jugular) → superior vena cava.',
    tip: 'Cavoatrial junction region.',
    dwell: 'Months to years.',
    size: 'Broviac catheters are smaller-bore (often paediatric); Hickman catheters are larger. One to three lumens.',
    lumens: 'One to three external lumens with clamps.',
    uses: ['Long-term frequent therapy: chemotherapy, parenteral nutrition, blood products', 'Stem-cell or apheresis-capable variants where designed for it'],
    avoid: ['Uncontrolled bacteraemia when placement can wait', 'Central venous occlusion', 'Infected or irradiated chest wall', 'Severe uncorrected coagulopathy (specialist decision)'],
    risks: ['Exit-site and tunnel infection', 'Bloodstream infection', 'Thrombosis', 'Dislodgement before the cuff heals', 'Catheter damage or leak'],
    identify: 'Tubes leaving the chest wall (not the neck or arm) with a small healed neck incision; the cuff may be felt under the skin near the exit.',
    nearby: 'Clavicle, internal jugular vein, carotid artery and pleura at the venotomy.',
    arteries: ['cca.r', 'subclavian-a.r'], nerves: ['Vagus nerve (X).r'],
    sources: ['mskTunneled', 'cdc', 'acr', 'who26'],
  },
  {
    id: 'port', name: 'Implanted chest port', short: 'Chest port', family: 'Central', central: true, color: '#60a5fa', route: 'port',
    summary: 'A reservoir with a self-sealing septum entirely under the skin. Nothing is outside the body unless it is accessed.',
    path: 'Subcutaneous pocket below the clavicle → tunnelled catheter → internal jugular (or subclavian) → superior vena cava.',
    tip: 'Cavoatrial junction region.',
    dwell: 'Months to years.',
    size: 'Single or double reservoir. Only power-injectable if rated, with a matching power-injectable needle.',
    lumens: 'One or two, each with its own septum.',
    uses: ['Intermittent long-term therapy such as chemotherapy', 'People who want to swim and bathe between treatments, once healed and de-accessed'],
    avoid: ['Infection or broken skin over the pocket', 'Active bacteraemia when placement can wait', 'Access by untrained staff or with a standard hypodermic needle'],
    risks: ['Pocket infection', 'Bloodstream infection', 'Thrombosis', 'Needle dislodgement with extravasation', 'Catheter pinch-off and fracture (subclavian route)', 'Port rotation'],
    identify: 'Firm raised disc under the chest skin with a small scar. Ask for the implant card to confirm power-injection rating. Access only with a non-coring (Huber) needle.',
    nearby: 'Pectoral fascia, clavicle, internal jugular vein.',
    arteries: ['cca.r', 'subclavian-a.r'], nerves: ['Vagus nerve (X).r'],
    sources: ['mskPort', 'acr', 'cdc'],
  },
  {
    id: 'armport', name: 'Implanted arm port', short: 'Arm port', family: 'Central', central: true, color: '#818cf8', route: 'armport',
    summary: 'The same implanted idea with a small reservoir in the arm and a PICC-like central course.',
    path: 'Arm pocket → basilic or brachial vein → axillary → subclavian → superior vena cava.',
    tip: 'Cavoatrial junction region.',
    dwell: 'Months to years.',
    size: 'Low-profile reservoir.',
    lumens: 'Usually one.',
    uses: ['Long-term intermittent therapy when a chest pocket is unsuitable'],
    avoid: ['Kidney disease needing arm vein preservation', 'Ipsilateral AV fistula or graft', 'Arm thrombosis or infection'],
    risks: ['Arm vein thrombosis', 'Pocket infection', 'Needle dislodgement', 'Occlusion'],
    identify: 'Small disc under the skin of the upper arm. Do not take blood pressure or place a PIV over it.',
    nearby: 'Brachial artery, median and ulnar nerves.',
    arteries: ['brachial-a.r', 'axillary-a.r'], nerves: ['Median nerve.r', 'Ulnar nerve.r'],
    sources: ['acr', 'mskPort'],
  },
  {
    id: 'hd-temp', name: 'Non-tunnelled dialysis catheter', short: 'Temporary HD', family: 'Dialysis', central: true, color: '#f87171', route: 'hd-temp',
    summary: 'Large double-lumen catheter for urgent kidney replacement therapy. “Arterial” and “venous” are directions of the machine circuit: both lumens sit in a vein.',
    path: 'Right internal jugular preferred; femoral when needed. Subclavian is avoided to protect the veins that drain a future fistula.',
    tip: 'Device- and site-specific: typically lower SVC / cavoatrial junction from the neck; a longer catheter into the IVC from the groin.',
    dwell: 'Short term, commonly under two weeks; convert to tunnelled if therapy continues.',
    size: 'Large bore (about 11–14 French) with staggered tip openings.',
    lumens: 'Two large (red “arterial” draw, blue “venous” return), sometimes a third small lumen for infusions.',
    uses: ['Urgent haemodialysis, haemofiltration or apheresis'],
    avoid: ['Routine medicines or blood draws, except as nephrology policy allows', 'Subclavian route', 'Removing or flushing the lock without dialysis training'],
    risks: ['Bleeding', 'Infection', 'Thrombosis and poor flow', 'Central stenosis', 'Air embolism', 'Recirculation'],
    identify: 'Thick catheter with red and blue limbs and large clamps. The lock volume is printed on each limb.',
    nearby: 'Carotid artery and pleura (neck); femoral artery and nerve (groin).',
    arteries: ['cca.r', 'subclavian-a.r'], nerves: ['Vagus nerve (X).r'],
    sources: ['kdoqi', 'cdc', 'acr'],
  },
  {
    id: 'hd-tunneled', name: 'Tunnelled dialysis catheter', short: 'Tunnelled HD', family: 'Dialysis', central: true, color: '#fda4af', route: 'hd-tunneled',
    summary: 'Cuffed, tunnelled dialysis catheter used while longer-term access is planned or when a fistula or graft is not possible.',
    path: 'Chest exit → tunnel and cuff → right internal jugular (preferred) → superior vena cava → right atrium.',
    tip: 'Often in the mid right atrium per KDOQI and the dialysis service. This differs from the usual CVC or PICC target.',
    dwell: 'Weeks to months or longer, reviewed against the kidney life-plan.',
    size: 'Large bore, cuffed; length chosen for side and body habitus.',
    lumens: 'Two large limbs.',
    uses: ['Ongoing haemodialysis without a usable fistula or graft'],
    avoid: ['Using it as general IV access', 'Heparin or other lock changes outside the dialysis protocol', 'Subclavian route'],
    risks: ['Bloodstream infection', 'Exit-site and tunnel infection', 'Fibrin sheath and low flow', 'Central vein stenosis or thrombosis', 'Arrhythmia'],
    identify: 'Two thick red and blue limbs leaving the chest wall.',
    nearby: 'Internal jugular vein, carotid artery, pleura, right atrium.',
    arteries: ['cca.r', 'subclavian-a.r'], nerves: ['Vagus nerve (X).r'],
    sources: ['kdoqi', 'cdc'],
  },
  {
    id: 'art-radial', name: 'Arterial line (radial or femoral)', short: 'Arterial', family: 'Artery & bone', central: 'none', color: '#ef4444', route: 'art-radial',
    variants: [{ id: 'radial', label: 'Radial', route: 'art-radial' }, { id: 'femoral', label: 'Femoral', route: 'art-femoral' }],
    summary: 'A comparison, not venous access: a catheter in an ARTERY for continuous pressure monitoring and blood sampling.',
    path: 'Radial artery at the wrist, or common femoral artery below the inguinal ligament.',
    tip: 'In the artery, pointing toward the heart, against arterial flow direction.',
    dwell: 'As long as monitoring is needed.',
    size: 'Small-bore, pressure-rated catheter with a transducer and pressurised flush bag.',
    lumens: 'One.',
    uses: ['Beat-to-beat blood pressure', 'Frequent arterial blood gases'],
    avoid: ['NEVER give intravenous medicines through it', 'Poor collateral flow or ischaemic limb', 'Infection at the site', 'AV fistula or graft in that limb'],
    risks: ['Distal ischaemia', 'Haemorrhage if disconnected', 'Pseudoaneurysm', 'Thrombosis', 'Infection', 'Inadvertent drug injection'],
    identify: 'Stiff pressure tubing to a transducer and monitor, usually labelled red “ARTERIAL”.',
    nearby: 'Radial: flexor carpi radialis tendon, venae comitantes, superficial radial nerve. Femoral: vein medial, nerve lateral.',
    arteries: ['radial-a.r', 'femoral-a.r'], nerves: ['Median nerve.r', 'Femoral nerve.r'],
    sources: ['shm', 'cdc', 'who24'],
  },
  {
    id: 'io', name: 'Intraosseous access', short: 'IO', family: 'Artery & bone', central: 'none', color: '#fcd34d', route: 'io',
    summary: 'A rigid needle into bone marrow for emergencies when a vein cannot be obtained in time. It is not a vein catheter.',
    path: 'Proximal humerus, proximal tibia or other sites on the device labelling; marrow sinusoids drain into the venous system.',
    tip: 'In the marrow cavity.',
    dwell: 'Temporary bridge. Remove as soon as other access works, within the device’s labelled limit (commonly 24 h).',
    size: 'Device-specific needle length chosen for tissue depth.',
    lumens: 'One.',
    uses: ['Cardiac arrest, shock or other immediate need when IV access is delayed or fails', 'Fluids, blood and most emergency medicines with pressure infusion'],
    avoid: ['Fracture or major vascular injury of that limb', 'Infection at the site', 'Previous IO attempt or orthopaedic hardware in that bone', 'Severe bone disease such as osteogenesis imperfecta'],
    risks: ['Extravasation and compartment syndrome', 'Dislodgement (humerus: keep the arm adducted)', 'Pain on infusion in awake patients', 'Osteomyelitis (uncommon)'],
    identify: 'Rigid hub at the shoulder or below the knee with a wristband giving the insertion time.',
    nearby: 'Humerus: axillary nerve and biceps tendon; tibia: growth plate in children.',
    arteries: ['axillary-a.r'], nerves: [],
    sources: ['ins'],
  },
];

export const DEVICE_BY_ID = new Map(DEVICES.map((d) => [d.id, d]));
export const FAMILIES: DeviceFamily[] = ['Peripheral', 'Central', 'Dialysis', 'Artery & bone'];

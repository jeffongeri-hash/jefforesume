/** Complication mini-cases and a self-check quiz. Teaching, not patient diagnosis. */
import type { SourceId } from './sources';
import type { ScenarioId, SiteId } from './sono';

export type CutScene = 'infiltration' | 'extravasation' | 'phlebitis' | 'hematoma' | 'exit-infection' | 'bsi' | 'occlusion' | 'dvt' | 'damage' | 'air' | 'pneumothorax' | 'hemothorax' | 'irritation' | 'pinch' | 'arterial';
export type CutImage = { type: 'sono'; site: SiteId; scenario: ScenarioId; angle?: number; caption: string } | { type: 'fluid' | 'hematoma' | 'effusion'; caption: string } | { type: 'lung'; caption: string } | { type: 'none'; caption: string };

export type Complication = {
  id: CutScene;
  title: string;
  urgent: boolean;
  story: string;
  signs: string[];
  why: string;
  first: string[];
  escalate: string;
  image: CutImage;
  sources: SourceId[];
};

export const COMPLICATIONS: Complication[] = [
  {
    id: 'infiltration', title: 'Infiltration (non-vesicant)', urgent: false,
    story: 'A forearm PIV running saline: the patient says the arm feels tight and the pump has started to alarm.',
    signs: ['Cool, pale, taut skin around the site', 'Swelling; slowed or stopped flow', 'Blood return may be absent, or misleadingly present'],
    why: 'The tip or a back-wall hole delivers fluid into tissue instead of the vein.',
    first: ['Stop the infusion', 'Compare limbs, outline the swelling', 'Remove the catheter and restart elsewhere once you know the fluid is non-vesicant', 'Elevate and reassess'],
    escalate: 'Large volume, tense compartment, altered sensation or pulses: urgent surgical review.',
    image: { type: 'fluid', caption: 'Dark fluid tracking between bright fat lobules (cobblestoning).' },
    sources: ['ins'],
  },
  {
    id: 'extravasation', title: 'Vesicant extravasation', urgent: true,
    story: 'Noradrenaline through an antecubital PIV. The skin proximal to the site has turned white and the patient reports burning.',
    signs: ['Pain or burning, blanching or redness', 'Swelling, later blistering or necrosis', 'May be painless in sedated patients'],
    why: 'A vasoconstrictor or cytotoxic agent injures tissue that it was never meant to reach.',
    first: ['Stop the infusion at once and move it to another access so support is not interrupted', 'Do NOT flush', 'Keep the catheter in for now: aspirate and give the agent-specific antidote through or around it as the protocol says', 'Call the prescriber and pharmacist; mark, photograph, elevate; warm or cold as the agent requires'],
    escalate: 'Vasopressor or chemotherapy extravasation is time-critical: antidote (for example phentolamine for noradrenaline) per label and pharmacy protocol, then plastics or oncology.',
    image: { type: 'fluid', caption: 'Fluid tracking in subcutaneous tissue beside the vein.' },
    sources: ['ins', 'ssc'],
  },
  {
    id: 'phlebitis', title: 'Phlebitis', urgent: false,
    story: 'Two days of antibiotic through a PIV at the wrist crease; a tender red line now runs up the forearm.',
    signs: ['Pain, warmth, redness along the vein', 'Palpable cord', 'Pus suggests infection'],
    why: 'The vein lining is irritated mechanically (movement, size), chemically (infusate) or by infection.',
    first: ['Remove a peripheral catheter showing phlebitis', 'Choose a different vein or device', 'For an early mechanical phlebitis with a PICC, follow the unit protocol and re-check closely', 'Scan if a cord or swelling suggests thrombus'],
    escalate: 'Fever, purulence, spreading erythema or a clot near the deep veins.',
    image: { type: 'sono', site: 'arm', scenario: 'phlebitis', caption: 'Thick-walled, non-compressible superficial vein with bright surrounding fat.' },
    sources: ['cdc', 'ins'],
  },
  {
    id: 'hematoma', title: 'Haematoma', urgent: false,
    story: 'A failed internal jugular pass in an anticoagulated patient; the neck is now visibly fuller.',
    signs: ['Swelling and bruising, growing or pulsatile', 'Neck: hoarseness, stridor, difficulty swallowing', 'Groin or above the ligament: flank pain, falling blood pressure'],
    why: 'Blood leaves a punctured artery or vein, more so with coagulopathy.',
    first: ['Firm direct pressure where the vessel is compressible', 'Mark the edge and re-check often', 'Review anticoagulation and coagulation', 'Ultrasound for pseudoaneurysm'],
    escalate: 'Expanding neck haematoma is an airway emergency; suspected retroperitoneal bleeding needs immediate imaging and specialists.',
    image: { type: 'hematoma', caption: 'Mixed-echo collection outside the vessel.' },
    sources: ['shm', 'arterialInjury'],
  },
  {
    id: 'exit-infection', title: 'Exit-site, tunnel or pocket infection', urgent: true,
    story: 'A Hickman catheter: the skin is tender and red for several centimetres along the tunnel.',
    signs: ['Exit site: redness, crust or pus close to the exit', 'Tunnel: tenderness or redness more than about 2 cm along the track', 'Pocket: red, warm, fluctuant port pocket'],
    why: 'Skin organisms travel along the outside of the catheter or are inoculated at access.',
    first: ['Do not access an inflamed port', 'Swab drainage and draw blood cultures', 'Look for systemic sepsis'],
    escalate: 'Tunnel and pocket infections usually need device removal; uncomplicated exit-site infection may be treated with the line in place.',
    image: { type: 'fluid', caption: 'Fluid around the tunnelled catheter or within a port pocket.' },
    sources: ['idsa', 'cdc'],
  },
  {
    id: 'bsi', title: 'Bloodstream infection', urgent: true,
    story: 'A patient with a PICC develops rigors an hour after the line is flushed.',
    signs: ['Fever, rigors, hypotension, confusion', 'The exit site often looks completely normal', 'Rigors with flushing are a strong clue'],
    why: 'Bacteraemia = organisms in blood from any source. CLABSI = a surveillance label (bloodstream infection with a central line, no other source identified). CRBSI = a clinical diagnosis proving the catheter is the source (paired cultures or catheter culture).',
    first: ['Treat sepsis: do not delay antibiotics for a hard-to-get culture', 'Paired cultures from each lumen and a peripheral vein first when possible', 'Look for other sources', 'Decide removal versus salvage with infectious diseases'],
    escalate: 'Septic shock, Staphylococcus aureus, Candida, persistent bacteraemia, endocarditis or suppurative thrombosis generally mean removal. Fever alone does not.',
    image: { type: 'sono', site: 'arm', scenario: 'catheter-thrombus', angle: 90, caption: 'Catheter with surrounding echogenic material. Ultrasound cannot show whether it is infected.' },
    sources: ['idsa', 'cdc'],
  },
  {
    id: 'occlusion', title: 'Occlusion', urgent: false,
    story: 'A port flushes but no blood comes back.',
    signs: ['Cannot infuse, cannot aspirate, or both', 'Positional function suggests mechanical', 'Sudden block after incompatible drugs suggests precipitate'],
    why: 'Mechanical (clamp, kink, needle position, pinch-off), thrombotic (fibrin tail or sheath, clot) or precipitate (drug or lipid).',
    first: ['Never force a flush', 'Check clamps, dressing, kinks, patient position and the port needle', 'Review what was infused', 'Confirm tip position and look for thrombosis'],
    escalate: 'Thrombotic occlusion: catheter-clearance alteplase (Cathflo, 2 mg formulation) only per label, device and protocol. This is not the systemic stroke or PE dose. Precipitates need pharmacist-directed agents.',
    image: { type: 'sono', site: 'infraclav', scenario: 'catheter', angle: 90, caption: 'A visible catheter does not show why it is blocked.' },
    sources: ['ins', 'cathflo'],
  },
  {
    id: 'dvt', title: 'Catheter-related deep vein thrombosis', urgent: true,
    story: 'Ten days after PICC insertion the arm is heavier and 3 cm larger than baseline.',
    signs: ['Arm, neck or face swelling and ache', 'Prominent superficial veins', 'May be silent', 'Sudden breathlessness or pleuritic pain: think PE'],
    why: 'Wall injury, a catheter that fills too much of the vein, and patient factors such as cancer.',
    first: ['Compression and Doppler from arm to neck', 'Assess for pulmonary embolism', 'Anticoagulation decision with bleeding risk', 'A needed, working, well-positioned catheter is often kept and anticoagulated rather than pulled reflexively'],
    escalate: 'Signs of PE, limb threat or SVC syndrome. Central veins under the clavicle and in the chest may need CT or venography.',
    image: { type: 'sono', site: 'arm', scenario: 'dvt', caption: 'Non-compressible vein filled with echoes, no flow.' },
    sources: ['shm', 'ins'],
  },
  {
    id: 'damage', title: 'Break, leak or dislodgement', urgent: true,
    story: 'A tunnelled catheter snags on a chair and fluid drips from a split in the external segment.',
    signs: ['Leak, split or swelling on infusion', 'External length has changed', 'Cuff visible'],
    why: 'Traction, sharp objects, over-pressure or repeated clamping at one point.',
    first: ['Clamp between the damage and the patient', 'Cover with a sterile dressing; stop using the line', 'Lay the patient flat if air may have entered', 'Never push a dislodged catheter back in'],
    escalate: 'Repair only with the matching manufacturer kit by trained staff; check the tip after any movement.',
    image: { type: 'none', caption: 'This is found by inspection, not ultrasound.' },
    sources: ['mskTunneled', 'ins'],
  },
  {
    id: 'air', title: 'Air embolism', urgent: true,
    story: 'A jugular CVC hub is left open while the patient sits up; they suddenly gasp and become hypotensive.',
    signs: ['Sudden breathlessness, cough, chest pain', 'Hypotension, hypoxaemia, fall in end-tidal CO₂', 'Stroke-like signs if air reaches the arteries'],
    why: 'Negative venous pressure with breathing draws air through an open line or a tract after removal.',
    first: ['Close the entry: clamp or cover', 'Head-down, left-side-down position', '100 % oxygen', 'Call for emergency help and support circulation; aspirate from a central catheter if trained'],
    escalate: 'Immediate resuscitation team; hyperbaric therapy for severe or neurological cases.',
    image: { type: 'none', caption: 'Bright mobile echoes may be seen in the right heart; do not delay treatment to scan.' },
    sources: ['airEmbolism'],
  },
  {
    id: 'pneumothorax', title: 'Pneumothorax', urgent: true,
    story: 'After a subclavian attempt the patient is breathless and the right side moves less.',
    signs: ['Breathlessness, pleuritic pain, reduced breath sounds', 'Tension: hypotension and rising airway pressure'],
    why: 'The needle crossed the pleura into the lung.',
    first: ['Oxygen and assess haemodynamics', 'Lung ultrasound on both sides, compared with before the procedure', 'Chest radiograph when stable'],
    escalate: 'Tension physiology is treated immediately, without waiting for imaging.',
    image: { type: 'lung', caption: 'Sliding produces a grainy “seashore”; absent sliding a “barcode”. Absence is not specific: apnoea, adhesions and mainstem intubation also abolish it.' },
    sources: ['shm'],
  },
  {
    id: 'hemothorax', title: 'Haemothorax or infusion into the chest', urgent: true,
    story: 'Minutes after a difficult neck line the blood pressure falls and the right base is dull.',
    signs: ['Hypotension, breathlessness, dullness', 'New effusion', 'No free blood return from a lumen'],
    why: 'A vessel is torn or the catheter lies outside the vein and infuses into the pleura or mediastinum.',
    first: ['Stop infusions through the line', 'Ultrasound the chest', 'Resuscitate and cross-match'],
    escalate: 'Thoracic surgery or interventional radiology; do not remove a large catheter before a plan exists.',
    image: { type: 'effusion', caption: 'Fluid above the diaphragm.' },
    sources: ['arterialInjury', 'shm'],
  },
  {
    id: 'irritation', title: 'Cardiac irritation and perforation', urgent: true,
    story: 'During wire advancement the monitor shows a run of ventricular ectopics.',
    signs: ['Palpitations, ectopy, tachyarrhythmia', 'Later: tamponade with hypotension and distended neck veins'],
    why: 'A wire or catheter tip touches the atrial or ventricular wall.',
    first: ['Withdraw the wire a few centimetres, keeping hold of it', 'Reposition a deep catheter with tip verification', 'Echo if unstable'],
    escalate: 'Persistent arrhythmia or any effusion.',
    image: { type: 'none', caption: 'Echo can show the wire or catheter in the right heart.' },
    sources: ['shm', 'ins'],
  },
  {
    id: 'pinch', title: 'Pinch-off and catheter fracture', urgent: true,
    story: 'A subclavian port infuses only when the arm is raised; flushing now hurts under the clavicle.',
    signs: ['Positional occlusion relieved by moving the shoulder', 'Pain or swelling near the clavicle on infusion', 'Palpitations or chest pain if a fragment embolises'],
    why: 'The catheter is compressed between the clavicle and first rib and can wear through.',
    first: ['Stop infusing', 'Chest radiograph looking for narrowing or a break', 'Keep a suspected fragment patient monitored'],
    escalate: 'Interventional radiology: removal, and retrieval of any embolised fragment.',
    image: { type: 'none', caption: 'The segment lies in acoustic shadow; radiography or fluoroscopy is needed.' },
    sources: ['ins'],
  },
  {
    id: 'arterial', title: 'Arterial entry', urgent: true,
    story: 'After dilating for a neck line, bright blood pulses from the hub.',
    signs: ['Pulsatile bright flow (can be absent in shock or hypoxia)', 'Arterial pressure trace or gas', 'Stroke signs, limb ischaemia, haematoma'],
    why: 'The needle, wire or dilator entered an artery, often after passing through the vein.',
    first: ['A small finder needle: withdraw and press', 'A large dilator or catheter: LEAVE IT IN, do not pull blindly', 'Transduce, stop infusions'],
    escalate: 'Urgent vascular surgery or interventional radiology to plan removal and repair.',
    image: { type: 'sono', site: 'neck', scenario: 'overlap', caption: 'Stacked vein and artery: a posterior-wall pass reaches the artery.' },
    sources: ['arterialInjury', 'shm'],
  },
];

export const QUIZ: { q: string; options: string[]; answer: number; why: string }[] = [
  { q: 'A midline’s tip normally lies…', options: ['In the lower superior vena cava', 'At or below the axilla', 'In the right atrium'], answer: 1, why: 'It is a peripheral device, whatever it looks like outside.' },
  { q: 'Noradrenaline extravasates from a PIV. What is wrong to do first?', options: ['Stop the infusion', 'Flush the catheter to clear it', 'Keep the catheter for aspiration or antidote per protocol'], answer: 1, why: 'Flushing pushes more vesicant into the tissue.' },
  { q: 'Lung sliding disappears after a subclavian line. This means…', options: ['Pneumothorax is certain', 'Pneumothorax is a concern that needs context and confirmation', 'Nothing'], answer: 1, why: 'Presence of sliding rules it out locally; absence has other causes.' },
  { q: 'A dilator has gone into the carotid artery. The safest step is…', options: ['Pull it and press', 'Leave it and call vascular or interventional help', 'Infuse slowly and watch'], answer: 1, why: 'Removing a large-bore device can cause uncontrolled bleeding or stroke.' },
  { q: 'A short-axis view shows a bright dot inside the vein. It is…', options: ['Certainly the needle tip', 'Tip or shaft: slide or fan to find where it disappears', 'An air bubble'], answer: 1, why: 'The shaft looks identical to the tip in a single cross-section.' },
  { q: 'Which access should a patient with advanced CKD usually avoid without nephrology input?', options: ['Hand-vein PIV', 'PICC', 'Tunnelled jugular catheter'], answer: 1, why: 'Arm veins are needed for future dialysis access.' },
  { q: 'A prompt right-atrial saline swirl after PICC placement…', options: ['Proves the tip is at the cavoatrial junction', 'Supports a nearby tip but cannot exclude a deep tip or every malposition', 'Replaces documentation'], answer: 1, why: 'It is a screening adjunct in trained hands.' },
  { q: 'The dialysis catheter limb labelled “arterial” sits in…', options: ['An artery', 'A central vein', 'The pleura'], answer: 1, why: 'The names describe the machine circuit.' },
];

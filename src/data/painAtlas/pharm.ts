import type { Pt } from './geometry';
import type { SourceId } from './sources';

export const INJURY_SIZE = [1536, 1024] as const;
export const CORD_SIZE = [1536, 1024] as const;

export const NOCI_PHASES = [
  { title: 'Injury and transduction', text: 'Cutting and crushing open ion channels on free nerve endings. Damaged cells spill potassium and hydrogen ions; the stimulus becomes an electrical signal.' },
  { title: 'Peripheral sensitization', text: 'Bradykinin, prostaglandins, histamine, serotonin, cytokines and nerve growth factor lower the firing threshold. Gentle pressure and warmth now hurt: hyperalgesia.' },
  { title: 'Two speeds of conduction', text: 'Thin myelinated Aδ fibres carry the first sharp, well-placed pain. Unmyelinated C fibres follow with slower burning or aching pain.' },
  { title: 'Dorsal horn synapse', text: 'The afferent releases glutamate, which acts fast on the next neuron, and peptides such as substance P, which prolong and amplify the signal.' },
  { title: 'Crossing and ascent', text: 'Second-order axons cross in the anterior white commissure, climb in the opposite spinothalamic tract to the thalamus, then reach sensory, insular and cingulate cortex.' },
  { title: 'Descending modulation', text: 'Periaqueductal grey and the rostral medulla send fibres down that can turn the dorsal horn signal down or up. Attention, fear, sleep and expectation act here.' },
];
export const NOCI_STARTS = [0, 0.16, 0.32, 0.5, 0.66, 0.83];

export const AFFERENTS = {
  aDelta: [[752, 335], [690, 420], [620, 468], [500, 425], [390, 410], [280, 405], [140, 455]] as Pt[],
  cFibre: [[800, 440], [740, 520], [640, 525], [520, 455], [390, 428], [280, 425], [140, 475]] as Pt[],
};

export const MEDIATORS = [
  { id: 'bk', label: 'Bradykinin', at: [640, 250] as Pt },
  { id: 'pg', label: 'Prostaglandins', at: [885, 250] as Pt },
  { id: 'ion', label: 'H⁺ and K⁺', at: [870, 390] as Pt },
  { id: 'hist', label: 'Histamine, serotonin', at: [610, 370] as Pt },
  { id: 'ngf', label: 'Cytokines, NGF', at: [900, 520] as Pt },
];

export const CORD_PATHS = {
  primary: [[20, 455], [120, 420], [240, 340], [340, 305], [450, 262], [600, 175], [690, 205], [735, 300]] as Pt[],
  second: [[735, 300], [800, 420], [912, 525], [1040, 600], [1170, 660], [1245, 690]] as Pt[],
  descending: [[555, 265], [630, 270], [690, 290], [735, 300]] as Pt[],
};

export type Perception = 'calm' | 'threat';
export const PERCEPTION: Record<Perception, { label: string; gain: number; text: string }> = {
  calm: { label: 'Rested, informed, safe', gain: 0.55, text: 'Descending inhibition tends to dominate. The same injury can register as less intense and less distressing.' },
  threat: { label: 'Frightened, sleepless, catastrophizing', gain: 1, text: 'Descending facilitation and attention amplify the signal. The report of pain is real even when the injury looks small.' },
};

export const PAIN_TYPES = [
  { name: 'Nociceptive', text: 'Actual or threatened tissue damage with a working nervous system: fracture, burn, incision. Usually localised and movement-related.' },
  { name: 'Inflammatory', text: 'Sensitized nociceptors in inflamed tissue: gout, pulpitis, cellulitis. Tenderness and pain at rest; anti-inflammatory drugs target it.' },
  { name: 'Neuropathic', text: 'Disease or injury of the sensory nerves or pathways themselves: burning, shooting, electric, with numbness or allodynia. NSAIDs help little; look for the lesion.' },
  { name: 'Nociplastic / amplified', text: 'Altered processing without clear ongoing damage or nerve lesion. A label reached after other causes are considered, never a reason to dismiss pain.' },
];

/* ---------- Drug classes ---------- */

export type DrugId = 'nsaid' | 'acetaminophen' | 'la' | 'opioid' | 'topical' | 'adjunct';
export type Site = 'wound' | 'axon' | 'horn' | 'brain';
export type Drug = { id: DrugId; label: string; sites: Site[]; siteText: string; mechanism: string; normal: string; treated: string; use: string; risks: string[]; sources: SourceId[] };

export const DRUGS: Drug[] = [
  {
    id: 'nsaid', label: 'NSAIDs', sites: ['wound', 'horn'], siteText: 'Mainly the injured tissue, with some action in the cord.',
    mechanism: 'Block cyclo-oxygenase (COX), so less arachidonic acid becomes prostaglandin. Less prostaglandin means less peripheral sensitization and inflammation. They do not numb the nerve.',
    normal: 'COX turns arachidonic acid into prostaglandins; nociceptors fire at a low threshold.', treated: 'COX is occupied; prostaglandin falls and the threshold rises toward normal.',
    use: 'First-line with or instead of acetaminophen for many acute musculoskeletal, dental, renal colic and inflammatory pains when the patient’s risks allow. More drug past the analgesic ceiling mostly adds harm.',
    risks: ['GI ulcer and bleeding', 'Acute kidney injury, especially with volume depletion, CKD, heart failure, diuretics or ACE inhibitors/ARBs', 'Myocardial infarction, stroke, raised blood pressure and fluid retention', 'Bleeding with anticoagulants or antiplatelets; aspirin-sensitive asthma', 'Avoid from 20 weeks of pregnancy unless a clinician judges it necessary'],
    sources: ['aafp', 'fdaNsaidPregnancy', 'ketorolacLabel'],
  },
  {
    id: 'acetaminophen', label: 'Acetaminophen', sites: ['horn', 'brain'], siteText: 'Predominantly central. The mechanism is not fully known.',
    mechanism: 'Analgesic and antipyretic effects involve central prostaglandin and serotonergic pathways among others. It has little anti-inflammatory action at the injured tissue.',
    normal: 'Signals are relayed and amplified in the cord and brain.', treated: 'Central gain is turned down. Swelling and mediators at the wound are unchanged.',
    use: 'First-line alone or with an NSAID; the two act differently and combine well. IV offers no pain advantage when the patient can take it by mouth.',
    risks: ['Liver injury in overdose, often from two products containing it', 'Total from all sources: no more than 4,000 mg a day in adults per labelling; lower (AAFP suggests 2,000 mg or less) with advanced liver disease, severe alcohol use disorder or malnutrition', 'Regular full doses can raise INR in patients on warfarin'],
    sources: ['aafp', 'acetaminophenLabel'],
  },
  {
    id: 'la', label: 'Local anesthetics', sites: ['axon'], siteText: 'The axon itself, at the soaked segment.',
    mechanism: 'The uncharged form crosses the membrane; the charged form binds inside voltage-gated sodium channels, most readily when they are open. Depolarization cannot spread, so propagation stops until the drug washes out.',
    normal: 'Sodium enters in sequence and the action potential travels on.', treated: 'Channels in the block segment cannot pass sodium; the impulse stops there. Receptors are not destroyed.',
    use: 'Infiltration and regional blocks give strong analgesia at the source and spare systemic drugs.',
    risks: ['Systemic toxicity (neurologic then cardiac), more likely with intravascular injection or high total dose', 'Nerve injury, hematoma, infection', 'Injury to a numb part; delayed recognition of compartment syndrome if a limb is densely blocked'],
    sources: ['xylocaineLabel', 'asraLast'],
  },
  {
    id: 'opioid', label: 'Opioids', sites: ['horn', 'brain'], siteText: 'Dorsal horn, brainstem and brain (and some peripheral receptors).',
    mechanism: 'μ-receptors couple to Gi/o proteins: presynaptic calcium entry falls so less transmitter is released, and postsynaptic potassium outflow hyperpolarizes the next neuron. The same receptors in brainstem breathing centres depress respiration.',
    normal: 'Calcium entry releases glutamate and substance P; the dorsal horn neuron fires.', treated: 'Less calcium in, fewer vesicles released, potassium leaves the next cell: it is harder to fire.',
    use: 'For severe pain, or pain not controlled by other measures, when expected benefit outweighs risk; keep nonopioid treatment going.',
    risks: ['Sedation and respiratory depression, much greater with benzodiazepines, alcohol, gabapentinoids or sleep apnoea', 'Nausea, constipation, falls, delirium', 'Opioid use disorder, diversion and accidental ingestion by children'],
    sources: ['cdcRec', 'aafp'],
  },
  {
    id: 'topical', label: 'Topical NSAIDs', sites: ['wound'], siteText: 'Tissue under intact skin.',
    mechanism: 'The same COX inhibition as oral NSAIDs, concentrated in the tissue beneath the application with low blood levels.',
    normal: 'Prostaglandins sensitize the sprained tissue.', treated: 'Local prostaglandin falls while little drug reaches the stomach and kidneys.',
    use: 'Localised musculoskeletal injuries such as sprains, strains and contusions (not a first choice for low back pain). Intact skin only.',
    risks: ['Local rash or irritation', 'Some systemic absorption: still think about high-risk patients and large areas', 'Not for open wounds, mucosa or eyes'],
    sources: ['aafp'],
  },
  {
    id: 'adjunct', label: 'Adjuncts', sites: ['brain', 'horn'], siteText: 'Central; condition-specific.',
    mechanism: 'Non-benzodiazepine muscle relaxants act mostly by central sedation. Gabapentinoids bind the α2δ calcium-channel subunit. Neither treats the injured tissue.',
    normal: 'Spasm and central excitability persist.', treated: 'A modest effect in selected conditions, paid for with sedation.',
    use: 'A short course of a muscle relaxant may help acute low back or neck pain. Do not use gabapentinoids routinely for uncomplicated acute nociceptive pain.',
    risks: ['Sedation and falls; generally avoid muscle relaxants in older adults', 'Added respiratory depression with opioids', 'Benzodiazepines and antidepressants have little evidence for acute pain'],
    sources: ['aafp'],
  },
];

/* ---------- Organ risks ---------- */

export type OrganId = 'kidney' | 'stomach' | 'vessels' | 'liver' | 'breathing';
export const ORGANS: { id: OrganId; label: string; drug: string; normal: string; affected: string; act: string; sources: SourceId[] }[] = [
  { id: 'kidney', label: 'Kidney', drug: 'NSAID', normal: 'When circulating volume is low, prostaglandins hold the afferent arteriole open so the glomerulus keeps filtering.', affected: 'COX inhibition lets the afferent arteriole narrow: glomerular pressure and filtration fall, with sodium, water and potassium retention.', act: 'Ask about CKD, heart failure, cirrhosis, dehydration, diuretics and ACE inhibitors or ARBs; prefer another option or check function.', sources: ['aafp', 'ketorolacLabel'] },
  { id: 'stomach', label: 'Stomach', drug: 'Non-selective NSAID', normal: 'COX-1 prostaglandins maintain mucus, bicarbonate and mucosal blood flow against acid.', affected: 'The barrier thins and blood flow falls: erosion, ulcer and bleeding, sometimes without warning.', act: 'Ask about ulcer or bleeding, age, steroids, SSRIs and antithrombotics. A COX-2-selective drug or gastroprotection lowers but does not remove the risk.', sources: ['aafp', 'ketorolacLabel'] },
  { id: 'vessels', label: 'Heart and vessels', drug: 'NSAID (COX-2 effect)', normal: 'Vessel-wall prostacyclin (partly COX-2) balances platelet thromboxane (COX-1).', affected: 'Prostacyclin falls while thromboxane persists, tipping toward thrombosis; salt and water retention raise blood pressure and worsen heart failure.', act: 'Avoid or minimise in coronary disease, stroke, heart failure and after CABG; risk exists even in short courses.', sources: ['aafp', 'ketorolacLabel'] },
  { id: 'liver', label: 'Liver', drug: 'Acetaminophen', normal: 'Most drug is made harmless by glucuronidation and sulfation. A little becomes NAPQI, which glutathione neutralises.', affected: 'In overdose the safe routes saturate, more NAPQI forms, glutathione runs out and NAPQI damages liver cells. Acetylcysteine restores the defence and is time-sensitive.', act: 'Total every source including combination and cold products. Suspected overdose: check timing and level and involve toxicology or poison control.', sources: ['aafp', 'acetaminophenLabel'] },
  { id: 'breathing', label: 'Breathing', drug: 'Opioid', normal: 'Brainstem neurons drive a regular breathing rhythm and respond to rising carbon dioxide.', affected: 'Rate and depth fall and the response to carbon dioxide is blunted; sedation comes first. Supplemental oxygen can hide hypoventilation.', act: 'Monitor sedation and breathing. Naloxone reverses it but may wear off before the opioid; prescribe or provide it when overdose risk is raised.', sources: ['cdcRec'] },
];

/* ---------- Cases ---------- */

export type CaseId = 'sprain' | 'colic' | 'dental' | 'fracture' | 'contra';
export const CASES: { id: CaseId; label: string; story: string; assess: string; nonDrug: string; drugs: string; risks: string; reassess: string; escalate: string; sources: SourceId[] }[] = [
  { id: 'sprain', label: 'Ankle sprain', story: 'A 28-year-old rolled an ankle playing football and can take a few painful steps.', assess: 'Apply a validated ankle rule, check the base of the fifth metatarsal, proximal fibula, pulses and sensation; image when indicated.', nonDrug: 'Protection or brace, elevation, ice for comfort, early weight-bearing and movement as tolerated.', drugs: 'Topical NSAID first for localised pain; add acetaminophen, or use an oral NSAID if more is needed and risks allow.', risks: 'Kidney, stomach, heart and pregnancy check even for over-the-counter NSAIDs.', reassess: 'Can they bear weight and sleep? Re-examine if not improving over about a week.', escalate: 'Inability to bear weight, deformity, neurovascular change or pain out of proportion: reconsider the diagnosis.', sources: ['aafp', 'cdcNonopioid'] },
  { id: 'colic', label: 'Renal colic', story: 'A 45-year-old with sudden flank pain radiating to the groin, nauseated and unable to lie still.', assess: 'Exclude infection with obstruction, solitary or injured kidney and mimics such as aortic aneurysm or torsion; urinalysis, kidney function, pregnancy test and imaging as indicated.', nonDrug: 'Antiemetic, position of comfort, fluids to correct deficits (forced hydration is not analgesia).', drugs: 'An NSAID, often parenteral while vomiting, is a strong first choice; acetaminophen alongside. Ketorolac is labelled for no more than 5 days in adults and has boxed warnings.', risks: 'Reduced kidney function, volume depletion, anticoagulation, ulcer history, pregnancy.', reassess: 'Repeat pain, vitals and oral intake after each step; repeat the examination if the picture changes.', escalate: 'Add an opioid for refractory severe pain. Fever, anuria, AKI or uncontrolled pain need urology and admission.', sources: ['aafp', 'ketorolacLabel'] },
  { id: 'dental', label: 'Dental pain', story: 'A 34-year-old with a throbbing lower molar; no dentist available until later in the week.', assess: 'Look for swelling, trismus, floor-of-mouth elevation, voice or swallowing change and fever. These change the problem from toothache to deep infection.', nonDrug: 'Arrange definitive dental care: pulp treatment, extraction or drainage is what resolves it.', drugs: 'An NSAID, with acetaminophen if needed, is first-line in the ADA guideline. Where trained, a dental block gives temporary relief. Antibiotics are not analgesics and are not routine for pulpitis.', risks: 'NSAID contraindications; hidden acetaminophen in other products. ADA lists daily ceilings of 2,400 mg ibuprofen, 1,100 mg naproxen sodium and 4,000 mg acetaminophen.', reassess: 'Return if pain is not settling or if the dental visit cannot happen within 2–3 days.', escalate: 'Airway signs, spreading swelling or systemic illness: emergency care and OMFS.', sources: ['adaToothache', 'adaPulpitis'] },
  { id: 'fracture', label: 'Fracture, severe pain', story: 'A 52-year-old with a displaced distal radius fracture, pain severe at rest.', assess: 'Neurovascular status, open wound, compartment warning signs and other injuries.', nonDrug: 'Splint, elevate, ice; reduction is itself analgesia.', drugs: 'Acetaminophen plus an NSAID if safe; a hematoma or regional block for reduction; an immediate-release opioid may be needed now, titrated with monitoring.', risks: 'Sedatives, alcohol, sleep apnoea, age, prior opioid use disorder; check the PDMP before prescribing.', reassess: 'Pain with function, sedation and breathing; repeat neurovascular checks after splinting.', escalate: 'Escalating pain or pain on passive stretch: think compartment syndrome before giving more analgesia. If an opioid goes home: smallest quantity for the expected severe period, discuss naloxone, safe storage and disposal.', sources: ['cdcRec', 'aafp'] },
  { id: 'contra', label: 'Many contraindications', story: 'A 74-year-old on apixaban with stage 3b CKD, heart failure and nightly temazepam falls and has severe back pain.', assess: 'Head strike while anticoagulated, fracture, cauda equina signs, abdominal aortic causes.', nonDrug: 'Position, heat or ice, early assisted mobility, physiotherapy.', drugs: 'Scheduled acetaminophen; topical agent or a regional technique if a source is localised. Avoid systemic NSAIDs (bleeding, kidneys, heart).', risks: 'A benzodiazepine plus an opioid risks respiratory depression; muscle relaxants and gabapentinoids add sedation and falls.', reassess: 'Can they sit, stand and breathe deeply? Watch mental state and breathing.', escalate: 'If an opioid is unavoidable: low immediate-release dose, close monitoring, naloxone, short review interval, and consider admission.', sources: ['cdcRec', 'aafp'] },
];

/* ---------- Duplicate check ---------- */

export type ProductId = 'apap' | 'coldflu' | 'hydroapap' | 'ibu' | 'naprox' | 'ketorolac' | 'asa81' | 'benzo' | 'oxy';
export const PRODUCTS: { id: ProductId; label: string; has: ('acetaminophen' | 'nsaid' | 'opioid' | 'sedative' | 'antiplatelet')[] }[] = [
  { id: 'apap', label: 'Acetaminophen tablets', has: ['acetaminophen'] },
  { id: 'coldflu', label: 'Night-time cold/flu liquid', has: ['acetaminophen', 'sedative'] },
  { id: 'hydroapap', label: 'Hydrocodone/acetaminophen', has: ['acetaminophen', 'opioid'] },
  { id: 'ibu', label: 'Ibuprofen', has: ['nsaid'] },
  { id: 'naprox', label: 'Naproxen', has: ['nsaid'] },
  { id: 'ketorolac', label: 'Ketorolac', has: ['nsaid'] },
  { id: 'asa81', label: 'Low-dose aspirin', has: ['antiplatelet'] },
  { id: 'benzo', label: 'Benzodiazepine', has: ['sedative'] },
  { id: 'oxy', label: 'Oxycodone', has: ['opioid'] },
];

export function medicationWarnings(selected: ProductId[]) {
  const chosen = PRODUCTS.filter((p) => selected.includes(p.id));
  const count = (kind: string) => chosen.filter((p) => (p.has as string[]).includes(kind)).length;
  const out: string[] = [];
  if (count('acetaminophen') > 1) out.push('Duplicate acetaminophen: total every product against one daily limit.');
  if (count('nsaid') > 1) out.push('Two NSAIDs together: more bleeding and kidney risk without useful extra analgesia. Choose one.');
  if (count('nsaid') && count('antiplatelet')) out.push('NSAID with aspirin: added GI bleeding, and some NSAIDs can blunt aspirin’s antiplatelet effect.');
  if (count('opioid') > 1) out.push('Concurrent opioids can cause additive sedation and respiratory depression. Review the combined regimen; this is not a blanket contraindication.');
  if (count('opioid') && count('sedative')) out.push('Opioid with a sedative: serious risk of oversedation and respiratory depression.');
  return out;
}

export const ROUTES = [
  ['Oral', 'Usually 30–60 minutes to useful effect; variable with vomiting or poor gut function', 'Hours, by drug and formulation', 'Systemic effects of the drug chosen', 'Preferred when the patient can swallow and absorb.'],
  ['IV', 'Minutes for opioids and ketorolac; acetaminophen not faster in a clinically meaningful way for most', 'By drug', 'Faster peak: sedation and hypotension with opioids', 'For vomiting, nil by mouth or rapid titration.'],
  ['Topical', 'Gradual, over repeated applications', 'While continued', 'Skin irritation; little systemic exposure', 'Localised, superficial musculoskeletal pain on intact skin.'],
  ['Regional / infiltration', 'Minutes', 'Hours, by agent', 'Toxicity, nerve injury, bleeding, unprotected numb part', 'Treats at the source; needs training.'],
];

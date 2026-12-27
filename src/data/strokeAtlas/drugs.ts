/**
 * Adult reference doses, separated by indication and by basis (US label or guideline). Labels were read
 * on DailyMed on 27 December 2026. Nothing here calculates a dose for a patient.
 */
export const LABELS_CHECKED = '27 December 2026';

const dailymed = (setid: string) => `https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=${setid}`;

export const DRUG_SOURCES = {
  tnk: { label: 'TNKase US label (version of 15 December 2025)', url: dailymed('e647640d-c395-4b4b-a0be-1162f9c21d84') },
  activase: { label: 'Activase US label (version of 9 November 2026)', url: dailymed('c669f77c-fa48-478b-a14b-80b20a0139c2') },
  cathflo: { label: 'Cathflo Activase US label (version of 21 December 2026)', url: dailymed('91ecdef2-95ff-42dd-a31c-c8a09cab3ad9') },
  heparin: { label: 'Heparin sodium injection US label, Hikma (version of 12 November 2026)', url: dailymed('7014808d-cec9-4b2c-8eb5-940493e356ab') },
  lovenox: { label: 'Lovenox US label (version of 28 May 2026)', url: dailymed('5017a927-2a24-4f27-89f9-27c805bf7d59') },
  plavix: { label: 'Plavix US label (version of 30 May 2025)', url: dailymed('de8b0b67-eb25-4684-83b5-7ad785314227') },
  lipitor: { label: 'Lipitor US label (version of 15 April 2024)', url: dailymed('a60cc18b-0631-4cf0-b021-9f52224ece65') },
  cardene: { label: 'Cardene IV US label (version of 13 April 2026)', url: dailymed('5499cfac-9147-4d5d-a8cb-f8d64f1481af') },
  cleviprex: { label: 'Cleviprex US label (version of 6 November 2025)', url: dailymed('f9290625-b723-4eda-bab8-a97bef6041f6') },
  labetalol: { label: 'Labetalol injection US label, Hospira (version of 14 September 2026)', url: dailymed('abfc6b75-1ed5-41f1-0484-4597488237bc') },
  ais: { label: '2026 AHA/ASA acute ischemic stroke guideline (corrected July 2026)', url: 'https://www.ahajournals.org/doi/full/10.1161/STR.0000000000000513' },
  acs: { label: '2025 ACC/AHA acute coronary syndromes guideline', url: 'https://www.ahajournals.org/doi/full/10.1161/CIR.0000000000001309' },
  pe: { label: '2026 AHA/ACC acute pulmonary embolism guideline', url: 'https://www.ahajournals.org/doi/full/10.1161/CIR.0000000000001415' },
  vte: { label: 'ACCP 2012: VTE prevention in non-surgical patients', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3278052/' },
  cvt: { label: '2024 AHA statement on cerebral venous thrombosis', url: 'https://www.ahajournals.org/doi/10.1161/STR.0000000000000456' },
  tnkReview: { label: 'Tenecteplase pharmacology review (PubMed 11519775)', url: 'https://pubmed.ncbi.nlm.nih.gov/11519775/' },
  prevention: { label: '2021 AHA/ASA secondary prevention guideline (ACC summary)', url: 'https://www.acc.org/latest-in-cardiology/ten-points-to-remember/2021/06/02/18/08/2021-guideline-for-the-prevention-of-stroke' },
};
export type DrugSourceId = keyof typeof DRUG_SOURCES;

export type Route = 'IV bolus' | 'IV infusion' | 'SQ' | 'PO' | 'PR' | 'Catheter instillation';
export type Target = 'fibrinolysis' | 'coagulation' | 'xa' | 'platelet-cox' | 'platelet-p2y12' | 'cholesterol';
export type Use = { indication: string; basis: 'FDA label' | 'Guideline'; route: Route[]; dose: string; source: DrugSourceId };
export type Drug = {
  id: string; name: string; group: 'Thrombolytic' | 'Anticoagulant' | 'Antiplatelet' | 'Lipid lowering';
  target: Target; routes: Route[]; notRoutes: string; action: string; uses: Use[]; cautions: string[];
};

export const DRUGS: Drug[] = [
  {
    id: 'tnk', name: 'Tenecteplase (TNKase)', group: 'Thrombolytic', target: 'fibrinolysis',
    routes: ['IV bolus'], notRoutes: 'Intravenous only, as one bolus over 5 seconds. Never SQ, IM, PO or an infusion.',
    action: 'Engineered tissue plasminogen activator. Binds fibrin and turns plasminogen into plasmin, which cuts the fibrin mesh. Compared with alteplase it is more fibrin-selective, resists PAI-1 (the natural blocker) much more and stays in the blood longer (initial half-life about 20 minutes against under 5), so one bolus is enough.',
    uses: [
      { indication: 'Acute ischaemic stroke', basis: 'FDA label', route: ['IV bolus'], dose: 'Within 3 h of onset. Weight bands 15 to 25 mg (table below); maximum 25 mg.', source: 'tnk' },
      { indication: 'Acute ischaemic stroke', basis: 'Guideline', route: ['IV bolus'], dose: '0.25 mg/kg once, maximum 25 mg, up to 4.5 h; selected later pathways.', source: 'ais' },
      { indication: 'Acute STEMI (to reduce death)', basis: 'FDA label', route: ['IV bolus'], dose: 'A different, higher table: 30 to 50 mg by weight; maximum 50 mg.', source: 'tnk' },
      { indication: 'STEMI when primary PCI cannot be done in time', basis: 'Guideline', route: ['IV bolus'], dose: 'Fibrinolysis if device activation is not expected within 120 min of first medical contact and symptoms are under 12 h; give with antiplatelet and anticoagulant therapy and transfer.', source: 'acs' },
    ],
    cautions: [
      'No US label indication for pulmonary embolism. Any use for PE is off-label and a specialist decision.',
      'Label contraindications: active internal bleeding; intracranial or spinal surgery or trauma within 2 months; bleeding diathesis; severe uncontrolled hypertension; intracranial neoplasm, AVM or aneurysm.',
      'Stroke: active intracranial haemorrhage. STEMI: any prior intracranial haemorrhage, or ischaemic stroke within 3 months.',
      'Bleeding and hypersensitivity (including angioedema): avoid IM injections and monitor.',
    ],
  },
  {
    id: 'alteplase', name: 'Alteplase (Activase)', group: 'Thrombolytic', target: 'fibrinolysis',
    routes: ['IV bolus', 'IV infusion'], notRoutes: 'Intravenous only. Never SQ, IM or PO. Cathflo is a different 2 mg product.',
    action: 'Recombinant tissue plasminogen activator. Fibrin-enhanced conversion of plasminogen to plasmin. Cleared within minutes, so the dose needs a bolus and then an infusion.',
    uses: [
      { indication: 'Acute ischaemic stroke', basis: 'FDA label', route: ['IV bolus', 'IV infusion'], dose: 'Within 3 h of onset. 0.9 mg/kg, maximum 90 mg: 10% as a bolus over 1 min, the rest over 60 min.', source: 'activase' },
      { indication: 'Acute ischaemic stroke', basis: 'Guideline', route: ['IV bolus', 'IV infusion'], dose: 'Same 0.9 mg/kg (max 90 mg), up to 4.5 h; selected later pathways.', source: 'ais' },
      { indication: 'Acute myocardial infarction', basis: 'FDA label', route: ['IV bolus', 'IV infusion'], dose: 'Total never above 100 mg. Accelerated, over 67 kg: 15 mg bolus, 50 mg over 30 min, 35 mg over 60 min (67 kg or less: 15 mg, then 0.75 mg/kg, then 0.50 mg/kg). A 3-hour regimen also exists. Not the stroke dose.', source: 'activase' },
      { indication: 'Acute massive pulmonary embolism', basis: 'FDA label', route: ['IV infusion'], dose: '100 mg over 2 hours; start parenteral anticoagulation near the end or just after, once aPTT or thrombin time is twice normal or less.', source: 'activase' },
      { indication: 'PE with persistent hypotension (category E1; D1–2 may be considered)', basis: 'Guideline', route: ['IV infusion'], dose: 'Systemic thrombolysis is reasonable in E1 after weighing bleeding risk, within the PE response team protocol. Lower-dose regimens are under study and are not the label dose.', source: 'pe' },
    ],
    cautions: [
      'Stroke (label): current intracranial or subarachnoid haemorrhage, active internal bleeding, intracranial or spinal surgery or serious head trauma within 3 months, intracranial conditions that raise bleeding risk, bleeding diathesis, severe uncontrolled hypertension.',
      'MI or PE (label): the same group plus history of recent stroke.',
      'Angioedema can appear during the infusion and up to 2 hours after; higher concern with ACE inhibitors.',
      'Doses, bags and pumps are not interchangeable between indications or with tenecteplase.',
    ],
  },
  {
    id: 'cathflo', name: 'Alteplase 2 mg (Cathflo)', group: 'Thrombolytic', target: 'fibrinolysis',
    routes: ['Catheter instillation'], notRoutes: 'Instilled into the blocked catheter lumen only. Not an IV push or infusion, not SQ, and not a stroke, MI or PE dose.',
    action: 'The same molecule, kept local: it dissolves fibrin blocking a central venous access device.',
    uses: [
      { indication: 'Occluded central venous catheter (restore blood withdrawal)', basis: 'FDA label', route: ['Catheter instillation'], dose: '30 kg or more: 2 mg in 2 mL. Under 30 kg: 110% of the lumen volume, not above 2 mg. A second dose may follow if still blocked at 120 minutes.', source: 'cathflo' },
    ],
    cautions: ['No efficacy or safety information above 2 mg per dose; total doses above 4 mg were not studied.'],
  },
  {
    id: 'ufh', name: 'Unfractionated heparin', group: 'Anticoagulant', target: 'coagulation',
    routes: ['IV bolus', 'IV infusion', 'SQ'], notRoutes: 'IV or deep SQ. Not IM, not PO.',
    action: 'Boosts antithrombin, which then inactivates thrombin (IIa) and factor Xa. Stops clot growing; does not dissolve it. Short-acting when stopped; protamine reverses it.',
    uses: [
      { indication: 'Treatment of VTE, ACS, AF-related and arterial thromboembolism', basis: 'FDA label', route: ['IV bolus', 'IV infusion'], dose: 'Full dose adjusted to aPTT or anti-Xa. The label’s example is 5,000 units IV then 20,000–40,000 units per 24 h; hospitals use their own weight-based nomograms, which differ by indication.', source: 'heparin' },
      { indication: 'Prevention of post-operative VTE', basis: 'FDA label', route: ['SQ'], dose: '5,000 units 2 h before surgery, then every 8 to 12 h.', source: 'heparin' },
      { indication: 'VTE prevention in at-risk medical inpatients', basis: 'Guideline', route: ['SQ'], dose: '5,000 units twice or three times daily when risk justifies it and bleeding risk allows.', source: 'vte' },
    ],
    cautions: [
      'Contraindicated with a history of heparin-induced thrombocytopenia (HIT); watch platelets, also weeks after stopping.',
      'Full-dose heparin needs coagulation monitoring.',
      'Not routine urgent treatment for ischaemic stroke and not an automatic follow-on to thrombolysis: in the first 24 h after IVT, wait for repeat imaging.',
    ],
  },
  {
    id: 'enoxaparin', name: 'Enoxaparin (Lovenox)', group: 'Anticoagulant', target: 'xa',
    routes: ['SQ', 'IV bolus'], notRoutes: 'Mostly SQ; an IV bolus only in specific cardiac regimens. Never IM.',
    action: 'Low-molecular-weight heparin: antithrombin-mediated inhibition mainly of factor Xa, less of thrombin. More predictable than UFH, longer acting, cleared by the kidneys and only partly reversed by protamine.',
    uses: [
      { indication: 'VTE prevention, medical patient with restricted mobility', basis: 'FDA label', route: ['SQ'], dose: '40 mg once daily (30 mg once daily if creatinine clearance is under 30 mL/min). Prophylaxis, not treatment.', source: 'lovenox' },
      { indication: 'Treatment of DVT with or without PE', basis: 'FDA label', route: ['SQ'], dose: '1 mg/kg every 12 h, or 1.5 mg/kg once daily (inpatient); under 30 mL/min: 1 mg/kg once daily.', source: 'lovenox' },
      { indication: 'Adjunct to STEMI treatment', basis: 'FDA label', route: ['IV bolus', 'SQ'], dose: 'Under 75 years: 30 mg IV plus 1 mg/kg SQ, then 1 mg/kg every 12 h (first two SQ doses capped at 100 mg). Older patients and kidney disease use different regimens.', source: 'lovenox' },
    ],
    cautions: [
      'Contraindicated with active major bleeding, immune HIT within 100 days or with circulating antibodies, or hypersensitivity to heparin or pork products.',
      'Boxed warning: spinal or epidural haematoma with neuraxial anaesthesia or puncture.',
      'Check renal function, weight and age before choosing a regimen.',
    ],
  },
  {
    id: 'aspirin', name: 'Aspirin', group: 'Antiplatelet', target: 'platelet-cox',
    routes: ['PO', 'PR'], notRoutes: 'PO after a swallow screen, or PR. Not a rescue reperfusion drug and not IV alongside thrombolysis.',
    action: 'Irreversibly blocks platelet COX-1, so less thromboxane A₂ recruits further platelets. Prevents the next clot; does not open this artery.',
    uses: [
      { indication: 'Ischaemic stroke, within 48 h of onset', basis: 'Guideline', route: ['PO', 'PR'], dose: 'Usual early dose 160–325 mg (the landmark trials used 160 and 300 mg), after haemorrhage is excluded. If thrombolysed, normally after the 24 h repeat scan.', source: 'ais' },
      { indication: 'Minor stroke or high-risk TIA (dual therapy)', basis: 'Guideline', route: ['PO'], dose: 'Aspirin with clopidogrel for 21 days, then one antiplatelet. No IVT, noncardioembolic, selected group only.', source: 'ais' },
    ],
    cautions: ['Active bleeding, significant allergy or haemorrhage on imaging.', 'IV aspirin should not be given with, or within 90 minutes after the start of, thrombolysis (harm).'],
  },
  {
    id: 'clopidogrel', name: 'Clopidogrel', group: 'Antiplatelet', target: 'platelet-p2y12',
    routes: ['PO'], notRoutes: 'Oral only.',
    action: 'Prodrug that irreversibly blocks the platelet P2Y₁₂ ADP receptor. Needs CYP2C19 activation, so poor metabolisers get less effect.',
    uses: [
      { indication: 'Minor stroke (NIHSS ≤3) or high-risk TIA (ABCD² ≥4) within 24 h, no IVT', basis: 'Guideline', route: ['PO'], dose: 'Loading dose (300 mg in most trials) then 75 mg daily, with aspirin, for 21 days (COR 1). NIHSS ≤5 at 24–72 h with presumed atherosclerosis is COR 2a.', source: 'ais' },
      { indication: 'Recent stroke, recent MI or established peripheral arterial disease', basis: 'FDA label', route: ['PO'], dose: '75 mg once daily without a loading dose.', source: 'plavix' },
    ],
    cautions: ['Active pathological bleeding.', 'Consider another agent for CYP2C19 poor metabolisers; omeprazole and esomeprazole reduce its effect.', 'Not indiscriminate dual therapy: long-term combination raises bleeding.'],
  },
  {
    id: 'atorvastatin', name: 'Atorvastatin', group: 'Lipid lowering', target: 'cholesterol',
    routes: ['PO'], notRoutes: 'Oral only. Not an acute clot-buster.',
    action: 'Blocks HMG-CoA reductase → less liver cholesterol → more LDL receptors → lower blood LDL and slower, more stable plaque.',
    uses: [
      { indication: 'Ischaemic stroke or TIA with atherosclerotic features', basis: 'Guideline', route: ['PO'], dose: 'High intensity 40–80 mg daily (often 80 mg if suitable); usual goal LDL under 70 mg/dL, adding ezetimibe or a PCSK9 inhibitor if needed.', source: 'prevention' },
      { indication: 'Reduce cardiovascular events; lower LDL', basis: 'FDA label', route: ['PO'], dose: 'Labelled range 10–80 mg once daily.', source: 'lipitor' },
    ],
    cautions: ['Contraindicated in acute liver failure or decompensated cirrhosis.', 'Muscle injury and interactions; review in pregnancy.'],
  },
];

export const TNK_BANDS: { weight: string; stroke: string; strokeMl: string; stemi: string; stemiMl: string }[] = [
  { weight: 'under 60 kg', stroke: '15 mg', strokeMl: '3 mL', stemi: '30 mg', stemiMl: '6 mL' },
  { weight: '60 to under 70 kg', stroke: '17.5 mg', strokeMl: '3.5 mL', stemi: '35 mg', stemiMl: '7 mL' },
  { weight: '70 to under 80 kg', stroke: '20 mg', strokeMl: '4 mL', stemi: '40 mg', stemiMl: '8 mL' },
  { weight: '80 to under 90 kg', stroke: '22.5 mg', strokeMl: '4.5 mL', stemi: '45 mg', stemiMl: '9 mL' },
  { weight: '90 kg or more', stroke: '25 mg', strokeMl: '5 mL', stemi: '50 mg', stemiMl: '10 mL' },
];

export const LABEL_VS_GUIDELINE: { drug: string; label: string; guideline: string }[] = [
  { drug: 'Tenecteplase', label: 'Within 3 h of onset; five weight bands 15–25 mg; IV bolus over 5 seconds.', guideline: '0.25 mg/kg (max 25 mg) IV bolus up to 4.5 h of onset or last known well.' },
  { drug: 'Alteplase', label: 'Within 3 h of onset; 0.9 mg/kg (max 90 mg); 10% over 1 min, rest over 60 min.', guideline: 'Same dose up to 4.5 h of onset or last known well.' },
  { drug: 'Later windows', label: 'Not part of either label indication.', guideline: 'Imaging-selected pathways (COR 2a or 2b). Off-label use: document the reasoning and consent per local policy.' },
];

export type Comparison = { id: string; name: string; goal: string; time: string; reperfusion: string; route: Route[]; basis: string; alongside: string; bleeding: string; sources: DrugSourceId[] };
export const COMPARE: Comparison[] = [
  {
    id: 'ais', name: 'Acute ischaemic stroke', goal: 'Reopen a cerebral artery and save penumbra.',
    time: 'Label 3 h; guideline 4.5 h; imaging-selected later. Thrombectomy to 24 h in selected patients.',
    reperfusion: 'Tenecteplase 0.25 mg/kg (max 25 mg) or alteplase 0.9 mg/kg (max 90 mg); thrombectomy for selected large-vessel occlusion.',
    route: ['IV bolus', 'IV infusion'], basis: 'Both drugs are label-indicated within 3 h; 3–4.5 h and later rests on the guideline.',
    alongside: 'No routine antiplatelet or anticoagulant for 24 h; blood pressure at or below 180/105.',
    bleeding: 'Intracranial haemorrhage is the key risk: CT first, contraindication screen, neuro checks.', sources: ['ais', 'tnk', 'activase'],
  },
  {
    id: 'stemi', name: 'STEMI', goal: 'Reopen a coronary artery and save myocardium.',
    time: 'Primary PCI preferred. Fibrinolysis if PCI cannot be achieved within 120 min of first medical contact and symptoms are under 12 h.',
    reperfusion: 'Tenecteplase 30–50 mg by weight (max 50 mg) or alteplase AMI regimen (max 100 mg).',
    route: ['IV bolus', 'IV infusion'], basis: 'Label indications for both; choice and timing from the ACS guideline.',
    alongside: 'Aspirin, clopidogrel (300 mg load if 75 or younger) and an anticoagulant (enoxaparin, or UFH 60 units/kg to max 4,000 then 12 units/kg/h to max 1,000), then transfer. The opposite of the stroke rule.',
    bleeding: 'Prior intracranial haemorrhage or recent ischaemic stroke excludes fibrinolysis.', sources: ['acs', 'tnk', 'activase'],
  },
  {
    id: 'pe', name: 'High-risk pulmonary embolism', goal: 'Unload the failing right ventricle.',
    time: 'As soon as haemodynamic failure is recognised; no 4.5 h clock.',
    reperfusion: 'Alteplase 100 mg over 2 h (label). Catheter-based treatment or surgery are alternatives.',
    route: ['IV infusion'], basis: 'Alteplase: label for massive PE. Tenecteplase: no US label for PE (off-label, specialist).',
    alongside: 'Anticoagulation; parenteral anticoagulant restarts near the end of the infusion. LMWH is generally preferred over UFH when parenteral therapy is needed.',
    bleeding: 'Recent stroke, surgery or head trauma and other label contraindications; weigh against death from shock.', sources: ['pe', 'activase'],
  },
  {
    id: 'vte', name: 'VTE treatment or prevention', goal: 'Stop clot growing or forming. Not reperfusion.',
    time: 'Prophylaxis while at risk; treatment usually at least 3 months.',
    reperfusion: 'No thrombolytic. Prevention: enoxaparin 40 mg daily or UFH 5,000 units every 8–12 h. Treatment: enoxaparin 1 mg/kg every 12 h, UFH by nomogram or a DOAC.',
    route: ['SQ', 'IV infusion', 'PO'], basis: 'Label and VTE guidelines. Prophylactic and therapeutic doses are not interchangeable.',
    alongside: 'After stroke: intermittent pneumatic compression for immobile patients; add drug prophylaxis individually, after the post-thrombolysis pause your protocol sets.',
    bleeding: 'Active bleeding, HIT, severe kidney disease (enoxaparin), neuraxial procedures.', sources: ['lovenox', 'heparin', 'vte', 'pe'],
  },
];

export type Support = { title: string; points: string[]; sources: DrugSourceId[] };
export const SUPPORT: Support[] = [
  {
    title: 'Blood pressure targets',
    points: [
      'Before thrombolysis: below 185/110 mm Hg. After, for 24 h: at or below 180/105.',
      'Not thrombolysed: permissive hypertension unless severe (commonly above 220/120) or another emergency.',
      'After thrombolysis, pushing systolic below 140 shows no benefit; after successful thrombectomy a target below 140 for the first 72 h is harmful.',
    ],
    sources: ['ais'],
  },
  {
    title: 'IV antihypertensives (label dosing; follow your stroke protocol)',
    points: [
      'Nicardipine, IV infusion: 5 mg/h, increase by 2.5 mg/h every 5–15 min to a maximum of 15 mg/h. Contraindicated in advanced aortic stenosis.',
      'Clevidipine, IV infusion: 1–2 mg/h, double every 90 seconds at first, usual 4–6 mg/h. Contraindicated with soy or egg allergy, disordered lipid metabolism or severe aortic stenosis.',
      'Labetalol, IV bolus: the label gives 20 mg over 2 min, then 40–80 mg every 10 min to 300 mg in total; stroke protocols often start smaller. Avoid in asthma, heart block, severe bradycardia, overt heart failure or shock.',
    ],
    sources: ['cardene', 'cleviprex', 'labetalol'],
  },
  {
    title: 'Physiology and nursing care',
    points: [
      'Glucose: treat below 60 mg/dL with IV dextrose; for high values 140–180 mg/dL is reasonable. Intensive 80–130 control does not help.',
      'Oxygen only for hypoxaemia (keep saturation above 94%); routine oxygen is not helpful.',
      'Swallow screen before anything by mouth, including tablets.',
      'Treat fever to normal temperature; induced hypothermia is not advised.',
      'Intermittent pneumatic compression if immobile. Early rehabilitation, but not very high-dose mobilisation in the first 24 h.',
    ],
    sources: ['ais'],
  },
  {
    title: 'Swelling and surgery',
    points: [
      'Large hemispheric or cerebellar infarcts can swell over days: serial neuro checks, early neurosurgical and neurocritical-care contact.',
      'Decompressive surgery within 48 h reduces death in severe swelling; a swelling cerebellum or blocked fourth ventricle is time-critical.',
    ],
    sources: ['ais'],
  },
  {
    title: 'Bleeding after thrombolysis (symptomatic ICH)',
    points: [
      'Headache, vomiting, sudden hypertension or worse exam: stop alteplase (or the tenecteplase push), urgent CT, stroke team.',
      'CBC, PT/INR, aPTT, fibrinogen, type and cross.',
      'Specialist protocol options: cryoprecipitate (guideline example 10 units, keeping fibrinogen at 150 mg/dL or more), tranexamic acid or aminocaproic acid, haematology and neurosurgery.',
    ],
    sources: ['ais'],
  },
  {
    title: 'Orolingual angioedema',
    points: [
      'Airway first; stop alteplase and hold ACE inhibitors.',
      'Protocol drugs include IV methylprednisolone, diphenhydramine and an H2 blocker, then epinephrine, icatibant or C1-esterase inhibitor if progressing.',
    ],
    sources: ['ais'],
  },
  {
    title: 'Different diagnoses, different rules',
    points: [
      'Atrial fibrillation: oral anticoagulant (usually a DOAC), timed to infarct size and bleeding risk; no routine heparin bridge.',
      'Cerebral venous sinus thrombosis is not arterial stroke: therapeutic heparin (often LMWH) then oral anticoagulation is standard, generally even with venous haemorrhage, under specialist care.',
      'Intracerebral haemorrhage: no thrombolytic and no antithrombotic; reverse anticoagulants.',
    ],
    sources: ['ais', 'cvt'],
  },
];

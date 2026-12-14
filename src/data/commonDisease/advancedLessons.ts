export type AdvancedLessonId =
  | 'fluid-retention-peripheral-edema' | 'stable-coronary-artery-disease' | 'atrial-fibrillation' | 'aortic-stenosis' | 'right-sided-heart-failure'
  | 'obstructive-sleep-apnea' | 'community-acquired-pneumonia'
  | 'prediabetes' | 'obesity-metabolic-dysfunction' | 'hypothyroidism' | 'hyperthyroidism'
  | 'urinary-incontinence' | 'uncomplicated-cystitis'
  | 'gerd' | 'peptic-ulcer-disease' | 'gallstones-biliary-colic' | 'masld-and-cirrhosis' | 'constipation' | 'inflammatory-bowel-disease'
  | 'migraine' | 'epilepsy' | 'benign-paroxysmal-positional-vertigo'
  | 'osteoarthritis' | 'rheumatoid-arthritis' | 'gout' | 'iron-deficiency-anemia' | 'vitamin-b12-deficiency';

export type AdvancedScene = 'cardiovascular' | 'airway' | 'endocrine' | 'urinary' | 'digestive' | 'neurologic' | 'joint' | 'blood';
export type AdvancedStructure = { label: string; explanation: string };
export type AdvancedMedication = { id: string; name: string; target: string; structure: string; mechanism: string; caution: string };
export type AdvancedLesson = {
  title: string; intro: string; scene: AdvancedScene;
  variants: { id: string; label: string; hint: string }[];
  structures: Record<string, AdvancedStructure>;
  phases: { id: string; short: string; text: string }[];
  medications: AdvancedMedication[];
  sources: { name: string; url: string }[];
  limits: string[]; redFlags: string; related?: { label: string; to: string };
};

const phases = (a: string, b: string, c: string, d: string, A: string, B: string, C: string, D: string) => [
  { id: 'reference', short: a, text: A }, { id: 'initiation', short: b, text: B },
  { id: 'progression', short: c, text: C }, { id: 'targets', short: d, text: D },
];
const v = (id: string, label: string, hint: string) => ({ id, label, hint });
const m = (id: string, name: string, target: string, structure: string, mechanism: string, caution: string): AdvancedMedication => ({ id, name, target, structure, mechanism, caution });
const s = (name: string, url: string) => ({ name, url });

export const ADVANCED_LESSONS: Record<AdvancedLessonId, AdvancedLesson> = {
  'atrial-fibrillation': {
    title: 'Atrial fibrillation: atrial activation, AV filtering and LAA stasis', scene: 'cardiovascular',
    intro: 'Disorganized atrial activation replaces coordinated atrial systole, while the AV node transmits only a variable subset of impulses. Irregular ventricular response and thromboembolic risk are related but separate clinical problems.',
    variants: [v('paroxysmal', 'Atrial fibrillation example', 'Irregular atrial activation and ventricular response; episodes and symptoms vary.'), v('controlled', 'Rate-controlled example', 'A slower ventricular response does not restore organized atrial contraction or remove stroke risk.')],
    structures: {
      atria: { label: 'Atrial myocardium', explanation: 'Multiple changing wavefronts and triggered activity can sustain fibrillatory atrial activation. Atrial effective contraction is impaired, but atrial anatomy and mechanisms vary.' },
      avnode: { label: 'AV node / His–Purkinje route', explanation: 'The AV node filters atrial impulses; conducted impulses produce an irregularly irregular ventricular response. Rate-control medicines act at different points and do not constitute anticoagulation.' },
      laa: { label: 'Left atrial appendage', explanation: 'Reduced appendage emptying and atrial stasis contribute to thrombus formation in susceptible patients. Stroke risk persists despite rate control and can persist after rhythm control.' },
      ventricle: { label: 'Ventricular response', explanation: 'AV conduction, autonomic state and medicines determine ventricular rate. Rapid conduction may worsen symptoms or ventricular function; a slow pulse does not prove organized atrial rhythm.' },
    },
    phases: phases('Conduction reference', 'Atrial disorganization', 'AV response + stasis', 'Rate / rhythm / stroke prevention', 'Sinoatrial impulses coordinate atrial contraction, then pass through the AV node to the His–Purkinje system.', 'Fibrillatory atrial activation loses coordinated contraction; the animation does not assign one trigger or atrial size to every patient.', 'The AV node transmits a variable subset of impulses. LAA stasis can promote thrombus independently of whether symptoms or ventricular regularity improve.', 'Rate control targets ventricular response; rhythm control targets atrial rhythm/symptoms; anticoagulation addresses thromboembolic risk according to validated clinical assessment.'),
    medications: [
      m('rate', 'Rate control', 'AV nodal conduction · beta blocker or selected calcium-channel blocker', 'avnode', 'Reduces ventricular response without reliably converting AF to sinus rhythm.', 'Consider HF phenotype, BP, conduction and comorbidity. Rate control alone does not remove anticoagulation indications.'),
      m('rhythm', 'Rhythm control / ablation', 'Atrial electrical activation and symptom/rhythm strategy', 'atria', 'Antiarrhythmic drugs, cardioversion or ablation may restore or maintain sinus rhythm in selected patients.', 'Agent- and procedure-specific risks require specialist selection. A regular rhythm or successful ablation does not automatically justify stopping anticoagulation.'),
      m('anticoag', 'Anticoagulation', 'Coagulation cascade · prevention of LAA-related embolism', 'laa', 'Reduces thromboembolic risk when indicated by stroke/bleeding assessment, not by the perceived regularity of the pulse.', 'Assess renal/liver function, interactions, bleeding and adherence. Antiplatelet therapy is not an equivalent substitute for indicated anticoagulation.'),
    ],
    sources: [s('2023 ACC/AHA/ACCP/HRS Atrial Fibrillation Guideline', 'https://www.ahajournals.org/doi/10.1161/CIR.0000000000001193'), s('NICE NG196 — atrial fibrillation', 'https://www.nice.org.uk/guidance/ng196')],
    limits: ['The activation pattern is conceptual, not an electrogram or a simulation of an individual ECG.', 'AF requires ECG confirmation; stroke risk is not determined by symptoms, rate or rhythm regularity alone.', 'Atrial flutter and other supraventricular arrhythmias require distinct interpretation.'],
    redFlags: 'Hemodynamic instability, acute ischemia, pulmonary edema or stroke symptoms require urgent assessment.', related: { label: 'Related ischemic stroke atlas', to: '/pathophysiology-atlas/ischemic-stroke' },
  },
  'stable-coronary-artery-disease': {
    title: 'Stable coronary disease: epicardial stenosis and exertional supply–demand mismatch', scene: 'cardiovascular',
    intro: 'A coronary intimal plaque can limit flow augmentation during exertion. Symptoms depend on stenosis, microvascular function, collateral flow, demand and plaque biology; anatomy alone does not predict every symptom or event.',
    variants: [v('exertional', 'Exertional demand example', 'Myocardial oxygen demand rises while a fixed stenosis limits flow augmentation.'), v('collateral', 'Collateral variability example', 'Collateral vessels may support downstream myocardium in some people; their presence and protection vary.')],
    structures: {
      coronary: { label: 'Epicardial coronary artery', explanation: 'Left and right coronary systems supply myocardium. This cutaway focuses on one epicardial segment rather than assigning a universal culprit vessel.' },
      intima: { label: 'Intimal plaque', explanation: 'ApoB-particle retention, inflammation, smooth-muscle/matrix responses and necrotic material form plaque within the intima, narrowing the lumen.' },
      myocardium: { label: 'Downstream myocardium', explanation: 'When demand exceeds oxygen delivery, transient ischemia can produce symptoms and ECG/functional-test changes without necessarily causing infarction.' },
      collateral: { label: 'Collateral channels', explanation: 'Pre-existing or recruited connections can provide alternative flow in some patients. Collateral flow is variable and not guaranteed protection.' },
    },
    phases: phases('Coronary layers', 'Plaque + stenosis', 'Exertional mismatch', 'Risk reduction + symptom targets', 'Endothelium-lined intima, media and adventitia surround a patent coronary lumen supplying myocardium.', 'Plaque narrows the lumen and can impair flow reserve; stable plaque and acute plaque disruption are not the same process.', 'Exertion increases myocardial demand. Supply may fail to rise adequately, with collateral support varying between individuals.', 'Statins and risk-factor care reduce atherosclerotic risk; antianginal agents reduce demand or improve flow through different mechanisms; revascularization is selected by anatomy, symptoms and risk.'),
    medications: [
      m('statin', 'Statin / LDL-lowering therapy', 'Hepatic LDL receptors · atherosclerotic risk', 'intima', 'Reduces atherogenic lipoprotein exposure and cardiovascular events; it is not an immediate mechanical dilation of the stenosis.', 'Individualize intensity and monitor tolerance, interactions and pregnancy context.'),
      m('beta', 'Beta blocker / selected antianginal', 'Heart rate, contractility and myocardial oxygen demand', 'myocardium', 'Lower demand can reduce exertional ischemia. Other antianginal classes act through vascular or metabolic targets.', 'Consider HR, BP, conduction, bronchospasm and comorbidity; no dose or effect size is modeled.'),
      m('antiplatelet', 'Antiplatelet / revascularization context', 'Platelet activation or anatomic flow restoration', 'coronary', 'Antiplatelet therapy is used in selected chronic coronary disease contexts; PCI/CABG can relieve anatomic obstruction in appropriate patients.', 'Bleeding risk and prior procedures matter. New rest/crescendo symptoms require ACS assessment rather than outpatient adjustment.'),
    ],
    sources: [s('2023 AHA/ACC Chronic Coronary Disease Guideline', 'https://www.ahajournals.org/doi/10.1161/CIR.0000000000001168'), s('NICE CG126 — stable angina', 'https://www.nice.org.uk/guidance/cg126')],
    limits: ['The stenosis and collateral pattern are illustrative, not coronary angiography or a fractional-flow calculation.', 'Stable symptoms do not eliminate future plaque events; silent ischemia and non-obstructive disease also occur.', 'New rest, crescendo or unstable symptoms must not be labeled stable angina from this graphic.'],
    redFlags: 'New rest pain, crescendo symptoms, diaphoresis, syncope or instability warrant urgent ACS evaluation.', related: { label: 'LAD/RCA infarction lesson', to: '/pathophysiology-atlas/lad-infarction' },
  },
  'aortic-stenosis': {
    title: 'Aortic stenosis: three-cusp obstruction, LV pressure load and Doppler concepts', scene: 'cardiovascular',
    intro: 'A normal tricuspid aortic valve opens widely in systole. Calcific restriction or congenital morphology can obstruct LV outflow, increasing pressure load and promoting hypertrophy; valve anatomy and severity vary.',
    variants: [v('calcific', 'Calcific trileaflet example', 'Three cusps are present but thickened and restricted.'), v('bicuspid', 'Bicuspid morphology comparison', 'Two functional cusps are illustrated; associated aortopathy and anatomy require separate assessment.')],
    structures: {
      cusps: { label: 'Aortic cusps', explanation: 'Three thin cusps normally separate during systole and coapt in diastole. Calcific AS restricts opening; bicuspid valves have different morphology.' },
      lv: { label: 'Left ventricle / pressure load', explanation: 'Chronic outflow obstruction can produce concentric hypertrophy and diastolic dysfunction. Hypertrophy is not a direct measure of valve severity.' },
      doppler: { label: 'Doppler jet / spectral trace', explanation: 'Continuous-wave Doppler estimates jet velocity and gradients. Alignment, flow state, LV function and measurement quality affect interpretation.' },
      aorta: { label: 'Ascending aorta', explanation: 'Post-stenotic flow disturbance and associated aortopathy, particularly with bicuspid disease, require anatomic assessment beyond the cusps.' },
    },
    phases: phases('Normal cusp excursion', 'Calcification / restricted opening', 'LV pressure load + jet', 'Valve-team intervention', 'Three pliable cusps open in systole and close in diastole; the LV ejects without fixed valvular obstruction.', 'Cusp thickening and reduced excursion narrow the effective orifice. A bicuspid comparison shows different morphology rather than the same calcific process.', 'LV systolic pressure can rise to maintain flow, promoting concentric remodeling; Doppler interrogates the jet but depends on technical and flow context.', 'No illustrated medicine removes severe mechanical obstruction. Valve replacement approach is selected by symptoms, severity, LV response, anatomy and patient factors.'),
    medications: [
      m('valve', 'Aortic valve replacement evaluation', 'Mechanical outflow obstruction · surgical or transcatheter valve', 'cusps', 'Valve intervention addresses the structural obstruction when guideline- and anatomy-appropriate.', 'Choice and timing require a valve team; no eligibility or procedural recommendation is inferred.'),
      m('comorbidity', 'Comorbidity and congestion management', 'BP, ischemia and volume context', 'lv', 'Treat coexisting hypertension, coronary disease or congestion carefully; no drug has been drawn as reversing calcified cusps.', 'Preload dependence, hypotension and severe AS require individualized assessment.'),
      m('echo', 'Echo / Doppler surveillance', 'Valve velocity, gradients, area, LV and aorta', 'doppler', 'Echo integrates valve morphology, flow and ventricular response; additional testing resolves selected discordance.', 'One gradient without flow/quality context can misclassify severity, including low-flow states.'),
    ],
    sources: [s('2020 ACC/AHA Valvular Heart Disease Guideline', 'https://www.ahajournals.org/doi/10.1161/CIR.0000000000000923'), s('2025 ESC/EACTS Valvular Heart Disease Guideline', 'https://academic.oup.com/eurheartj/article/46/44/4635/8234480')],
    limits: ['Cusp opening is conceptual and not a valve-area measurement; bicuspid and calcific morphology differ.', 'Doppler trace is schematic, not a patient spectral recording or numeric gradient.', 'Exertional syncope, angina or HF in severe AS requires prompt specialist evaluation.'],
    redFlags: 'Exertional syncope, chest pain, acute HF or hypotension requires urgent assessment.',
  },
  'right-sided-heart-failure': {
    title: 'Right heart failure: RV load, systemic venous pressure and renal retention', scene: 'cardiovascular',
    intro: 'The RV normally ejects into a low-pressure pulmonary circuit. RV pressure/volume overload or impaired contraction can raise systemic venous pressure, promoting hepatic congestion, edema, ascites and cardiorenal interactions.',
    variants: [v('pressure', 'RV pressure-load example', 'Pulmonary vascular or other RV afterload can impair RV output; causes require direct assessment.'), v('volume', 'RV volume/congestion example', 'Volume overload and tricuspid context are emphasized without implying one universal anatomy.')],
    structures: {
      rv: { label: 'Right ventricle', explanation: 'The thin-walled RV is adapted to low afterload. Sustained pressure or volume load can alter geometry and reduce effective output.' },
      pulmonary: { label: 'Pulmonary artery / RV afterload', explanation: 'Pulmonary vascular resistance and left-sided pressures contribute to RV afterload. Pulmonary hypertension is not synonymous with RV failure.' },
      veins: { label: 'Venae cavae / systemic veins', explanation: 'Elevated right atrial and venous pressure can produce JVD, hepatic congestion and peripheral edema; clinical estimates have limits.' },
      kidney: { label: 'Kidney / sodium retention', explanation: 'Venous congestion and reduced effective perfusion can activate sodium-retaining pathways. Creatinine changes do not uniquely identify the mechanism.' },
    },
    phases: phases('Low-pressure RV circuit', 'RV load / output change', 'Venous + renal congestion', 'Cause-specific decongestion', 'RV receives systemic venous blood and ejects through the pulmonary artery; the systemic veins and kidneys remain separate insets.', 'RV pressure or volume load changes ejection and right-sided filling pressure; pulmonary embolism and left HF are examples, not universal causes.', 'Systemic venous pressure rises, contributing to hepatic congestion, ascites and edema. Renal sodium/water retention can sustain congestion.', 'Treat the cause and congestion. Diuretics address sodium/water excess when overloaded; pulmonary hypertension therapy and procedures are phenotype-specific.'),
    medications: [
      m('cause', 'Treat the RV-load cause', 'Left HF, lung/pulmonary vascular disease, valve or shunt context', 'pulmonary', 'Management differs fundamentally by mechanism; pulmonary vasodilators are not generic RV-failure drugs.', 'Suspected PE, severe hypoxemia or shock needs urgent evaluation; no empiric treatment pathway is supplied.'),
      m('loop', 'Loop diuretic when congested', 'NKCC2 · renal sodium/water excretion', 'kidney', 'Decongestion can reduce venous pressure and symptoms when volume overload is present.', 'Monitor BP, perfusion, renal function and electrolytes; edema alone does not always indicate intravascular overload.'),
      m('advanced', 'Advanced RV support / specialist care', 'RV output, oxygenation and filling-pressure balance', 'rv', 'Selected severe disease requires expert optimization of afterload, rhythm, oxygenation and support.', 'Blanket fluids or vasodilators can harm; this is not a shock-treatment algorithm.'),
    ],
    sources: [s('2022 AHA/ACC/HFSA Heart Failure Guideline', 'https://www.ahajournals.org/doi/10.1161/CIR.0000000000001063'), s('2022 ESC/ERS Pulmonary Hypertension Guideline', 'https://academic.oup.com/eurheartj/article/43/38/3618/6673929')],
    limits: ['RV geometry and pressure transmission are conceptual, not echo or right-heart-catheter measurements.', 'JVD, edema and creatinine are context-dependent; none alone proves RV failure.', 'Left-sided HF and RV failure can coexist; the existing HF lab remains the detailed EF comparison.'],
    redFlags: 'Shock, suspected PE, severe hypoxemia, syncope or rapidly worsening oliguria requires urgent assessment.', related: { label: 'Obstructive shock atlas', to: '/pathophysiology-atlas/obstructive-shock' },
  },
  'fluid-retention-peripheral-edema': {
    title: 'Edema: hydrostatic pressure, oncotic pressure and lymphatic drainage', scene: 'cardiovascular',
    intro: 'Interstitial fluid reflects capillary filtration, plasma oncotic forces, interstitial properties and lymphatic drainage. Systemic venous congestion, low albumin states, venous/lymphatic disease and medicines produce different patterns.',
    variants: [v('hydrostatic', 'Hydrostatic / venous example', 'Elevated venous and capillary pressure increases filtration; bilateral disease can occur with systemic congestion.'), v('oncotic', 'Low oncotic-pressure example', 'Reduced plasma albumin can favor filtration, but edema mechanisms are often mixed.'), v('lymphatic', 'Lymphatic obstruction example', 'Impaired lymph drainage produces protein-rich interstitial fluid; edema may become nonpitting.')],
    structures: {
      capillary: { label: 'Capillary wall', explanation: 'Fluid exchange depends on hydrostatic and oncotic gradients plus barrier properties; the simplified arrows are not quantitative Starling measurements.' },
      interstitium: { label: 'Interstitial space', explanation: 'Filtrate accumulates when formation exceeds clearance. Distribution, pitting and skin change help characterize but do not prove the cause.' },
      lymphatic: { label: 'Lymphatic vessel', explanation: 'Lymphatics return interstitial fluid and protein. Obstruction or developmental disease can produce persistent localized edema.' },
      venous: { label: 'Venous return / right-sided pressure', explanation: 'Right-sided pressure and local venous obstruction influence capillary hydrostatic pressure. Unilateral painful swelling suggests a different urgent differential.' },
    },
    phases: phases('Fluid exchange reference', 'Pressure / oncotic / lymph change', 'Interstitial accumulation', 'Cause-specific management', 'Capillary filtration is balanced by plasma/interstitial forces and lymphatic clearance.', 'The selected mechanism changes filtration or clearance; real edema often combines venous, renal, hepatic, medication and inflammatory factors.', 'Interstitial volume increases, producing dependent or localized swelling. Intravascular depletion and edema can coexist.', 'Treat the underlying cause. Diuresis suits selected systemic congestion; compression and lymphatic care require arterial, skin and clinical assessment.'),
    medications: [
      m('diuretic', 'Diuretic for selected systemic congestion', 'Renal sodium/water handling', 'venous', 'Can reduce total-body sodium/water excess in HF, renal or hepatic congestion.', 'Not every swollen leg is fluid overload; monitor volume, kidney function and electrolytes.'),
      m('cause', 'Cause-directed treatment', 'Venous pressure, albumin loss, medication or lymphatic mechanism', 'capillary', 'Address HF, renal/liver disease, venous obstruction or contributing medicines as appropriate.', 'Do not stop necessary medicines reflexively; evaluate unilateral swelling and systemic symptoms.'),
      m('compression', 'Compression / lymphatic care', 'External tissue pressure and lymphatic return', 'lymphatic', 'Selected venous or lymphatic edema may benefit from fitted compression and specialist therapy.', 'Assess arterial circulation, skin, sensation and acute DVT/cellulitis context before use.'),
    ],
    sources: [s('NCBI Bookshelf — peripheral edema evaluation', 'https://www.ncbi.nlm.nih.gov/books/NBK554452/'), s('AHA — heart failure symptoms and congestion', 'https://www.heart.org/en/health-topics/heart-failure/warning-signs-of-heart-failure')],
    limits: ['Arrows show direction only; they do not calculate fluid flux, albumin or venous pressure.', 'Pitting versus nonpitting and unilateral versus bilateral patterns guide but do not establish a diagnosis.', 'Edema does not automatically indicate HF or a need for diuretics.'],
    redFlags: 'Unilateral painful swelling, dyspnea, rapidly progressive edema, oliguria or systemic illness requires prompt assessment.',
  },
  'obstructive-sleep-apnea': {
    title: 'Obstructive sleep apnea: collapsible pharynx and PAP splinting', scene: 'airway',
    intro: 'During sleep, reduced dilator-muscle activity and anatomic loading can narrow or collapse the pharyngeal airway despite inspiratory effort. PAP provides a pneumatic splint; it does not sedate or paralyze the airway.',
    variants: [v('collapse', 'Obstructive inspiratory collapse', 'Negative inspiratory pressure narrows a susceptible pharynx during sleep while thoracoabdominal effort persists.'), v('pap', 'PAP-splinted comparison', 'Positive pressure supports airway patency; interface, adherence and pressure assessment matter.'), v('central', 'Central apnea comparison', 'Airflow and respiratory effort both pause from reduced central drive; this is not persistent effort against a collapsed pharynx.')],
    structures: {
      tongue: { label: 'Tongue / soft palate', explanation: 'Soft-tissue position and craniofacial anatomy contribute to pharyngeal caliber; obesity is one risk factor, not the only mechanism.' },
      pharynx: { label: 'Pharyngeal airway', explanation: 'The collapsible upper airway lies behind the soft palate and tongue. OSA involves recurrent narrowing/collapse during sleep.' },
      diaphragm: { label: 'Inspiratory effort', explanation: 'Inspiratory effort can persist during obstructive events, distinguishing obstruction from absent central respiratory drive.' },
      pap: { label: 'PAP interface / pneumatic splint', explanation: 'Continuous positive pressure counteracts collapse. Treatment selection and pressure require clinical setup and follow-up.' },
    },
    phases: phases('Awake airway', 'Sleep-related narrowing', 'Obstruction + arousal', 'PAP / phenotype care', 'Upper-airway dilator activity maintains a patent pharynx while the diaphragm generates inspiratory flow.', 'Sleep reduces dilator activity and anatomic susceptibility permits narrowing; snoring may occur but is not diagnostic alone.', 'Collapse causes airflow limitation despite effort, intermittent oxygen desaturation and arousals; event severity requires a sleep study.', 'PAP splints the airway; weight, sleep position, oral appliances and surgery are selected according to phenotype and preference.'),
    medications: [
      m('pap', 'Positive airway pressure', 'Pharyngeal transmural pressure · pneumatic splint', 'pap', 'Maintains patency during sleep and reduces obstructive events when effectively used.', 'Interface leak, pressure intolerance, nasal symptoms and central/complex apnea require follow-up.'),
      m('weight', 'Weight and metabolic care', 'Upper-airway and cardiometabolic contributors', 'tongue', 'Weight management can improve OSA in many patients and addresses related cardiometabolic risk.', 'Response varies and does not replace assessment of persistent events or sleepiness.'),
      m('device', 'Oral appliance / positional / surgical options', 'Mandibular-tongue position or anatomic/positional factors', 'pharynx', 'Selected patients benefit from mandibular advancement, positional therapy or phenotype-specific procedures.', 'Dental, positional and surgical eligibility differ; driving sleepiness needs immediate safety counseling.'),
    ],
    sources: [s('NHLBI — sleep apnea', 'https://www.nhlbi.nih.gov/health/sleep-apnea'), s('AASM — PAP clinical practice guideline (PubMed)', 'https://pubmed.ncbi.nlm.nih.gov/30736887/')],
    limits: ['The sagittal airway is conceptual and not cephalometry or drug-induced sleep endoscopy.', 'Snoring and daytime sleepiness do not quantify apnea; sleep-study indices require interpretation.', 'Obesity hypoventilation and central sleep apnea are distinct or coexisting disorders.'],
    redFlags: 'Sleepiness while driving is a safety risk; severe hypoventilation or acute respiratory symptoms require separate evaluation.',
  },
  'community-acquired-pneumonia': {
    title: 'Pneumonia: alveolar inflammatory exudate and ventilation–perfusion mismatch', scene: 'airway',
    intro: 'Lower-respiratory infection can fill alveoli with inflammatory cells and protein-rich fluid, impairing ventilation of perfused units. This differs from cardiogenic edema even though both may reduce oxygenation.',
    variants: [v('bacterial', 'Bacterial consolidation example', 'Neutrophil-rich alveolar exudate and consolidation are emphasized; pathogens and host responses vary.'), v('viral', 'Viral/interstitial example', 'Interstitial and inflammatory patterns can differ; imaging cannot reliably identify every pathogen.')],
    structures: {
      bronchiole: { label: 'Terminal bronchiole', explanation: 'Conducting airways deliver ventilation to acini. Secretions and inflammation can alter distribution of inspired gas.' },
      alveolus: { label: 'Alveolus / inflammatory exudate', explanation: 'Infected alveoli can contain neutrophils, debris and protein-rich fluid, reducing aerated volume; this is not simply water from elevated LA pressure.' },
      capillary: { label: 'Pulmonary capillary / perfusion', explanation: 'Perfusion may persist where ventilation is reduced, producing low V/Q units and hypoxemia; true shunt physiology can coexist.' },
      interstitium: { label: 'Alveolar septum / interstitium', explanation: 'The septum contains capillaries and supporting tissue. Viral and atypical infections often involve interstitial inflammation, but patterns overlap.' },
    },
    phases: phases('Aerated acinus', 'Pathogen + inflammation', 'Exudate + low V/Q', 'Antimicrobial / supportive care', 'Thin alveolar septa separate air spaces from capillary blood, supporting efficient gas exchange.', 'Pathogen recognition recruits inflammatory responses and alters epithelial/endothelial barriers; host and organism determine the pattern.', 'Alveolar exudate reduces ventilation of perfused units, impairing oxygenation and producing consolidation in selected disease.', 'Antibiotics target appropriate bacterial CAP; oxygen and supportive care address hypoxemia/physiology. Vaccination and prevention reduce selected risk.'),
    medications: [
      m('antibiotic', 'Guideline-directed antibacterial therapy', 'Bacterial pathogen burden', 'alveolus', 'Empiric CAP regimens depend on severity, setting, local resistance and host factors; antibiotics do not treat viral infection directly.', 'Allergy, renal function, interactions and local guidance matter; no dose or regimen is selected here.'),
      m('oxygen', 'Oxygen for hypoxemia / supportive care', 'Arterial oxygenation and work of breathing', 'capillary', 'Supplemental oxygen treats hypoxemia rather than clearing infection; fluids and antipyretics require individual context.', 'Severe hypoxemia, confusion or hypotension needs urgent severity assessment.'),
      m('prevention', 'Vaccination / risk reduction', 'Preventable pathogen-specific and host risk', 'bronchiole', 'Vaccines and exposure/risk management reduce selected respiratory infections and complications.', 'Prevention does not exclude breakthrough disease or identify a current pathogen.'),
    ],
    sources: [s('2019 ATS/IDSA Community-acquired Pneumonia Guideline', 'https://www.atsjournals.org/doi/10.1164/rccm.201908-1581ST'), s('NICE NG250 — pneumonia diagnosis and management', 'https://www.nice.org.uk/guidance/ng250')],
    limits: ['The acinus is enlarged conceptual anatomy, not histology or a diagnostic chest image.', 'Fever, infiltrate and white-cell count are not independently pathogen-specific; clinical context matters.', 'CAP severity and disposition require validated assessment; this scene supplies no treatment score or dose.'],
    redFlags: 'Hypoxia, hypotension, confusion, respiratory exhaustion or inability to maintain intake requires urgent assessment.',
  },
  'prediabetes': {
    title: 'Prediabetes: insulin resistance and dysregulated glucose handling', scene: 'endocrine',
    intro: 'Prediabetes describes glycemic measures below diabetes thresholds but above normal, often accompanied by insulin resistance. It is a risk state with heterogeneous trajectory—not inevitable diabetes or a structural pancreatic lesion.',
    variants: [v('resistance', 'Insulin-resistance example', 'Muscle/adipose response and hepatic restraint are impaired while beta cells compensate variably.'), v('prevention', 'Risk-reduction example', 'Structured lifestyle intervention reduces progression risk on average; individual trajectories vary.')],
    structures: {
      pancreas: { label: 'Pancreatic beta cell', explanation: 'Beta cells may increase insulin output to compensate for resistance; progressive dysfunction can contribute to transition to diabetes.' },
      muscle: { label: 'Muscle / GLUT4', explanation: 'Insulin-stimulated GLUT4 translocation supports glucose uptake. Resistance reduces the effectiveness of signaling.' },
      liver: { label: 'Hepatic glucose output', explanation: 'Insufficient insulin action can permit excessive fasting glucose production even before diabetes thresholds are reached.' },
      adipose: { label: 'Adipose / metabolic signaling', explanation: 'Adipose distribution, inflammation, lipolysis and adipokines interact with insulin sensitivity; body weight alone does not define mechanism.' },
    },
    phases: phases('Glucose regulation', 'Resistance + compensation', 'Dysglycemia / risk', 'Lifestyle + selected medication', 'Beta-cell insulin supports muscle/adipose uptake and restrains hepatic glucose output.', 'Insulin resistance requires compensatory secretion; the degree and duration of compensation vary.', 'Fasting or post-load glucose regulation becomes abnormal, increasing diabetes and cardiovascular risk without proving future progression.', 'Structured nutrition/activity/weight support is foundational; metformin is considered in selected higher-risk people with ongoing reassessment.'),
    medications: [
      m('lifestyle', 'Structured lifestyle intervention', 'Muscle glucose use, adiposity and dietary glucose load', 'muscle', 'Diabetes-prevention programs improve risk through behavior and metabolic changes rather than a single nutrient or organ target.', 'Use sustainable, non-stigmatizing goals and account for function, food access and comorbidity.'),
      m('metformin', 'Metformin — selected higher-risk patients', 'Hepatic glucose output / insulin sensitivity', 'liver', 'Can reduce progression in selected groups; it is not mandatory for every prediabetes diagnosis.', 'Consider age, BMI/history, renal function, GI tolerance, B12 and current guidelines.'),
      m('monitor', 'Glycemic and cardiovascular risk review', 'A1c/glucose trajectory and coexisting risk factors', 'pancreas', 'Repeat testing identifies regression, persistence or progression; address BP, lipids, sleep and tobacco risk.', 'One normal or abnormal test does not define the entire trajectory; diagnostic thresholds require appropriate confirmation.'),
    ],
    sources: [s('ADA Standards of Care — prevention or delay of diabetes', 'https://professional.diabetes.org/standards-of-care'), s('NIDDK — insulin resistance and prediabetes', 'https://www.niddk.nih.gov/health-information/diabetes/overview/what-is-diabetes/prediabetes-insulin-resistance')],
    limits: ['Cellular insets are conceptual and not measurements of insulin sensitivity or beta-cell reserve.', 'Prediabetes is defined by laboratory criteria, not by the appearance of adipose tissue or symptoms.', 'Risk reduction is probabilistic; no individual percentage or progression time is simulated.'],
    redFlags: 'Symptoms of marked hyperglycemia, dehydration, vomiting or ketosis require reassessment rather than lifestyle-only management.',
  },
  'obesity-metabolic-dysfunction': {
    title: 'Obesity: adipose dysfunction, appetite signaling and cardiometabolic effects', scene: 'endocrine',
    intro: 'Obesity is a chronic, relapsing, multifactorial disease influenced by biology, environment, medicines and social context. Adipose distribution and function—not appearance alone—interact with insulin resistance, inflammation and mechanical complications.',
    variants: [v('metabolic', 'Metabolic dysfunction example', 'Adipose insulin resistance and hepatic/muscle effects are emphasized without assigning a universal cause.'), v('treatment', 'Treatment-target comparison', 'Nutrition, activity, behavioral care, medicines and surgery act through different mechanisms.')],
    structures: {
      adipose: { label: 'Adipose tissue / adipocyte', explanation: 'Adipose stores energy and secretes signals. Expansion and ectopic distribution can alter free-fatty-acid flux, inflammation and insulin action.' },
      brain: { label: 'Appetite / reward neurocircuits (conceptual)', explanation: 'Hypothalamic and reward networks integrate hunger, satiety and environment. This is not a visible structural lesion or a simple willpower failure.' },
      liver: { label: 'Liver / metabolic handling', explanation: 'Insulin resistance and lipid flux contribute to steatosis and dysglycemia; liver disease requires separate evaluation.' },
      gut: { label: 'Intestinal incretin signaling', explanation: 'GLP-1 and related nutrient signals influence appetite and glucose-dependent islet responses. Medication effects extend beyond the intestine.' },
    },
    phases: phases('Energy-regulation network', 'Adipose / insulin dysfunction', 'Cardiometabolic + mechanical effects', 'Person-centered treatment', 'Brain, gut, adipose, muscle and liver signals regulate intake, storage and expenditure within an environmental context.', 'Altered adipose function and insulin signaling can coexist with appetite dysregulation; no single hormone explains every case.', 'Complications can include diabetes, MASLD, OSA, hypertension and joint load; risk differs by adiposity distribution and comorbidity.', 'Combine sustainable nutrition/activity and behavioral care with indicated pharmacotherapy or metabolic surgery; avoid stigma and monitor response.'),
    medications: [
      m('incretin', 'GLP-1 / dual incretin therapy', 'Appetite and glucose-dependent incretin pathways', 'gut', 'Selected agents reduce energy intake and improve weight/cardiometabolic outcomes; response and indication vary by agent.', 'GI effects, dehydration, contraindications, access and lean-mass/nutrition context require follow-up; not insulin replacement in T1.'),
      m('behavior', 'Nutrition, activity and behavioral care', 'Energy balance, muscle function and sustainable routines', 'adipose', 'Multicomponent care addresses environment, food, movement, sleep and medications without moralizing weight.', 'Avoid unsustainable restriction; adapt to disability, eating-disorder risk and patient priorities.'),
      m('surgery', 'Metabolic surgery evaluation', 'GI anatomy and neuroendocrine/energy regulation', 'gut', 'Procedures produce weight and metabolic effects through multiple mechanisms for eligible patients.', 'Requires specialist assessment, long-term nutritional follow-up and individualized benefit–risk discussion.'),
    ],
    sources: [s('NIDDK — health risks and treatment of overweight and obesity', 'https://www.niddk.nih.gov/health-information/weight-management'), s('NICE NG246 — overweight and obesity management', 'https://www.nice.org.uk/guidance/ng246')],
    limits: ['Adipose and appetite diagrams are conceptual and do not diagnose metabolic health from body shape.', 'BMI is a screening measure with population and individual limitations; complications and adiposity distribution matter.', 'No weight change, drug response or calorie prescription is calculated.'],
    redFlags: 'Acute cardiorespiratory or abdominal symptoms require separate assessment; eating-disorder and mental-health concerns warrant sensitive evaluation.',
  },
  'hypothyroidism': {
    title: 'Hypothyroidism: thyroid follicles and HPT negative feedback', scene: 'endocrine',
    intro: 'Thyroid follicles synthesize T4/T3 using thyroglobulin and iodine under TSH stimulation. In primary hypothyroidism, low hormone raises TSH; central disease instead reflects inadequate pituitary/hypothalamic stimulation.',
    variants: [v('primary', 'Primary hypothyroidism', 'Low free T4 releases negative feedback, usually raising TSH.'), v('central', 'Central hypothyroidism', 'Free T4 is low with TSH low, inappropriately normal or sometimes mildly elevated; TSH alone can mislead.'), v('subclinical', 'Subclinical hypothyroidism', 'TSH is elevated while free T4 remains within the reference range; symptoms and progression vary.')],
    structures: {
      follicle: { label: 'Thyroid follicle / colloid', explanation: 'Follicular cells surround thyroglobulin-rich colloid and synthesize thyroid hormone. Autoimmune destruction is a common cause but not the only cause.' },
      tsh: { label: 'Pituitary TSH', explanation: 'TSH stimulates follicular function and is suppressed/raised by feedback. Central disease requires free T4 and pituitary context.' },
      feedback: { label: 'HPT negative feedback', explanation: 'Circulating T4/T3 act at pituitary and hypothalamus to restrain TRH/TSH. Primary failure increases TSH drive; central failure does not follow that pattern.' },
      tissue: { label: 'Peripheral tissue effects', explanation: 'Thyroid hormone influences metabolic activity and multiple organs. Symptoms are nonspecific and do not quantify hormone levels.' },
    },
    phases: phases('Follicle + feedback', 'Reduced hormone production', 'TSH / tissue consequences', 'Levothyroxine replacement', 'TSH supports follicular T4/T3 synthesis while circulating hormone restrains hypothalamic-pituitary output.', 'Primary follicular failure lowers hormone output; central disease reduces stimulation despite potentially intact follicles.', 'Primary disease produces compensatory TSH elevation; peripheral symptoms vary and severe decompensation is not a routine chronic phase.', 'Levothyroxine replaces T4 with individualized monitoring. Central disease requires free-T4-guided management and evaluation of other pituitary axes.'),
    medications: [
      m('levo', 'Levothyroxine', 'T4 replacement → peripheral conversion and feedback', 'follicle', 'Restores thyroid hormone availability; dose and monitoring are individualized rather than inferred from the drawing.', 'Separate interacting foods/drugs as advised; pregnancy, cardiac disease, adherence and central disease alter monitoring.'),
      m('labs', 'TSH + free T4 interpretation', 'HPT-axis feedback', 'feedback', 'TSH is the primary monitoring anchor in most primary disease; free T4 is essential when central disease is suspected.', 'Recent dose changes, pregnancy, illness and assay interference affect interpretation.'),
      m('cause', 'Evaluate cause and severe illness', 'Autoimmune, post-treatment, medication or pituitary context', 'tsh', 'Cause and comorbidity guide surveillance; severe hypothermia/altered mentation needs urgent care.', 'Do not start with TSH alone if central hypothyroidism is possible; adrenal context matters in pituitary disease.'),
    ],
    sources: [s('NIDDK — hypothyroidism', 'https://www.niddk.nih.gov/health-information/endocrine-diseases/hypothyroidism'), s('American Thyroid Association — hypothyroidism guidance', 'https://www.thyroid.org/hypothyroidism/')],
    limits: ['Follicle size and feedback arrows are conceptual, not thyroid histology or a hormone calculator.', 'Primary and central hypothyroidism have different TSH interpretation; symptoms alone do not distinguish them.', 'Myxedema coma is an emergency and is not the inevitable endpoint of routine hypothyroidism.'],
    redFlags: 'Hypothermia, bradycardia, hypotension or altered mentation suggests severe decompensation requiring emergency assessment.', related: { label: 'Myxedema coma emergency lesson', to: '/pathophysiology-atlas/myxedema-coma' },
  },
  'hyperthyroidism': {
    title: 'Hyperthyroidism: Graves stimulation, thyroiditis release and nodular autonomy', scene: 'endocrine',
    intro: 'Excess thyroid hormone suppresses TSH, but cause determines treatment. Graves receptor stimulation and autonomous nodules increase synthesis; destructive thyroiditis releases stored hormone and does not imply high new synthesis.',
    variants: [v('graves', 'Graves disease', 'TSH-receptor antibodies stimulate follicular hormone synthesis.'), v('thyroiditis', 'Destructive thyroiditis', 'Follicular injury releases preformed hormone; thionamides do not stop this release.'), v('nodular', 'Autonomous nodular disease', 'One or more autonomous areas synthesize hormone despite low TSH.'), v('subclinical', 'Subclinical hyperthyroidism', 'TSH is suppressed while free T4 and T3 remain within reference ranges; cause and management still require context.')],
    structures: {
      follicle: { label: 'Thyroid follicle', explanation: 'Follicular cells synthesize/store hormone. Graves stimulates cells, thyroiditis disrupts them, and nodular autonomy changes regional function.' },
      receptor: { label: 'TSH receptor / immune stimulation', explanation: 'Graves immunoglobulins activate the TSH receptor; thionamides reduce synthesis but do not directly remove the antibody.' },
      feedback: { label: 'Suppressed TSH feedback', explanation: 'High T4/T3 suppresses pituitary TSH in primary thyrotoxicosis. TSH alone does not identify the cause.' },
      tissue: { label: 'Adrenergic / peripheral effects', explanation: 'Excess hormone increases metabolic and adrenergic manifestations. Beta blockers reduce selected symptoms without lowering hormone synthesis.' },
    },
    phases: phases('Regulated synthesis', 'Cause-specific excess', 'Feedback + tissue effects', 'Etiology-directed therapy', 'TSH stimulates follicular synthesis, and circulating T4/T3 provide negative feedback.', 'Graves or autonomous nodules increase synthesis; thyroiditis instead releases stored hormone through follicular injury.', 'TSH falls while tachycardia, tremor and catabolic effects may occur; severity and symptoms vary.', 'Thionamides fit synthesis-driven disease; radioiodine/surgery fit selected causes; thyroiditis usually follows a different course. Beta blockade is symptom control.'),
    medications: [
      m('thionamide', 'Thionamide', 'Thyroid peroxidase / new hormone synthesis', 'follicle', 'Reduces new thyroid-hormone synthesis in Graves or autonomous nodular disease.', 'Agranulocytosis, liver, pregnancy and monitoring precautions matter; not useful for hormone already released in destructive thyroiditis.'),
      m('beta', 'Beta blocker — symptom control', 'Adrenergic manifestations / heart rate', 'tissue', 'Can reduce tremor and tachycardia while definitive cause-directed treatment is planned.', 'Consider BP, conduction, HF and bronchospasm; does not treat excess synthesis or release.'),
      m('definitive', 'Radioiodine / surgery / cause-specific care', 'Thyroid tissue or autonomous focus', 'receptor', 'Definitive options depend on cause, anatomy, pregnancy, eye disease, patient factors and specialist assessment.', 'Radioiodine uptake is low in many thyroiditis states; no universal intervention follows a suppressed TSH.'),
    ],
    sources: [s('NIDDK — hyperthyroidism and Graves disease', 'https://www.niddk.nih.gov/health-information/endocrine-diseases/hyperthyroidism'), s('American Thyroid Association — hyperthyroidism', 'https://www.thyroid.org/hyperthyroidism/')],
    limits: ['Cause variants use the same labeled gland orientation but different molecular/anatomic mechanisms, not interchangeable treatment.', 'Thyrotoxicosis is not always hyperthyroidism from increased synthesis; uptake and clinical context help distinguish causes.', 'Thyroid storm is clinical and not inevitable; no lab threshold alone proves it.'],
    redFlags: 'Fever, severe tachycardia, delirium, vomiting or HF suggests thyroid storm and requires emergency assessment.', related: { label: 'Thyroid storm emergency lesson', to: '/pathophysiology-atlas/thyroid-storm' },
  },
  'urinary-incontinence': {
    title: 'Urinary incontinence: stress, urgency and overflow mechanisms', scene: 'urinary',
    intro: 'Continence requires bladder storage, outlet support/sphincter function, neural coordination and mobility. Stress, urgency and overflow leakage have distinct mechanisms and can coexist.',
    variants: [v('stress', 'Stress incontinence', 'Cough/strain raises abdominal pressure beyond outlet support; detrusor contraction is not required.'), v('urge', 'Urgency incontinence', 'Detrusor overactivity/urgency drives leakage; the outlet may be structurally intact.'), v('overflow', 'Overflow / incomplete emptying', 'Retention from obstruction or underactivity causes high residual and leakage; it is not simply a weak pelvic floor.')],
    structures: {
      bladder: { label: 'Bladder / detrusor', explanation: 'During storage, detrusor accommodates urine; involuntary contractions can produce urgency, while underactivity impairs emptying.' },
      sphincter: { label: 'Urethral sphincter / outlet', explanation: 'Outlet closure supports continence during pressure surges. Stress leakage reflects insufficient support/closure relative to abdominal pressure.' },
      pelvicFloor: { label: 'Pelvic floor / support', explanation: 'Muscles and fascial supports contribute to urethral position and closure; supervised training targets coordination and strength.' },
      urethra: { label: 'Urethra / urine stream', explanation: 'The urethra is both continence outlet and emptying conduit. Obstruction can coexist with overflow and retention.' },
    },
    phases: phases('Coordinated storage', 'Subtype mechanism', 'Leakage pattern', 'Subtype-directed care', 'Detrusor relaxation plus coordinated outlet/pelvic-floor closure permits storage; voiding reverses this coordination.', 'Stress emphasizes outlet support, urgency emphasizes detrusor activation, and overflow emphasizes incomplete emptying.', 'Leakage occurs with pressure surges, urgency or retention respectively; mixed symptoms are common.', 'Pelvic-floor therapy and bladder training target function; medicines and procedures are selected by subtype, residual and comorbidity.'),
    medications: [
      m('pelvic', 'Pelvic-floor therapy / bladder training', 'Outlet support and learned bladder control', 'pelvicFloor', 'First-line functional therapy for many stress/urgency symptoms; technique and follow-up matter.', 'New neurologic findings, retention, hematuria or systemic infection need separate assessment.'),
      m('urgency', 'Antimuscarinic or beta-3 agonist', 'Detrusor muscarinic or beta-3 signaling', 'bladder', 'Selected urgency/overactive-bladder therapy reduces symptoms through different receptor targets.', 'Consider retention, cognition, glaucoma, BP, interactions and agent-specific contraindications.'),
      m('retention', 'Retention / outlet evaluation', 'Postvoid residual, obstruction and detrusor function', 'urethra', 'Overflow management addresses drainage and cause rather than simply adding a bladder-relaxing drug.', 'A large residual or painful retention requires prompt evaluation; no catheter technique is supplied.'),
    ],
    sources: [s('NICE NG123 — urinary incontinence and pelvic organ prolapse', 'https://www.nice.org.uk/guidance/ng123'), s('ACOG — urinary incontinence', 'https://www.acog.org/womens-health/faqs/urinary-incontinence')],
    limits: ['The sagittal urinary anatomy is conceptual and not urodynamic testing or POP-Q staging.', 'Symptoms overlap; leakage pattern alone cannot measure detrusor pressure or residual.', 'Treatment selection must distinguish urgency from retention/overflow to avoid worsening emptying.'],
    redFlags: 'New neurologic deficit, painful retention, hematuria, fever or renal impairment requires prompt assessment.',
  },
  'uncomplicated-cystitis': {
    title: 'Cystitis: bladder mucosal infection and ascending spread', scene: 'urinary',
    intro: 'Uncomplicated cystitis involves bladder mucosal inflammation without systemic or upper-tract features. Fever, flank pain, vomiting, obstruction, pregnancy or major comorbidity changes the clinical context.',
    variants: [v('cystitis', 'Localized bladder example', 'Dysuria/frequency with bladder mucosal inflammation and no systemic signs.'), v('ascending', 'Ascending-infection comparison', 'Ureteric and renal involvement illustrates complicated infection, not a normal phase of every cystitis episode.')],
    structures: {
      mucosa: { label: 'Bladder urothelium / mucosa', explanation: 'Uropathogen adherence and host response produce mucosal inflammation, dysuria and urgency. Urinalysis findings support but do not alone prove infection.' },
      bladder: { label: 'Bladder lumen', explanation: 'Urine storage and incomplete emptying influence symptoms and infection risk; urinary stasis is one contributor in selected contexts.' },
      ureter: { label: 'Ureter / ascending route', explanation: 'Pathogens can ascend to kidney in complicated infection; this comparison is not an inevitable progression timeline.' },
      kidney: { label: 'Renal pelvis / upper tract', explanation: 'Flank pain, fever and systemic illness raise concern for pyelonephritis or another complicated process requiring different evaluation.' },
    },
    phases: phases('Bladder / upper-tract reference', 'Mucosal infection', 'Localized vs ascending context', 'Targeted antimicrobial care', 'The bladder stores urine and ureters drain the kidneys; intact mucosa and host defenses limit infection.', 'Uropathogens interact with the urothelium and trigger inflammation; contamination and asymptomatic bacteriuria are separate considerations.', 'Localized dysuria differs from fever/flank/systemic disease; pregnancy, obstruction and comorbidity also make infection complicated.', 'Use local susceptibility, allergy, renal function and pregnancy context for antibiotic selection; culture and imaging are indicated selectively.'),
    medications: [
      m('antibiotic', 'Guideline-directed antibiotic', 'Bacterial burden in appropriate cystitis', 'mucosa', 'Treats suspected bacterial cystitis using a locally appropriate agent and duration.', 'No drug/dose is selected here; assess allergy, renal function, interactions, pregnancy and local resistance.'),
      m('culture', 'Culture / context assessment', 'Organism and susceptibility · complicating factors', 'bladder', 'Culture is especially useful with atypical, recurrent, complicated or treatment-failure contexts.', 'Pyuria or bacteriuria alone does not always require antibiotics; symptoms and population matter.'),
      m('upper', 'Upper-tract / obstruction evaluation', 'Renal involvement and urinary drainage', 'kidney', 'Fever, flank pain, vomiting, sepsis or obstruction requires a different diagnostic and treatment pathway.', 'Do not treat systemic infection as uncomplicated cystitis from this illustration.'),
    ],
    sources: [s('NICE NG109 — lower urinary tract infection', 'https://www.nice.org.uk/guidance/ng109'), s('IDSA uncomplicated cystitis guideline', 'https://www.idsociety.org/practice-guideline/uncomplicated-cystitis-and-pyelonephritis-uti/')],
    limits: ['The urinary tract is conceptual and not cystoscopy or diagnostic imaging.', 'Uncomplicated versus complicated depends on host and urinary-tract context, not symptom duration alone.', 'Ascending infection is a comparison, not an inevitable consequence of untreated cystitis.'],
    redFlags: 'Fever, flank pain, vomiting, rigors, hypotension, obstruction or pregnancy with systemic symptoms requires prompt evaluation.',
  },
  gerd: {
    title: 'GERD: gastroesophageal junction, LES barrier and diaphragmatic hiatus', scene: 'digestive',
    intro: 'The lower esophageal sphincter and crural diaphragm form an antireflux barrier. Transient LES relaxation, hiatal anatomy and pressure gradients can permit acid/peptic reflux without implying one mechanism in every patient.',
    variants: [v('reflux', 'Transient LES relaxation', 'Transient barrier opening permits gastric contents to enter the esophagus.'), v('hiatus', 'Sliding hiatal hernia variant', 'The GE junction and gastric cardia move above the diaphragmatic hiatus; not every patient with GERD has a hernia.'), v('barrett', 'Barrett metaplasia comparison', 'Selected chronic reflux can be associated with intestinal metaplasia in distal esophagus; this is distinct from acute inflammation and requires endoscopic/histologic diagnosis.')],
    structures: {
      esophagus: { label: 'Esophageal body / mucosa', explanation: 'Peristalsis and saliva clear refluxate. Repeated exposure can injure mucosa, but symptom severity and erosive findings do not always correlate.' },
      les: { label: 'Lower esophageal sphincter', explanation: 'The LES maintains tone and relaxes appropriately for swallowing; transient relaxations can permit reflux.' },
      diaphragm: { label: 'Crural diaphragm / hiatus', explanation: 'The diaphragmatic crura augment the barrier. Hiatal hernia changes the spatial relationship but is not synonymous with symptomatic GERD.' },
      stomach: { label: 'Stomach / acid pocket', explanation: 'Gastric acid and proximal postprandial acid pocket can contact the esophagus during reflux. Acid suppression changes gastric contents, not the hernia anatomy.' },
    },
    phases: phases('Competent GE barrier', 'Transient relaxation / hiatus', 'Reflux + clearance', 'Acid / barrier management', 'LES tone and crural support separate the esophagus from gastric contents while allowing coordinated swallowing.', 'Transient LES relaxation or altered hiatal geometry compromises the barrier; swallowing itself is not pathologic reflux.', 'Refluxate contacts esophageal mucosa before clearance; complications depend on exposure and host response.', 'Lifestyle and acid suppression reduce exposure/symptoms in appropriate patients; endoscopy and antireflux procedures address selected contexts.'),
    medications: [
      m('ppi', 'Proton-pump inhibitor', 'Parietal-cell H+/K+ ATPase → acid secretion', 'stomach', 'Reduces gastric acid and promotes healing/symptom control; it does not mechanically repair a hiatal hernia.', 'Use the appropriate duration and reassess ongoing need; alarm symptoms and individual risks matter.'),
      m('h2', 'H2-receptor antagonist / antacid', 'Acid secretion or neutralization', 'stomach', 'Alternative or adjunct acid-directed therapy depending on symptom pattern and severity.', 'Renal function, interactions and tolerance differ by agent; persistent dysphagia needs evaluation.'),
      m('procedure', 'Endoscopic / antireflux surgical assessment', 'GE junction barrier anatomy', 'les', 'Selected objectively confirmed reflux may benefit from procedural barrier augmentation.', 'Chest pain can be cardiac; dysphagia, bleeding or weight loss requires diagnostic assessment before attribution to reflux.'),
    ],
    sources: [s('ACG GERD clinical guideline', 'https://journals.lww.com/ajg/fulltext/2022/01000/acg_clinical_guideline_for_the_diagnosis_and.14.aspx'), s('NIDDK — GER and GERD', 'https://www.niddk.nih.gov/health-information/digestive-diseases/acid-reflux-ger-gerd-adults')],
    limits: ['Sagittal anatomy is conceptual and not endoscopy, manometry or pH monitoring.', 'Heartburn does not quantify acid exposure; normal endoscopy does not exclude all reflux syndromes.', 'Do not attribute chest pain to GERD without considering cardiopulmonary causes.'],
    redFlags: 'Dysphagia, GI bleeding, unintentional weight loss, persistent vomiting or possible ACS requires prompt assessment.',
  },
  'peptic-ulcer-disease': {
    title: 'Peptic ulcer disease: layered wall injury, bleeding and perforation', scene: 'digestive',
    intro: 'Gastric/duodenal epithelial defense normally balances acid, mucus, blood flow and repair. H. pylori and NSAIDs disrupt this balance; erosion is superficial while an ulcer extends into deeper layers.',
    variants: [v('ulcer', 'Gastric ulcer example', 'A gastric mucosal defect extends through muscularis mucosae; a superficial erosion does not.'), v('duodenal', 'Duodenal ulcer example', 'The same wall-depth principle is shown in the duodenal bulb; location and malignant-risk assessment differ.'), v('bleeding', 'Bleeding complication', 'Ulcer contact with a submucosal vessel can cause overt or occult blood loss.'), v('perforation', 'Full-thickness perforation', 'A transmural defect permits luminal contents to escape; this is a complication, not an inevitable ulcer phase.')],
    structures: {
      mucosa: { label: 'Mucosa / epithelial barrier', explanation: 'Surface epithelium, mucus-bicarbonate and restitution protect against acid. Erosions remain superficial to the muscularis mucosae.' },
      submucosa: { label: 'Submucosa / vessel', explanation: 'Vessels and connective tissue support the mucosa. Ulcer extension can expose or erode a vessel and cause bleeding.' },
      muscularis: { label: 'Muscularis / serosa', explanation: 'Deeper mural layers maintain structure. Full-thickness penetration with free leakage defines perforation rather than ordinary dyspepsia.' },
      pylori: { label: 'H. pylori / NSAID mechanism', explanation: 'H. pylori alters mucosal inflammation and acid physiology; NSAIDs impair prostaglandin-mediated defense and mucosal repair.' },
    },
    phases: phases('Layered wall defense', 'Barrier injury', 'Ulcer ± complication', 'Acid suppression + cause removal', 'Mucosa, submucosa, muscularis and serosa remain intact; epithelial defense balances injurious factors.', 'H. pylori or NSAID mechanisms impair defense/repair; acid peptic activity contributes to tissue injury.', 'An ulcer deepens through the mucosa; separate bleeding and perforation variants demonstrate different complications.', 'Suppress acid, eradicate confirmed H. pylori with an appropriate regimen and verify cure; review NSAIDs and evaluate bleeding/perforation urgently.'),
    medications: [
      m('ppi', 'Proton-pump inhibitor', 'Parietal-cell acid secretion / ulcer healing', 'mucosa', 'Supports ulcer healing and selected bleeding management; does not close a free perforation.', 'Endoscopic/surgical urgency and cause-specific treatment remain separate.'),
      m('perforation', 'Perforation / acute-abdomen escalation', 'Full-thickness wall defect and peritoneal contamination', 'muscularis', 'Free perforation requires urgent surgical/acute-care assessment and resuscitation; acid suppression alone cannot close the defect.', 'This is not an outpatient ulcer-treatment step and supplies no procedure, antibiotic or fluid protocol.'),
      m('eradication', 'H. pylori eradication + test of cure', 'Bacterial persistence and recurrence risk', 'pylori', 'Combination eradication therapy is selected by resistance, allergy, exposure and local guidance.', 'Antibiotics and acid suppression can affect test accuracy; follow test-of-cure timing from current guidance.'),
      m('nsaid', 'NSAID / antithrombotic review', 'Prostaglandin defense and bleeding context', 'submucosa', 'Reduce modifiable injury when feasible and use gastroprotection where indicated.', 'Do not stop essential antithrombotics without coordinated assessment; melena/syncope needs urgent care.'),
    ],
    sources: [s('ACG H. pylori treatment guideline', 'https://journals.lww.com/ajg/fulltext/2024/09000/acg_clinical_guideline__treatment_of_helicobacter.12.aspx'), s('NIDDK — peptic ulcers', 'https://www.niddk.nih.gov/health-information/digestive-diseases/peptic-ulcers-stomach-ulcers')],
    limits: ['The wall is an enlarged conceptual cutaway, not endoscopy or histopathology.', 'Bleeding and perforation are selectable complications, not sequential certainties.', 'Dyspepsia alone does not establish ulcer depth or H. pylori status.'],
    redFlags: 'Hematemesis, melena, syncope, hypotension or a rigid/acute abdomen requires emergency assessment.', related: { label: 'Bowel perforation emergency lesson', to: '/pathophysiology-atlas/bowel-perforation' },
  },
  'gallstones-biliary-colic': {
    title: 'Gallstones: biliary tree anatomy and site-specific obstruction', scene: 'digestive',
    intro: 'The gallbladder drains through the cystic duct; the common hepatic duct joins it to form the common bile duct, which approaches the ampulla near the pancreatic duct. Obstruction site determines the complication pattern.',
    variants: [v('cystic', 'Transient cystic-duct obstruction / colic', 'A mobile stone temporarily obstructs the cystic duct, producing visceral pain without inevitable inflammation.'), v('cholecystitis', 'Persistent obstruction / cholecystitis', 'Persistent cystic-duct obstruction with gallbladder inflammation is distinct from uncomplicated transient colic.'), v('cbd', 'CBD stone / cholangitis risk', 'CBD obstruction impairs liver drainage; bacterial cholangitis is a complication, not an inevitable phase.'), v('ampulla', 'Ampullary stone / pancreatitis risk', 'Distal obstruction can also affect pancreatic drainage and trigger pancreatitis in selected cases.')],
    structures: {
      gallbladder: { label: 'Gallbladder / cystic duct', explanation: 'The gallbladder stores and concentrates bile. Cystic-duct obstruction causes distention; persistent inflammation distinguishes cholecystitis from transient colic.' },
      liver: { label: 'Liver / common hepatic duct', explanation: 'Hepatic ducts carry bile from the liver. Proximal flow remains open in isolated cystic-duct obstruction.' },
      cbd: { label: 'Common bile duct', explanation: 'The CBD carries bile toward the duodenum. Stones here can cause cholestasis, jaundice and infection proximal to obstruction.' },
      pancreas: { label: 'Pancreatic duct / ampulla', explanation: 'The pancreatic duct joins the distal biliary region in many anatomies. Ampullary obstruction can produce pancreatitis; duct anatomy varies.' },
    },
    phases: phases('Biliary drainage', 'Stone + obstruction site', 'Distinct complications', 'Site-specific intervention', 'Bile flows from liver through hepatic ducts/CBD to duodenum; gallbladder fills and empties through the cystic duct.', 'A stone lodges in the cystic duct, CBD or ampullary region; the animation changes only the selected site.', 'Cystic obstruction emphasizes cholecystitis; CBD obstruction emphasizes cholangitis/cholestasis; ampullary obstruction can cause pancreatitis.', 'Symptomatic gallbladder stones often require surgical assessment; CBD stones may require ERCP and source control. These are not interchangeable self-care steps.'),
    medications: [
      m('gallbladder', 'Cholecystectomy assessment', 'Gallbladder stone reservoir / recurrent cystic obstruction', 'gallbladder', 'Removes the gallbladder in appropriate symptomatic disease; does not itself remove every retained CBD stone.', 'Assess severity, anatomy and operative risk; persistent fever or peritonitis needs urgent evaluation.'),
      m('ercp', 'ERCP / duct clearance', 'CBD or ampullary stone obstruction', 'cbd', 'Endoscopic extraction and drainage address selected CBD stones and infected obstruction.', 'Procedure-specific risks and timing depend on cholangitis severity and local expertise.'),
      m('support', 'Analgesia / antibiotics when indicated', 'Symptoms and bacterial infection, not stone dissolution', 'pancreas', 'Supportive care and antibiotics are used according to complication; uncomplicated biliary colic does not automatically require antibiotics.', 'Jaundice with fever or hypotension suggests cholangitis; severe persistent epigastric pain suggests pancreatitis or other pathology.'),
    ],
    sources: [s('NICE CG188 — gallstone disease', 'https://www.nice.org.uk/guidance/cg188'), s('ASGE choledocholithiasis guideline (PubMed)', 'https://pubmed.ncbi.nlm.nih.gov/30979521/')],
    limits: ['Duct geometry is conceptual and not MRCP, ultrasound or ERCP imaging.', 'Cystic, CBD and ampullary obstruction are distinct branches, not an obligatory sequence.', 'Liver tests and ultrasound support assessment but do not always localize every stone.'],
    redFlags: 'Fever with jaundice, hypotension, persistent severe pain, peritonitis or vomiting requires urgent assessment.',
  },
  'masld-and-cirrhosis': {
    title: 'MASLD and cirrhosis: lobule, sinusoids, fibrosis and portal hypertension', scene: 'digestive',
    intro: 'Hepatic lobules receive portal venous and hepatic arterial inflow; sinusoids drain toward central/hepatic veins. Steatosis, inflammation and fibrosis can distort this architecture and increase portal resistance.',
    variants: [v('masld', 'Steatosis without required fibrosis', 'Hepatocyte lipid accumulation and variable inflammation are emphasized; fibrosis may be absent.'), v('cirrhosis', 'Compensated cirrhosis example', 'Regenerative nodules and fibrous septa distort sinusoids and increase portal resistance without requiring decompensation.'), v('decompensated', 'Decompensated cirrhosis example', 'Ascites, variceal collateral and synthetic-dysfunction overlays illustrate decompensation; clinical severity is not calculated.'), v('noncirrhotic', 'Noncirrhotic portal hypertension comparison', 'Portal/splenic collaterals can occur without regenerative cirrhotic nodules; causes require separate evaluation.')],
    structures: {
      lobule: { label: 'Hepatic lobule / hepatocytes', explanation: 'Hepatocytes are arranged around sinusoidal blood flow. MASLD begins with steatosis but inflammatory and fibrotic trajectories vary.' },
      sinusoid: { label: 'Sinusoids / stellate-cell response', explanation: 'Sinusoids connect portal inflow to central venous outflow. Injury activates fibrogenic responses and extracellular-matrix deposition.' },
      portal: { label: 'Portal vein / portal pressure', explanation: 'Fibrosis, architectural distortion and vascular changes increase resistance, contributing to portal hypertension and portosystemic collateralization.' },
      ascites: { label: 'Peritoneal fluid / ascites', explanation: 'Portal hypertension, vasodilation and renal sodium retention contribute to ascites; infection with ascites needs urgent evaluation.' },
    },
    phases: phases('Lobular flow reference', 'Steatosis / injury', 'Fibrosis + portal resistance', 'Cause / complication management', 'Portal venous and arterial inflow passes through sinusoids to central/hepatic venous outflow.', 'Metabolic injury produces steatosis and variable inflammation; not every patient progresses to cirrhosis.', 'Fibrous septa and nodular remodeling distort flow, raising portal pressure and contributing to ascites and impaired liver function.', 'Address metabolic/causal drivers, stage fibrosis and monitor cirrhosis complications; surveillance and treatment depend on severity.'),
    medications: [
      m('metabolic', 'Weight / diabetes / lipid risk care', 'Hepatic steatosis and cardiometabolic drivers', 'lobule', 'Sustained weight and metabolic improvement can reduce steatosis and inflammation; pharmacotherapy is phenotype-specific.', 'No drug response or fibrosis regression is quantified; cardiovascular risk management remains essential.'),
      m('stage', 'Fibrosis staging / etiologic review', 'Fibrosis burden and alternative liver disease', 'sinusoid', 'Noninvasive scores, elastography and selected biopsy help stage risk; other causes can coexist with MASLD.', 'Normal transaminases do not exclude advanced fibrosis; no single test is definitive in every context.'),
      m('ascites', 'Ascites / cirrhosis complication care', 'Sodium retention, portal pressure and infection risk', 'ascites', 'Sodium management, diuretics, paracentesis and prophylaxis are selected by clinical context.', 'Fever, pain, encephalopathy or renal decline with ascites requires urgent assessment; no dosing protocol is supplied.'),
    ],
    sources: [s('AASLD fatty liver disease practice guidance (PubMed)', 'https://pubmed.ncbi.nlm.nih.gov/36727674/'), s('NIDDK — cirrhosis', 'https://www.niddk.nih.gov/health-information/liver-disease/cirrhosis')],
    limits: ['The lobule and flow paths are conceptual, not histology, elastography or portal-pressure measurement.', 'MASLD does not inevitably progress; steatosis, inflammation and fibrosis are separable features.', 'Ascites and liver-test abnormalities have multiple causes and require direct assessment.'],
    redFlags: 'GI bleeding, encephalopathy, fever/pain with ascites, acute jaundice or hypotension requires urgent assessment.',
  },
  constipation: {
    title: 'Constipation: colonic transit, water handling and outlet coordination', scene: 'digestive',
    intro: 'The colon mixes and propels contents while absorbing water and electrolytes. Slow transit, medication/systemic causes and pelvic-floor dyssynergia produce different constipation mechanisms.',
    variants: [v('transit', 'Slow-transit example', 'Reduced propulsive activity prolongs transit and water absorption.'), v('outlet', 'Outlet dyssynergia example', 'Inadequate relaxation or paradoxical contraction impairs evacuation despite stool reaching the rectum.')],
    structures: {
      colon: { label: 'Colon / haustral propulsion', explanation: 'Segmentation mixes stool and mass movements advance it. Transit is influenced by diet, drugs, nerves, hormones and systemic disease.' },
      water: { label: 'Mucosal water absorption', explanation: 'Longer contact time can permit more water absorption and harder stool; osmotic agents retain water in the lumen.' },
      rectum: { label: 'Rectum / distention sensation', explanation: 'Rectal filling triggers sensation and defecation coordination. Outlet symptoms do not necessarily reflect slow whole-colon transit.' },
      pelvicFloor: { label: 'Puborectalis / anal sphincter', explanation: 'Defecation requires relaxation of puborectalis and anal sphincter with coordinated abdominal pressure; dyssynergia disrupts this pattern.' },
    },
    phases: phases('Transit + outlet reference', 'Slow transit / outlet defect', 'Stool retention', 'Mechanism-directed relief', 'Colonic propulsion and water absorption accompany coordinated rectal sensation and outlet relaxation.', 'The selected variant slows transit or impairs evacuation; secondary medication and medical causes still require review.', 'Hard stool, straining and incomplete evacuation develop through different paths; severe pain/obstipation is not routine constipation.', 'Fiber and osmotic laxatives suit selected patients; outlet dyssynergia often requires pelvic-floor biofeedback rather than escalating laxatives alone.'),
    medications: [
      m('osmotic', 'Osmotic laxative', 'Intraluminal water retention / stool softness', 'water', 'Draws or retains water in the lumen to ease passage through agent-specific osmotic effects.', 'Consider renal/cardiac context and agent-specific electrolyte risks; obstruction symptoms need evaluation first.'),
      m('fiber', 'Fiber / food and activity plan', 'Stool bulk and colonic motility', 'colon', 'Can help selected functional constipation when introduced appropriately with adequate intake.', 'Severe outlet dysfunction or obstruction can worsen with bulk; individual tolerance matters.'),
      m('biofeedback', 'Pelvic-floor biofeedback', 'Puborectalis and sphincter coordination', 'pelvicFloor', 'Retrains defecation coordination in confirmed dyssynergia rather than changing colonic water content.', 'Alarm bleeding, weight loss, anemia or abrupt change requires diagnostic assessment.'),
    ],
    sources: [s('NIDDK — constipation symptoms, causes and treatment', 'https://www.niddk.nih.gov/health-information/digestive-diseases/constipation'), s('AGA/ACG chronic idiopathic constipation guideline', 'https://www.gastrojournal.org/article/S0016-5085(23)00141-3/fulltext')],
    limits: ['Transit and outlet scenes are conceptual and not transit-marker, manometry or defecography results.', 'Slow transit and dyssynergia can coexist; laxative response does not establish either diagnosis.', 'No bowel frequency alone defines constipation; symptoms and baseline pattern matter.'],
    redFlags: 'Vomiting, major distention, obstipation, severe pain, GI bleeding or systemic illness requires urgent assessment.',
  },
  'inflammatory-bowel-disease': {
    title: 'IBD: ulcerative colitis versus Crohn disease', scene: 'digestive',
    intro: 'Ulcerative colitis classically causes continuous colonic mucosal inflammation from the rectum; Crohn disease can produce discontinuous transmural inflammation anywhere from mouth to anus. Phenotypes overlap and require endoscopic/histologic assessment.',
    variants: [v('uc', 'Ulcerative colitis', 'Continuous colonic mucosal disease beginning at the rectum is illustrated.'), v('crohn', 'Crohn disease', 'Skip lesions and transmural inflammation enable strictures, fistulas and abscesses.')],
    structures: {
      mucosa: { label: 'Mucosa / epithelial inflammation', explanation: 'UC is typically limited to mucosa/superficial layers; Crohn inflammation can involve mucosa but extends deeper.' },
      wall: { label: 'Bowel wall / transmural disease', explanation: 'Crohn transmural inflammation can produce strictures and penetrating complications; UC does not share the same classic fistulizing pattern.' },
      distribution: { label: 'Continuous versus skip distribution', explanation: 'UC classically extends continuously from rectum through colon; Crohn can affect discontinuous segments and variable GI locations.' },
      fistula: { label: 'Stricture / fistula / abscess', explanation: 'Transmural Crohn injury can narrow the lumen or form abnormal tracts and abscesses; these require specific imaging and management.' },
    },
    phases: phases('Layered bowel reference', 'UC or Crohn pattern', 'Complication phenotype', 'Induction + maintenance', 'An intact mucosa overlies submucosa and muscularis; regional distribution is shown separately from wall depth.', 'The selected variant changes distribution and depth rather than presenting IBD as one uniform colon disease.', 'UC can cause severe colitis/bleeding; Crohn can cause strictures, fistulas and abscesses. Extraintestinal manifestations occur in both.', 'Use phenotype-directed induction and maintenance. Systemic steroids can induce remission but are not chronic maintenance therapy; surgery is not a universal UC/Crohn equivalent.'),
    medications: [
      m('5asa', '5-aminosalicylate — selected UC', 'Mucosal anti-inflammatory activity', 'mucosa', 'Useful for selected mild-to-moderate UC induction/maintenance; not general Crohn transmural therapy.', 'Route, renal monitoring and phenotype matter; severe disease needs escalation.'),
      m('steroid', 'Systemic corticosteroid — induction bridge', 'Broad inflammatory signaling', 'wall', 'Can induce remission in active disease but does not provide safe long-term maintenance.', 'Infection, metabolic, bone and adrenal risks matter; abscess requires separate management.'),
      m('advanced', 'Immunomodulator / biologic / small molecule', 'Selected immune pathways and maintenance', 'distribution', 'Advanced therapies are chosen by severity, phenotype, prior response and safety context.', 'Screen for infection and monitor agent-specific risks; no universal sequence is implied.'),
    ],
    sources: [s('ACG ulcerative colitis guideline', 'https://journals.lww.com/ajg/fulltext/2025/04000/acg_clinical_guideline_update__ulcerative_colitis.12.aspx'), s('ACG Crohn disease guideline', 'https://journals.lww.com/ajg/fulltext/2025/07000/acg_clinical_guideline__management_of_crohn_s_disease.11.aspx')],
    limits: ['Distribution and wall depth are conceptual and not endoscopy, histology or cross-sectional imaging.', 'IBD can be indeterminate; infection and other colitides must be considered.', 'Severe bleeding, toxic megacolon, obstruction and abscess are complications, not inevitable phases.'],
    redFlags: 'Severe bleeding, fever with distention, obstruction, peritonitis or abscess/systemic toxicity requires urgent assessment.',
  },
  migraine: {
    title: 'Migraine: trigeminovascular pathways, CGRP and aura', scene: 'neurologic',
    intro: 'Migraine is a neurologic disorder involving altered sensory processing and trigeminovascular activation. CGRP and other mediators participate in headache; aura involves distinct cortical phenomena and does not occur in every attack.',
    variants: [v('without-aura', 'Migraine without aura', 'Trigeminovascular activation and sensory sensitization are emphasized.'), v('with-aura', 'Aura comparison', 'A cortical spreading-depolarization-like wave illustrates one aura mechanism; it is not a seizure or stroke image.')],
    structures: {
      cortex: { label: 'Cortex / aura network', explanation: 'Aura can reflect cortical spreading depolarization and related blood-flow changes in susceptible patients; aura and headache timing can overlap.' },
      trigeminal: { label: 'Trigeminal ganglion / nerve', explanation: 'Trigeminal afferents relay cranial nociceptive signals and interact with dural/vascular structures and brainstem processing.' },
      cgrp: { label: 'CGRP signaling', explanation: 'CGRP is a neuropeptide involved in trigeminovascular transmission. Gepants antagonize its receptor; CGRP-pathway antibodies provide selected prevention.' },
      brainstem: { label: 'Brainstem / sensory modulation', explanation: 'Brainstem and higher networks modulate pain, nausea and sensory sensitivity. Migraine is not explained by a single visible vascular lesion.' },
    },
    phases: phases('Sensory network reference', 'Aura or activation', 'CGRP + sensitization', 'Acute + preventive targets', 'Trigeminal, brainstem, thalamic and cortical networks process cranial sensation; no structural lesion is drawn.', 'Selected aura begins in cortex; trigeminal activation can occur with or without aura and involves network susceptibility.', 'CGRP and inflammatory/neuropeptide signaling contribute to pain and peripheral/central sensitization; the sequence varies between attacks.', 'Acute medicines treat an attack; preventive medicines reduce frequency/impact. Choice depends on vascular risk, pregnancy, comorbidity and medication-overuse context.'),
    medications: [
      m('acute', 'Acute therapy (triptan / NSAID / other)', 'Serotonin 5-HT1B/1D or analgesic pathways', 'trigeminal', 'Triptans and analgesic approaches act differently to abort attacks; not all agents suit every patient.', 'Consider cardiovascular contraindications, interactions and medication-overuse headache; no dose is supplied.'),
      m('gepant', 'Gepant / CGRP-receptor antagonism', 'CGRP receptor signaling', 'cgrp', 'Selected gepants provide acute or preventive treatment depending on agent without vasoconstriction as the intended mechanism.', 'Hepatic/renal, interaction and pregnancy context vary by agent.'),
      m('preventive', 'Preventive therapy', 'Network excitability or CGRP pathway', 'brainstem', 'Daily/or intermittent preventives include several drug classes and CGRP-pathway antibodies; selection is individualized.', 'Monitor agent-specific mood, BP, cognitive, pregnancy and other precautions.'),
    ],
    sources: [s('American Headache Society professional resources', 'https://americanheadachesociety.org/resources/'), s('NICE CG150 — headache diagnosis and management', 'https://www.nice.org.uk/guidance/cg150')],
    limits: ['Neural pathways are conceptual and not a structural MRI, EEG or diagnostic vascular scan.', 'Aura is not synonymous with headache and can occur without headache; new atypical aura requires evaluation.', 'Medication selection cannot be inferred from CGRP highlighting alone.'],
    redFlags: 'Thunderclap onset, fever/meningismus, persistent focal deficit, papilledema or new pregnancy-associated headache requires urgent assessment.',
  },
  epilepsy: {
    title: 'Epilepsy: focal networks, generalized recruitment and rescue versus maintenance', scene: 'neurologic',
    intro: 'Seizures arise from abnormal excessive/synchronous neuronal network activity. Focal seizures begin in networks limited to one hemisphere; generalized seizures engage bilateral networks from onset, with important classification nuances.',
    variants: [v('focal', 'Focal-onset example', 'A regional network becomes excessively synchronous; awareness and spread vary.'), v('generalized', 'Generalized-onset example', 'Bilateral network involvement from onset is illustrated, not one damaged structure.'), v('spread', 'Focal-to-bilateral tonic-clonic example', 'Activity begins regionally and later recruits bilateral networks; this differs from generalized onset.')],
    structures: {
      neuron: { label: 'Excitatory / inhibitory neurons', explanation: 'Glutamatergic excitation, GABAergic inhibition, membrane channels and network connectivity shape seizure susceptibility; epilepsy is not a simple chemical shortage.' },
      focus: { label: 'Focal cortical network', explanation: 'Focal onset begins in a regional network and may remain local or propagate. The highlighted focus is conceptual, not a visible lesion.' },
      network: { label: 'Thalamocortical / bilateral network', explanation: 'Generalized-onset seizures involve bilateral networks from onset; focal-to-bilateral propagation is a different pattern.' },
      rescue: { label: 'Maintenance versus rescue pathway', explanation: 'Daily antiseizure medicines reduce recurrence risk; rescue medicines treat prolonged/repetitive seizures under an individualized emergency plan.' },
    },
    phases: phases('Balanced network', 'Focal or generalized onset', 'Propagation / postictal state', 'Maintenance + rescue plan', 'Excitatory and inhibitory signaling supports dynamic network activity without implying a fixed normal ratio.', 'The selected onset pattern recruits regional or bilateral networks; provoked seizures and epilepsy are not equivalent.', 'Synchronized activity can alter awareness, movement and autonomic function, followed by variable postictal dysfunction.', 'Maintenance therapy reduces seizure likelihood; rescue therapy is for specified prolonged/repetitive events. Safety and neurologic follow-up remain essential.'),
    medications: [
      m('maintenance', 'Maintenance antiseizure medication', 'Channel, neurotransmitter or network-specific target', 'neuron', 'Agents differ in mechanism, seizure-spectrum efficacy and interactions; daily adherence reduces risk for many patients.', 'Do not stop abruptly without clinical guidance; monitor agent-specific neurologic, psychiatric, hepatic and pregnancy risks.'),
      m('rescue', 'Rescue benzodiazepine plan', 'GABA-A-mediated inhibitory signaling', 'rescue', 'Rescue treatment can terminate prolonged/repetitive seizures when used according to an individualized plan.', 'Sedation and respiratory depression require monitoring; seizure ≥5 minutes or recurrent without recovery is an emergency.'),
      m('evaluation', 'EEG / MRI / epilepsy safety review', 'Network classification, structural cause and injury prevention', 'network', 'History, EEG and imaging guide classification; normal tests do not exclude epilepsy.', 'Driving, swimming, heights and other safety advice depends on jurisdiction and seizure control.'),
    ],
    sources: [s('NICE NG217 — epilepsies diagnosis and management', 'https://www.nice.org.uk/guidance/ng217'), s('ILAE seizure classification', 'https://www.ilae.org/guidelines/definition-and-classification-of-seizures')],
    limits: ['Network diagrams are conceptual and do not depict EEG voltage or a structural lesion.', 'A single provoked seizure does not establish epilepsy; syncope and other mimics require assessment.', 'Maintenance and rescue roles are distinct, but drug choice and dosing require individualized care.'],
    redFlags: 'Seizure lasting ≥5 minutes, recurrent seizures without recovery, serious injury, pregnancy or new persistent deficit requires emergency assessment.', related: { label: 'Status epilepticus emergency lesson', to: '/pathophysiology-atlas/status-epilepticus' },
  },
  'benign-paroxysmal-positional-vertigo': {
    title: 'BPPV: utricular otoconia, semicircular canals and canal-specific repositioning', scene: 'neurologic',
    intro: 'Otoconia normally reside in the utricular macula. Displaced particles entering a semicircular canal cause position-dependent endolymph deflection; posterior and horizontal canal BPPV require different maneuvers.',
    variants: [v('posterior', 'Posterior-canal BPPV', 'Free otoconia in the posterior canal illustrate canalithiasis; Epley is designed for this canal.'), v('horizontal', 'Horizontal-canal BPPV', 'Particles in the horizontal canal require a different assessment and maneuver; Epley is not generic vertigo treatment.'), v('central', 'Central red-flag comparison', 'Persistent neurologic deficits, severe gait ataxia or atypical nystagmus are not explained away as BPPV.')],
    structures: {
      utricle: { label: 'Utricle / otoconia', explanation: 'Calcium-carbonate otoconia normally sit in the otolith organs and sense linear acceleration. Displacement into a canal creates inappropriate positional signaling.' },
      posterior: { label: 'Posterior semicircular canal', explanation: 'Posterior-canal particles move with gravity during provocative positioning, deflecting the cupula after a brief latency and producing characteristic nystagmus.' },
      horizontal: { label: 'Horizontal semicircular canal', explanation: 'Horizontal-canal BPPV produces direction-specific horizontal positional nystagmus and is assessed with supine roll testing.' },
      cupula: { label: 'Ampulla / cupula', explanation: 'The cupula normally senses angular acceleration. Moving particles create abnormal endolymph forces; symptoms are brief and position-triggered in typical BPPV.' },
    },
    phases: phases('Upright + 45° head turn', 'Dix-Hallpike position', 'Epley sequential turns', 'Upright + reassess', 'Otoconia remain in the utricle while the selected test side and canal are identified; horizontal-canal assessment differs.', 'For a posterior-canal example, the head moves supine with slight extension; particles can move after brief latency.', 'Epley uses canal-guided sequential turns to return posterior-canal particles toward the utricle; horizontal-canal maneuvers differ.', 'Return upright and reassess. Persistent deficits, severe ataxia or atypical nystagmus require assessment rather than repeated generic maneuvers.'),
    medications: [
      m('epley', 'Epley maneuver — posterior canal only', 'Gravity-guided posterior-canal particle return', 'posterior', 'A canal-specific sequence moves posterior-canal debris toward the utricle when correctly indicated.', 'Neck/vascular precautions and correct side matter; it is not treatment for every vertigo cause.'),
      m('roll', 'Horizontal-canal maneuver / roll assessment', 'Horizontal-canal particle movement', 'horizontal', 'Supine roll testing identifies direction; horizontal-canal repositioning uses a different maneuver such as an appropriate barbeque roll or Gufoni variant.', 'Technique depends on involved side and canalithiasis versus cupulolithiasis; no generic sequence is supplied.'),
      m('central', 'Central / alternative-cause assessment', 'Neurologic exam, nystagmus and gait', 'cupula', 'New headache, focal deficit, severe gait ataxia, persistent vertigo or atypical nystagmus shifts evaluation away from routine BPPV.', 'Do not delay urgent stroke or other neurologic assessment because a repositioning maneuver was attempted.'),
    ],
    sources: [s('AAO-HNS BPPV clinical practice guideline update', 'https://aao-hnsfjournals.onlinelibrary.wiley.com/doi/10.1177/0194599816689667'), s('NICE CKS — benign paroxysmal positional vertigo', 'https://cks.nice.org.uk/topics/benign-paroxysmal-positional-vertigo/')],
    limits: ['Canals and otoconia are enlarged conceptual anatomy, not vestibular imaging or a nystagmus tracing.', 'Posterior, horizontal and central comparisons are separate; Epley is specifically highlighted only for posterior-canal BPPV.', 'BPPV does not explain persistent focal deficits, severe gait ataxia or continuous non-positional vertigo.'],
    redFlags: 'Persistent focal deficit, severe gait ataxia, new severe headache or inability to walk requires urgent neurologic assessment.',
  },
  osteoarthritis: {
    title: 'Osteoarthritis: cartilage, subchondral bone, synovium and osteophytes', scene: 'joint',
    intro: 'OA is a whole-joint disorder involving cartilage, subchondral bone, synovium, menisci/ligaments and periarticular tissues. Osteophytes and sclerosis differ from the pannus-driven marginal erosions of RA.',
    variants: [v('mechanical', 'Mechanical load example', 'Cartilage matrix loss and subchondral remodeling are emphasized without attributing OA to wear alone.'), v('pain', 'Pain / function example', 'Synovial and bone-related contributors illustrate why radiographic severity and pain may differ.'), v('inflammatory', 'Inflammatory OA example', 'Variable synovitis is shown without converting OA into RA-style pannus.'), v('severe', 'Advanced structural example', 'Marked focal cartilage loss, osteophytes, sclerosis and cysts illustrate one advanced pattern—not a universal stage.')],
    structures: {
      cartilage: { label: 'Articular cartilage', explanation: 'Chondrocyte–matrix imbalance produces fibrillation and thinning; OA involves biological repair responses, not simple passive wear.' },
      synovium: { label: 'Synovium / capsule', explanation: 'Variable low-grade synovitis can contribute to pain and swelling, but it is not the proliferative RA pannus.' },
      bone: { label: 'Subchondral bone / sclerosis', explanation: 'Subchondral remodeling, marrow lesions and sclerosis can accompany OA and influence symptoms.' },
      osteophyte: { label: 'Marginal osteophyte', explanation: 'Bone outgrowth at joint margins reflects remodeling and can alter motion; it is distinct from inflammatory bone erosion.' },
    },
    phases: phases('Joint cutaway reference', 'Cartilage / whole-joint change', 'Osteophyte + pain', 'Function + symptom care', 'Smooth cartilage distributes load over subchondral bone, with synovium lining the capsule rather than the cartilage surface.', 'Matrix loss and bone/synovial responses develop variably; injury, age, alignment, metabolism and genetics contribute.', 'Cartilage thinning, osteophytes and subchondral change can limit function; symptoms do not map perfectly to radiographs.', 'Exercise, weight management where appropriate and analgesia address function/risk; injections or joint replacement are selected for specific severity and goals.'),
    medications: [
      m('exercise', 'Exercise / physical therapy', 'Muscle support, joint function and pain modulation', 'cartilage', 'Strengthening and aerobic activity improve function without claiming to regrow cartilage.', 'Adapt to ability; hot swollen joints or acute inability to bear weight need assessment.'),
      m('nsaid', 'Topical/oral NSAID or other analgesia', 'Prostaglandin-mediated pain and inflammation', 'synovium', 'Topical NSAIDs are often favored for appropriate knee/hand OA; oral agents require systemic risk assessment.', 'GI, kidney, cardiovascular, skin and interaction risks differ by route and patient.'),
      m('procedure', 'Injection / arthroplasty assessment', 'Intra-articular symptoms or end-stage structural disease', 'bone', 'Selected injections provide time-limited symptom relief; arthroplasty addresses severe refractory disease.', 'No procedure is inferred from cartilage appearance alone; infection must be excluded in a hot joint.'),
    ],
    sources: [s('NICE NG226 — osteoarthritis care and management', 'https://www.nice.org.uk/guidance/ng226'), s('American College of Rheumatology OA guideline', 'https://rheumatology.org/osteoarthritis-guideline')],
    limits: ['The joint cutaway is conceptual and not radiography, MRI or arthroscopy.', 'OA is not compared to RA by severity alone; cartilage, bone and synovial patterns differ.', 'Pain severity and structural findings are imperfectly correlated.'],
    redFlags: 'A hot swollen joint, fever, recent surgery/injection or acute inability to bear weight requires urgent assessment for infection or other pathology.',
  },
  'rheumatoid-arthritis': {
    title: 'Rheumatoid arthritis: synovitis, pannus and marginal erosion', scene: 'joint',
    intro: 'RA is systemic immune-mediated synovial inflammation. Hyperplastic synovium/pannus can invade cartilage and bone at joint margins, causing erosions and deformity without early treatment.',
    variants: [v('synovitis', 'Active synovitis', 'Immune-cell infiltration, angiogenesis and synovial proliferation are emphasized.'), v('erosion', 'Pannus / erosion example', 'Pannus at the cartilage–bone interface drives marginal erosion; this is not OA osteophyte formation.'), v('deforming', 'Late deformity example', 'Chronic damage and tendon imbalance can produce deformity; this is neither universal nor required for RA.')],
    structures: {
      synovium: { label: 'Inflamed synovium', explanation: 'Innate and adaptive immune signaling drives synovial proliferation and inflammatory mediator release; autoantibodies support classification but are not universal.' },
      pannus: { label: 'Pannus', explanation: 'Aggressive inflammatory/fibroblast and vascular tissue extends across cartilage and into periarticular bone.' },
      cartilage: { label: 'Cartilage interface', explanation: 'Enzymatic and inflammatory injury damages cartilage indirectly through pannus and joint-fluid mediators.' },
      erosion: { label: 'Marginal subchondral erosion', explanation: 'Bone loss occurs at the joint margin through osteoclast activity; it differs from productive OA osteophytes.' },
    },
    phases: phases('Joint cutaway reference', 'Immune synovitis', 'Pannus + erosion', 'Early disease modification', 'Thin synovium supports joint fluid while cartilage and subchondral bone maintain a smooth articulation.', 'Immune activation expands synovial tissue and cytokine signaling; systemic manifestations can coexist.', 'Pannus invades the cartilage–bone interface and osteoclast-mediated erosions develop; timing and severity vary.', 'Early conventional DMARD therapy and rheumatology-directed escalation suppress disease and prevent damage; analgesia alone does not modify the process.'),
    medications: [
      m('dmard', 'Conventional DMARD (e.g., methotrexate)', 'Immune activation and disease modification', 'synovium', 'Early DMARD therapy reduces inflammatory activity and structural progression; it is not merely symptom relief.', 'Monitor agent-specific blood counts, liver/renal function, infection and pregnancy contraindications.'),
      m('advanced', 'Biologic / targeted synthetic DMARD', 'Selected cytokine, cell or intracellular signaling pathways', 'pannus', 'Escalation targets specific immune pathways after assessment of response and risk.', 'Screen for infection and monitor agent-specific thrombotic, laboratory and other risks; no universal sequence.'),
      m('bridge', 'Short-term anti-inflammatory bridge', 'Symptoms and inflammatory control while DMARD takes effect', 'cartilage', 'NSAIDs or selected glucocorticoid bridging can reduce symptoms but do not replace disease-modifying therapy.', 'Chronic steroids carry infection, bone and metabolic harm; septic arthritis requires urgent differentiation.'),
    ],
    sources: [s('American College of Rheumatology RA guideline', 'https://rheumatology.org/rheumatoid-arthritis-guideline'), s('NICE NG100 — rheumatoid arthritis in adults', 'https://www.nice.org.uk/guidance/ng100')],
    limits: ['Pannus and erosions are conceptual and not ultrasound, radiography or synovial histology.', 'RF/anti-CCP and inflammatory markers require clinical context; no single test proves or excludes RA.', 'A hot monoarticular flare requires consideration of septic arthritis, crystals and other causes.'],
    redFlags: 'Suspected septic joint, fever/systemic illness or cervical neurologic symptoms requires urgent assessment.',
  },
  gout: {
    title: 'Gout: monosodium urate crystals and neutrophil inflammasome signaling', scene: 'joint',
    intro: 'Monosodium urate crystals can deposit in joints and activate innate immune pathways, including NLRP3 inflammasome and IL-1 signaling. Crystal identification does not exclude simultaneous septic arthritis.',
    variants: [v('acute', 'Acute crystal arthritis', 'Resident immune-cell activation recruits neutrophils and produces abrupt inflammation.'), v('tophus', 'Chronic tophaceous example', 'Persistent crystal aggregates and surrounding tissue reaction are illustrated.')],
    structures: {
      crystal: { label: 'Monosodium urate crystals', explanation: 'Needle-shaped crystals precipitate under favorable local and systemic conditions. Hyperuricemia alone is not synonymous with an acute gout flare.' },
      neutrophil: { label: 'Neutrophil recruitment', explanation: 'Innate immune sensing, NLRP3 activation, IL-1 and chemotaxis amplify neutrophilic inflammation and severe pain.' },
      synovium: { label: 'Synovium / acute inflammation', explanation: 'Vasodilation and inflammatory mediators cause heat, swelling and tenderness that can mimic infection.' },
      tophus: { label: 'Tophus / chronic deposit', explanation: 'Organized crystal aggregates with host tissue response can damage adjacent structures; not every patient develops tophi.' },
    },
    phases: phases('Joint reference', 'Crystal recognition', 'Neutrophil amplification', 'Flame control + urate strategy', 'Synovium and cartilage are shown without crystal deposits or acute inflammatory infiltrate.', 'MSU crystals engage resident innate immune pathways; NLRP3/IL-1 signaling promotes inflammatory activation.', 'Neutrophils amplify swelling and pain; chronic deposits can persist between flares and form tophi.', 'Acute anti-inflammatory therapy treats the flare; urate-lowering therapy reduces crystal burden for indicated patients. Infection must still be considered.'),
    medications: [
      m('flare', 'Acute anti-inflammatory therapy', 'Neutrophil / IL-1 / prostaglandin pathways', 'neutrophil', 'NSAIDs, colchicine or glucocorticoids reduce flare inflammation through different mechanisms.', 'Renal, GI, cardiovascular, infection and interaction context determines suitability; no dose is supplied.'),
      m('ult', 'Urate-lowering therapy', 'Urate production and long-term crystal burden', 'crystal', 'Allopurinol and other ULT strategies reduce urate exposure for indicated patients using treat-to-target monitoring.', 'ULT is not an immediate analgesic; hypersensitivity, renal context, interactions and flare prevention require planning.'),
      m('aspirate', 'Arthrocentesis when diagnosis/infection uncertain', 'Crystal morphology plus Gram stain/culture', 'synovium', 'Polarized microscopy identifies MSU crystals; synovial culture evaluates infection.', 'Crystals do not exclude infection. Fever, prosthetic joint or systemic illness lowers the threshold for urgent aspiration.'),
    ],
    sources: [s('American College of Rheumatology gout guideline', 'https://rheumatology.org/gout-guideline'), s('NICE NG219 — gout diagnosis and management', 'https://www.nice.org.uk/guidance/ng219')],
    limits: ['Crystals and immune cells are enlarged conceptual anatomy, not polarized microscopy.', 'Acute serum urate can be misleading; neither a normal value nor hyperuricemia alone settles the diagnosis.', 'Crystal presence and septic arthritis can coexist.'],
    redFlags: 'Fever, systemic illness, prosthetic joint or concern for septic arthritis requires urgent assessment even if crystals are present.',
  },
  'iron-deficiency-anemia': {
    title: 'Iron deficiency: absorption, transport, marrow erythropoiesis and microcytosis', scene: 'blood',
    intro: 'Duodenal enterocytes absorb iron; transferrin transports it to erythroid marrow for heme synthesis. Iron restriction reduces hemoglobinization and can produce microcytosis, but early indices may be normal.',
    variants: [v('loss', 'Blood-loss example', 'External or occult loss depletes iron stores and restricts erythropoiesis.'), v('absorption', 'Intake / absorption example', 'Low intake, inflammation or malabsorption reduces available iron; cause evaluation remains essential.')],
    structures: {
      enterocyte: { label: 'Duodenal enterocyte', explanation: 'Non-heme and heme iron pathways support absorption; hepcidin regulates export through ferroportin and rises with inflammation.' },
      transferrin: { label: 'Transferrin transport', explanation: 'Transferrin delivers circulating iron to transferrin receptors on developing erythroid cells. Iron studies reflect transport/storage and inflammation context.' },
      marrow: { label: 'Erythroid marrow', explanation: 'Erythroblasts require iron for heme and hemoglobin synthesis. Deficiency restricts production and alters red-cell morphology.' },
      rbc: { label: 'Red cells / microcytosis', explanation: 'Progressive deficiency produces smaller, paler cells, but early iron deficiency can be normocytic and other conditions also cause microcytosis.' },
    },
    phases: phases('Iron handling reference', 'Store / supply depletion', 'Restricted erythropoiesis', 'Replacement + source evaluation', 'Enterocytes absorb iron, transferrin transports it and marrow erythroblasts incorporate it into hemoglobin.', 'Blood loss, inadequate intake or impaired absorption depletes stores; inflammation can alter both availability and test interpretation.', 'Hemoglobin synthesis becomes restricted, causing anemia and variable microcytosis; oxygen delivery depends on severity and compensation.', 'Replace iron by an appropriate route and address bleeding/malabsorption. Monitor hemoglobin and iron repletion rather than treating the number alone.'),
    medications: [
      m('oral', 'Oral iron', 'Intestinal iron absorption / store replenishment', 'enterocyte', 'Restores iron when absorption and adherence are adequate; formulation and schedule affect tolerance.', 'GI effects, interactions and ongoing loss matter; no dose or schedule is prescribed here.'),
      m('iv', 'Intravenous iron', 'Direct iron availability to transferrin/marrow pathways', 'transferrin', 'Bypasses intestinal absorption in selected intolerance, malabsorption, inflammation or higher-need contexts.', 'Requires product-specific administration and hypersensitivity monitoring; not automatically superior for every patient.'),
      m('source', 'Investigate and treat the source', 'GI/other blood loss or absorption disorder', 'marrow', 'Replacement without source evaluation can miss important bleeding or malabsorptive disease.', 'Active bleeding, syncope or severe symptomatic anemia requires urgent assessment.'),
    ],
    sources: [s('NICE CKS — iron deficiency anemia', 'https://cks.nice.org.uk/topics/anaemia-iron-deficiency/'), s('Merck Manual Professional — iron deficiency anemia', 'https://www.merckmanuals.com/professional/hematology-and-oncology/anemias-caused-by-deficient-erythropoiesis/iron-deficiency-anemia')],
    limits: ['Cells and transport are enlarged conceptual diagrams, not a blood smear or marrow biopsy.', 'Ferritin is an acute-phase reactant; iron studies require inflammation and clinical context.', 'Microcytosis is not unique to iron deficiency and early deficiency may not change MCV.'],
    redFlags: 'Active bleeding, hemodynamic compromise, syncope or severe symptomatic anemia requires urgent assessment.',
  },
  'vitamin-b12-deficiency': {
    title: 'Vitamin B12 deficiency: intrinsic factor, terminal ileum, marrow and myelin', scene: 'blood',
    intro: 'Gastric parietal cells provide intrinsic factor; the B12–IF complex is absorbed in terminal ileum. B12 supports DNA synthesis and myelin maintenance, so hematologic and neurologic manifestations can be dissociated.',
    variants: [v('pernicious', 'Pernicious anemia / IF deficiency', 'Autoimmune parietal-cell/IF dysfunction impairs absorption despite adequate intake.'), v('ileal', 'Terminal-ileal / intake comparison', 'Ileal disease, surgery, food-bound malabsorption or low intake can cause deficiency through different routes.')],
    structures: {
      stomach: { label: 'Gastric parietal cell / intrinsic factor', explanation: 'Intrinsic factor binds B12 for receptor-mediated absorption in terminal ileum. Autoimmune gastritis can impair both acid and IF availability.' },
      ileum: { label: 'Terminal ileum / cubam receptor', explanation: 'The B12–IF complex is taken up by ileal receptors; Crohn disease, resection or other ileal dysfunction can impair absorption.' },
      marrow: { label: 'Marrow / DNA synthesis', explanation: 'B12-dependent folate metabolism supports nuclear maturation. Deficiency produces ineffective erythropoiesis and possible macro-ovalocytosis/pancytopenia.' },
      myelin: { label: 'Spinal cord / peripheral myelin', explanation: 'B12 deficiency can injure dorsal columns and corticospinal pathways and cause neuropathy; neurologic injury can occur without marked anemia.' },
    },
    phases: phases('B12 absorption reference', 'IF / ileal / intake defect', 'Marrow + myelin effects', 'Cause-specific replacement', 'Parietal-cell IF binds B12, terminal ileum absorbs the complex and tissues use B12 in DNA and neurologic pathways.', 'The selected cause interrupts IF availability, ileal uptake or intake; serum B12 interpretation can require methylmalonic acid context.', 'Megaloblastic hematopoiesis and neurologic injury can occur independently; folate-only treatment can correct anemia while neurologic injury continues.', 'Replace B12 by route and duration suited to cause and severity; evaluate neurologic urgency and avoid folate-only therapy when B12 deficiency is possible.'),
    medications: [
      m('replacement', 'Oral or parenteral B12 replacement', 'Systemic B12 availability and tissue utilization', 'ileum', 'Replacement corrects deficiency; route depends on cause, severity, absorption and adherence.', 'Neurologic symptoms and severe cytopenias may require more urgent/specialist regimens; no dose is supplied.'),
      m('cause', 'IF / ileal / dietary cause evaluation', 'Absorption pathway and lifelong versus time-limited need', 'stomach', 'Pernicious anemia often needs ongoing replacement; dietary deficiency and reversible causes differ.', 'Folate-only treatment is unsafe if B12 deficiency remains possible; evaluate other autoimmune/GI disease as indicated.'),
      m('neuro', 'Neurologic assessment and monitoring', 'Myelin-related symptoms and functional trajectory', 'myelin', 'Paresthesias, gait or cognitive findings require prompt treatment and neurologic follow-up.', 'Neurologic recovery can be incomplete and anemia improvement does not prove neurologic recovery.'),
    ],
    sources: [s('NICE NG239 — vitamin B12 deficiency diagnosis and management', 'https://www.nice.org.uk/guidance/ng239'), s('NCBI Bookshelf — vitamin B12 deficiency', 'https://www.ncbi.nlm.nih.gov/books/NBK559246/')],
    limits: ['Absorption and neural diagrams are conceptual, not a blood smear, endoscopy or spinal MRI.', 'Neurologic disease can occur without macrocytosis or severe anemia.', 'Serum B12 has limitations; methylmalonic acid, homocysteine and clinical context can help in selected uncertainty.'],
    redFlags: 'Progressive gait impairment, weakness, cognitive change or severe cytopenias requires prompt assessment and treatment.',
  },
};

export const ADVANCED_LESSON_IDS = Object.keys(ADVANCED_LESSONS) as AdvancedLessonId[];
export function advancedPhaseIndex(time: number) { return Math.max(0, Math.min(3, Math.floor(time * 4))); }
export function advancedState(time: number, normal = false) {
  return {
    phase: advancedPhaseIndex(time),
    onset: normal ? 0 : Math.max(0, Math.min(1, time * 3)),
    progression: normal ? 0 : Math.max(0, Math.min(1, (time - 0.25) * 2.5)),
    intervention: normal ? 0 : Math.max(0, Math.min(1, (time - 0.65) * 2.8)),
  };
}
export function atrialFibrillationState(time: number, normal = false, controlled = false) {
  const state = advancedState(time, normal);
  return { ...state, atrialCoordination: normal ? 1 : Math.max(0, 1 - state.onset), avTransmission: normal ? 1 : controlled ? 0.35 : 0.7, laaStasis: normal ? 0 : state.progression };
}
export function aorticValveState(time: number, normal = false, bicuspid = false) {
  const state = advancedState(time, normal);
  return { ...state, cuspCount: bicuspid ? 2 : 3, opening: normal ? 1 : Math.max(0.16, 1 - state.onset * 0.78), hypertrophy: normal ? 0 : state.progression };
}
export function bppvCanalState(variant: string, time: number, normal = false) {
  const state = advancedState(time, normal);
  const canal = variant === 'horizontal' ? 'horizontal' : variant === 'central' ? 'none' : 'posterior';
  return { ...state, canal, otoconiaInCanal: normal || canal === 'none' ? 0 : state.onset, epleyAppropriate: canal === 'posterior' };
}

const VARIANT_INTERVENTIONS: Partial<Record<AdvancedLessonId, Record<string, string>>> = {
  'benign-paroxysmal-positional-vertigo': { posterior: 'epley', horizontal: 'roll', central: 'central' },
  hyperthyroidism: { graves: 'thionamide', thyroiditis: 'beta', nodular: 'thionamide' },
  'gallstones-biliary-colic': { cystic: 'gallbladder', cbd: 'ercp', ampulla: 'ercp' },
  'peptic-ulcer-disease': { ulcer: 'ppi', bleeding: 'ppi', perforation: 'perforation' },
  'inflammatory-bowel-disease': { uc: '5asa', crohn: 'advanced' },
  'urinary-incontinence': { stress: 'pelvic', urge: 'urgency', overflow: 'retention' },
  'uncomplicated-cystitis': { cystitis: 'antibiotic', ascending: 'upper' },
  'fluid-retention-peripheral-edema': { hydrostatic: 'diuretic', oncotic: 'cause', lymphatic: 'compression' },
  constipation: { transit: 'osmotic', outlet: 'biofeedback' },
  gout: { acute: 'flare', tophus: 'ult' },
  'iron-deficiency-anemia': { loss: 'oral', absorption: 'iv' },
};
export function defaultInterventionFor(lessonId: AdvancedLessonId, variant: string) {
  return VARIANT_INTERVENTIONS[lessonId]?.[variant] ?? ADVANCED_LESSONS[lessonId].medications[0].id;
}

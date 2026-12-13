export type HeartPhenotype = 'normal' | 'hfref' | 'hfpef';
export type HeartPhaseId = 'filling' | 'atrial' | 'contraction' | 'ejection' | 'relaxation';
export type ValveState = { av: boolean; semilunar: boolean };

export const HF_SOURCES = [
  { name: '2022 AHA/ACC/HFSA Guideline for the Management of Heart Failure', url: 'https://www.ahajournals.org/doi/10.1161/CIR.0000000000001063' },
  { name: '2026 ESC Guidelines for the management of heart failure', url: 'https://academic.oup.com/eurheartj/article/47/38/5346/8766302' },
  { name: '2026 Universal Definition of Heart Failure consensus document', url: 'https://www.jacc.org/doi/10.1016/j.jacc.2026.05.036' },
  { name: 'American Heart Association — how the healthy heart works', url: 'https://www.heart.org/en/health-topics/congenital-heart-defects/about-congenital-heart-defects/how-the-healthy-heart-works' },
  { name: 'CDC — how the heart works', url: 'https://www.cdc.gov/heart-defects/how-the-heart-works/' },
];

export const HEART_PHASES: { id: HeartPhaseId; name: string; short: string; start: number; end: number; mechanism: string; valves: string }[] = [
  { id: 'filling', name: 'Ventricular filling', short: 'Filling', start: 0, end: 0.45, mechanism: 'Mitral and tricuspid valves are open after ventricular pressure falls below atrial pressure. Pulmonary venous blood crosses the mitral valve into the LV; caval blood crosses the tricuspid valve into the RV. Early filling and diastasis are combined in this teaching phase.', valves: 'Mitral + tricuspid open · aortic + pulmonic closed' },
  { id: 'atrial', name: 'Atrial systole', short: 'Atrial systole', start: 0.45, end: 0.60, mechanism: 'Atrial contraction completes ventricular filling and establishes end-diastolic volume. Its contribution varies with heart rate, rhythm, atrial function and ventricular compliance; it is not a fixed fraction in every person.', valves: 'Mitral + tricuspid open · aortic + pulmonic closed' },
  { id: 'contraction', name: 'Isovolumetric contraction', short: 'Isovolumetric contraction', start: 0.60, end: 0.68, mechanism: 'Ventricular pressure rises after the atrioventricular valves close. The semilunar valves remain closed until ventricular pressure exceeds downstream arterial pressure, so volume is constant.', valves: 'All four valves closed · mitral/tricuspid closure begins this phase' },
  { id: 'ejection', name: 'Ventricular ejection', short: 'Ejection', start: 0.68, end: 0.87, mechanism: 'Aortic and pulmonic valves open when ventricular pressure exceeds downstream pressure. LV ejects to the aorta and RV to the pulmonary artery. Ejection slows before the semilunar valves close.', valves: 'Aortic + pulmonic open · mitral + tricuspid closed' },
  { id: 'relaxation', name: 'Isovolumetric relaxation', short: 'Relaxation', start: 0.87, end: 1, mechanism: 'Semilunar valve closure ends ejection. Ventricular pressure falls with both inlet and outlet valves closed, so end-systolic volume remains constant until the atrioventricular valves reopen.', valves: 'All four valves closed · aortic/pulmonic closure begins this phase' },
];

export const HF_PHENOTYPES: Record<HeartPhenotype, {
  label: string; edv: number; esv: number; hr: number; edp: number; peakPressure: number;
  remodeling: 'reference' | 'dilated' | 'concentric'; contractility: string; filling: string; note: string;
}> = {
  normal: { label: 'Normal reference', edv: 120, esv: 50, hr: 72, edp: 10, peakPressure: 120, remodeling: 'reference', contractility: 'Reference contractile force and ejection.', filling: 'Reference filling-pressure and compliance example.', note: 'Illustrative resting adult values only; normal ranges and loading conditions vary.' },
  hfref: { label: 'HFrEF example', edv: 180, esv: 135, hr: 88, edp: 22, peakPressure: 105, remodeling: 'dilated', contractility: 'Reduced contractility leaves a larger end-systolic volume and narrower loop.', filling: 'Higher filling pressure can accompany dilation, but anatomy and pressure vary.', note: 'One dilated, reduced-contractility example—not universal HFrEF anatomy or a prognosis.' },
  hfpef: { label: 'HFpEF example', edv: 90, esv: 36, hr: 74, edp: 24, peakPressure: 125, remodeling: 'concentric', contractility: 'EF remains preserved in this example, although stroke volume can be limited by a small cavity.', filling: 'A steeper diastolic pressure–volume relationship illustrates reduced compliance and higher filling pressure.', note: 'One concentric-remodeling example—not universal HFpEF anatomy. Obesity, amyloidosis and other phenotypes differ.' },
};

export function heartMetrics(phenotype: HeartPhenotype, hr = HF_PHENOTYPES[phenotype].hr) {
  const { edv, esv } = HF_PHENOTYPES[phenotype];
  const sv = edv - esv;
  const ef = 100 * sv / edv;
  const co = sv * hr / 1000;
  return { edv, esv, sv, ef, co, hr };
}

export function heartPhaseAt(time: number) {
  const t = ((time % 1) + 1) % 1;
  return HEART_PHASES.findIndex(phase => t >= phase.start && t < phase.end);
}

export function valveStateAt(time: number): ValveState {
  const index = heartPhaseAt(time);
  return { av: index === 0 || index === 1, semilunar: index === 3 };
}

export function cardiacCycleState(phenotype: HeartPhenotype, time: number) {
  const p = HF_PHENOTYPES[phenotype];
  const t = ((time % 1) + 1) % 1;
  const phase = HEART_PHASES[heartPhaseAt(t)];
  const local = (t - phase.start) / (phase.end - phase.start);
  let volume = p.esv;
  let pressure = p.edp;
  if (phase.id === 'filling') {
    const f = 1 - Math.pow(1 - local, 2);
    volume = p.esv + (p.edv * 0.86 - p.esv) * f;
    pressure = 4 + (p.edp - 4) * Math.pow(volume / p.edv, phenotype === 'hfpef' ? 3 : 1.6);
  } else if (phase.id === 'atrial') {
    volume = p.edv * (0.86 + 0.14 * local);
    pressure = p.edp * (0.82 + 0.18 * local) + Math.sin(local * Math.PI) * 2;
  } else if (phase.id === 'contraction') {
    volume = p.edv;
    pressure = p.edp + (p.peakPressure * 0.82 - p.edp) * local;
  } else if (phase.id === 'ejection') {
    volume = p.edv - (p.edv - p.esv) * (1 - Math.pow(1 - local, 1.5));
    pressure = p.peakPressure * (0.82 + 0.18 * Math.sin(local * Math.PI)) * (1 - 0.12 * local);
  } else {
    volume = p.esv;
    pressure = 5 + (p.peakPressure * 0.75 - 5) * Math.pow(1 - local, 2);
  }
  return { phase, local, volume, pressure, valves: valveStateAt(t), ejectionFraction: phase.id === 'ejection' ? (p.edv - volume) / (p.edv - p.esv) : phase.id === 'contraction' || phase.id === 'atrial' ? 0 : 1 };
}

export const HF_CLASSIFICATIONS = [
  { system: 'US 2022 AHA/ACC/HFSA', rows: [['HFrEF', 'LVEF ≤40%'], ['HFmrEF', 'LVEF 41–49%'], ['HFpEF', 'LVEF ≥50%'], ['HFimpEF', 'Previous LVEF ≤40%, follow-up LVEF >40%']] },
  { system: 'ESC 2026 — different taxonomy', rows: [['HFrEF', 'LVEF <50%'], ['HFpEF', 'LVEF ≥50%'], ['Former HFmrEF', 'Not retained as a separate EF category in the 2026 ESC classification']] },
];

export type HfMedication = { id: string; name: string; target: string; phenotype: string; acute: string; chronic: string; monitoring: string; role: 'disease-modifying' | 'symptom / congestion' | 'selected phenotype' };
export const HF_MEDICATIONS: HfMedication[] = [
  { id: 'beta', name: 'Evidence-based beta blockers', target: 'β1/β receptors · heart rate · contractility · remodeling', phenotype: 'Metoprolol succinate, carvedilol or bisoprolol improve outcomes in stable HFrEF. In HFpEF, use is for a separate indication such as AF or angina—not a general HFpEF disease-modifying strategy; chronotropic incompetence can matter.', acute: 'Negative chronotropy and inotropy can reduce rate, contractility and BP. Do not initiate or up-titrate in shock or unstable decompensation; continuation during illness depends on perfusion and specialist assessment.', chronic: 'Gradual, stable outpatient titration can reduce adverse adrenergic signaling and maladaptive remodeling in HFrEF.', monitoring: 'Perfusion, symptoms, HR, BP, conduction and volume status.', role: 'disease-modifying' },
  { id: 'raas', name: 'ARNI / ACE inhibitor / ARB', target: 'RAAS · afterload · ventricular remodeling', phenotype: 'Foundational HFrEF therapy, with ARNI preferred in appropriate patients. Selected HFpEF/HFmrEF use depends on phenotype and current guidance.', acute: 'Vasodilation can lower BP and alter renal hemodynamics.', chronic: 'Reduced maladaptive RAAS signaling and afterload can improve HFrEF outcomes and remodeling.', monitoring: 'BP, creatinine/eGFR and potassium. Allow a 36-hour washout when switching from an ACE inhibitor to sacubitril/valsartan; ACE-inhibitor + ARNI coadministration is contraindicated.', role: 'disease-modifying' },
  { id: 'mra', name: 'Mineralocorticoid receptor antagonist', target: 'Aldosterone · sodium handling · fibrosis', phenotype: 'Disease-modifying in HFrEF; selected HFpEF/HFmrEF therapy is phenotype- and guideline-dependent.', acute: 'Potassium-retaining and natriuretic effects vary; not a rescue diuretic for pulmonary edema.', chronic: 'Aldosterone blockade can reduce maladaptive signaling and improve selected outcomes.', monitoring: 'Potassium, creatinine/eGFR, BP, interacting medicines and volume status.', role: 'disease-modifying' },
  { id: 'sglt2', name: 'SGLT2 inhibitor', target: 'Proximal tubule SGLT2 · cardiorenal metabolism and hemodynamics', phenotype: 'Outcome benefit extends across HFrEF and HFpEF; mechanisms are multifactorial and not reducible to glucose lowering.', acute: 'Natriuresis and osmotic effects may occur; not a stand-alone rescue treatment for severe pulmonary edema.', chronic: 'Reduces HF events across EF phenotypes in appropriate patients.', monitoring: 'Volume, renal function, glucose context, genital infection and sick-day/ketosis risk; euglycemic ketoacidosis can occur.', role: 'disease-modifying' },
  { id: 'loop', name: 'Loop diuretic', target: 'Loop of Henle NKCC2 · sodium/water excretion · congestion', phenotype: 'Used for congestion across EF phenotypes; symptom and decongestion therapy rather than the core mortality-modifying HFrEF quartet.', acute: 'Promotes diuresis and can relieve congestive symptoms when effectively delivered and responsive.', chronic: 'Helps maintain euvolemia; does not replace disease-modifying therapy.', monitoring: 'Volume, symptoms, weight trajectory, BP, electrolytes and renal function; both inadequate and excessive decongestion matter.', role: 'symptom / congestion' },
  { id: 'nitrate', name: 'Nitrates', target: 'Venous capacitance · preload · selected arterial vasodilation', phenotype: 'Selected acute congested hypertensive presentations when BP permits. Routine chronic nitrate use is not beneficial for HFpEF activity tolerance.', acute: 'Venodilation reduces venous return and cardiac filling pressures; arterial effects depend on agent and context.', chronic: 'Not a general HF disease-modifying class; specific combinations and indications differ.', monitoring: 'BP, perfusion, symptoms, contraindications and preload-sensitive conditions; avoid patient-specific dosing inference.', role: 'selected phenotype' },
];

export const HF_INTERVENTIONS = [
  { id: 'pulmonary-edema', name: 'Acute pulmonary edema', target: 'Pulmonary venous congestion and alveolar/interstitial fluid', text: 'Conceptual acute care: oxygen for hypoxemia, noninvasive ventilation for appropriate respiratory distress, IV loop diuresis when congested, and nitrates when BP permits. Identify triggers and perfusion; this is not a dosing sequence.', caution: 'Avoid blanket fluids or reflex beta-blocker initiation/up-titration. Shock, respiratory failure or refractory congestion requires urgent escalation.' },
  { id: 'warm-wet', name: 'Warm / wet', target: 'Preserved perfusion + congestion', text: 'Congestion is the dominant illustrated problem; perfusion appears preserved. Decongestion and precipitant assessment are conceptual priorities.', caution: 'Warm does not guarantee adequate organ perfusion, and wet does not specify EF phenotype.' },
  { id: 'cold-wet', name: 'Cold / wet', target: 'Impaired perfusion + congestion', text: 'Combined low-output and congestion features require urgent expert assessment; pressure, flow and filling must be considered separately.', caution: 'Do not infer vasopressor, inotrope, fluid or beta-blocker decisions from this illustration.' },
  { id: 'cold-dry', name: 'Cold / dry', target: 'Impaired perfusion without obvious congestion', text: 'Low-output physiology without evident congestion is a distinct profile. Causes and filling require direct clinical assessment.', caution: 'Dry appearance can miss elevated filling pressure; cold findings are not a precise cardiac-output measurement.' },
  { id: 'devices', name: 'Selected ICD / CRT / valve interventions', target: 'Arrhythmic risk · ventricular synchrony · structural lesion', text: 'ICD, CRT and valve interventions are selected after guideline-, anatomy-, rhythm-, duration-of-therapy- and patient-specific assessment. They are not automatic consequences of an EF label.', caution: 'No eligibility calculator or procedural recommendation is provided.' },
];

export const HF_CLINICAL_NOTES = [
  { title: 'HFpEF is a clinical syndrome', text: 'Preserved EF does not exclude HF. HFpEF requires symptoms/signs with objective evidence of elevated filling pressure at rest or with provocation, supported in context by structural/functional abnormalities and natriuretic peptides. A preserved EF alone is not the diagnosis.' },
  { title: 'Diastolic dysfunction is not synonymous with HFpEF', text: 'Diastolic dysfunction can occur without HF symptoms and can coexist with HFrEF. EF and diastolic function are related but separate dimensions.' },
  { title: 'Echo and natriuretic peptides have limits', text: 'Echo characterizes chambers, valves, EF and indirect filling clues; estimates vary and do not directly measure every filling pressure. BNP/NT-proBNP can be lower in obesity and higher with age, AF or renal dysfunction. Normal values do not exclude every HFpEF presentation, especially with exertional symptoms.' },
  { title: 'Exercise evaluation when resting assessment is unclear', text: 'Exercise echocardiography or invasive exercise hemodynamics can help selected uncertain cases by assessing provoked filling pressures and functional responses. These require expert interpretation; this illustration supplies no diagnostic cutoff.' },
  { title: 'Pulmonary versus systemic venous congestion', text: 'Left-sided filling pressure can transmit to pulmonary veins, causing interstitial/alveolar edema and dyspnea. Right-sided failure elevates systemic venous pressure, with JVD, hepatic congestion, ascites and edema. Both can coexist, and peripheral edema has many other causes.' },
  { title: 'Renal retention and cardiorenal syndrome', text: 'Reduced effective arterial filling and neurohormonal activation can promote renal sodium/water retention. Venous congestion itself can impair renal filtration; cardiorenal dysfunction is bidirectional and not explained by low cardiac output alone. Creatinine and urine output require trajectory and clinical context.' },
  { title: 'HFimpEF is not necessarily cure', text: 'US guidance defines HFimpEF by previous LVEF ≤40% followed by LVEF >40%. Symptoms, structural disease and relapse risk may persist; HFrEF disease-modifying therapy is generally continued rather than stopped solely because EF improved.' },
];

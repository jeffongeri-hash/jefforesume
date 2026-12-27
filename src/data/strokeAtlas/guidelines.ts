/**
 * Guideline statements paraphrased from the linked publications, checked 27 December 2026.
 * A class of recommendation (COR) is shown only where it was read in the guideline's own summary table
 * or wording; level of evidence is not reproduced — open the guideline.
 */
export const CHECKED_ON = '27 December 2026';

export const LINKS = {
  ais: 'https://www.ahajournals.org/doi/full/10.1161/STR.0000000000000513',
  aisCorrection: 'https://www.ahajournals.org/doi/10.1161/STR.0000000000000530',
  aisTop: 'https://professional.heart.org/en/science-news/2026-guideline-for-the-early-management-of-patients-with-acute-ischemic-stroke/top-things-to-know',
  ich: 'https://www.ahajournals.org/doi/full/10.1161/STR.0000000000000541',
  ichTop: 'https://professional.heart.org/en/science-news/2026-guideline-for-the-management-of-spontaneous-intracerebral-hemorrhage',
  tia: 'https://professional.heart.org/en/science-news/diagnosis-workup-risk-reduction-of-transient-ischemic-attack-in-the-emergency-department-setting/top-things-to-know',
  prevention: 'https://www.acc.org/latest-in-cardiology/ten-points-to-remember/2021/06/02/18/08/2021-guideline-for-the-prevention-of-stroke',
  ctpReview: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6727131/',
  imagingBook: 'https://www.ncbi.nlm.nih.gov/books/NBK608608/',
};

export type Source = { label: string; url: string; dated: string };
export const SOURCES: Record<'ais' | 'ich' | 'tia' | 'prevention', Source> = {
  ais: { label: '2026 AHA/ASA acute ischemic stroke guideline', url: LINKS.ais, dated: 'Published 26 January 2026; corrected July 2026' },
  ich: { label: '2026 AHA/ASA spontaneous intracerebral hemorrhage guideline', url: LINKS.ich, dated: 'Published 17 December 2026' },
  tia: { label: 'AHA statement: TIA in the emergency department', url: LINKS.tia, dated: 'Published 19 January 2023' },
  prevention: { label: '2021 AHA/ASA secondary prevention guideline (ACC summary)', url: LINKS.prevention, dated: 'Published May 2021' },
};

export type Card = { title: string; source: keyof typeof SOURCES; cor?: string; points: string[] };

export const REPERFUSION_CARDS: Card[] = [
  {
    title: 'IV thrombolysis within 4.5 hours', source: 'ais', cor: 'COR 1',
    points: [
      'Adults with a disabling deficit within 4.5 h of onset or last known well: treat as fast as safely possible.',
      'Tenecteplase 0.25 mg/kg IV single bolus (maximum 25 mg) OR alteplase 0.9 mg/kg IV (maximum 90 mg): 10% as a bolus, the rest over 60 minutes.',
      'Do not delay for CTA, MRI or CT perfusion. Non-contrast CT is enough for most decisions; obtain CTA for large-vessel occlusion in parallel.',
      'Judge disability, not the NIHSS number alone (for example cannot walk, cannot use the dominant hand, aphasia, hemianopia).',
      'Not the stroke dose: tenecteplase 0.4 mg/kg (no extra benefit, possible harm) and the myocardial-infarction dosing.',
      'Clearly non-disabling deficits (such as isolated sensory loss): thrombolysis has not shown benefit; dual antiplatelet therapy is preferred.',
    ],
  },
  {
    title: 'Extended window and unknown onset (imaging-selected)', source: 'ais', cor: 'Corrected wording, July 2026',
    points: [
      'Patients NOT eligible for thrombectomy who have salvageable penumbra on automated perfusion imaging AND either wake with symptoms within 9 h of the midpoint of sleep, or are 4.5–9 h from last known well: IV thrombolysis can be beneficial.',
      'Separate pathway: unknown onset within 4.5 h of symptom recognition with MRI DWI–FLAIR mismatch (WAKE-UP criteria).',
      'These are selection pathways, not a universal time limit and not automatic eligibility.',
    ],
  },
  {
    title: 'Screen before the bolus', source: 'ais',
    points: [
      'Exclude haemorrhage on CT; check glucose and correct extremes, then reassess the deficit.',
      'Blood pressure below 185/110 mm Hg before treatment.',
      'Review anticoagulant use and last dose, known coagulopathy or thrombocytopenia, prior intracranial haemorrhage, recent head trauma, stroke, surgery or serious bleeding. Use your protocol’s full contraindication list.',
      'Do not wait for laboratory results when there is no reason to expect an abnormality.',
      'Prior single or dual antiplatelet therapy and mild–moderate early ischaemic change are not by themselves reasons to withhold.',
    ],
  },
  {
    title: 'First 24 hours after thrombolysis', source: 'ais',
    points: [
      'Keep blood pressure at or below 180/105 mm Hg. Intensive systolic lowering below 140 is not recommended (COR 3: no benefit).',
      'Neuro checks and blood pressure every 15 min for 2 h, every 30 min for 6 h, then hourly to 24 h.',
      'Severe headache, acute hypertension, vomiting or neurological worsening: stop the infusion and get an emergency CT (possible symptomatic haemorrhage).',
      'Watch the tongue and lips for orolingual angioedema (higher concern with ACE inhibitors): airway first.',
      'Repeat imaging at about 24 h before starting antiplatelet or anticoagulant drugs, unless a specialist identifies a compelling reason.',
    ],
  },
  {
    title: 'Endovascular thrombectomy — anterior circulation', source: 'ais', cor: 'COR 1 / 2a (subgroups differ)',
    points: [
      'COR 1, 0–6 h: ICA or M1 occlusion, NIHSS ≥6, prestroke mRS 0–1, ASPECTS 3–10.',
      'COR 1, 6–24 h: ICA or M1 occlusion, NIHSS ≥6, mRS 0–1, ASPECTS ≥6.',
      'COR 1, 6–24 h, selected patients: age <80, NIHSS ≥6, mRS 0–1, ASPECTS 3–5 without significant mass effect.',
      'COR 2a, 0–6 h: age <80 with ASPECTS 0–2 without significant mass effect, or prestroke mRS 2 with ASPECTS ≥6.',
      'Bridge: give IV thrombolysis to eligible patients; do not wait to see if it works.',
      'Dominant proximal M2, 0–6 h: reasonable in selected patients (COR 2a, benefit uncertain). Nondominant or codominant M2, distal MCA, ACA and PCA occlusions: not recommended (COR 3: no benefit).',
    ],
  },
  {
    title: 'Basilar artery occlusion', source: 'ais', cor: 'COR 1',
    points: ['Basilar occlusion, prestroke mRS 0–1, NIHSS ≥10 and PC-ASPECTS ≥6: thrombectomy within 24 h is recommended.', 'Lower NIHSS scores are less well studied: discuss with the stroke team.'],
  },
  {
    title: 'Blood pressure and glucose without thrombolysis', source: 'ais',
    points: [
      'Permissive hypertension is usual; if severe (commonly above 220/120) or another emergency demands it, lower by about 15% initially.',
      'Treat glucose below 60 mg/dL; for hyperglycaemia a target of 140–180 mg/dL is reasonable. Intensive 80–130 mg/dL control is not recommended.',
      'After successful thrombectomy, systolic targets below 140 mm Hg are harmful.',
    ],
  },
];

export const HAEMORRHAGE_CARDS: Card[] = [
  {
    title: 'Intracerebral haemorrhage is a time-critical emergency', source: 'ich',
    points: [
      'No thrombolytic. Activate a bundled “Code ICH”: imaging, anticoagulant reversal, neurosurgical consultation and blood-pressure control in parallel.',
      'Mild–moderate ICH within 6 h with systolic 140–220: a target of 130–140 mm Hg reached within 30–60 min is described as safe and improving outcome. Above 220, lower more cautiously.',
      'On an anticoagulant: start an appropriate reversal agent as soon as possible, within 60 min of arrival.',
      'Selected lobar haemorrhages may benefit from minimally invasive evacuation; large intraventricular haemorrhage may need drainage. Cerebellar haemorrhage needs urgent neurosurgical assessment.',
      'Do not use a severity score alone to limit life-sustaining treatment.',
    ],
  },
  {
    title: 'Not the same disease as subarachnoid haemorrhage', source: 'ich',
    points: ['Thunderclap headache, neck stiffness or collapse suggests subarachnoid haemorrhage, which follows its own guideline and aneurysm pathway.'],
  },
];

export const TIA_CARDS: Card[] = [
  {
    title: 'TIA: tissue-based definition, urgent work-up', source: 'tia',
    points: [
      'Transient focal ischaemic symptoms WITHOUT acute infarction. Resolved symptoms are still urgent: much of the early stroke risk falls in the first 48 hours.',
      'MRI with DWI preferred when available; CT with CTA head and neck is an accepted route to exclude haemorrhage and find symptomatic stenosis.',
      'ECG and telemetry, extended rhythm monitoring when indicated, targeted echocardiography, glucose, lipids and HbA1c.',
      'Risk scores (such as ABCD²) help but should not decide disposition alone. Early neurology review, in the department or within one week, per local pathway.',
    ],
  },
];

export const PREVENTION_CARDS: Card[] = [
  {
    title: 'Antiplatelet therapy', source: 'ais', cor: 'COR 1 / 2a (groups differ)',
    points: [
      'Aspirin within 48 h of ischaemic stroke onset (COR 1); after thrombolysis, normally once the 24 h scan is done.',
      'COR 1: noncardioembolic stroke with NIHSS ≤3 or TIA with ABCD² ≥4, no thrombolysis → aspirin + clopidogrel (with a clopidogrel loading dose) started within 24 h, for 21 days, then a single agent.',
      'COR 2a: NIHSS ≤5 or ABCD² ≥4 at 24–72 h (or NIHSS 4–5 within 24 h), no thrombolysis, presumed atherosclerotic cause → 21 days of DAPT is reasonable.',
      'Long-term dual therapy is not routine. Antiplatelets prevent; they do not reopen an occluded artery.',
    ],
  },
  {
    title: 'Atrial fibrillation', source: 'ais', cor: 'COR 2a',
    points: ['Oral anticoagulation for most; early start is reasonable in carefully selected (for example milder) strokes. Timing depends on infarct size and bleeding risk. No routine heparin bridge.'],
  },
  {
    title: 'Cholesterol and risk factors', source: 'prevention',
    points: [
      'Most ischaemic stroke/TIA patients with atherosclerotic features: high-intensity statin such as atorvastatin 80 mg, individualised to cause, LDL, tolerance, interactions and contraindications (active liver disease, pregnancy).',
      'LDL below 70 mg/dL is the usual goal; add ezetimibe and then a PCSK9 inhibitor if needed.',
      'Blood pressure below 130/80 for most; HbA1c about 7% or lower for most with diabetes; stop smoking; physical activity.',
      'Symptomatic severe carotid stenosis with a non-disabling stroke: carotid intervention soon after.',
      'Embolic stroke of undetermined source: no empirical anticoagulation.',
    ],
  },
];

export const STATIN_STEPS = ['Statin inhibits HMG-CoA reductase', 'Liver makes less cholesterol', 'Liver puts more LDL receptors on its surface', 'More LDL is cleared from blood', 'Slower plaque growth and fewer events — it does NOT dissolve a clot'];

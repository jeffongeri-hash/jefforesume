/** Invented teaching vignettes (not real patients). `open` deep-links into the matching lab. */
export type StrokeCase = {
  id: string; title: string; stem: string;
  steps: { question: string; answer: string; open?: { label: string; to: string } }[];
};

export const CASES: StrokeCase[] = [
  {
    id: 'left-mca', title: 'Sudden aphasia and right-sided weakness',
    stem: 'A 68-year-old with atrial fibrillation, last known well 70 minutes ago, cannot speak or follow commands, has a right facial droop and a flaccid right arm, and looks to the left.',
    steps: [
      { question: 'What do you check first?', answer: 'Airway and vital signs, glucose, anticoagulant history, then stroke activation and non-contrast CT with CTA. Do not let mimic work-up delay activation.' },
      { question: 'Where is the lesion?', answer: 'Left MCA stem: aphasia, gaze toward the lesion and right face/arm weakness.', open: { label: 'Show the M1 territory', to: '/stroke-atlas?view=territories&occ=m1&side=l' } },
      { question: 'What does imaging need to answer?', answer: 'Is there blood? Is there a large-vessel occlusion? How much early change (ASPECTS)? Perfusion is not required to give thrombolysis inside 4.5 h.', open: { label: 'Compare the imaging', to: '/stroke-atlas?view=imaging' } },
      { question: 'What are the two reperfusion decisions?', answer: 'IV thrombolysis if eligible (check anticoagulant timing carefully with atrial fibrillation) AND thrombectomy evaluation in parallel.', open: { label: 'Reperfusion', to: '/stroke-atlas?view=reperfusion' } },
    ],
  },
  {
    id: 'wake-up', title: 'Woke with left-sided neglect',
    stem: 'A 59-year-old woke 2 hours ago with left-sided weakness and neglect. Went to bed well 8 hours ago (midpoint of sleep about 6 hours ago).',
    steps: [
      { question: 'Is the time window closed?', answer: 'No. Unknown-onset and extended-window selection uses imaging: perfusion mismatch or MRI DWI–FLAIR mismatch, and thrombectomy has its own criteria.' },
      { question: 'What if CTA shows an M1 occlusion?', answer: 'Evaluate for thrombectomy. The corrected extended-window thrombolysis statement applies to patients NOT eligible for thrombectomy.', open: { label: 'Perfusion lab', to: '/stroke-atlas?view=perfusion' } },
    ],
  },
  {
    id: 'basilar', title: 'Vertigo, then drowsy',
    stem: 'A 72-year-old had intermittent vertigo and slurred speech all morning and is now drowsy with skew deviation and weakness of all limbs.',
    steps: [
      { question: 'What must not be missed?', answer: 'Basilar occlusion. NIHSS can understate it. Get CTA head and neck immediately.', open: { label: 'Basilar syndrome', to: '/stroke-atlas?view=territories&occ=basilar' } },
      { question: 'Which recommendation applies?', answer: 'With PC-ASPECTS ≥6, NIHSS ≥10 and prestroke mRS 0–1, thrombectomy within 24 h is recommended; give eligible thrombolysis.' },
    ],
  },
  {
    id: 'lacune', title: 'Pure weakness, no cortical signs',
    stem: 'A hypertensive 64-year-old has equal weakness of the right face, arm and leg, clear speech, full fields and no sensory loss, 90 minutes ago. He cannot walk.',
    steps: [
      { question: 'Which syndrome?', answer: 'Pure motor lacunar syndrome (internal capsule or pons).', open: { label: 'See the lacune', to: '/stroke-atlas?view=territories&occ=lac-motor&side=l' } },
      { question: 'Does a likely small-vessel cause exclude thrombolysis?', answer: 'No. A disabling deficit within 4.5 h is treated if there are no contraindications.' },
    ],
  },
  {
    id: 'ich', title: 'Headache and hemiparesis on apixaban',
    stem: 'A 75-year-old on apixaban has sudden headache, vomiting and left hemiparesis. Blood pressure 205/110.',
    steps: [
      { question: 'What separates this from ischaemic stroke?', answer: 'Only imaging does, reliably. Non-contrast CT shows the hyperdense haematoma.', open: { label: 'Haemorrhage on CT', to: '/stroke-atlas?view=imaging&finding=haemorrhage' } },
      { question: 'First-hour priorities?', answer: 'No lytic, no antiplatelet. Code ICH: reversal within 60 minutes of arrival, controlled blood-pressure lowering toward 130–140 systolic, neurosurgical and stroke-team involvement, repeat neuro checks.', open: { label: 'Haemorrhage guidance', to: '/stroke-atlas?view=prevention' } },
    ],
  },
  {
    id: 'tia', title: 'Ten minutes of arm weakness, now normal',
    stem: 'A 61-year-old smoker had 10 minutes of right arm weakness and word-finding difficulty an hour ago; examination is normal.',
    steps: [
      { question: 'Safe to discharge on reassurance?', answer: 'No. Needs brain and vascular imaging, rhythm evaluation and risk-factor work-up urgently; consider left carotid stenosis.', open: { label: 'TIA pathway', to: '/stroke-atlas?view=prevention' } },
      { question: 'If imaging shows no infarct and there is atherosclerosis?', answer: 'This is a high-risk TIA: short dual antiplatelet therapy and high-intensity statin, with carotid intervention if there is symptomatic significant stenosis.' },
    ],
  },
];

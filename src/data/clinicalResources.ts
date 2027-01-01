export type ClinicalResource = {
  title: string;
  path: string;
  description: string;
  eyebrow: string;
  featured?: boolean;
};

export const EMERGENCY_RESOURCES: ClinicalResource[] = [
  {
    title: 'Procedure Lab — Emergency Medicine',
    path: '/procedure-lab',
    eyebrow: 'Interactive emergency procedures',
    description: 'Procedure anatomy, specialist joints, synthetic ultrasound localization and wound care. Educational diagrams for trained clinicians, not diagnostic scans or procedural depth guides.',
  },
  {
    title: 'Joint Aspiration & Ultrasound Lab',
    path: '/joint-aspiration-lab',
    eyebrow: 'Joints and localization',
    description: 'Joint compartments, approach comparisons and synthetic ultrasound scenarios with specialist targets. Supervised training and clinical protocols remain essential.',
  },
  {
    title: 'Wound Dressing & Hemostasis Lab',
    path: '/wound-care-lab',
    eyebrow: 'Dressings, mechanisms and evidence',
    description: 'Interactive wound dressings, hemostasis mechanisms and literature summaries for clinician education, not patient-specific recommendations.',
  },
  {
    title: 'Emergency Pathophysiology Atlas',
    path: '/pathophysiology-atlas',
    eyebrow: 'Independent emergency medicine atlas',
    description: 'Phase-by-phase acute illness, injury, airway, shock, toxicology and emergency procedural mechanisms with synchronized clinical signals.',
    featured: true,
  },
  {
    title: 'Stroke Neuroanatomy, Imaging & Reperfusion Atlas',
    path: '/stroke-atlas',
    eyebrow: 'Rotatable 3D stroke lab',
    description: 'Arterial territories and syndromes, perfusion and collaterals, synthetic CT/CTA/CTP/MRI teaching images and 2026 guideline summaries. Education only.',
  },
  {
    title: 'Shock & Circulation',
    path: '/pathophysiology-atlas/hemorrhagic-shock',
    eyebrow: 'Emergency-specific lesson',
    description: 'Begin with hemorrhagic shock, then explore cardiogenic, obstructive and anaphylactic shock inside the emergency atlas.',
  },
  {
    title: 'Emergency Vascular Imaging',
    path: '/cta-learning-atlas',
    eyebrow: 'Emergency learning resource',
    description: 'CTA orientation for cerebral, cervical and pulmonary vessels, with schematic occlusion examples and interpretation limits.',
  },
  {
    title: '3D Ultrasound Lab',
    path: '/ultrasound-lab',
    eyebrow: 'Interactive ultrasound atlas',
    description: 'Rotate linked anatomy and probe planes while exploring simulated FAST/eFAST, vascular-access and cardiac ultrasound views.',
    featured: true,
  },
  {
    title: 'Vascular Access & Catheter Care Atlas',
    path: '/vascular-access-atlas',
    eyebrow: '3D lines, ultrasound and care',
    description: 'IVs, midlines, PICCs, central lines, Hickman catheters, ports and dialysis lines with a simulated ultrasound lab, tip navigation, care checklists and complications. Professional education.',
  },
  {
    title: 'Head & Trunk CT Atlas',
    path: '/ct-atlas',
    eyebrow: 'Interactive CT anatomy',
    description: 'Scroll head, chest and trunk CT scans in three planes beside a 3D model, with credited open-access cases. For teaching, not diagnosis.',
  },
  {
    title: 'Abdominal CT Atlas',
    path: '/abdominal-ct-atlas',
    eyebrow: 'Interactive CT anatomy',
    description: 'Abdomen and pelvis CT anatomy with guided reads and credited open-access cases. For teaching, not diagnosis.',
  },
];

export const PAIN_RESOURCES: ClinicalResource[] = [
  {
    title: 'Facial Regional Nerve Blocks',
    path: '/atlas/facial-nerve-blocks',
    eyebrow: 'Territory and depth',
    description: 'Face, ear and scalp territories on layered head views, trigeminal pathways, animated blocks, local anesthetic arithmetic and toxicity response.',
  },
  {
    title: 'Acute Pain Pharmacology',
    path: '/atlas/acute-pain-pharmacology',
    eyebrow: 'Injury to perception',
    description: 'Animated nociception, where each analgesic acts, organ risks and emergency department cases with AAFP, CDC and ADA sources.',
  },
  {
    title: 'Oral & Maxillofacial Regional Anesthesia',
    path: '/atlas/oral-maxillofacial-anesthesia',
    eyebrow: 'Teeth, jaws and spaces',
    description: 'Intraoral landmarks, mandible and maxilla views, a tooth-by-tooth block selector, pulpitis and airway danger signs.',
  },
];

export const LONGITUDINAL_RESOURCES: ClinicalResource[] = [
  {
    title: 'Neural Anatomy & Pathophysiology Atlas',
    path: '/nerve-atlas',
    eyebrow: 'Rotatable 3D nervous system',
    description: 'Plexuses, cranial nerves, spinal cord, sensory receptors and pathways, lidocaine block physiology and lesion localisation.',
  },
  {
    title: 'Peripheral Neuropathy Localisation Lab',
    path: '/nerve-atlas?view=neuropathy',
    eyebrow: 'Pattern × time course',
    description: 'Localise nerve, root, plexus, cord and brain patterns on the 3D body, look inside the nerve and compare teaching NCS/EMG traces.',
  },
  {
    title: 'Arterial & Venous Circulation Atlas',
    path: '/vascular-atlas',
    eyebrow: 'Rotatable 3D circulation',
    description: 'Arteries, veins, portal and pulmonary routes with guided flow tours, vessel wall physiology and vascular pathology.',
  },
  {
    title: 'Common Disease Atlas',
    path: '/common-disease-atlas',
    eyebrow: '43 conditions',
    description: 'Anatomy-first mechanisms, diagnosis, longitudinal management and condition-specific intervention laboratories.',
  },
  {
    title: 'Dermatology Atlas',
    path: '/dermatology-atlas',
    eyebrow: 'Outpatient morphology & mechanisms',
    description: 'Animated skin pathways, clinical morphology, medication targets and skincare ingredient science.',
  },
  {
    title: 'Genetic Disorders Atlas',
    path: '/genetic-disorders-atlas',
    eyebrow: '69 authored disorders',
    description: 'Searchable molecular and organ illustrations, inheritance, screening, surveillance and family counseling.',
  },
  {
    title: 'Congenital Anomalies Atlas',
    path: '/congenital-anomalies-atlas',
    eyebrow: '45 structural anomalies',
    description: 'Normal-versus-anomaly cutaways, developmental sequences, neonatal transition and long-term follow-up.',
  },
  {
    title: 'MSK Anatomy Atlas',
    path: '/msk-anatomy-atlas',
    eyebrow: 'Interactive real-3D anatomy',
    description: 'Regional musculoskeletal models with selectable structures, clinical correlations and independent regional framing.',
  },
  {
    title: 'MSK Movement & Injury Mechanics',
    path: '/msk-anatomy-atlas/movement-injury',
    eyebrow: 'Muscle-led movement',
    description: 'Animated movement roles, innervation and separate tissue-at-risk overlays using the regional anatomy viewer.',
  },
  {
    title: 'Physiology Animation Lab',
    path: '/physiology-animation-lab',
    eyebrow: 'Foundational physiology',
    description: 'Synthetic organ and microcirculation diagrams with source-linked phase explanations and explicit model limitations.',
  },
  {
    title: 'Visual Pathways & Field Defects',
    path: '/neurology-atlas/visual-pathways',
    eyebrow: 'Neuroanatomy',
    description: 'Trace retinal crossing, optic radiations and visual cortex anatomy with conceptual field-pattern comparisons.',
  },
];

export const RELATED_LONGITUDINAL_LESSONS = [
  {
    title: 'Blood Cell Disorders',
    path: '/pathophysiology-atlas/blood-cell-disorders',
    description: 'Longitudinal hematologic mechanisms housed on their original emergency-atlas-compatible URL.',
  },
  {
    title: 'Inherited Bleeding and Clotting',
    path: '/pathophysiology-atlas/inherited-bleeding-and-clotting',
    description: 'Inherited hemostasis mechanisms and family context, preserved at the original lesson URL.',
  },
];

/** Choosing a device: factors, worked examples, precautions, ACR ratings and idealised flow physics. */
import type { SourceId } from './sources';

export const FACTORS: [string, string][] = [
  ['Urgency', 'How fast is access needed? A working peripheral catheter or IO now beats a perfect line later.'],
  ['Infusate', 'Is it safe in a small vein? Vesicants, parenteral nutrition and extremes of pH or osmolarity push toward a central tip.'],
  ['Flow', 'Resuscitation wants short and wide. Long, narrow catheters are slow.'],
  ['Duration', 'Days, weeks or months. Duration guides but never decides alone.'],
  ['Veins', 'Diameter, depth, patency, previous lines and thrombosis on ultrasound.'],
  ['Lumens', 'The fewest that do the job; each extra lumen adds infection and thrombosis risk.'],
  ['Risk', 'Infection, thrombosis, bleeding, lung and nerve injury differ by site.'],
  ['Kidneys', 'Advanced CKD or dialysis: protect arm and subclavian veins; involve nephrology.'],
  ['Person & setting', 'Home therapy, activity, skin, lymphoedema, preference, and who will maintain the line.'],
];

export type Scenario = {
  id: string; title: string; situation: string;
  leading: { device: string; why: string };
  consider: string[];
  avoid: string;
  escalate: string;
  sources: SourceId[];
};

export const SCENARIOS: Scenario[] = [
  { id: 'hydration', title: 'Routine hydration', situation: 'A day or two of isotonic fluids and antiemetics, visible veins.', leading: { device: 'piv', why: 'Least invasive option that does the job.' }, consider: ['Oral or subcutaneous fluids instead of any line'], avoid: 'A central line or PICC for convenience or blood draws.', escalate: 'Two failed attempts or no visible veins: ask for ultrasound-guided access.', sources: ['cdc', 'magic'] },
  { id: 'difficult', title: 'Difficult access', situation: 'Repeated failed attempts, no palpable vein, therapy expected for a few days.', leading: { device: 'extended', why: 'Ultrasound reaches a deeper vein and a longer catheter stays in it.' }, consider: ['Short ultrasound-guided PIV if the vein is shallow', 'Midline if therapy runs beyond about five days'], avoid: 'A central line only because veins are hard to see.', escalate: 'Critically ill with no access: IO now, then definitive access.', sources: ['shm', 'magic'] },
  { id: 'abx-compatible', title: 'Antibiotics for 1–2 weeks, peripheral-compatible', situation: 'Isotonic, non-irritant antibiotic for about 6–14 days.', leading: { device: 'midline', why: 'MAGIC favours a midline over a PICC in this window; a registry cohort found fewer bloodstream infections and occlusions with midlines.' }, consider: ['Oral step-down', 'PICC if the course is likely to pass two weeks'], avoid: 'Assuming the midline is central. Check the drug policy.', escalate: 'Kidney disease or prior arm thrombosis: discuss before using arm veins.', sources: ['magic', 'midlineCohort'] },
  { id: 'abx-irritant', title: 'Irritant or long-course antibiotic', situation: 'Weeks of an agent your policy treats as needing central delivery, or more than two weeks of therapy.', leading: { device: 'picc', why: 'A central tip dilutes the infusate in high flow and lasts weeks.' }, consider: ['Tunnelled catheter when kidney veins must be spared', 'Oral alternative'], avoid: 'A midline for an agent the policy restricts to central lines.', escalate: 'Infectious diseases / OPAT team for the plan.', sources: ['acr', 'magic'] },
  { id: 'tpn', title: 'Parenteral nutrition', situation: 'Long-term central parenteral nutrition.', leading: { device: 'tunneled', why: 'ACR rates a double-lumen tunnelled catheter or PICC usually appropriate when another central indication exists.' }, consider: ['PICC for shorter courses', 'Chest port (may be appropriate)', 'Single lumen when nothing else is needed'], avoid: 'Midline or PIV for central-concentration formulas.', escalate: 'Nutrition support team chooses formula, route and lumen dedication.', sources: ['acr', 'ins'] },
  { id: 'chemo', title: 'Weekly chemotherapy for months', situation: 'Intermittent vesicant or irritant therapy.', leading: { device: 'port', why: 'ACR rates chest or arm ports usually appropriate; nothing external between cycles.' }, consider: ['PICC or tunnelled catheter (may be appropriate)', 'Arm port'], avoid: 'Placing during active bacteraemia if it can wait.', escalate: 'Oncology and interventional radiology choose with the patient.', sources: ['acr'] },
  { id: 'rrt', title: 'Kidney replacement therapy', situation: 'Urgent dialysis (days) or ongoing dialysis (weeks+).', leading: { device: 'hd-temp', why: 'ACR: non-tunnelled or tunnelled dialysis catheter for ≤2 weeks; tunnelled for longer.' }, consider: ['Tunnelled catheter when therapy will continue', 'Fistula or graft planning (the preferred long-term access)'], avoid: 'PICC and subclavian lines.', escalate: 'Nephrology from the start.', sources: ['acr', 'kdoqi', 'cdc'] },
  { id: 'shock', title: 'Shock needing vasopressors', situation: 'Hypotension despite initial resuscitation.', leading: { device: 'piv', why: 'Surviving Sepsis 2026: start vasopressors peripherally rather than delaying until central access is secured.' }, consider: ['Proximal, well-functioning peripheral vein under local protocol with frequent site checks', 'CVC and arterial line once safe to place', 'IO if no vein'], avoid: 'Delaying the drug while waiting for a central line, or leaving a peripheral vasopressor unwatched.', escalate: 'Any pain, blanching or swelling: stop using that site, start the extravasation protocol and move the infusion.', sources: ['ssc', 'cdc'] },
  { id: 'ckd', title: 'Advanced CKD needing IV therapy', situation: 'Stage 3b–5 CKD or dialysis, needing a course of therapy.', leading: { device: 'tunneled', why: 'ACR: tunnelled catheter usually appropriate; PICC and arm port usually not; chest port by the jugular may be appropriate.' }, consider: ['Hand-vein PIV for short therapy', 'Small-bore tunnelled jugular catheter', 'Oral therapy'], avoid: 'PICC or subclavian access without nephrology. MAGIC treats eGFR < 45 as a reason not to place a PICC.', escalate: 'Nephrology decides before the line is placed.', sources: ['acr', 'magic', 'kdoqi', 'cdc'] },
];

export const PRECAUTIONS: { title: string; detail: string; sources: SourceId[] }[] = [
  { title: 'Skin infection, burn or trauma at the site', detail: 'Choose another site. Do not puncture through infected or devitalised tissue.', sources: ['asra'] },
  { title: 'Thrombosed, stenosed or non-compressible vein', detail: 'Survey with ultrasound first and trace proximally. Previous central lines and pacemakers raise the chance of stenosis.', sources: ['shm'] },
  { title: 'Vein too small for the catheter', detail: 'Measure without compressing. A catheter-to-vein diameter ratio of 45 % or less is a commonly cited ceiling for PICCs; the ASRA article calls one third ideal.', sources: ['asra', 'ins'] },
  { title: 'Nearby artery, nerve or pleura', detail: 'Change level or vein if the path crosses one.', sources: ['shm'] },
  { title: 'AV fistula or graft in that limb', detail: 'Do not use the limb for catheters or blood pressure without nephrology or vascular surgery agreement.', sources: ['kdoqi'] },
  { title: 'Advanced kidney disease', detail: 'Preserve veins. Ask nephrology before a PICC or subclavian catheter. Thresholds come from specific guidelines (MAGIC: eGFR < 45), not from a universal law.', sources: ['magic', 'kdoqi', 'cdc'] },
  { title: 'Axillary node dissection or lymphoedema', detail: 'Individualise with the person and their surgeon or oncologist. The ASRA article lists complete dissection as a relative contraindication; it is not an absolute rule for every arm.', sources: ['asra'] },
  { title: 'Suspected bacteraemia', detail: 'Defer elective long-term devices and consult; never delay emergency access.', sources: ['asra', 'idsa'] },
  { title: 'Bleeding risk or anticoagulation', detail: 'Weigh site, compressibility, operator and urgency. Compressible sites are safer. No single platelet or INR number fits every procedure.', sources: ['shm'] },
  { title: 'Allergy', detail: 'Check chlorhexidine, adhesive, latex and catheter material or coating allergies; use the approved alternative.', sources: ['cdc'] },
  { title: 'Obstructed or abnormal anatomy', detail: 'Known central vein occlusion, masses, or devices may need imaging-guided placement by interventional radiology.', sources: ['acr'] },
];

export type Rating = 'U' | 'M' | 'N';
export const RATING_LABEL: Record<Rating, string> = { U: 'Usually appropriate', M: 'May be appropriate', N: 'Usually not appropriate' };

export const ACR_VARIANTS: { id: number; title: string; ratings: [string, Rating][] }[] = [
  { id: 1, title: 'Acute illness: irritant drug, monitoring and frequent draws, ≤2 weeks', ratings: [['Non-tunnelled CVC', 'U'], ['PICC', 'U'], ['Midline', 'M'], ['Tunnelled CVC', 'M'], ['Arm port', 'N'], ['Chest port', 'N']] },
  { id: 2, title: 'Acute kidney failure needing kidney replacement, ≤2 weeks', ratings: [['Non-tunnelled dialysis catheter', 'U'], ['Tunnelled dialysis catheter', 'U'], ['Arm port', 'N'], ['Chest port', 'N'], ['PICC', 'N']] },
  { id: 3, title: 'Kidney failure needing kidney replacement, >2 weeks', ratings: [['Tunnelled dialysis catheter', 'U'], ['Non-tunnelled dialysis catheter', 'M'], ['Arm port', 'N'], ['Chest port', 'N'], ['PICC', 'N']] },
  { id: 4, title: 'Cancer: weekly chemotherapy, >2 weeks', ratings: [['Chest port', 'U'], ['Arm port', 'U'], ['PICC', 'M'], ['Tunnelled CVC', 'M'], ['Non-tunnelled CVC', 'N']] },
  { id: 5, title: 'Continuous or very frequent IV drugs (not nutrition), >2 weeks', ratings: [['PICC', 'U'], ['Tunnelled CVC', 'U'], ['Chest port', 'M'], ['Arm port', 'M'], ['Non-tunnelled CVC', 'N']] },
  { id: 6, title: 'Long-term parenteral nutrition plus another central indication', ratings: [['Double-lumen tunnelled CVC', 'U'], ['Double-lumen PICC', 'U'], ['Single-lumen PICC', 'M'], ['Single-lumen tunnelled CVC', 'M'], ['Chest port', 'M'], ['Arm port', 'N']] },
  { id: 7, title: 'CKD needing central infusions, >2 weeks', ratings: [['Single-lumen tunnelled CVC', 'U'], ['Double-lumen tunnelled CVC', 'U'], ['Chest port via jugular', 'M'], ['Chest port via subclavian', 'N'], ['Arm port', 'N'], ['PICC', 'N']] },
  { id: 8, title: 'Site, acute illness CVC ≤2 weeks', ratings: [['Internal jugular', 'U'], ['Subclavian', 'U'], ['Upper-extremity vein', 'U'], ['External jugular', 'M'], ['Femoral', 'M'], ['Inferior vena cava', 'N'], ['Hepatic vein', 'N']] },
  { id: 9, title: 'Site, CKD or kidney failure needing a CVC', ratings: [['Internal jugular', 'U'], ['External jugular', 'M'], ['Femoral', 'M'], ['Inferior vena cava', 'M'], ['Subclavian', 'M'], ['Upper-extremity vein', 'N'], ['Hepatic vein', 'N']] },
];

/** Idealised Poiseuille conductance, r⁴ / L. Internal diameters are round illustrative numbers. */
export const FLOW_EXAMPLES: { id: string; label: string; id_mm: number; length_mm: number }[] = [
  { id: 'piv14', label: 'Short 14 G PIV', id_mm: 1.6, length_mm: 45 },
  { id: 'piv18', label: 'Short 18 G PIV', id_mm: 0.95, length_mm: 32 },
  { id: 'piv20', label: 'Short 20 G PIV', id_mm: 0.75, length_mm: 32 },
  { id: 'long18', label: 'Long 18 G peripheral', id_mm: 0.95, length_mm: 80 },
  { id: 'cvc16', label: '16 G lumen of a CVC', id_mm: 1.2, length_mm: 200 },
  { id: 'picc', label: 'One lumen of a double-lumen 5 Fr PICC', id_mm: 0.7, length_mm: 450 },
  { id: 'intro', label: 'Large-bore introducer sheath', id_mm: 2.8, length_mm: 110 },
];

export const REFERENCE_FLOW = FLOW_EXAMPLES[1];

/** Conductance relative to the short 18 G catheter: (r/r₀)⁴ × (L₀/L). */
export function relativeFlow(id_mm: number, length_mm: number): number {
  return (id_mm / REFERENCE_FLOW.id_mm) ** 4 * (REFERENCE_FLOW.length_mm / length_mm);
}

/** 1 French = 1/3 mm of outer diameter. */
export const frenchToMm = (fr: number) => fr / 3;

/** Catheter outer diameter as a share of vein inner diameter (diameters, not areas). */
export function catheterVeinRatio(french: number, vein_mm: number): number {
  return frenchToMm(french) / vein_mm;
}

export const RATIO_CEILING = 0.45;

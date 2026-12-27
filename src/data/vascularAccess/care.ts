/** Care and maintenance. Frequencies are source-named examples; local policy and device instructions govern. */
import type { SourceId } from './sources';

export type CheckItem = { text: string; sources: SourceId[] };

export const EVERY_ACCESS: CheckItem[] = [
  { text: 'Hand hygiene before and after touching the site, dressing, hub or line.', sources: ['cdc', 'who24'] },
  { text: 'Aseptic non-touch technique; only trained, competent staff insert, access and remove.', sources: ['cdc', 'who26'] },
  { text: 'Disinfect the hub or needle-free connector with friction and let it dry for the time on the product label. There is no single number of seconds for every product.', sources: ['cdc', 'ins'] },
  { text: 'Keep the system closed: approved connectors, caps and clamps. No air in the line.', sources: ['who26', 'asra'] },
  { text: 'Ask every day whether the line is still needed; remove it when it is not.', sources: ['cdc', 'who26'] },
  { text: 'Inspect and feel the site at least daily; look along the vein, tunnel or pocket.', sources: ['who24', 'who26'] },
  { text: 'Check dressing and securement; replace a damp, loose or soiled dressing at once.', sources: ['cdc'] },
  { text: 'Label each lumen and line, trace it to the patient and check infusion compatibility.', sources: ['ins'] },
  { text: 'Flush to check patency before use; stop if there is resistance or pain. Never force.', sources: ['ins', 'asra'] },
  { text: 'Document the findings and anything done.', sources: ['ins'] },
];

export type CarePlan = {
  id: string;
  label: string;
  items: CheckItem[];
  dressing: string;
  flush: string;
  replace: string;
  patient: string[];
};

const WARN = ['Fever or shivers, especially after a flush', 'Pain, redness, swelling, leaking or pus at the site', 'Swelling or ache of the arm, shoulder, neck or face', 'A damaged, leaking or moved catheter', 'Call emergency services for sudden breathlessness, chest pain, collapse or new weakness or confusion'];

export const CARE_PLANS: CarePlan[] = [
  {
    id: 'piv', label: 'Peripheral IV (short or long)',
    items: [
      { text: 'Ask about pain or burning; compare the limb with the other side.', sources: ['who24'] },
      { text: 'Remove for phlebitis, infiltration, infection or failure.', sources: ['cdc'] },
      { text: 'Replace a line placed without reliable asepsis as soon as possible.', sources: ['who24'] },
      { text: 'Avoid tight tape around the limb and keep the site visible where possible.', sources: ['ins'] },
    ],
    dressing: 'Sterile dressing; change when damp, loose or soiled. WHO accepts occlusive or non-occlusive dressings for PIVs.',
    flush: 'Flush with compatible sterile fluid after each drug (WHO). For locking, WHO suggests saline over heparinised saline.',
    replace: 'CDC: not more often than every 72–96 h in adults. WHO 2024: scheduled or clinically indicated. Never a reason to keep a failing line.',
    patient: ['Tell us if it hurts, burns or swells', 'Keep it dry', ...WARN.slice(1, 3)],
  },
  {
    id: 'midline', label: 'Midline',
    items: [
      { text: 'Confirm it is a midline: no central-only or vesicant infusions.', sources: ['ins'] },
      { text: 'Watch for arm, axilla or neck swelling: thrombosis hides in deep veins.', sources: ['ins', 'midlineCohort'] },
      { text: 'Record external length; do not advance a catheter that has slid out.', sources: ['ins'] },
    ],
    dressing: 'Sterile transparent or gauze dressing with securement; change on local schedule and when compromised.',
    flush: 'Flush after use; lock with saline or per the manufacturer and policy. Heparin is not universal.',
    replace: 'CDC: replace only for a specific indication.',
    patient: ['Protect it when showering; do not submerge it', 'No blood pressure cuff or needles in that arm', ...WARN],
  },
  {
    id: 'picc', label: 'PICC',
    items: [
      { text: 'Confirm tip position was verified and documented before first use.', sources: ['asra', 'ins'] },
      { text: 'Compare external length with the insertion record; a change means check the tip.', sources: ['asra'] },
      { text: 'Compare arm circumference with baseline (the ASRA article records it 10 cm above the elbow crease).', sources: ['asra'] },
      { text: 'Use a sutureless securement device or approved securement.', sources: ['cdc', 'asra'] },
      { text: 'No blood pressure cuff over the catheter.', sources: ['ins'] },
    ],
    dressing: 'Sterile transparent dressing at least weekly or gauze every 2 days is the CDC short-term CVC schedule; sooner if damp, loose or soiled. WHO suggests an occlusive dressing for PICCs.',
    flush: 'Flush after each use; 10 mL-diameter syringe to assess patency. WHO suggests saline locks; the ASRA article describes heparinised saline 10 units/mL. Follow the device instructions and local policy.',
    replace: 'Do not replace on a calendar (CDC, WHO). Remove when no longer needed or for a specific complication.',
    patient: ['Do not let anyone cut near the catheter', 'Cover to shower; no swimming', 'Avoid heavy repetitive work with that arm per your team', ...WARN],
  },
  {
    id: 'cvc', label: 'Non-tunnelled CVC',
    items: [
      { text: 'Maximal sterile barrier at insertion (cap, mask, sterile gown, gloves, full drape).', sources: ['cdc', 'who26'] },
      { text: 'Chlorhexidine-alcohol skin antisepsis (CDC: >0.5 %), or the approved alternative if contraindicated.', sources: ['cdc', 'who26'] },
      { text: 'Chlorhexidine dressing labelled to reduce infection for adult short-term CVCs.', sources: ['cdc', 'who26'] },
      { text: 'Keep clamps closed when a lumen is open to air; position supine or head-down for removal and apply an occlusive dressing.', sources: ['airEmbolism'] },
      { text: 'Daily chlorhexidine body wash in critical care where appropriate.', sources: ['cdc', 'who26'] },
    ],
    dressing: 'CDC short-term CVC: gauze every 2 days, transparent at least every 7 days, earlier if damp, loose or soiled. WHO 2026 suggests intervals of 3 days or more if a schedule is used.',
    flush: 'Flush each lumen after use. WHO 2026 suggests saline over heparinised saline for lock-off; some devices or units specify otherwise.',
    replace: 'Do not replace routinely. Do not remove on fever alone. Replace emergency insertions within 48 h (CDC).',
    patient: ['Do not touch the dressing or connectors', 'Tell staff at once about pain, breathlessness or a loose line'],
  },
  {
    id: 'tunneled', label: 'Tunnelled (Hickman / Broviac)',
    items: [
      { text: 'Until the cuff heals, protect against any tug; check that the cuff is not visible at the exit.', sources: ['mskTunneled'] },
      { text: 'Inspect exit site AND tunnel: tenderness or redness tracking along it is urgent.', sources: ['idsa'] },
      { text: 'Keep lumens clamped when not in use; use the clamp sleeve if the catheter has one.', sources: ['mskTunneled'] },
      { text: 'Carry a spare clamp and dressing; a leak means clamp between the leak and the body.', sources: ['mskTunneled'] },
    ],
    dressing: 'While healing: sterile dressing, transparent changed no more than weekly unless soiled (CDC). After healing CDC makes no recommendation; MSK keeps a dressing on all the time. Follow your unit.',
    flush: 'Schedule, solution and volume are set by the device and the service. Never invent a heparin dose.',
    replace: 'Stays for months or years; removed when no longer needed or for complications.',
    patient: ['Never use scissors near it', 'No swimming or soaking', 'The cuff is an anchor, not a guarantee against infection', ...WARN],
  },
  {
    id: 'port', label: 'Implanted port',
    items: [
      { text: 'Access only with a non-coring (Huber) needle of the right length, by trained staff, with full asepsis.', sources: ['mskPort', 'ins'] },
      { text: 'Confirm blood return and a free flush before any vesicant.', sources: ['ins'] },
      { text: 'Power injection only when the port AND needle are rated; check the implant card.', sources: ['mskPort'] },
      { text: 'Secure the needle and recheck it during infusions: dislodgement causes extravasation.', sources: ['ins'] },
    ],
    dressing: 'Sterile dressing while accessed or healing. A healed, de-accessed port needs no routine dressing.',
    flush: 'Flush and lock after use and at the maintenance interval of the device and facility (MSK example: at least every 12 weeks when unused). Heparin lock is facility-specific.',
    replace: 'No routine replacement. Change the access needle on policy (commonly weekly during continuous access).',
    patient: ['Keep your implant card', 'Bathing and swimming are usually fine once healed and not accessed', ...WARN],
  },
  {
    id: 'hd', label: 'Dialysis catheter',
    items: [
      { text: 'Reserved for dialysis staff; no routine drugs or draws.', sources: ['kdoqi'] },
      { text: 'Aspirate and discard the lock as the protocol says before use. Do not flush a concentrated lock into the patient.', sources: ['kdoqi'] },
      { text: 'Lock type and the exact volume printed on EACH lumen, per dialysis protocol.', sources: ['kdoqi'] },
      { text: 'Mask staff and patient when the hubs are open.', sources: ['cdc'] },
      { text: 'Exit-site antimicrobial ointment only if compatible with the catheter material.', sources: ['cdc'] },
    ],
    dressing: 'At each dialysis session by dialysis policy.',
    flush: 'Saline flush then protocol lock (heparin, citrate or antimicrobial). Device- and unit-specific.',
    replace: 'Non-tunnelled: as short as possible. Tunnelled: reviewed against the access plan; do not replace routinely.',
    patient: ['Keep it dry and covered', 'Only the dialysis team opens it', ...WARN],
  },
  {
    id: 'art', label: 'Arterial line',
    items: [
      { text: 'Label “ARTERIAL” at the site and hub; never inject medicines.', sources: ['ins'] },
      { text: 'Check the hand or foot: colour, warmth, capillary refill, sensation.', sources: ['ins'] },
      { text: 'Keep connections visible and tight; level and zero the transducer.', sources: ['ins'] },
      { text: 'Pressurised flush bag per unit protocol.', sources: ['cdc'] },
    ],
    dressing: 'Sterile dressing; change when compromised and on unit schedule.',
    flush: 'Continuous pressurised flush; solution per unit policy.',
    replace: 'Do not replace routinely; remove when monitoring ends and apply firm pressure.',
    patient: ['Tell staff about a cold, numb or painful hand or foot'],
  },
  {
    id: 'io', label: 'Intraosseous',
    items: [
      { text: 'Check the limb and calf or shoulder often for swelling or tightness.', sources: ['ins'] },
      { text: 'Secure and protect from movement; keep the arm adducted for humeral IO.', sources: ['ins'] },
      { text: 'Record insertion time; plan replacement access immediately.', sources: ['ins'] },
    ],
    dressing: 'Device stabiliser and sterile cover.',
    flush: 'Flush firmly per device instructions before infusing; pressure bag for flow.',
    replace: 'Remove within the labelled limit (commonly 24 h).',
    patient: ['Report increasing pain or tightness'],
  },
];

export const CARE_FOR_DEVICE: Record<string, string> = { piv: 'piv', extended: 'piv', midline: 'midline', picc: 'picc', cvc: 'cvc', tunneled: 'tunneled', port: 'port', armport: 'port', 'hd-temp': 'hd', 'hd-tunneled': 'hd', 'art-radial': 'art', io: 'io' };

export const FLUSH_FACTS: { title: string; text: string; sources: SourceId[] }[] = [
  { title: 'Flush ≠ lock', text: 'A flush pushes residue out and checks patency. A lock is the solution left inside the lumen until next use.', sources: ['ins'] },
  { title: 'Saline or heparin?', text: 'Flush with compatible sterile saline unless the product needs otherwise. WHO 2024 (PIV, PICC) and 2026 (CVC) suggest saline over heparinised saline to lock, on very low-certainty evidence. Heparin locks remain conditional on manufacturer, device and local policy. There is no universal volume or schedule.', sources: ['who24', 'who26', 'ins'] },
  { title: 'Technique', text: 'Push-pause and positive-pressure finishes apply only where the device, connector type and policy call for them. Small syringes can generate high pressure.', sources: ['asra', 'ins'] },
  { title: 'Sampling and breaks', text: 'Stop infusions, discard or reinfuse waste, and draw only as local policy allows; each break in the system adds contamination risk.', sources: ['asra', 'ins'] },
  { title: 'Tubing and connectors', text: 'Change by device, infusate and policy. WHO 2026 suggests 7-day sets for plain fluids; blood, lipid emulsions and propofol need much shorter intervals.', sources: ['who26', 'cdc'] },
  { title: 'No routine prophylaxis', text: 'Do not give systemic antibiotics or anticoagulants just to protect a catheter unless there is a separate indication.', sources: ['cdc'] },
];

export const DOCUMENT_FIELDS = ['Device type, maker, size, number of lumens', 'Site, side and vein; date, time and operator', 'Trimmed and external length (PICC, midline)', 'Tip location and the method that confirmed it', 'Power-injection rating and implant details', 'Daily: site appearance, function, dressing date, ongoing need', 'Complications and removal: catheter length and integrity'];

export const IDENTIFY_STEPS = ['Look where it enters the skin: hand or forearm, upper arm, neck, below clavicle, chest wall, groin.', 'Look at what is outside: one short hub, long catheter with wings, several clamped legs, tunnelled tubes, red and blue limbs, pressure tubing, or nothing at all (port).', 'Read the hub, dressing label, wristband or implant card and the insertion note.', 'Not sure whether the tip is central? Do not guess: check the record or image before a central-only infusion.'];

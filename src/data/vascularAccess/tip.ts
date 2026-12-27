/**
 * PICC navigation: the correct course and the common wrong turns, built on the reference veins.
 * The bedside findings are teaching patterns; none of them on its own proves where a tip is.
 */
import { cumulative, pointAt, smooth, type Vec3 } from '@/lib/atlas3d/geometry';
import { CAJ, MID_RA, fractionAtY, part, piccVeins, vessel } from './routes';

export type SalineFlash = 'prompt' | 'delayed' | 'absent';

export type TipScenario = {
  id: string;
  label: string;
  kind: 'correct' | 'malposition' | 'hazard';
  path: () => Vec3[];
  /** a second, separate object such as a retained wire */
  extra?: () => Vec3[];
  where: string;
  neck: string;
  wireInNeck: boolean;
  flash: SalineFlash;
  flashNote: string;
  ecg: string;
  film: string;
  clues: string;
  action: string;
};

const arm = () => [...part('basilic-v.r', fractionAtY('basilic-v.r', 1.17), 1), ...part('axillary-v.r', 0, 1)];
const toSubclavian = () => [...arm(), ...part('subclavian-v.r', 0, 1)];

const trim = (path: Vec3[], share: number) => {
  const L = cumulative(path), total = L[L.length - 1];
  const n = 90;
  return Array.from({ length: n + 1 }, (_, i) => pointAt(path, L, (i / n) * total * share));
};

export const TIP_SCENARIOS: TipScenario[] = [
  {
    id: 'correct', label: 'Expected course', kind: 'correct', path: piccVeins,
    where: 'Lower superior vena cava at the cavoatrial junction.',
    neck: 'Wire seen passing the subclavian into the brachiocephalic vein; the ipsilateral internal jugular stays empty.', wireInNeck: false,
    flash: 'prompt', flashNote: 'A prompt right-atrial swirl supports a nearby tip. Cut-off times differ between protocols and the sign cannot exclude every malposition.',
    ecg: 'With intracavitary ECG the P wave grows toward the junction and typically turns biphasic just inside the atrium (needs a readable P wave).',
    film: 'Tip projects over the lower SVC / cavoatrial junction, without loops.',
    clues: 'Free aspiration and flush, no pain or ectopy.',
    action: 'Confirm with the institution-approved method, document tip position and external length, then release the line for use.',
  },
  {
    id: 'proximal', label: 'Too proximal', kind: 'malposition', path: () => trim(piccVeins(), 0.82),
    where: 'Brachiocephalic vein or high SVC.',
    neck: 'Neck view is empty, which does not show the tip is deep enough.', wireInNeck: false,
    flash: 'delayed', flashNote: 'The swirl may be late or weak; it can also look near-normal.',
    ecg: 'P wave stays close to baseline size.',
    film: 'Tip above the lower third of the SVC.',
    clues: 'May work at first, then occlude or thrombose; higher risk with irritant infusions.',
    action: 'Do not treat as central until the operator decides. Advancement after the sterile field is broken needs an exchange or replacement, not pushing the external catheter in.',
  },
  {
    id: 'deep', label: 'Too deep (atrium)', kind: 'malposition', path: () => [...piccVeins(), ...smooth([CAJ, MID_RA, [MID_RA[0] + 0.012, MID_RA[1] - 0.016, MID_RA[2] + 0.012]], 10)],
    where: 'Deep in the right atrium, toward the tricuspid valve.',
    neck: 'Neck view is empty.', wireInNeck: false,
    flash: 'prompt', flashNote: 'The swirl is immediate, so a prompt swirl does NOT show the tip is not too deep. Direct echo view may show the catheter.',
    ecg: 'Biphasic then negative P wave; ectopic beats possible.',
    film: 'Tip well below the cavoatrial junction.',
    clues: 'Palpitations, atrial or ventricular ectopy; rare perforation or tamponade.',
    action: 'Withdraw under the approved tip method. New hypotension or distended neck veins: immediate echo for tamponade.',
  },
  {
    id: 'ij', label: 'Up the ipsilateral neck', kind: 'malposition', path: () => [...toSubclavian(), ...part('ijv.r', 1, fractionAtY('ijv.r', 1.52))],
    where: 'Turned cephalad into the right internal jugular vein.',
    neck: 'Wire or catheter echo inside the right internal jugular.', wireInNeck: true,
    flash: 'delayed', flashNote: 'Swirl delayed or absent; flushing may be seen in the neck vein.',
    ecg: 'No P-wave rise while advancing.',
    film: 'Catheter passes upward in the neck.',
    clues: 'Gurgling or rushing sound in the ear on flushing, neck or ear discomfort.',
    action: 'Pull back to the subclavian and re-advance with the neck scanned; never infuse central-only therapy while it is there.',
  },
  {
    id: 'contralateral', label: 'Across to the other side', kind: 'malposition',
    path: () => [...toSubclavian(), ...part('bcv.r', 0, 0.75), ...part('bcv.l', 0.85, 0), ...part('subclavian-v.l', 1, 0.35)],
    where: 'Into the left brachiocephalic and subclavian veins.',
    neck: 'Right neck is empty; the wire may be seen at the LEFT supraclavicular fossa.', wireInNeck: false,
    flash: 'absent', flashNote: 'No prompt swirl.',
    ecg: 'No P-wave rise.',
    film: 'Catheter crosses the midline toward the opposite arm.',
    clues: 'Discomfort or paraesthesia on the opposite side, poor sampling.',
    action: 'Scan both sides, withdraw and reposition, or ask interventional radiology.',
  },
  {
    id: 'coil', label: 'Coiled in the axilla', kind: 'malposition',
    path: () => {
      const a = arm(), end = a[a.length - 1];
      const loop = smooth([end, [end[0] - 0.02, end[1] - 0.006, end[2] + 0.012], [end[0] - 0.03, end[1] - 0.032, end[2] + 0.004], [end[0] - 0.008, end[1] - 0.038, end[2] - 0.008], [end[0] + 0.002, end[1] - 0.016, end[2]]], 8);
      return [...a, ...loop];
    },
    where: 'Curled back in the axillary or subclavian vein.',
    neck: 'Neck view is empty; the loop may be visible in the axilla or below the clavicle.', wireInNeck: false,
    flash: 'absent', flashNote: 'No prompt swirl.',
    ecg: 'No P-wave rise.',
    film: 'Loop near the shoulder.',
    clues: 'Resistance to advancement; length advanced exceeds where the tip appears.',
    action: 'Never force. Withdraw the loop under ultrasound and re-advance, or convert to image-guided placement.',
  },
  {
    id: 'kink', label: 'Kinked at the clavicle', kind: 'malposition',
    path: () => {
      const base = toSubclavian(), p = vessel('subclavian-v.r'), m = p[Math.floor(p.length * 0.55)];
      const before = base.filter((q) => q[0] <= m[0]);
      return [...before, m, [m[0] + 0.004, m[1] - 0.022, m[2] + 0.004], [m[0] + 0.016, m[1] - 0.004, m[2] + 0.006], ...part('subclavian-v.r', 0.75, 1), ...part('bcv.r', 0, 1)];
    },
    where: 'Folded near the clavicle and first rib.',
    neck: 'The fold can be hidden in the clavicle’s shadow.', wireInNeck: false,
    flash: 'delayed', flashNote: 'Variable.',
    ecg: 'Unreliable.',
    film: 'Sharp angulation on the radiograph.',
    clues: 'Positional occlusion that changes with the arm or shoulder.',
    action: 'Stop forcing flushes; image and reposition. A fixed kink or pinch needs replacement.',
  },
  {
    id: 'extravascular', label: 'Outside the vein', kind: 'hazard',
    path: () => {
      const a = arm(), end = a[a.length - 1];
      return [...a, ...smooth([end, [end[0] + 0.012, end[1] - 0.002, end[2] + 0.028], [end[0] + 0.038, end[1] - 0.022, end[2] + 0.04]], 10)];
    },
    where: 'Through the vein wall into soft tissue.',
    neck: 'No wire in the expected vein; fluid may collect around the path.', wireInNeck: false,
    flash: 'absent', flashNote: 'No swirl; flushing causes swelling or pain.',
    ecg: 'No P-wave rise.',
    film: 'Course leaves the expected venous line.',
    clues: 'No blood return, resistance, swelling, chest or shoulder pain.',
    action: 'Stop. Do not flush or infuse. Assess for haematoma and haemothorax; senior and imaging help before removal.',
  },
  {
    id: 'arterial', label: 'In an artery', kind: 'hazard',
    path: () => [...part('brachial-a.r', 0.45, 0), ...part('axillary-a.r', 1, 0), ...part('subclavian-a.r', 1, 0), ...part('brachiocephalic-trunk', 1, 0), ...part('arch', 0.3, 0.55)],
    where: 'Brachial → axillary → subclavian artery toward the aortic arch.',
    neck: 'Catheter lies in a pulsatile, non-compressible vessel.', wireInNeck: false,
    flash: 'absent', flashNote: 'Right atrium stays quiet; agitated saline must never be injected if arterial placement is suspected.',
    ecg: 'Not applicable.',
    film: 'Course follows the aortic arch, left of where the SVC should be.',
    clues: 'Pulsatile or bright blood, high pressure in the tubing, arterial waveform, hand ischaemia.',
    action: 'Do not use. Transduce or send a gas to prove it. A large catheter or dilator in an artery should not simply be pulled: call vascular surgery or interventional radiology.',
  },
  {
    id: 'retained-wire', label: 'Retained guidewire', kind: 'hazard', path: piccVeins,
    extra: () => [...piccVeins().slice(-50), ...part('ivc-thoracic', 1, 0), ...part('ivc', 1, 0.4)],
    where: 'Catheter in place but the wire was left behind in the venous system.',
    neck: 'A bright line may be visible in central veins or right atrium.', wireInNeck: false,
    flash: 'prompt', flashNote: 'A normal swirl does not rule it out.',
    ecg: 'Ectopy possible.',
    film: 'A second thin radio-opaque line, sometimes extending into the IVC.',
    clues: 'Wire not accounted for at the end of the procedure.',
    action: 'This is a never event: keep the patient still, obtain imaging and arrange urgent interventional retrieval. Prevent it by holding the wire at all times and counting it out.',
  },
];

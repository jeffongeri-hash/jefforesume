/** What each drug class or device does to an existing clot, for the mechanism animation. */
export type Therapy = 'none' | 'lytic' | 'anticoagulant' | 'antiplatelet' | 'thrombectomy';
export type ClotKind = 'embolus' | 'plaque';

/** `progress` 0…1 of the animation. `clot` is the remaining clot and `flow` the flow past it (0…1). */
export function clotState(therapy: Therapy, progress: number) {
  const p = Math.max(0, Math.min(1, progress));
  if (therapy === 'lytic') { const clot = 1 - Math.max(0, (p - 0.2) / 0.8); return { clot, flow: 1 - clot, growth: 0 }; }
  if (therapy === 'thrombectomy') { const out = p > 0.75; return { clot: out ? 0 : 1, flow: out ? 1 : p > 0.35 ? 0.4 : 0, growth: 0 }; }
  // antithrombotics leave the existing clot; without them it can propagate
  return { clot: 1, flow: 0, growth: therapy === 'none' ? p : 0 };
}

export const THERAPIES: { id: Therapy; name: string; how: string }[] = [
  { id: 'none', name: 'No treatment', how: 'Thrombin keeps converting fibrinogen to fibrin and platelets keep joining, so the clot can extend. The body’s own lysis is slow and unpredictable.' },
  { id: 'lytic', name: 'Thrombolytic (TNK / alteplase)', how: 'Binds fibrin and converts the plasminogen held there into plasmin, which cuts the fibrin mesh apart. Flow can return. The same action causes the bleeding risk. Platelet-rich and large clots resist lysis.' },
  { id: 'anticoagulant', name: 'Anticoagulant (heparin)', how: 'Heparin boosts antithrombin, which inhibits thrombin and factor Xa: it stops propagation but does NOT dissolve the clot. Routine urgent full-dose heparin is not reperfusion treatment for ischaemic stroke. It has selected specialist uses (for example cerebral venous thrombosis); prophylactic dosing for leg-clot prevention is a separate thing.' },
  { id: 'antiplatelet', name: 'Antiplatelet (aspirin, clopidogrel)', how: 'Stops more platelets sticking. Prevention of the next event, not rescue reperfusion of this one.' },
  { id: 'thrombectomy', name: 'Thrombectomy (mechanical)', how: 'A catheter passes to the occlusion; a stent retriever engages the clot and pulls it out, often with aspiration. For selected large-vessel occlusions.' },
];

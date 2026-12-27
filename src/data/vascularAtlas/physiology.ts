/** Qualitative vessel physiology. Dimensions are typical textbook orders of magnitude (OpenStax A&P 2e §20.1). */
export type VesselType = {
  id: 'elastic' | 'muscular' | 'arteriole' | 'capillary' | 'venule' | 'vein';
  name: string; typical: string;
  /** display radii (scene units; NOT to scale between types) */
  lumen: number; intima: number; media: number; adventitia: number;
  elastin: 'abundant' | 'laminae' | 'little' | 'none';
  intimaText: string; mediaText: string; adventitiaText: string;
  pressure: string; pulsatility: string; compliance: string; role: string; valves: boolean;
};

export const VESSEL_TYPES: VesselType[] = [
  { id: 'elastic', name: 'Elastic artery', typical: 'Largest arteries (aorta and its main branches), diameter above about 10 mm', lumen: 0.62, intima: 0.05, media: 0.24, adventitia: 0.1, elastin: 'abundant',
    intimaText: 'Endothelium with an internal elastic membrane.', mediaText: 'Many elastic lamellae with smooth muscle.', adventitiaText: 'Collagen and elastin with vasa vasorum.',
    pressure: 'High', pulsatility: 'High', compliance: 'Stretches in systole, recoils in diastole', role: 'Pressure reservoir: passive elastic recoil keeps blood moving in diastole. Recoil is not smooth-muscle contraction.', valves: false },
  { id: 'muscular', name: 'Muscular artery', typical: 'Distributing arteries, about 0.1–10 mm', lumen: 0.36, intima: 0.045, media: 0.22, adventitia: 0.11, elastin: 'laminae',
    intimaText: 'Endothelium; prominent internal elastic lamina.', mediaText: 'Thick layers of smooth muscle.', adventitiaText: 'Collagen; external elastic lamina at its inner edge.',
    pressure: 'High', pulsatility: 'High', compliance: 'Lower than elastic arteries', role: 'Distributes flow to organs by adjusting calibre.', valves: false },
  { id: 'arteriole', name: 'Arteriole', typical: 'Lumen about 30 µm or less', lumen: 0.14, intima: 0.035, media: 0.13, adventitia: 0.045, elastin: 'little',
    intimaText: 'Endothelium.', mediaText: 'One or two layers of smooth muscle.', adventitiaText: 'Very thin.',
    pressure: 'Falls steeply across them', pulsatility: 'Damped', compliance: 'Low', role: 'Major variable resistance: small radius changes strongly alter local flow and arterial pressure.', valves: false },
  { id: 'capillary', name: 'Capillary', typical: 'Lumen about 5–10 µm', lumen: 0.11, intima: 0.025, media: 0, adventitia: 0, elastin: 'none',
    intimaText: 'A single endothelial layer on a basement membrane.', mediaText: 'No tunica media.', adventitiaText: 'No tunica externa.',
    pressure: 'Low and falling', pulsatility: 'Minimal', compliance: '—', role: 'Exchange: continuous, fenestrated or sinusoidal endothelium differs by organ.', valves: false },
  { id: 'venule', name: 'Venule', typical: 'About 8–100 µm', lumen: 0.22, intima: 0.025, media: 0.025, adventitia: 0.045, elastin: 'none',
    intimaText: 'Endothelium.', mediaText: 'Few muscle cells and elastic fibres.', adventitiaText: 'Thin connective tissue.',
    pressure: 'Low', pulsatility: 'Minimal', compliance: 'High', role: 'Collects capillary blood; postcapillary venules are a main site of leukocyte exit and inflammatory leak.', valves: false },
  { id: 'vein', name: 'Vein', typical: 'Medium and large veins, millimetres to centimetres', lumen: 0.6, intima: 0.03, media: 0.07, adventitia: 0.14, elastin: 'little',
    intimaText: 'Endothelium; folds form valves in many limb veins.', mediaText: 'Thin smooth muscle and collagen.', adventitiaText: 'Usually the thickest layer.',
    pressure: 'Low', pulsatility: 'Low (varies near the heart)', compliance: 'High', role: 'Capacitance: systemic veins hold roughly two thirds of blood volume. Sympathetic venoconstriction mobilises it.', valves: true },
];

/** Poiseuille (steady laminar flow, fixed length, viscosity and pressure difference): R ∝ 1/r⁴. */
export function poiseuille(radiusRatio: number) {
  const r = Math.max(0.01, radiusRatio);
  return { resistance: 1 / r ** 4, flow: r ** 4 };
}

export const CONTROLS: { group: string; direction: 'dilate' | 'constrict' | 'other'; text: string }[] = [
  { group: 'Local metabolic', direction: 'dilate', text: 'Rising CO₂, H⁺, K⁺, adenosine and low O₂ dilate systemic arterioles so flow follows demand (pulmonary arterioles do the opposite with low O₂).' },
  { group: 'Endothelial NO', direction: 'dilate', text: 'Shear stress and mediators release nitric oxide, relaxing smooth muscle.' },
  { group: 'Sympathetic α1', direction: 'constrict', text: 'Norepinephrine constricts arterioles in skin, gut and kidney, raising systemic resistance.' },
  { group: 'Adrenergic β2', direction: 'dilate', text: 'Epinephrine at β2 receptors dilates some beds, notably skeletal muscle and liver.' },
  { group: 'Myogenic autoregulation', direction: 'other', text: 'Arterioles constrict when stretched by higher pressure and relax when it falls, keeping brain and kidney flow relatively steady within a range.' },
  { group: 'Venoconstriction', direction: 'constrict', text: 'Sympathetic tone stiffens capacitance veins and increases venous return more than resistance.' },
  { group: 'Skeletal muscle pump', direction: 'other', text: 'Contracting calf muscles squeeze deep veins; valves keep the flow heading centrally.' },
  { group: 'Respiratory pump', direction: 'other', text: 'Inspiration lowers thoracic pressure and raises abdominal pressure, favouring return to the right atrium.' },
  { group: 'Venous valves', direction: 'other', text: 'Valves limit backflow. They do not pump blood themselves.' },
];

export const EXCHANGE_NOTES = [
  'Fluid movement follows hydrostatic and oncotic pressure gradients across the endothelium AND its glycocalyx.',
  'In most tissues there is net filtration along the whole capillary; the lymphatics return most of that fluid. The older picture of large-scale reabsorption at every venous end is not generally correct.',
  'Sustained reabsorption occurs in special beds such as intestinal mucosa and renal peritubular capillaries.',
  'Oedema follows higher capillary pressure, lower plasma protein, leaky endothelium or impaired lymph drainage.',
];

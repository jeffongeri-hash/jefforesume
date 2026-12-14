import type { RightHeartVariant } from '@/components/common-disease/HeartCutaway';

export const RV_VARIANTS: Record<RightHeartVariant, { label: string; short: string; edv: number; esv: number; edp: number; peak: number; mechanism: string; coupling: string }> = {
  reference: { label: 'Normal RV reference', short: 'Thin-walled crescent · low-pressure circuit', edv: 110, esv: 45, edp: 5, peak: 25, mechanism: 'The RV wraps around the LV and ejects into the low-resistance pulmonary artery. Right and left pumps share the septum and pericardial space.', coupling: 'RV contractile performance and pulmonary arterial afterload are matched in this illustrative reference; no coupling ratio is measured.' },
  pressure: { label: 'Pulmonary hypertension / pressure load', short: 'Free-wall hypertrophy · pressure-load septal shift', edv: 130, esv: 65, edp: 10, peak: 55, mechanism: 'Sustained pulmonary vascular afterload can produce RV free-wall hypertrophy and a higher, narrower RV pressure–volume loop. Dilation is not required in every example.', coupling: 'Increased pulmonary arterial load can outstrip RV adaptation. RV–PA coupling describes that balance; it is not inferred from pulmonary pressure alone.' },
  volume: { label: 'Volume load / tricuspid regurgitation', short: 'RA/RV dilation · volume-load interdependence', edv: 165, esv: 90, edp: 12, peak: 38, mechanism: 'Volume loading can enlarge RA and RV and shift the septum. Systolic tricuspid regurgitation returns flow toward the RA instead of contributing to forward PA flow.', coupling: 'Forward RV output reflects the interaction of preload, regurgitation, contractility and PA afterload; total RV ejection is not equivalent to effective forward flow.' },
  infarct: { label: 'RV infarction / ischemic example', short: 'Regional free-wall dysfunction · possible preload sensitivity', edv: 125, esv: 85, edp: 13, peak: 30, mechanism: 'RV free-wall ischemia can reduce shortening and forward output while raising venous pressure. LV function, rhythm, occlusion context and loading modify the presentation.', coupling: 'Low RV output may coexist with elevated right-sided filling pressure. Fluid responsiveness is individualized rather than assumed from the words preload dependent.' },
  left: { label: 'Left-heart failure contribution', short: 'Post-capillary load · systemic and pulmonary congestion', edv: 150, esv: 80, edp: 12, peak: 58, mechanism: 'Elevated left-sided filling pressure can transmit backward through pulmonary veins and increase RV afterload. Left and right failure commonly coexist.', coupling: 'Pulmonary pressure can reflect left-heart filling pressure as well as pulmonary vascular disease; pulmonary vasodilators are not generic RV-failure therapy.' },
};

export function rvMetrics(id: RightHeartVariant) {
  const p = RV_VARIANTS[id], sv = p.edv - p.esv;
  return { edv: p.edv, esv: p.esv, sv, ef: 100 * sv / p.edv };
}

export const RV_INTERVENTIONS = [
  { id: 'cause', name: 'Cause-specific treatment', target: 'rv pulmonaryArtery', text: 'Treat ischemia, PE, lung disease, left HF, valve disease or congenital shunt according to the actual mechanism. Oxygen and advanced support are context-specific.', caution: 'Pulmonary vasodilators are not interchangeable across pulmonary-hypertension groups and can be harmful outside an appropriate phenotype.' },
  { id: 'diuretic', name: 'Diuresis when congested', target: 'cavae rv', text: 'Reduce systemic venous volume and congestion when clinically overloaded, with trajectory, electrolytes, BP and kidney function monitored.', caution: 'Congestion and inadequate effective forward flow can coexist; excess removal may worsen preload and perfusion.' },
  { id: 'fluid', name: 'Individualized preload assessment', target: 'cavae rv', text: 'A cautious fluid challenge may be considered only when the complete clinical and hemodynamic context supports preload responsiveness.', caution: 'No blanket fluid bolus: an overdistended or pressure-overloaded RV can deteriorate with additional volume.' },
  { id: 'support', name: 'Vasopressor / inotrope escalation', target: 'rv pulmonaryArtery', text: 'Specialist-directed vasopressor support can maintain coronary/systemic perfusion; selected inotropy may support a failing RV while the cause is reversed.', caution: 'Agent choice depends on rhythm, afterload, BP and phenotype. This panel supplies no dose, universal drug ranking or numeric response prediction.' },
];

export const RV_SOURCES = [
  { name: 'AHA scientific statement: evaluation and management of right-sided heart failure', url: 'https://pubmed.ncbi.nlm.nih.gov/28515107/' },
  { name: 'ESC/ERS pulmonary hypertension guideline', url: 'https://academic.oup.com/eurheartj/article/43/38/3618/6673929' },
  { name: 'Right ventricular pressure–volume analysis and RV–PA coupling review', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6291993/' },
];

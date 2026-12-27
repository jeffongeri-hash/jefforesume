/**
 * "Why the window?" teaching model: how time, collaterals and reperfusion change what is left of
 * ischaemic tissue. Built on the same illustrative volumes as the perfusion lab. Curves are relative and
 * conceptual: no patient forecast, no neuronal loss rate, no time at which "all tissue dies".
 */
import { simulate, type Collateral } from './perfusion';
import type { PerfusionState } from './maps';

export const HOURS_MAX = 24;
/** The timeline gives early hours more room: this is deliberately not a linear clock. */
export const hoursFromProgress = (p: number) => Math.round(HOURS_MAX * Math.max(0, Math.min(1, p)) ** 2 * 10) / 10;
export const progressFromHours = (h: number) => Math.sqrt(Math.max(0, Math.min(HOURS_MAX, h)) / HOURS_MAX);

export type Progressor = 'slow' | 'fast';
export const PROGRESSORS: Record<Progressor, { name: string; collateral: Collateral; factors: [string, string][] }> = {
  slow: {
    name: 'Slow progressor', collateral: 'good',
    factors: [
      ['Collaterals', 'Strong leptomeningeal flow from the ACA and PCA fills the MCA branches backwards.'],
      ['Occlusion and location', 'More distal block, or one that spares the deep perforators, leaves routes around it.'],
      ['Residual flow', 'Some blood still passes, so oxygen delivery stays above the level where cells fail.'],
      ['Pressure and oxygen', 'Stable blood pressure and saturation support flow through pressure-dependent collaterals.'],
      ['Metabolic reserve', 'Normal temperature and glucose lower demand and secondary injury.'],
    ],
  },
  fast: {
    name: 'Fast progressor', collateral: 'poor',
    factors: [
      ['Collaterals', 'Poor or failing collateral vessels deliver little blood beyond the clot.'],
      ['Occlusion and location', 'Proximal block over the lenticulostriates: deep tissue has almost no alternative supply.'],
      ['Residual flow', 'Very low flow runs out of oxygen and glucose early.'],
      ['Pressure and oxygen', 'Hypotension, low cardiac output or hypoxaemia reduce what little arrives.'],
      ['Metabolic reserve', 'Fever and high or low glucose add demand or injury.'],
    ],
  },
};

export type Outcome = 'none' | 'early' | 'late' | 'noReflow';
/** Illustrative treatment moments for the comparison only; they are not thresholds. */
export const OUTCOMES: Record<Outcome, { name: string; openAt: number | null; reflow: boolean; summary: string }> = {
  none: { name: 'No reperfusion', openAt: null, reflow: false, summary: 'The artery stays blocked. The core spreads into the penumbra at a speed set mostly by the collaterals.' },
  early: { name: 'Early reperfusion', openAt: 1.5, reflow: true, summary: 'Artery and microcirculation reopen while much tissue is still alive: the smallest residual infarct in this model.' },
  late: { name: 'Late reperfusion', openAt: 7, reflow: true, summary: 'Flow returns after more tissue has infarcted. It can still save what remains, and reperfusing badly injured tissue can bleed or swell.' },
  noReflow: { name: 'Reopened, but no reflow', openAt: 1.5, reflow: false, summary: 'Recanalisation without full reperfusion: the big artery looks open but small vessels stay plugged or compressed, so part of the penumbra is still starved (“futile recanalisation”).' },
};

export type Frame = PerfusionState & { hours: number; open: boolean; salvageable: number };

export function frameAt(progressor: Progressor, outcome: Outcome, hours: number): Frame {
  const { collateral } = PROGRESSORS[progressor];
  const { openAt, reflow } = OUTCOMES[outcome];
  const sim = simulate(collateral, hours, reflow ? openAt : null);
  let { infarct, hypoperfused } = sim;
  const open = openAt !== null && hours >= openAt;
  if (open && !reflow) {
    // half of the tissue at risk never reperfuses, and infarct keeps growing into it
    const atOpening = simulate(collateral, openAt, null);
    const ceiling = atOpening.core + (atOpening.hypoperfused - atOpening.core) / 2;
    infarct = Math.round(Math.min(sim.infarct, ceiling));
    hypoperfused = Math.round(ceiling);
  }
  const salvageable = Math.max(0, hypoperfused - infarct);
  return { hours, open, core: infarct, infarct, hypoperfused, reperfused: open && reflow, salvageable };
}

/** Relative 0…1 values for the concept curves. Not measurements and not probabilities. */
export function curvesAt(progressor: Progressor, outcome: Outcome, hours: number) {
  const f = frameAt(progressor, outcome, hours);
  const scale = 240;
  const core = f.infarct / scale;
  // a more injured barrier bleeds more easily; reperfusing it adds stress
  const reperfusionStress = f.open && OUTCOMES[outcome].reflow ? 0.12 * core : 0;
  const bleeding = Math.min(1, 0.06 + 0.8 * core * (1 - Math.exp(-hours / 5)) + reperfusionStress);
  return { core, salvageable: f.salvageable / scale, bleeding: hours === 0 ? 0.04 : bleeding };
}

export type Balance = 'silent' | 'mixed' | 'injured';
/** Where the current deficit comes from, in words rather than a percentage. */
export function balance(f: Frame): Balance {
  const share = f.infarct / Math.max(1, f.infarct + f.salvageable);
  return share < 0.3 ? 'silent' : share < 0.7 ? 'mixed' : 'injured';
}

export const BALANCE_TEXT: Record<Balance, string> = {
  silent: 'Most of the affected tissue is electrically silent but still alive. The deficit can look severe while much of it is potentially reversible.',
  mixed: 'Part of the deficit comes from tissue already infarcted and part from tissue that could still recover. The bedside exam cannot separate the two.',
  injured: 'Most of the affected tissue in this model has infarcted. Less is left to rescue, although penumbra can persist for many hours in some patients.',
};

export const MCA_DEFICIT = {
  l: 'Left M1: right face and arm more than leg weakness and sensory loss, right visual field loss, gaze to the left, aphasia.',
  r: 'Right M1: left face and arm more than leg weakness and sensory loss, left visual field loss, gaze to the right, left neglect.',
};

export function functionalText(progressor: Progressor, outcome: Outcome, hours: number) {
  const f = frameAt(progressor, outcome, hours);
  if (f.reperfused) return 'Flow is back. Function from rescued tissue can return — sometimes within minutes, often over days — while function that depended on infarcted tissue may persist. Early improvement does not prove the artery will stay open.';
  if (f.open) return 'The artery is open but part of the tissue is still not being fed. Persisting deficit despite recanalisation: think no-reflow, re-occlusion, distal emboli, haemorrhage or swelling, and re-examine and re-image.';
  return `The deficit appears at onset because flow has failed, not only because cells have died. ${BALANCE_TEXT[balance(f)]}`;
}

export type StageId = 'normal' | 'penumbra' | 'energy' | 'excito' | 'cytotoxic' | 'death' | 'barrier';
export type Stage = { id: StageId; name: string; fate: 'Normal' | 'Potentially reversible' | 'Narrowing chance of rescue' | 'Permanent tissue loss'; body: string; sees: string };

/** A sequence of events, not a clock: neighbouring regions sit at different stages at the same moment. */
export const STAGES: Stage[] = [
  { id: 'normal', name: 'Normal neuron and capillary', fate: 'Normal', body: 'Oxygen and glucose keep ATP high. Na⁺/K⁺ pumps hold the membrane potential; astrocytes clear glutamate; tight junctions seal the blood–brain barrier.', sees: 'Normal function.' },
  { id: 'penumbra', name: 'Penumbra: silent but alive', fate: 'Potentially reversible', body: 'Flow is too low to run synapses but enough to keep pumps and membranes going. Extraction of oxygen is already high.', sees: 'A real neurological deficit from cells that are not dead.' },
  { id: 'energy', name: 'Energy failure', fate: 'Narrowing chance of rescue', body: 'ATP falls and Na⁺/K⁺ pumps slow or stop. Na⁺ accumulates inside, K⁺ leaks out and the membrane depolarises.', sees: 'Deficit continues; depolarisation waves stress neighbouring penumbra.' },
  { id: 'excito', name: 'Excitotoxicity', fate: 'Narrowing chance of rescue', body: 'Depolarised terminals release glutamate and uptake fails. NMDA and AMPA receptors admit Na⁺ and Ca²⁺; Ca²⁺ activates proteases, lipases and free-radical injury and overloads mitochondria.', sees: 'Injury spreads beyond the first region to fail.' },
  { id: 'cytotoxic', name: 'Cytotoxic oedema', fate: 'Narrowing chance of rescue', body: 'Water follows Na⁺ into neurons and astrocytes. Cells swell; water movement is restricted (bright DWI, low ADC). The barrier is still largely intact.', sees: 'DWI lesion; CT may still look nearly normal.' },
  { id: 'death', name: 'Cell death (infarct core)', fate: 'Permanent tissue loss', body: 'Membranes rupture (necrosis); some surrounding cells die later by programmed pathways. Dead neurons are not replaced.', sees: 'Lasting deficit if the tissue was eloquent; other networks may partly take over.' },
  { id: 'barrier', name: 'Barrier breakdown', fate: 'Permanent tissue loss', body: 'Inflammation and matrix metalloproteinases open tight junctions. Plasma leaks (vasogenic oedema, mass effect) and red cells can escape (haemorrhagic transformation), more likely with large injury, late reperfusion, high pressure or thrombolytics.', sees: 'Headache, vomiting, falling consciousness or new deficit: emergency CT.' },
];

export const REVERSIBILITY: [string, string][] = [
  ['Potentially reversible', 'Deficit caused by penumbra. It depends on flow returning — recanalisation of the artery AND reperfusion of the small vessels — before that tissue infarcts.'],
  ['Permanent tissue loss', 'Infarcted (necrotic) tissue. How disabling it is depends on where it is: a small internal capsule or speech-area infarct can matter more than a larger “quiet” one.'],
  ['Still changeable after infarction', 'Function is not fixed on day one: oedema and diaschisis settle, surviving networks reorganise (plasticity) and rehabilitation helps. No tool here predicts an individual’s recovery.'],
];

export const WHY_WINDOW: { point: string; source: 'emberson' | 'rocha' | 'hermes' | 'ais' }[] = [
  { point: '4.5 hours comes from randomised trials of benefit against bleeding in groups chosen mainly by time and plain CT. In pooled alteplase data the benefit was larger the earlier it was given, and haemorrhage risk did not vanish.', source: 'emberson' },
  { point: 'It is not the moment tissue dies. Infarct growth differs greatly between patients, mostly with collateral flow: some have little left at 2 hours, others have salvageable tissue many hours later.', source: 'rocha' },
  { point: 'It is never permission to wait. Earlier treatment helps within the window, for both thrombolysis and thrombectomy.', source: 'hermes' },
  { point: 'Imaging-selected pathways extend treatment for some patients. Eligible patients within 4.5 hours should not wait for CTA or CT perfusion before the bolus.', source: 'ais' },
];

export type WindowRow = { id: string; name: string; from: string; who: string; cor: string; kind: 'IVT' | 'EVT' | 'Label' };
export const WINDOWS: WindowRow[] = [
  { id: 'label', name: 'FDA label: tenecteplase or alteplase', from: 'within 3 h of symptom onset', who: 'Adults with acute ischaemic stroke.', cor: 'Licensed indication', kind: 'Label' },
  { id: 'ivt45', name: 'Standard IV thrombolysis', from: 'within 4.5 h of onset or last known well', who: 'Disabling deficit, no contraindication; non-contrast CT is enough to proceed.', cor: 'COR 1', kind: 'IVT' },
  { id: 'dwiflair', name: 'Unknown onset or wake-up, MRI-selected', from: 'within 4.5 h of symptom recognition', who: 'DWI lesion under one third of the MCA territory without marked FLAIR change.', cor: 'COR 2a', kind: 'IVT' },
  { id: 'perf9', name: 'Perfusion-selected', from: '4.5–9 h from last known well, or wake-up within 9 h of the midpoint of sleep', who: 'Salvageable penumbra on automated perfusion and NOT eligible for thrombectomy.', cor: 'COR 2a (corrected July 2026)', kind: 'IVT' },
  { id: 'lvo24', name: 'Late thrombolysis for large-vessel occlusion', from: '4.5–24 h', who: 'LVO with salvageable penumbra who cannot receive thrombectomy; decide with thrombolysis expertise. Not routine.', cor: 'COR 2b', kind: 'IVT' },
  { id: 'evt6', name: 'Thrombectomy, early', from: '0–6 h', who: 'ICA or M1 occlusion, NIHSS ≥6, prestroke mRS 0–1, ASPECTS 3–10. Other subgroups carry weaker classes.', cor: 'COR 1', kind: 'EVT' },
  { id: 'evt24', name: 'Thrombectomy, late', from: '6–24 h', who: 'ICA or M1, NIHSS ≥6, mRS 0–1: ASPECTS ≥6; or ASPECTS 3–5 in selected patients under 80 without significant mass effect.', cor: 'COR 1', kind: 'EVT' },
  { id: 'basilar', name: 'Thrombectomy, basilar', from: 'within 24 h', who: 'mRS 0–1, NIHSS ≥10, PC-ASPECTS ≥6.', cor: 'COR 1', kind: 'EVT' },
];

export type Clock = { id: string; name: string; steps: [string, string][]; note: string };
/** Onset, last known well, recognition and treatment start are different clocks. */
export const CLOCKS: Clock[] = [
  {
    id: 'witnessed', name: 'Onset witnessed',
    steps: [['Onset = last known well', 'Time windows start here.'], ['Recognition and call', 'Public and EMS delay.'], ['Arrival (door)', 'Glucose, exam, CT.'], ['Needle', 'Bolus: door-to-needle is the part the department controls.'], ['Groin or wrist puncture', 'If LVO: run in parallel, never after “watching” the lytic.']],
    note: 'Document the clock time, not “about an hour ago”.',
  },
  {
    id: 'found', name: 'Found with symptoms',
    steps: [['Last known well', 'Time windows start here, not when found.'], ['True onset', 'Unknown, somewhere in the gap.'], ['Recognition', 'Starts only the MRI DWI–FLAIR pathway clock.'], ['Arrival (door)', 'Imaging decides what pathway, if any.'], ['Treatment', 'Only if the pathway’s own criteria are met.']],
    note: 'Ask phones, neighbours and records to move “last known well” later honestly.',
  },
  {
    id: 'wake', name: 'Woke with symptoms',
    steps: [['Went to sleep well', 'Last known well.'], ['Midpoint of sleep', 'The perfusion pathway measures 9 h from here.'], ['Woke (recognition)', 'The DWI–FLAIR pathway measures 4.5 h from here.'], ['Arrival and imaging', 'MRI or automated perfusion.'], ['Treatment', 'Selected patients; not automatic.']],
    note: 'If they were up in the night and normal, that is the new last known well.',
  },
];

export const WINDOW_SOURCES = {
  ais: { label: '2026 AHA/ASA guideline and correction', url: 'https://www.ahajournals.org/doi/full/10.1161/STR.0000000000000513' },
  emberson: { label: 'Emberson et al., Lancet 2014 (pooled alteplase trials)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4441266/' },
  hermes: { label: 'Saver et al., JAMA 2016 (time to thrombectomy)', url: 'https://pubmed.ncbi.nlm.nih.gov/27673305/' },
  rocha: { label: 'Rocha & Jovin, Stroke 2017 (fast and slow progressors)', url: 'https://pubmed.ncbi.nlm.nih.gov/28794271/' },
  cascade: { label: 'Woodruff et al., 2011 (ischaemic cascade review)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3037909/' },
  noReflow: { label: 'Review of futile recanalisation, Aging and Disease 2023', url: 'https://pubmed.ncbi.nlm.nih.gov/37199580/' },
  recovery: { label: 'AHA/ASA stroke rehabilitation and recovery guideline, 2016', url: 'https://pubmed.ncbi.nlm.nih.gov/27145936/' },
};

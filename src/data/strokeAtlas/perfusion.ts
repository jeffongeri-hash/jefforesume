/**
 * Illustrative perfusion model for an M1 occlusion. Volumes and map values are teaching numbers,
 * not measurements; automated software, thresholds and colour scales differ between vendors.
 */
export type Collateral = 'good' | 'moderate' | 'poor';
export type TissueState = 'normal' | 'oligemia' | 'penumbra' | 'core' | 'reperfused';

/** Assumed volume of the simulated MCA territory (mL). */
export const MCA_VOLUME = 280;
export const EXAMPLE = { core: 15, hypoperfused: 65 };

/** hypoperfused = Tmax > 6 s volume (includes the core). */
export function mismatch(core: number, hypoperfused: number) {
  const volume = Math.max(0, hypoperfused - core);
  return { volume, ratio: core > 0 ? hypoperfused / core : null };
}

/** Central volume principle: MTT (s) = CBV (mL/100 g) ÷ CBF (mL/100 g/min) × 60. */
export const mttSeconds = (cbv: number, cbf: number) => (60 * cbv) / cbf;

const PROFILE: Record<Collateral, { start: number; end: number; tau: number; hypo: number }> = {
  good: { start: 4, end: 80, tau: 14, hypo: 110 },
  moderate: { start: 14, end: 160, tau: 7, hypo: 170 },
  poor: { start: 45, end: 230, tau: 3, hypo: 240 },
};

/** Infarct core and hypoperfused volume at `hours` after occlusion, with optional reperfusion time. */
export function simulate(collateral: Collateral, hours: number, reperfusedAt: number | null) {
  const p = PROFILE[collateral];
  const coreAt = (t: number) => Math.round(p.start + (p.end - p.start) * (1 - Math.exp(-Math.max(0, t) / p.tau)));
  const open = reperfusedAt !== null && hours >= reperfusedAt;
  const infarct = coreAt(open ? reperfusedAt : hours);
  return {
    reperfused: open,
    /** tissue considered infarcted (what follow-up DWI would show) */
    infarct,
    core: infarct,
    hypoperfused: open ? 0 : Math.max(p.hypo, infarct),
    /** automated core on a CTP done after flow returns can read falsely low */
    ctpCore: open ? 0 : infarct,
  };
}

export type MapValues = { cbf: number; cbv: number; tmax: number; mtt: number };

/** Map values for a tissue state. Autoregulatory dilation keeps CBV up in oligemia and penumbra. */
export function mapValues(state: TissueState, gray: boolean): MapValues {
  const base = gray ? { cbf: 60, cbv: 4 } : { cbf: 24, cbv: 2 };
  const f = { normal: [1, 1, 1.2], oligemia: [0.7, 1.15, 4.5], penumbra: [0.42, 1.1, 8], core: [0.15, 0.45, 12], reperfused: [1.15, 1.2, 1] }[state];
  const cbf = base.cbf * f[0], cbv = base.cbv * f[1];
  return { cbf, cbv, tmax: f[2], mtt: mttSeconds(cbv, cbf) };
}

/** Time–attenuation curve (ΔHU) as a gamma variate. */
export function curve(kind: 'aif' | 'vof' | 'normal' | 'penumbra' | 'core', t: number) {
  const c = { aif: [8, 3, 1.6, 300], vof: [12, 3, 2.2, 340], normal: [10, 3, 2.6, 34], penumbra: [17, 3, 4.2, 26], core: [19, 3, 5, 8] }[kind];
  const [t0, alpha, beta, peak] = c;
  if (t <= t0) return 0;
  const u = (t - t0) / (alpha * beta);
  return peak * Math.pow(u, alpha) * Math.exp(alpha * (1 - u));
}

export const CASCADE = [
  { title: '1 · Pressure falls beyond the clot', body: 'Arterioles dilate (autoregulation), so blood volume is preserved or raised while flow starts to fall.' },
  { title: '2 · Extraction rises', body: 'Tissue takes a larger fraction of the delivered oxygen. Some flow still arrives through leptomeningeal collaterals — late and slow, which lengthens Tmax.' },
  { title: '3 · Electrical failure (penumbra)', body: 'Flow is too low to run synapses, so function is lost, yet membranes and pumps can still be supported. Restoring flow can recover this tissue.' },
  { title: '4 · Energy failure (core)', body: 'ATP runs out; Na⁺/K⁺ pumps stop; cells depolarise and release glutamate, driving Ca²⁺ entry (excitotoxicity).' },
  { title: '5 · Cytotoxic oedema', body: 'Na⁺ and water enter cells. Water movement becomes restricted: bright on DWI with low ADC within minutes to hours.' },
  { title: '6 · Infarct growth', body: 'Depolarisations spread from the core and collaterals fail; penumbra converts to core at a rate that differs greatly between patients.' },
  { title: '7 · Barrier breakdown', body: 'The blood–brain barrier leaks: vasogenic oedema, mass effect and haemorrhagic transformation, which reperfusion of badly injured tissue can aggravate (reperfusion injury).' },
];

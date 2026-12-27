/**
 * Teaching model of nerve conduction studies and needle EMG. A compound action potential is the sum of
 * many fibre potentials, so slowing, dispersion, block and axon loss change the trace for the right reason.
 * Values are illustrative; real interpretation uses laboratory norms, limb temperature and technique.
 */
export type NerveLesion = 'healthy' | 'neurapraxia' | 'segmental' | 'diffuse' | 'axonotmesis' | 'dying-back' | 'ischaemic' | 'remyelination' | 'mixed';
export type Severity = 1 | 2 | 3;
export type Site = 'distal' | 'proximal';

export const NERVE_LESIONS: { id: NerveLesion; name: string; kind: 'myelin' | 'axon' | 'both' | 'none'; example: string; explain: string; recall: string }[] = [
  { id: 'healthy', name: 'Healthy fibre', kind: 'none', example: 'Reference', explain: 'Myelin insulates each internode; the impulse regenerates only at the nodes of Ranvier and jumps between them (saltatory conduction).', recall: 'Myelin = speed. Axon number = amplitude.' },
  { id: 'neurapraxia', name: 'Focal compression (neurapraxia)', kind: 'myelin', example: 'Saturday-night radial palsy; early peroneal compression', explain: 'Mechanical pressure and local ischaemia deform nodes and paranodal myelin at one spot. Axons stay continuous, so the nerve below still conducts; impulses fail only across the lesion.', recall: 'Focal block, no denervation; recovery usually weeks to a few months.' },
  { id: 'segmental', name: 'Patchy segmental demyelination', kind: 'myelin', example: 'GBS (AIDP), CIDP, MADSAM, MMN (motor block)', explain: 'Immune attack strips myelin from scattered internodes. Current leaks, the safety factor falls, some impulses arrive late and others not at all. Sodium channels spread along the bare membrane.', recall: 'Uneven myelin loss → dispersion and conduction block: an acquired-demyelination signature.' },
  { id: 'diffuse', name: 'Widespread uniform demyelination', kind: 'myelin', example: 'Hereditary CMT1', explain: 'Every internode is abnormal to a similar degree, so all fibres slow together with little dispersion or block.', recall: 'Uniformly slow suggests hereditary; patchy suggests acquired.' },
  { id: 'axonotmesis', name: 'Axon interruption with Wallerian degeneration', kind: 'axon', example: 'Crush injury', explain: 'The axon is cut off from its cell body. Over days everything DISTAL to the injury breaks into fragments which Schwann cells and macrophages clear; the connective tubes remain to guide regrowth (about 1 mm a day).', recall: 'Before about 7–10 days the distal stump still conducts: an early study can look like pure block.' },
  { id: 'dying-back', name: 'Length-dependent (dying-back) axonopathy', kind: 'axon', example: 'Diabetes, alcohol, chemotherapy, B12 deficiency', explain: 'The longest axons cannot supply their far ends (metabolic stress, microvascular injury, transport failure), so they retract from the toes upward.', recall: 'Feet first, ankle reflexes first, hands once symptoms reach about the knees.' },
  { id: 'ischaemic', name: 'Ischaemic axon injury (vasa nervorum)', kind: 'axon', example: 'Vasculitic mononeuritis multiplex', explain: 'Inflammation occludes the small arteries that feed the nerve. Fascicles infarct, often painfully, one named nerve after another.', recall: 'Painful, stepwise, asymmetric = think vasculitis and act quickly.' },
  { id: 'remyelination', name: 'Remyelination (recovery)', kind: 'myelin', example: 'Recovering GBS or compression', explain: 'Schwann cells rewrap the axon with shorter, thinner internodes. Conduction returns before it is fully fast.', recall: 'Function recovers ahead of velocity.' },
  { id: 'mixed', name: 'Mixed myelin and axon damage', kind: 'both', example: 'Severe compression, some GBS, long-standing neuropathy', explain: 'Some fibres are slowed or blocked while others have degenerated.', recall: 'Real nerves are often mixed; “axonal vs demyelinating” is a predominance, not a switch.' },
];

const FIBRES = 48;
const DIST = { distal: 0.07, proximal: 0.32 }; // metres from stimulus to muscle
const NMJ = 2.2; // ms
const rand = (i: number, k: number) => { const v = Math.sin(i * 91.7 + k * 47.3) * 43758.5453; return v - Math.floor(v); };

/** Days after which the distal stump no longer conducts. */
export const WALLERIAN_DAYS = 9;

type Fibre = { alive: boolean; latency: number };

function fibres(lesion: NerveLesion, severity: Severity, days: number, site: Site): Fibre[] {
  const s = severity - 1;
  return Array.from({ length: FIBRES }, (_, i) => {
    let velocity = 48 + rand(i, 1) * 12; // m/s
    let distalVelocity = velocity;
    let alive = true;
    const pick = rand(i, 2);
    const proximal = site === 'proximal';
    switch (lesion) {
      case 'neurapraxia':
        if (proximal && pick < [0.35, 0.65, 0.9][s]) alive = false;
        if (proximal) velocity *= 0.9;
        break;
      case 'segmental': {
        velocity *= [0.8, 0.62, 0.46][s] * (0.55 + rand(i, 3) * 0.9);
        distalVelocity *= [0.85, 0.7, 0.58][s];
        if (proximal && pick < [0.15, 0.35, 0.6][s]) alive = false;
        break;
      }
      case 'diffuse':
        velocity *= [0.68, 0.5, 0.36][s];
        distalVelocity = velocity;
        break;
      case 'axonotmesis':
        if (pick < [0.3, 0.6, 0.88][s] && (proximal || days >= WALLERIAN_DAYS)) alive = false;
        break;
      case 'dying-back':
      case 'ischaemic':
        if (pick < [0.3, 0.55, 0.8][s]) alive = false;
        break;
      case 'remyelination':
        velocity *= [0.85, 0.75, 0.66][s];
        distalVelocity = velocity;
        break;
      case 'mixed':
        velocity *= [0.85, 0.7, 0.55][s] * (0.75 + rand(i, 3) * 0.5);
        distalVelocity *= [0.9, 0.8, 0.65][s];
        if (rand(i, 4) < [0.2, 0.4, 0.55][s]) alive = false;
        break;
      default:
        break;
    }
    // the last stretch (to the distal site) may be spared relative to the proximal segment
    const latency = NMJ + (DIST.distal / distalVelocity) * 1000 + (proximal ? ((DIST.proximal - DIST.distal) / velocity) * 1000 : 0);
    return { alive, latency };
  });
}

/** Compound muscle action potential (arbitrary mV) sampled every 0.1 ms over `ms`. */
export function cmap(lesion: NerveLesion, severity: Severity, days: number, site: Site, ms = 30): number[] {
  const out = new Array<number>(ms * 10).fill(0);
  for (const f of fibres(lesion, severity, days, site)) {
    if (!f.alive) continue;
    // biphasic fibre potential
    for (let k = 0; k < 90; k++) {
      const i = Math.round(f.latency * 10) + k;
      if (i >= out.length) break;
      out[i] += (9 / FIBRES) * Math.sin((k / 90) * Math.PI * 2) * Math.sin((k / 90) * Math.PI);
    }
  }
  return out;
}

function measure(trace: number[]) {
  const amplitude = Math.max(...trace) - Math.min(...trace);
  const threshold = Math.max(0.12, amplitude * 0.04);
  const first = trace.findIndex((v) => Math.abs(v) > threshold);
  let last = -1;
  for (let i = trace.length - 1; i >= 0; i--) if (Math.abs(trace[i]) > threshold) { last = i; break; }
  return { amplitude, onset: first < 0 ? null : first / 10, duration: first < 0 ? 0 : (last - first) / 10 };
}

export function study(lesion: NerveLesion, severity: Severity, days: number) {
  const distal = measure(cmap(lesion, severity, days, 'distal'));
  const proximal = measure(cmap(lesion, severity, days, 'proximal'));
  const velocity = distal.onset !== null && proximal.onset !== null && proximal.onset > distal.onset
    ? ((DIST.proximal - DIST.distal) * 1000) / (proximal.onset - distal.onset)
    : null;
  const drop = distal.amplitude > 0 ? 1 - proximal.amplitude / distal.amplitude : 0;
  const healthy = lesion === 'healthy' ? null : study('healthy', 1, 0);
  const flags: string[] = [];
  if (healthy) {
    if (distal.amplitude < healthy.distal.amplitude * 0.75) flags.push('Low distal amplitude (fewer conducting axons)');
    if (distal.onset !== null && healthy.distal.onset !== null && distal.onset > healthy.distal.onset * 1.25) flags.push('Prolonged distal latency');
    if (velocity !== null && healthy.velocity !== null && velocity < healthy.velocity * 0.75) flags.push('Slowed conduction velocity');
    if (proximal.duration > distal.duration * 1.3) flags.push('Temporal dispersion');
    if (drop > 0.4) flags.push('Proximal amplitude drop (conduction block pattern)');
  }
  return { distal, proximal, velocity, drop, flags };
}

/** Needle EMG and late responses: timing matters more than the lesion name. */
export function emg(lesion: NerveLesion, severity: Severity, days: number) {
  const axonal = ['axonotmesis', 'dying-back', 'ischaemic', 'mixed'].includes(lesion);
  const reduced = lesion !== 'healthy' && lesion !== 'remyelination' && !(lesion === 'diffuse' && severity < 3);
  const spontaneous = axonal && days >= 21 && days < 365;
  return {
    spontaneous,
    recruitment: reduced ? 'Reduced recruitment (fewer units firing, firing fast)' : 'Normal recruitment',
    units: axonal && days >= 90 ? 'Large, long, polyphasic units: reinnervation by surviving axons' : 'Normal motor unit shape so far',
    note: axonal && days < 21 ? 'Too early for fibrillations: denervation potentials take about 2–3 weeks to appear.' : spontaneous ? 'Fibrillations and positive sharp waves: active denervation.' : 'No spontaneous activity expected.',
    fWave: lesion === 'healthy' ? 'F-wave normal' : ['segmental', 'diffuse', 'mixed'].includes(lesion) ? 'F-waves prolonged or lost (proximal / root demyelination can show here first)' : lesion === 'neurapraxia' || lesion === 'axonotmesis' ? 'F-waves reduced if the block is between the stimulus and the cord' : lesion === 'remyelination' ? 'F-waves present but mildly prolonged' : 'F-waves often normal or mildly prolonged',
  };
}

/**
 * QUALITATIVE teaching model of differential conduction block. Not pharmacokinetics, not dosing.
 * Ordering follows PMC7808030 (sympathetic most easily blocked; Aδ/Aγ very susceptible; C fibres relatively resistant;
 * then proprioception and motor) — real differential block varies with drug, dose, concentration, exposure,
 * firing frequency and nerve geometry.
 */
export type FibreId = 'b' | 'adelta' | 'c' | 'abeta' | 'aalpha';
export type BlockLevel = 'none' | 'low' | 'moderate' | 'high';
export type Conduction = 'conducts' | 'partial' | 'blocked';

export type Fibre = { id: FibreId; label: string; myelinated: boolean; diameter: number; carries: string; color: string };

export const FIBRES: Fibre[] = [
  { id: 'b', label: 'Sympathetic (B / C)', myelinated: true, diameter: 0.07, carries: 'Vasoconstrictor tone, sweating', color: '#c084fc' },
  { id: 'adelta', label: 'Aδ', myelinated: true, diameter: 0.09, carries: 'Sharp fast pain, cold', color: '#fb7185' },
  { id: 'c', label: 'C', myelinated: false, diameter: 0.05, carries: 'Slow burning pain, warmth, itch', color: '#f59e0b' },
  { id: 'abeta', label: 'Aβ', myelinated: true, diameter: 0.15, carries: 'Touch, pressure, vibration', color: '#38bdf8' },
  { id: 'aalpha', label: 'Aα', myelinated: true, diameter: 0.22, carries: 'Motor to muscle, proprioception', color: '#4ade80' },
];

export const CONDUCTION: Record<BlockLevel, Record<FibreId, Conduction>> = {
  none: { b: 'conducts', adelta: 'conducts', c: 'conducts', abeta: 'conducts', aalpha: 'conducts' },
  low: { b: 'blocked', adelta: 'partial', c: 'partial', abeta: 'conducts', aalpha: 'conducts' },
  moderate: { b: 'blocked', adelta: 'blocked', c: 'blocked', abeta: 'partial', aalpha: 'conducts' },
  high: { b: 'blocked', adelta: 'blocked', c: 'blocked', abeta: 'blocked', aalpha: 'blocked' },
};

export const CONDUCTION_FRACTION: Record<Conduction, number> = { conducts: 1, partial: 0.45, blocked: 0 };

export function sensations(level: BlockLevel) {
  const c = CONDUCTION[level];
  const word = (x: Conduction) => (x === 'conducts' ? 'Preserved' : x === 'partial' ? 'Reduced' : 'Lost');
  const pain = c.adelta === 'blocked' && c.c === 'blocked' ? 'blocked' : c.adelta === 'conducts' && c.c === 'conducts' ? 'conducts' : 'partial';
  return [
    { name: 'Sharp pain', state: word(c.adelta) },
    { name: 'Burning pain', state: word(c.c) },
    // Temperature is carried by the same small fibres as pain: it is NOT reliably spared.
    { name: 'Temperature', state: word(pain as Conduction) },
    { name: 'Touch / pressure', state: word(c.abeta) },
    { name: 'Movement', state: word(c.aalpha) },
    { name: 'Vasomotor tone', state: word(c.b) },
  ];
}

export const LEVEL_TEXT: Record<BlockLevel, string> = {
  none: 'No drug: every fibre conducts through the segment.',
  low: 'Low block (illustrative): sympathetic tone is lost first (warm, flushed skin); pain and temperature are dulled; touch and movement remain.',
  moderate: 'Moderate block (illustrative): pain AND temperature are lost; firm touch or pressure may still be felt; movement may persist.',
  high: 'High block (illustrative): all fibre classes fail to conduct across the exposed segment, including motor.',
};

export const LAST_SIGNS = [
  { system: 'Early neurological', signs: 'Numbness around the mouth or tongue, metallic taste, tinnitus, light-headedness, visual disturbance, agitation or confusion.' },
  { system: 'Severe neurological', signs: 'Muscle twitching, seizures, loss of consciousness, respiratory arrest.' },
  { system: 'Cardiovascular', signs: 'Hypotension, bradycardia or tachycardia, conduction block, ventricular arrhythmia, cardiac arrest — may occur without warning neurological signs, especially under sedation or with potent agents.' },
];
export const LAST_ACTIONS = 'Stop the injection, call for help and the LAST kit, manage airway and oxygenation, treat seizures, start resuscitation and lipid emulsion according to your local protocol.';

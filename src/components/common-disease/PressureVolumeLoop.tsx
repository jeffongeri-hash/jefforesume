import { cardiacCycleState, HF_PHENOTYPES, type HeartPhenotype } from '@/data/commonDisease/heartFailure';
import { pv } from '@/components/pathophysiology/sceneKit';

const X0 = 66, Y0 = 246, WIDTH = 292, HEIGHT = 184, MAX_V = 200, MAX_P = 145;
const x = (volume: number) => X0 + volume / MAX_V * WIDTH;
const y = (pressure: number) => Y0 - pressure / MAX_P * HEIGHT;

export default function PressureVolumeLoop({ phenotype, time }: { phenotype: HeartPhenotype; time: number }) {
  const p = HF_PHENOTYPES[phenotype];
  const state = cardiacCycleState(phenotype, time);
  const endDiastolic = p.edp;
  const fillingMid = (p.esv + p.edv) / 2;
  const midPressure = phenotype === 'hfpef' ? p.edp * 0.78 : p.edp * 0.6;
  const path = [
    `M ${x(p.esv)} ${y(5)}`,
    `C ${x(fillingMid - 15)} ${y(midPressure * 0.6)} ${x(p.edv - 24)} ${y(midPressure)} ${x(p.edv)} ${y(endDiastolic)}`,
    `L ${x(p.edv)} ${y(p.peakPressure * 0.9)}`,
    `C ${x(p.edv - 12)} ${y(p.peakPressure)} ${x(p.esv + 48)} ${y(p.peakPressure * 0.9)} ${x(p.esv)} ${y(p.peakPressure * 0.72)}`,
    `L ${x(p.esv)} ${y(5)} Z`,
  ].join(' ');
  const currentX = Math.min(X0 + WIDTH, Math.max(X0, x(state.volume)));
  const currentY = Math.min(Y0, Math.max(Y0 - HEIGHT, y(state.pressure)));
  const events = [
    { name: 'MO', volume: p.esv, pressure: 5, dx: -20, dy: 19 },
    { name: 'MC', volume: p.edv, pressure: p.edp, dx: 8, dy: 18 },
    { name: 'AO', volume: p.edv, pressure: p.peakPressure * 0.9, dx: 8, dy: -8 },
    { name: 'AC', volume: p.esv, pressure: p.peakPressure * 0.72, dx: -26, dy: -8 },
  ];
  return <figure className="min-w-0">
    <svg viewBox="0 0 390 300" role="img" aria-label={`${p.label} illustrative left ventricular pressure-volume loop. Volume on horizontal axis, pressure on vertical axis; filling, isovolumetric contraction, ejection and relaxation proceed counterclockwise.`} className="patho-scene block h-auto w-full rounded-lg" data-loop-direction="counterclockwise" data-phase={state.phase.id}>
      <rect width="390" height="300" fill={pv('bg')} />
      <text x="20" y="24" fill={pv('ink')} fontSize="13" fontWeight="700">LV pressure–volume · illustrative</text>
      <text x="20" y="42" fill={pv('ink', 0.68)} fontSize="10">Counterclockwise · not patient hemodynamics</text>
      {[0, 50, 100].map(value => <g key={`v${value}`}><line x1={x(value)} x2={x(value)} y1={Y0} y2={Y0 - HEIGHT} stroke={pv('ink', 0.12)} /><text x={x(value)} y={Y0 + 18} textAnchor="middle" fontSize="9" fill={pv('ink', 0.65)}>{value}</text></g>)}
      {[0, 50, 100].map(value => <g key={`p${value}`}><line x1={X0} x2={X0 + WIDTH} y1={y(value)} y2={y(value)} stroke={pv('ink', 0.12)} /><text x={X0 - 8} y={y(value) + 3} textAnchor="end" fontSize="9" fill={pv('ink', 0.65)}>{value}</text></g>)}
      <line x1={X0} x2={X0 + WIDTH + 12} y1={Y0} y2={Y0} stroke={pv('ink', 0.65)} />
      <line x1={X0} x2={X0} y1={Y0} y2={Y0 - HEIGHT - 8} stroke={pv('ink', 0.65)} />
      <text x={X0 + WIDTH / 2} y="284" textAnchor="middle" fontSize="11" fill={pv('ink')}>LV volume (mL)</text>
      <text x="16" y={Y0 - HEIGHT / 2} textAnchor="middle" fontSize="11" fill={pv('ink')} transform={`rotate(-90 16 ${Y0 - HEIGHT / 2})`}>LV pressure (mmHg)</text>
      <path d={path} fill={pv('fluid', 0.08)} stroke={pv('fluid')} strokeWidth="3" strokeLinejoin="round" />
      <path d={`M ${x(p.esv + 30)} ${y(midPressure * 0.7)} l 12 0 m -4 -4 l 4 4 l -4 4`} fill="none" stroke={pv('ink', 0.75)} strokeWidth="1.5" />
      <path d={`M ${x(p.edv - 28)} ${y(p.peakPressure * 0.94)} l -12 4 m 4 -5 l -4 5 l 5 2`} fill="none" stroke={pv('ink', 0.75)} strokeWidth="1.5" />
      {events.map(event => <g key={event.name}><circle cx={x(event.volume)} cy={y(event.pressure)} r="3" fill={pv('contents')} /><text x={x(event.volume) + event.dx} y={y(event.pressure) + event.dy} fontSize="9" fill={pv('contents')}>{event.name}</text></g>)}
      <circle cx={currentX} cy={currentY} r="6" fill={pv('alert')} stroke={pv('bg')} strokeWidth="2" data-testid="pv-current-point" />
      <text x="20" y="59" fontSize="10" fill={pv('ink', 0.82)}>{state.phase.name}</text>
      <text x="20" y="73" fontSize="9" fill={pv('ink', 0.65)}>MO mitral opens · MC closes · AO aortic opens · AC closes</text>
    </svg>
    <figcaption className="mt-2 text-xs leading-relaxed text-muted-foreground">Bottom limb: filling and compliance. Vertical limbs: constant-volume contraction and relaxation. Top limb: ejection. A steeper HFpEF filling curve illustrates higher pressure at a given volume; the narrower HFrEF loop illustrates reduced stroke volume. These shapes are explanatory, not measured or predictive.</figcaption>
  </figure>;
}

import { cardiacCycleState } from '@/data/commonDisease/heartFailure';
import { RV_VARIANTS, rvMetrics } from '@/data/commonDisease/rightHeart';
import type { RightHeartVariant } from './HeartCutaway';
import { pv } from '@/components/pathophysiology/sceneKit';

export default function RightPressureVolumeLoop({ variant, time }: { variant: RightHeartVariant; time: number }) {
  const p = RV_VARIANTS[variant], m = rvMetrics(variant), state = cardiacCycleState('normal', time);
  const x = (v: number) => 45 + v / Math.max(180, p.edv + 15) * 305;
  const y = (pressure: number) => 290 - pressure / Math.max(65, p.peak + 10) * 230;
  const points = Array.from({ length: 101 }, (_, i) => {
    const t = i / 100, s = cardiacCycleState('normal', t);
    const volume = m.esv + (s.volume - 50) / 70 * (p.edv - p.esv);
    const pressure = Math.max(1, (s.pressure - 4) / 116 * (p.peak - p.edp) + p.edp);
    return `${x(volume)},${y(pressure)}`;
  }).join(' ');
  const currentVolume = m.esv + (state.volume - 50) / 70 * (p.edv - p.esv);
  const currentPressure = Math.max(1, (state.pressure - 4) / 116 * (p.peak - p.edp) + p.edp);
  return <svg viewBox="0 0 400 350" role="img" aria-label={`Qualitative right ventricular pressure-volume loop for ${p.label}; lower pressure scale and distinct RV shape, not copied from LV`} className="patho-scene block h-auto w-full rounded-lg" data-rv-loop={variant}>
    <rect width="400" height="350" fill={pv('bg')} /><text x="20" y="26" fill={pv('ink')} fontSize="13" fontWeight="700">RV pressure–volume · qualitative</text><text x="20" y="45" fill={pv('ink',0.65)} fontSize="9">RV-specific low-pressure scale · counterclockwise teaching trace</text>
    {[0, 0.25, 0.5, 0.75, 1].map(f => <g key={f}><path d={`M45 ${60+f*230}H355M${45+f*310} 60V290`} stroke={pv('ink',0.12)} /><text x="10" y={290-f*230+4} fill={pv('ink',0.55)} fontSize="8">{Math.round(f*Math.max(65,p.peak+10))}</text><text x={45+f*310-4} y="308" fill={pv('ink',0.55)} fontSize="8">{Math.round(f*Math.max(180,p.edv+15))}</text></g>)}
    <text x="18" y="58" fill={pv('ink',0.7)} fontSize="9">mmHg</text><text x="300" y="328" fill={pv('ink',0.7)} fontSize="9">RV volume (mL)</text>
    <polygon points={points} fill={pv('vein',0.08)} stroke={pv('fluid')} strokeWidth="3" /><circle cx={x(currentVolume)} cy={y(currentPressure)} r="6" fill={pv('alert')} stroke={pv('bg')} strokeWidth="2" />
    <path d={`M${x(m.esv)} 282l7 9l7-9M${x(m.edv)} 73l7-9l7 9`} fill="none" stroke={pv('contents')} strokeWidth="2" />
    <text x="54" y="343" fill={pv('ink',0.65)} fontSize="9">Examples: EDV {m.edv} · ESV {m.esv} · SV {m.sv} · EF {m.ef.toFixed(0)}%</text>
  </svg>;
}

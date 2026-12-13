import type { CongenitalAnomaly } from '@/data/congenital/types';
import { congenitalAnimationState } from '@/data/congenital/animation';
import { pv } from '@/components/pathophysiology/sceneKit';

function CardiacSequence({ anomaly, time, normal }: { anomaly: CongenitalAnomaly; time: number; normal: boolean }) {
  const state = congenitalAnimationState(anomaly, normal ? 0 : time);
  const transition = normal ? 0 : state.transitionProgress;
  const consequence = normal ? 0 : state.consequenceProgress;
  const id = anomaly.id;
  const atrial = ['atrial-septal-defect', 'atrioventricular-septal-defect', 'tricuspid-atresia', 'ebstein-anomaly', 'hypoplastic-left-heart-syndrome'].includes(id);
  const ventricular = ['ventricular-septal-defect', 'atrioventricular-septal-defect', 'tetralogy-of-fallot', 'truncus-arteriosus', 'interrupted-aortic-arch', 'tricuspid-atresia'].includes(id);
  const local = (time * 4) % 1;
  const x = atrial ? 262 - local * 95 : ventricular ? 262 - local * 122 : 205 + local * 90;
  const y = atrial ? 153 : ventricular ? 238 : 73;
  return <g data-testid="congenital-cardiac-sequence" data-motion-kind={state.kind} data-causal-phase={state.phase} data-state-key={state.stateKey} pointerEvents="none">
    <title>{`${anomaly.name}: ${anomaly.transition}`}</title>
    {!normal && <>
      <path d={atrial ? 'M262 153H167' : ventricular ? 'M262 238H140' : 'M205 73H295'} fill="none" stroke={pv('serosa')} strokeWidth={3 + consequence * 4} strokeDasharray="10 7" strokeDashoffset={-state.flowOffset} opacity={0.35 + transition * .65} />
      <circle cx={x} cy={y} r={4 + consequence * 2} fill={pv('serosa')} stroke={pv('ink')} />
      {state.kind === 'duct-dependent-flow' && <>
        <path d="M205 73Q250 43 302 73" fill="none" stroke={pv('alert')} strokeWidth={10 - transition * 6} strokeDasharray="8 5" strokeDashoffset={-state.flowOffset} />
        <text x="305" y="93" fontSize="10" fill={pv('ink')}>Ductal radius / mixing concept</text>
      </>}
      {state.kind === 'obstructive-lesion' && <path d="M150 103L169 137M169 103L150 137" stroke={pv('alert')} strokeWidth={2 + consequence * 5} opacity={0.4 + consequence * .6} />}
      {state.kind === 'great-artery-routing' && <>
        <path d="M140 87H265" stroke={pv('rbc')} strokeWidth="4" strokeDasharray="12 8" strokeDashoffset={-state.flowOffset} />
        <path d="M265 260H140" stroke={pv('fluid')} strokeWidth="4" strokeDasharray="12 8" strokeDashoffset={state.flowOffset} />
      </>}
      <text x="72" y="338" fontSize="10" fill={pv('ink')}>{state.phase === 0 ? 'Fetal connections / shunts' : state.phase === 1 ? 'Postnatal resistance and ductal change' : state.phase === 2 ? anomaly.presentation.split('.')[0] : 'Specialist stabilization / correction principles'}</text>
    </>}
  </g>;
}

export default function CongenitalCausalOverlay({ anomaly, time, normal = false }: { anomaly: CongenitalAnomaly; time: number; normal?: boolean }) {
  const state = congenitalAnimationState(anomaly, normal ? 0 : time);
  const development = normal ? 0 : state.developmentProgress;
  const consequence = normal ? 0 : state.consequenceProgress;
  const care = normal ? 0 : state.careProgress;
  if (anomaly.system === 'Cardiac') return <CardiacSequence anomaly={anomaly} time={time} normal={normal} />;
  const focus = anomaly.art.focus;
  return <g data-testid="congenital-causal-animation" data-anomaly={anomaly.id} data-motion-kind={state.kind} data-causal-phase={state.phase} data-state-key={state.stateKey} pointerEvents="none">
    <title>{`${anomaly.name}: ${anomaly.embryology} ${anomaly.transition}`}</title>
    {!normal && <>
      {state.kind === 'neural-tube-closure' && <g>
        <path d="M200 72V282" stroke={pv('fluid')} strokeWidth="10" />
        <path d={focus.includes('rostral') ? 'M135 92H265' : focus.includes('encephalocele') ? 'M230 96Q280 105 264 151' : 'M183 237H217'} fill="none" stroke={pv('alert')} strokeWidth={3 + development * 14} />
        <circle cx={focus.includes('encephalocele') ? 262 : 200} cy={focus.includes('encephalocele') ? 127 : 239} r={5 + consequence * 19} fill={pv('alert', .25)} />
      </g>}
      {state.kind === 'cranial-growth' && <g>
        <path d="M200 54Q128 58 130 130Q142 175 200 180Q258 175 270 130Q272 58 200 54Z" fill={pv('serosa', .18)} stroke={pv('ink')} strokeWidth="3" />
        <path d={`M200 ${82 + consequence * 20}Q${150 + consequence * 18} ${86 + consequence * 18} ${151 + consequence * 18} 130Q160 160 200 162Q240 160 ${249 - consequence * 18} 130Q${250 - consequence * 18} ${86 + consequence * 18} 200 ${82 + consequence * 20}Z`} fill={pv('fluid', .35)} stroke={pv('alert')} strokeWidth="3" />
        <text x="128" y="208" fontSize="10" fill={pv('ink')}>Brain growth and head-size trajectory vary by cause</text>
      </g>}
      {state.kind === 'csf-accumulation' && <g>
        <ellipse cx="177" cy="116" rx={12 + consequence * 28} ry={17 + consequence * 35} fill={pv('fluid', .5)} stroke={pv('alert')} />
        <ellipse cx="222" cy="116" rx={12 + consequence * 28} ry={17 + consequence * 35} fill={pv('fluid', .5)} stroke={pv('alert')} />
        <path d="M200 155V275" stroke={pv('fluid')} strokeWidth={4 + state.flowOffset * .08} strokeDasharray="9 6" strokeDashoffset={-state.flowOffset} />
      </g>}
      {(state.kind === 'craniofacial-fusion' || state.kind === 'airway-obstruction') && <g>
        <path d={focus.includes('choanae') ? 'M178 151H222' : focus.includes('pinna') ? 'M245 155Q270 135 271 177' : focus.includes('cranial') ? 'M150 52L250 52' : 'M156 186L204 213M204 186L156 213'} fill="none" stroke={pv('alert')} strokeWidth={3 + development * 8} />
        {focus.includes('cranial') && <path d="M165 74H235" stroke={pv('ink')} strokeWidth={8 - development * 6} />}
        <path d="M200 178V264" stroke={pv('fluid')} strokeWidth={12 - consequence * 7} strokeDasharray="8 5" strokeDashoffset={-state.flowOffset} />
      </g>}
      {state.kind === 'thoracic-herniation' && <g>
        {[0, 1, 2].map(index => <circle key={index} cx={112 + index * 32} cy={249 - development * (61 + index * 13)} r={13 + consequence * 5} fill={pv('mucus', .55)} stroke={pv('alert')} strokeWidth="2" />)}
        <path d="M70 265H290" stroke={pv('muscle')} strokeWidth="8" strokeDasharray={`${85 - development * 45} ${development * 45}`} />
        <path d="M79 118Q108 93 128 127" fill="none" stroke={pv('alert')} strokeWidth={3 + consequence * 6} />
      </g>}
      {state.kind === 'bowel-obstruction' && <g>
        <path d="M104 77V112Q104 140 159 140H249Q286 145 270 183L120 223Q84 233 110 263H270" fill="none" stroke={pv('alert', .3)} strokeWidth={5 + consequence * 19} />
        <path d={focus.includes('aganglionic') ? 'M123 264H158' : focus.includes('cloaca') ? 'M200 224V274' : 'M148 140H184'} stroke={pv('alert')} strokeWidth={5 + development * 17} />
        <path d="M90 54V105" stroke={pv('fluid')} strokeWidth="5" strokeDasharray="8 5" strokeDashoffset={-state.flowOffset} />
      </g>}
      {state.kind === 'bowel-rotation' && <g transform={`rotate(${consequence * 165} 200 180)`}>
        <path d="M113 112Q256 96 234 185Q210 252 135 214Q93 185 155 151Q226 124 239 202" fill="none" stroke={pv('alert')} strokeWidth={5 + consequence * 4} />
        <circle cx="200" cy="180" r={8 + consequence * 8} fill={pv('alert', .4)} />
      </g>}
      {state.kind === 'abdominal-wall-defect' && <g transform={`translate(${development * 28} ${-development * 12})`}>
        <path d="M190 175Q264 136 275 197Q253 247 193 211Z" fill={pv('alert', .25)} stroke={pv('alert')} strokeWidth="3" />
        {focus.includes('sac') && <path d="M190 175Q264 136 275 197Q253 247 193 211Z" fill={pv('fluid', .25)} stroke={pv('ink')} strokeWidth={2 + development * 3} />}
        <path d="M190 285Q214 229 248 203" stroke={pv('muscle')} strokeWidth="6" />
      </g>}
      {state.kind === 'duct-regression' && <g>
        <path d="M170 201V266M170 221L125 256M170 221L220 256" stroke={pv('alert')} strokeWidth={10 - development * 7} strokeDasharray={`${30 - development * 20} ${development * 20}`} />
        {[0, 1, 2, 3].map(index => <circle key={index} cx={125 + index * 30} cy={115 + (index % 2) * 23} r={4 + consequence * 6} fill={pv('mucus')} opacity={0.25 + consequence * .75} />)}
      </g>}
      {state.kind === 'renal-development' && <g>
        {focus.includes('agenesis') ? <path d="M50 75L135 195M135 75L50 195" stroke={pv('alert')} strokeWidth={2 + development * 6} /> : [0, 1, 2, 3].map(index => <circle key={index} cx={86 + (index % 2) * 36} cy={115 + Math.floor(index / 2) * 42} r={4 + development * (13 + index)} fill={pv('alert', .25)} stroke={pv('alert')} />)}
        <path d="M115 185L160 290" stroke={pv('fluid')} strokeWidth={8 - consequence * 4} strokeDasharray="8 5" strokeDashoffset={-state.flowOffset} />
      </g>}
      {state.kind === 'urinary-obstruction' && <g>
        <ellipse cx="190" cy="150" rx={45 + consequence * 30} ry={38 + consequence * 20} fill={pv('alert', .12)} stroke={pv('alert')} strokeWidth="3" />
        <path d="M190 210V295" stroke={pv('fluid')} strokeWidth={18 - consequence * 9} />
        {focus.includes('puv') && <path d="M172 255H208" stroke={pv('alert')} strokeWidth={4 + development * 10} />}
        {focus.includes('testicular') && <circle cx={255} cy={210 - development * 70} r="15" fill={pv('alert', .4)} stroke={pv('alert')} />}
      </g>}
      {state.kind === 'urogenital-development' && <g>
        <ellipse cx="190" cy="150" rx="70" ry="58" fill={pv('serosa', .18)} stroke={pv('ink')} strokeWidth="3" />
        {focus.includes('exstrophy') && <path d="M120 108H260V170H120Z" fill={pv('alert', .25)} stroke={pv('alert')} strokeWidth={2 + development * 4} />}
        {focus.includes('hypospadias') && <><path d="M190 205V282" stroke={pv('fluid')} strokeWidth="14" /><circle cx={176 - development * 8} cy={260 - development * 12} r={5 + development * 4} fill={pv('alert')} /></>}
        {focus.includes('testicular') && <><path d="M255 115V245" stroke={pv('ink', .4)} strokeDasharray="5 5" /><circle cx="255" cy={225 - development * 92} r="16" fill={pv('alert', .4)} stroke={pv('alert')} /></>}
        <text x="107" y="315" fontSize="10" fill={pv('ink')}>Developmental position / closure; function varies by anatomy</text>
      </g>}
      {state.kind === 'limb-positioning' && <g transform={`rotate(${focus.includes('clubfoot') ? consequence * 28 : 0} 190 180)`}>
        <circle cx={145 + consequence * (focus.includes('hip') ? 28 : 0)} cy="150" r="25" fill={pv('alert', .3)} stroke={pv('alert')} strokeWidth="3" />
        <path d="M190 200L275 290" stroke={pv('serosa')} strokeWidth={26 - development * 8} />
        {(focus.includes('polydactyly') || focus.includes('syndactyly') || focus.includes('reduction')) && [0, 1, 2, 3].map(index => <path key={index} d={`M${240 + index * 20} 115V${190 - (focus.includes('reduction') ? development * index * 15 : 0)}`} stroke={pv('alert')} strokeWidth="9" />)}
      </g>}
      <g transform="translate(55 318)">
        <rect width="385" height="34" rx="6" fill={pv('panel')} stroke={care > 0 ? pv('fluid') : pv('ink', .35)} />
        <text x="12" y="21" fontSize="10" fill={pv('ink')}>{state.phase === 0 ? 'Embryologic / fetal structural state' : state.phase === 1 ? 'Neonatal transition and lesion-specific physiology' : state.phase === 2 ? 'Presentation and diagnostic confirmation' : 'Stabilization / correction / surveillance concepts'}</text>
      </g>
    </>}
  </g>;
}

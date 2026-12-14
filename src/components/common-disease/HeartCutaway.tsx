import { useId } from 'react';
import { cardiacCycleState, HF_PHENOTYPES, type HeartPhenotype } from '@/data/commonDisease/heartFailure';
import { Label, pv } from '@/components/pathophysiology/sceneKit';

export type HeartStructure = 'ra' | 'rv' | 'la' | 'lv' | 'septum' | 'tricuspid' | 'mitral' | 'pulmonic' | 'aorticValve' | 'aorta' | 'cavae' | 'pulmonaryVeins' | 'pulmonaryArtery';
type Point = readonly [number, number];
export type RightHeartVariant = 'reference' | 'pressure' | 'volume' | 'infarct' | 'left';
type Props = { phenotype: HeartPhenotype; time: number; showLabels: boolean; selected?: HeartStructure | null; onSelect?: (id: HeartStructure) => void; target?: string; intervention?: string; compact?: boolean; rightVariant?: RightHeartVariant };

const paths = {
  svc: 'M95 20 Q98 88 115 178', ivc: 'M92 428 Q90 335 121 225', vein: 'M405 181 Q353 184 294 185',
  tricuspid: 'M128 205 Q132 246 164 269 Q169 280 169 303', mitral: 'M274 199 Q268 227 273 251 Q272 273 270 303',
  pulmonary: 'M171 304 Q178 261 188 234 Q207 182 215 135 Q240 105 294 108 Q338 105 376 107',
  aortic: 'M277 304 Q280 271 293 235 Q298 196 305 145 Q326 76 315 67 Q285 39 252 78',
};
const routes: Record<keyof typeof paths, Point[]> = {
  svc: [[95,20],[98,88],[115,178]], ivc: [[92,428],[90,335],[121,225]], vein: [[405,181],[353,184],[294,185]],
  tricuspid: [[128,205],[132,246],[164,269],[169,303]], mitral: [[274,199],[268,227],[273,251],[270,303]],
  pulmonary: [[171,304],[178,261],[188,234],[207,182],[215,135],[240,105],[294,108],[338,105],[376,107]],
  aortic: [[277,304],[280,271],[293,235],[298,196],[305,145],[326,76],[315,67],[285,39],[252,78]],
};

function Stream({ route, time, color, active = true, count = 5 }: { route: Point[]; time: number; color: string; active?: boolean; count?: number }) {
  if (!active) return null;
  return <g aria-hidden="true" pointerEvents="none">{Array.from({ length: count }, (_, index) => {
    const cycle = ((time * 1.7 + index / count) % 1 + 1) % 1;
    const travel = cycle * (route.length - 1);
    const segment = Math.min(route.length - 2, Math.floor(travel));
    const fraction = travel - segment;
    const from = route[segment], to = route[segment + 1];
    return <circle key={index} cx={from[0] + (to[0] - from[0]) * fraction} cy={from[1] + (to[1] - from[1]) * fraction} r="3.4" fill={color} stroke={pv('bg')} strokeWidth="0.8" />;
  })}</g>;
}

export default function HeartCutaway({ phenotype, time, showLabels, selected, onSelect, target, intervention, compact, rightVariant = 'reference' }: Props) {
  const uid = useId().replace(/:/g, '');
  const p = HF_PHENOTYPES[phenotype];
  const state = cardiacCycleState(phenotype, time);
  const atrialPulse = state.phase.id === 'atrial' ? Math.sin(state.local * Math.PI) * 0.07 : 0;
  const ejection = Math.max(0, Math.min(1, state.ejectionFraction));
  const lvRemodelX = p.remodeling === 'dilated' ? 1.18 : p.remodeling === 'concentric' ? 0.79 : 1;
  const lvRemodelY = p.remodeling === 'dilated' ? 1.08 : p.remodeling === 'concentric' ? 0.9 : 1;
  const lvX = lvRemodelX * (1 - 0.13 * ejection), lvY = lvRemodelY * (1 - 0.13 * ejection);
  const rvDilation = rightVariant === 'volume' || rightVariant === 'left' ? 1.18 : rightVariant === 'infarct' ? 1.08 : 1;
  const rvX = rvDilation * (p.remodeling === 'dilated' ? 1.1 : 1) * (1 - (rightVariant === 'infarct' ? 0.035 : 0.08) * ejection), rvY = rvDilation * (1 - 0.1 * ejection);
  const atrialScale = (rightVariant === 'volume' ? 1.1 : 1) * (1 - atrialPulse);
  const hit = (id: HeartStructure) => ({ role: onSelect ? 'button' as const : undefined, tabIndex: onSelect && !compact ? 0 : -1, 'aria-label': `${id}: anatomical explanation`, 'aria-pressed': selected === id, onClick: () => onSelect?.(id), onKeyDown: (event: React.KeyboardEvent) => { if (onSelect && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); onSelect(id); } }, className: 'patho-hit cursor-pointer outline-none', 'data-structure': id });
  const stroke = (id: HeartStructure) => selected === id ? pv('alert') : pv('ink', 0.65);
  const glow = (ids: HeartStructure[]) => target && ids.some(id => target.includes(id)) ? pv('alert') : undefined;
  const blue = pv('vein'), red = pv('rbc');
  const lvStroke = p.remodeling === 'concentric' ? 14 : p.remodeling === 'dilated' ? 2.5 : 3;
  const septumWidth = p.remodeling === 'concentric' ? 23 : p.remodeling === 'dilated' ? 10 : 14;
  const openAv = state.valves.av ? 1 : 0, openSemilunar = state.valves.semilunar ? 1 : 0;
  const label = (x: number, y: number, text: string, anchor: 'start' | 'end' | 'middle' = 'start') => <Label show={showLabels} x={x} y={y} anchor={anchor} size={10}>{text}</Label>;
  const surfaceScale = p.remodeling === 'dilated' ? 'translate(220 290) scale(1.08 1.04) translate(-220 -290)' : undefined;
  return <svg viewBox="0 0 430 470" role="img" aria-label={`${p.label}: anatomically informed anterior four-chamber cutaway with directed circulation and synchronized valves during ${state.phase.name}`} className="patho-scene block h-auto w-full rounded-lg" data-phenotype={phenotype} data-remodeling={p.remodeling} data-phase={state.phase.id} data-av-open={state.valves.av} data-semilunar-open={state.valves.semilunar}>
    <title>Anatomical four-chamber heart cutaway</title>
    <desc>Patient right is viewer left. The posterior left atrium is exposed for teaching. Venae cavae to right atrium, tricuspid valve, right ventricle, pulmonic valve and pulmonary arteries; pulmonary veins to left atrium, mitral valve, thick-walled left ventricle, aortic valve and aorta. Not echocardiography or a diagnostic model.</desc>
    <defs>
      <linearGradient id={`${uid}-muscle`} x1="0" y1="0" x2="1" y2="1"><stop stopColor={pv('serosa')} /><stop offset="0.5" stopColor={pv('wall')} /><stop offset="1" stopColor={pv('vessel', 0.8)} /></linearGradient>
      <radialGradient id={`${uid}-right`}><stop stopColor={pv('vein')} /><stop offset="1" stopColor={pv('bg')} /></radialGradient>
      <radialGradient id={`${uid}-left`}><stop stopColor={pv('rbc')} /><stop offset="1" stopColor={pv('wall')} /></radialGradient>
    </defs>
    <rect width="430" height="470" fill={pv('bg')} />
    <text x="12" y="15" fill={pv('ink', 0.7)} fontSize="9">ECG-ATLAS DERIVED CUTAWAY · NOT TO SCALE</text>
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M290 217 C304 164 319 124 321 83 C322 51 286 45 261 72 L245 90" stroke={glow(['aorta']) ?? pv('vessel', 0.45)} strokeWidth={target?.includes('aorta') ? 34 : 30} />
      <path d="M290 217 C304 164 319 124 321 83 C322 51 286 45 261 72 L245 90" stroke={red} strokeWidth="23" />
      <path d="M284 54L280 23M308 49L312 17M329 59L348 30" stroke={red} strokeWidth="12" />
      <g {...hit('cavae')}><path d="M94 22C96 74 98 126 111 161M93 436C95 364 98 275 114 225" stroke={glow(['cavae']) ?? blue} strokeWidth={rightVariant === 'reference' ? 21 : 25} /></g>
      <g {...hit('pulmonaryVeins')}><path d="M410 161C375 161 342 170 304 177M410 185C375 184 342 190 304 188" stroke={red} strokeWidth="12" /></g>
    </g>
    <path d="M127 145C93 126 76 142 74 187C67 219 78 253 88 288C86 355 133 415 203 444Q232 463 256 447C325 428 362 360 353 293C350 255 351 202 329 160C311 130 273 125 248 148Q214 120 178 138C162 136 143 138 127 145Z" fill={`url(#${uid}-muscle)`} stroke={pv('serosa')} strokeWidth="3" transform={surfaceScale} />
    <g {...hit('ra')}><path d="M119 158C100 149 88 162 86 193C86 215 99 234 122 240C142 245 157 229 160 210L160 174Q145 159 119 158Z" fill={`url(#${uid}-right)`} stroke={stroke('ra')} strokeWidth={selected === 'ra' ? 5 : 2} transform={`translate(122 193) scale(${atrialScale}) translate(-122 -193)`} />{label(120,197,'RA','middle')}</g>
    <g {...hit('la')}><path d="M254 158C272 144 298 149 312 166C324 184 316 217 296 233Q271 223 248 233C240 211 240 177 254 158Z" fill={`url(#${uid}-left)`} stroke={stroke('la')} strokeWidth={selected === 'la' ? 5 : 2} transform={`translate(278 192) scale(${atrialScale}) translate(-278 -192)`} />{label(281,186,'LA','middle')}</g>
    <g {...hit('rv')}><path d="M135 252Q112 266 122 318C132 365 163 401 211 424Q230 407 226 376C223 336 207 291 185 269Q161 252 135 252Z" fill={`url(#${uid}-right)`} stroke={glow(['rv']) ?? (rightVariant === 'infarct' ? pv('alert') : stroke('rv'))} strokeWidth={selected === 'rv' ? 5 : rightVariant === 'pressure' ? 10 : rightVariant === 'infarct' ? 5 : 2} strokeDasharray={rightVariant === 'infarct' ? '10 5' : undefined} transform={`translate(169 331) scale(${rvX} ${rvY}) translate(-169 -331)`} />{label(169,342,'RV','middle')}{rightVariant === 'pressure' && label(128,390,'Thick free wall')}{rightVariant === 'infarct' && label(116,390,'Infarcted free wall · reduced shortening')}</g>
    <g {...hit('lv')}><path d="M247 250C266 234 296 240 310 267C334 311 310 379 254 431C237 413 226 379 226 335C224 294 231 267 247 250Z" fill={`url(#${uid}-left)`} stroke={glow(['lv']) ?? (p.remodeling === 'concentric' ? pv('serosa') : stroke('lv'))} strokeWidth={selected === 'lv' ? lvStroke + 4 : lvStroke} transform={`translate(273 328) scale(${lvX} ${lvY}) translate(-273 -328)`} />{label(275,339,'LV','middle')}</g>
    <g {...hit('septum')}><path d={rightVariant === 'pressure' ? 'M214 258Q238 291 237 323Q236 382 251 429' : rightVariant === 'volume' ? 'M214 258Q197 291 199 323Q203 382 251 429' : 'M214 258Q222 291 221 323Q218 382 251 429'} fill="none" stroke={glow(['septum']) ?? stroke('septum')} strokeWidth={septumWidth} strokeLinecap="round" />{label(337,377,'Septum')}<path d="M329 372L238 370" stroke={pv('ink',0.6)} />{rightVariant !== 'reference' && label(302,404,rightVariant === 'pressure' ? 'Pressure-load septal shift' : rightVariant === 'volume' ? 'Volume-load interdependence' : 'Ventricular interdependence')}</g>
    <path d="M133 300Q154 317 162 348M145 363Q169 372 185 396M316 288Q324 316 311 343M305 356Q289 391 266 410" fill="none" stroke={pv('serosa')} strokeWidth="2" opacity="0.7" />
    <path d="M175 350Q181 331 178 313M281 347Q289 327 286 307" fill="none" stroke={pv('serosa')} strokeWidth="9" strokeLinecap="round" />
    <path d="M175 317L146 249M175 317L170 248M175 317L186 251M281 312L254 239M281 312L277 240M281 312L297 241" fill="none" stroke={pv('ink',0.8)} strokeWidth="1.6" />
    <g {...hit('pulmonaryArtery')} fill="none" strokeLinecap="round"><path d="M184 248Q200 210 205 169Q207 113 247 106Q296 96 383 107M238 107C207 105 174 109 154 113" stroke={glow(['pulmonaryArtery']) ?? (rightVariant === 'pressure' ? pv('alert') : blue)} strokeWidth={rightVariant === 'pressure' ? 24 : 20} />{label(323,125,'Pulmonary arteries')}</g>
    <path d="M293 238C297 214 298 188 304 158" fill="none" stroke={red} strokeWidth="18" strokeLinecap="round" />
    <g {...hit('tricuspid')}><path d={`M143 247Q${150-3*openAv} ${246+9*openAv} ${161-5*openAv} ${246+20*openAv}M181 248Q${171+3*openAv} ${246+9*openAv} ${161+9*openAv} ${246+20*openAv}`} fill="none" stroke={state.valves.av ? pv('lcx') : pv('contents')} strokeWidth="3.5" strokeLinecap="round" />{label(12,244,'Tricuspid valve')}</g>
    <g {...hit('mitral')}><path d={`M253 239Q${264-5*openAv} ${237+10*openAv} ${272-8*openAv} ${239+21*openAv}M291 240Q${282+openAv} ${237+11*openAv} ${272+6*openAv} ${239+21*openAv}`} fill="none" stroke={state.valves.av ? pv('lcx') : pv('contents')} strokeWidth="3.5" strokeLinecap="round" />{label(342,257,'Mitral valve')}</g>
    <g {...hit('pulmonic')}><path d={`M180 238L${189-9*openSemilunar} ${235+16*openSemilunar}M198 237L${189+9*openSemilunar} ${235+13*openSemilunar}`} fill="none" stroke={state.valves.semilunar ? pv('lcx') : pv('contents')} strokeWidth="3.5" />{label(12,280,'Pulmonic valve')}</g>
    <g {...hit('aorticValve')}><path d={`M285 233L${292-11*openSemilunar} ${233+13*openSemilunar}M299 232L${292+13*openSemilunar} ${233+11*openSemilunar}`} fill="none" stroke={state.valves.semilunar ? pv('lcx') : pv('contents')} strokeWidth="3.5" />{label(335,282,'Aortic valve')}</g>
    <g {...hit('aorta')}>{label(332,47,'Aorta')}</g>
    {label(16,61,'SVC')}{label(17,391,'IVC')}{label(331,213,'Pulmonary veins')}
    <Stream route={routes.svc} time={time} color={pv('ink')} /><Stream route={routes.ivc} time={time} color={pv('ink')} /><Stream route={routes.vein} time={time} color={pv('ink')} />
    <Stream route={routes.tricuspid} time={time} color={pv('fluid')} active={state.valves.av} /><Stream route={routes.mitral} time={time} color={pv('rbc')} active={state.valves.av} />
    <Stream route={routes.pulmonary} time={time} color={pv('fluid')} active={state.valves.semilunar} count={6} /><Stream route={routes.aortic} time={time} color={pv('rbc')} active={state.valves.semilunar} count={6} />
    {rightVariant !== 'reference' && rightVariant !== 'infarct' && <g aria-label="Qualitative systolic tricuspid regurgitation jet"><path d="M168 269Q147 242 126 205" fill="none" stroke={pv('alert')} strokeWidth="5" strokeDasharray="5 5" opacity={state.valves.av ? 0 : 0.9} /><Stream route={[...routes.tricuspid].reverse()} time={time} color={pv('alert')} active={!state.valves.av} count={3} /></g>}
    {intervention === 'pulmonary-edema' && <g opacity="0.9"><path d="M26 103Q4 156 30 215M39 104Q23 159 49 215M391 87Q422 137 401 205" fill="none" stroke={pv('fluid')} strokeWidth="8" strokeDasharray="4 6" /><text x="20" y="106" fill={pv('fluid')} fontSize="9">Pulmonary</text><text x="20" y="118" fill={pv('fluid')} fontSize="9">congestion</text></g>}
    <rect x="58" y="446" width="315" height="20" rx="5" fill={pv('panel',0.94)} />
    <text x="216" y="459" textAnchor="middle" fontSize="10" fill={pv('ink')}>{state.phase.short} · AV {state.valves.av ? 'open' : 'closed'} · semilunar {state.valves.semilunar ? 'open' : 'closed'}</text>
  </svg>;
}

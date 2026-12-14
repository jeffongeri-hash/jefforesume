import { useId } from 'react';
import { Label, pv } from '@/components/pathophysiology/sceneKit';

export type SharedHeartLesion =
  | 'normal' | 'asd' | 'vsd' | 'avsd' | 'pda' | 'tof' | 'dtga' | 'coarctation'
  | 'hlhs' | 'tapvr' | 'truncus' | 'pulmonary-atresia' | 'tricuspid-atresia'
  | 'ebstein' | 'interrupted-arch' | 'hcm' | 'hcm-obstructive' | 'aortic-root'
  | 'arterial-wall' | 'electrical' | 'supravalvar-as' | 'pulmonary-stenosis'
  | 'bicuspid-aortic' | 'pompe-hcm' | 'coronary-atherosclerosis';

type Props = {
  lesion: SharedHeartLesion;
  time: number;
  normal?: boolean;
  showLabels?: boolean;
  title?: string;
  associationText?: string;
};

const L = Label;
const blue = () => pv('vein');
const red = () => pv('rbc');
const mixed = () => pv('serosa');

function Flow({ d, time, tone = 'mixed', dashed = false, both = false, width = 4 }: { d: string; time: number; tone?: 'red' | 'blue' | 'mixed'; dashed?: boolean; both?: boolean; width?: number }) {
  const color = tone === 'red' ? red() : tone === 'blue' ? blue() : mixed();
  return <g fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" data-flow-tone={tone}>
    <path d={d} strokeDasharray={dashed ? '4 4' : '10 7'} strokeDashoffset={-time * 90} markerEnd="url(#shared-heart-arrow)" markerStart={both ? 'url(#shared-heart-arrow-back)' : undefined} />
  </g>;
}

function Defect({ x, y, vertical = false, label }: { x: number; y: number; vertical?: boolean; label: string }) {
  return <g aria-label={label} data-lesion-geometry={label}>
    <path d={vertical ? `M${x} ${y - 13}V${y + 13}` : `M${x - 12} ${y}H${x + 12}`} stroke={pv('bg')} strokeWidth="12" strokeLinecap="round" />
    <path d={vertical ? `M${x} ${y - 13}V${y + 13}` : `M${x - 12} ${y}H${x + 12}`} stroke={pv('alert')} strokeWidth="2.5" strokeDasharray="3 2" />
  </g>;
}

function Valve({ x, y, kind, abnormal = false }: { x: number; y: number; kind: 'av' | 'semilunar'; abnormal?: boolean }) {
  return <g fill="none" stroke={abnormal ? pv('alert') : pv('contents')} strokeWidth="3" strokeLinecap="round" aria-label={abnormal ? 'Abnormal valve apparatus' : 'Valve leaflets'}>
    {kind === 'av' ? <><path d={`M${x - 15} ${y - 8}Q${x - 8} ${y + 2} ${x} ${y + 13}`} /><path d={`M${x + 15} ${y - 8}Q${x + 8} ${y + 2} ${x} ${y + 13}`} /></> : <><path d={`M${x - 9} ${y - 3}L${x} ${y + 8}`} /><path d={`M${x + 9} ${y - 3}L${x} ${y + 8}`} /></>}
  </g>;
}

/** An original SVG adaptation of the ECG-atlas four-chamber geometry. Patient right is viewer left. */
export default function SharedHeartCutaway({ lesion, time, normal = false, showLabels = true, title, associationText }: Props) {
  const uid = useId().replace(/:/g, '');
  const active = normal ? 'normal' : lesion;
  const phase = Math.min(3, Math.floor(time * 4));
  const fetal = phase === 0;
  const transition = phase === 1;
  const care = phase === 3;
  const hlhs = active === 'hlhs';
  const hcm = active === 'hcm' || active === 'hcm-obstructive' || active === 'pompe-hcm';
  const ebstein = active === 'ebstein';
  const ta = active === 'tricuspid-atresia';
  const tof = active === 'tof';
  const dtga = active === 'dtga';
  const truncus = active === 'truncus';
  const avsd = active === 'avsd';
  const rootDilation = active === 'aortic-root';
  const electrical = active === 'electrical';
  const paWidth = active === 'pulmonary-atresia' ? 5 : active === 'pulmonary-stenosis' ? 10 : 18;
  const aortaWidth = hlhs ? 6 : active === 'supravalvar-as' ? 12 : 22;
  const label = (x: number, y: number, text: string, anchor: 'start' | 'middle' | 'end' = 'start') => <L show={showLabels} x={x} y={y} anchor={anchor} size={9}>{text}</L>;
  const shuntBoth = transition || care;
  const ductOpen = fetal || transition || ['hlhs', 'pulmonary-atresia', 'interrupted-arch', 'dtga', 'coarctation'].includes(active);
  const ductTone = active === 'pulmonary-atresia' ? 'blue' : active === 'hlhs' || active === 'interrupted-arch' || active === 'coarctation' ? 'red' : 'mixed';

  return <svg viewBox="0 0 520 390" role="img" aria-label={`${title ?? active}: anterior four-chamber cutaway, great vessels and phase-dependent circulation`} data-cardiac-lesion={active} data-anatomy-phase={phase} data-playback-time={time} className="patho-scene block h-auto w-full rounded-lg">
    <title>{title ?? `Four-chamber heart: ${active}`}</title>
    <desc>Patient right is viewer left. Right atrium and crescentic right ventricle wrap around the thicker left ventricle. The posterior left atrium is exposed. This is a schematic cutaway, not diagnostic imaging. Shunt direction varies with pressure and resistance.</desc>
    <defs>
      <linearGradient id={`${uid}-myocardium`} x1="0" y1="0" x2="1" y2="1"><stop stopColor={pv('serosa')} /><stop offset=".55" stopColor={pv('wall')} /><stop offset="1" stopColor={pv('vessel', .85)} /></linearGradient>
      <marker id="shared-heart-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0L7 3.5L0 7Z" fill={pv('ink')} /></marker>
      <marker id="shared-heart-arrow-back" markerWidth="7" markerHeight="7" refX="1" refY="3.5" orient="auto-start-reverse"><path d="M7 0L0 3.5L7 7Z" fill={pv('ink')} /></marker>
    </defs>
    <rect width="520" height="390" fill={pv('bg')} />
    <text x="14" y="18" fontSize="10" fontWeight="700" fill={pv('ink')}>ANTERIOR CUTAWAY · PATIENT RIGHT = VIEWER LEFT</text>
    <text x="14" y="33" fontSize="9" fill={pv('ink', .7)}>{fetal ? 'Fetal connections: foramen ovale + ductus arteriosus' : transition ? 'Postnatal transition: resistance and shunt direction change' : care ? 'Correction principle: dashed repair targets; not a procedural simulation' : 'Postnatal anatomy and lesion-specific physiology'}</text>
    {associationText && <text x="14" y="48" fontSize="9" fontWeight="700" fill={pv('primary')} style={{paintOrder:'stroke',stroke:pv('bg'),strokeWidth:3}}>{associationText}</text>}

    {/* Systemic and pulmonary venous connections. */}
    <path d="M116 47V132M105 337V226" fill="none" stroke={blue()} strokeWidth="17" strokeLinecap="round" />
    {active !== 'tapvr' && <path d="M418 130Q374 130 333 145M420 151Q374 151 333 158" fill="none" stroke={red()} strokeWidth="10" strokeLinecap="round" />}
    {active === 'tapvr' && <g aria-label="Total anomalous pulmonary venous return: confluence drains to systemic venous pathway rather than directly to left atrium">
      <path d="M420 122Q379 105 342 122Q311 112 294 95V57H122V126" fill="none" stroke={red()} strokeWidth="11" strokeLinejoin="round" />
      <path d="M337 120H409" stroke={mixed()} strokeWidth="15" strokeLinecap="round" />
      {label(354,103,'Common pulmonary venous confluence','middle')}
      {label(300,51,'Anomalous drainage route varies')}
    </g>}

    {/* Myocardial silhouette and exposed chambers. */}
    <path d="M137 118Q104 112 94 155Q82 199 102 237Q94 296 157 337Q215 369 260 352Q337 332 365 264Q380 208 344 139Q319 111 286 124Q249 104 214 123Q176 107 137 118Z" fill={`url(#${uid}-myocardium)`} stroke={pv('serosa')} strokeWidth="3" />
    <path d="M123 139Q99 139 101 177Q102 204 126 218Q150 224 171 207L174 154Q151 137 123 139Z" fill={blue()} fillOpacity=".45" stroke={pv('ink', .65)} strokeWidth="2" />
    <path d="M289 137Q315 123 337 146Q349 172 330 204Q304 218 278 204Q267 167 289 137Z" fill={red()} fillOpacity=".43" stroke={pv('ink', .65)} strokeWidth="2" />
    <path d={ebstein ? 'M126 247Q109 273 130 313Q153 335 193 341Q209 320 204 286Q188 259 164 250Z' : ta ? 'M139 248Q126 270 143 296Q159 306 178 300Q184 278 174 254Z' : 'M134 225Q111 245 125 289Q140 323 190 345Q214 337 211 306Q201 257 174 232Q153 221 134 225Z'} fill={blue()} fillOpacity=".47" stroke={tof || active === 'pulmonary-atresia' ? pv('alert') : pv('ink', .65)} strokeWidth={tof || active === 'pulmonary-atresia' ? 10 : 2.5} />
    <path d={hlhs ? 'M252 243Q265 233 276 248Q285 278 263 324Q248 306 247 278Z' : hcm ? 'M254 222Q286 203 316 232Q339 276 286 337Q254 347 233 320Q225 267 254 222Z' : 'M255 222Q286 207 315 233Q342 277 299 329Q275 353 254 349Q225 322 226 279Q230 242 255 222Z'} fill={red()} fillOpacity=".43" stroke={hcm ? pv('serosa') : pv('ink', .65)} strokeWidth={hcm ? 16 : hlhs ? 3 : 8} />
    <path d={hcm ? 'M236 205Q220 246 231 285Q239 318 255 347' : 'M237 202Q230 242 231 278Q232 320 254 349'} fill="none" stroke={pv('ink', .65)} strokeWidth={hcm ? 22 : 12} strokeLinecap="round" />
    {ebstein && <path d="M176 155Q193 205 190 257Q184 278 169 285L125 252Q145 224 176 220Z" fill={mixed()} fillOpacity=".35" stroke={pv('alert')} strokeWidth="2" strokeDasharray="5 3" />}

    {/* Atrial and ventricular septa, with lesion-specific discontinuities. */}
    <path d="M235 137V205" stroke={pv('ink', .65)} strokeWidth="10" strokeLinecap="round" />
    {(active === 'asd' || avsd || ta || active === 'dtga' || hlhs || ebstein || fetal) && <Defect x={235} y={174} vertical label={avsd ? 'Primum atrial septal component' : fetal ? 'Normal fetal foramen ovale' : 'Atrial-level communication'} />}
    {(active === 'vsd' || avsd || tof || truncus || active === 'dtga' || ta || active === 'interrupted-arch') && <Defect x={233} y={270} vertical label={avsd ? 'Inlet ventricular septal component' : tof ? 'Malalignment perimembranous VSD' : 'Ventricular septal defect'} />}
    {avsd && <g aria-label="Common atrioventricular junction and common AV valve"><path d="M164 211H286" stroke={pv('bg')} strokeWidth="17" /><path d="M172 207Q220 232 280 207M178 216Q224 190 276 216" fill="none" stroke={pv('alert')} strokeWidth="4" />{label(337,232,'Common AV junction / valve')}</g>}
    {!avsd && <>
      <Valve x={174} y={ebstein ? 257 : 220} kind="av" abnormal={ebstein || ta} />
      <Valve x={278} y={215} kind="av" abnormal={hlhs} />
    </>}
    {ta && <path d="M153 214H190" stroke={pv('alert')} strokeWidth="12" strokeLinecap="round" />}
    {ebstein && label(72,272,'Apically displaced tricuspid leaflets')}
    {ebstein && label(75,286,'Atrialized proximal RV')}

    {/* Great arteries: ventriculoarterial connections are lesion-specific. */}
    {truncus ? <g aria-label="Common arterial trunk with pulmonary branches and associated VSD">
      <path d="M233 273Q242 201 266 136V53" fill="none" stroke={mixed()} strokeWidth="29" strokeLinecap="round" />
      <path d="M264 100Q214 72 166 93M265 99Q321 71 386 89" fill="none" stroke={mixed()} strokeWidth="15" strokeLinecap="round" />
      {label(277,45,'Common arterial trunk')}
      {label(346,112,'Pulmonary branches')}
    </g> : <>
      <path d={dtga ? 'M169 272Q194 207 239 153Q277 88 302 65Q327 47 351 65' : hlhs ? 'M274 262Q286 206 302 146V68Q321 49 343 65' : tof ? 'M230 268Q257 205 283 149V67Q316 40 351 66' : 'M277 266Q291 210 304 147V68Q326 45 351 66'} fill="none" stroke={red()} strokeWidth={aortaWidth} strokeLinecap="round" />
      <path d="M306 68L299 40M326 61L329 34M346 65L363 42" fill="none" stroke={red()} strokeWidth={hlhs ? 4 : 9} strokeLinecap="round" />
      <path d={dtga ? 'M279 260Q251 198 222 150Q202 101 170 92M221 150Q271 94 385 100' : 'M174 257Q190 211 203 160Q210 101 246 94Q300 85 387 99M245 94Q205 86 167 96'} fill="none" stroke={blue()} strokeWidth={paWidth} strokeLinecap="round" />
      {active === 'pulmonary-atresia' && <path d="M165 246L189 270M189 246L165 270" stroke={pv('alert')} strokeWidth="5" />}
      {active === 'pulmonary-stenosis' && <path d="M179 231L198 250M198 231L179 250" stroke={pv('alert')} strokeWidth="4" />}
      <Valve x={190} y={239} kind="semilunar" abnormal={active === 'pulmonary-atresia' || active === 'pulmonary-stenosis'} />
      <Valve x={286} y={238} kind="semilunar" abnormal={hlhs || active === 'bicuspid-aortic'} />
    </>}
    {active === 'bicuspid-aortic' && label(353,247,'Bicuspid aortic valve')}
    {hlhs && label(356,302,'Hypoplastic LV / mitral + aortic valves')}
    {hlhs && label(372,81,'Hypoplastic ascending aorta')}
    {tof && <g>{label(52,318,'RV free-wall hypertrophy')}{label(363,174,'Overriding aorta')}<path d="M183 225L202 201" stroke={pv('alert')} strokeWidth="8" />{label(64,205,'RVOT / infundibular obstruction')}</g>}
    {dtga && <g>{label(350,44,'Aorta arises from RV')}{label(358,126,'PA arises from LV')}{label(351,283,'Parallel circuits require mixing')}</g>}
    {active === 'coarctation' && <g aria-label="Juxtaductal aortic narrowing"><path d="M337 54L353 76M353 54L337 76" stroke={pv('alert')} strokeWidth="4" />{label(365,53,'Isthmic narrowing')}</g>}
    {active === 'interrupted-arch' && <g aria-label="Anatomic discontinuity of the aortic arch"><path d="M325 48L353 83" stroke={pv('bg')} strokeWidth="30" /><path d="M327 48L338 62M347 70L356 82" stroke={pv('alert')} strokeWidth="4" />{label(369,43,'Actual arch interruption')}</g>}
    {rootDilation && <g aria-label="Aortic root dilation, not a guaranteed aneurysm in every patient"><path d="M290 181Q260 147 297 116Q332 139 309 181" fill={red()} fillOpacity=".35" stroke={pv('alert')} strokeWidth="3" />{label(348,167,'Aortic root / sinuses')}</g>}
    {active === 'arterial-wall' && <g aria-label="Arterial media fragility without implying uniform dilation"><path d="M294 181Q316 141 307 99" fill="none" stroke={pv('alert')} strokeWidth="3" strokeDasharray="3 4" />{label(350,171,'Fragile arterial media')}</g>}
    {active === 'supravalvar-as' && <g><path d="M294 91H320" stroke={pv('alert')} strokeWidth="7" />{label(348,96,'Supravalvar narrowing')}</g>}
    {hcm && <g>{label(357,318,hcm && active === 'pompe-hcm' ? 'Infantile hypertrophic cardiomyopathy pattern' : 'Hypertrophied myocardium')}{label(67,232,'Distribution varies; not always septal')}</g>}
    {active === 'hcm-obstructive' && <g><path d="M269 234Q281 217 293 232" fill="none" stroke={pv('alert')} strokeWidth="5" />{label(350,267,'LVOT obstruction only in obstructive phenotype')}</g>}
    {electrical && <g aria-label="Structurally normal heart with an electrical conduction inset"><rect x="354" y="255" width="145" height="68" rx="6" fill={pv('panel')} stroke={pv('ink', .4)} /><path d="M362 291H379L388 275L399 308L410 260L421 296H433L442 283L452 296H489" fill="none" stroke={pv('alert')} strokeWidth="2.5" />{label(426,247,'Electrical substrate · no invented structural defect','middle')}</g>}
    {active === 'coronary-atherosclerosis' && <g aria-label="Coronary atherosclerosis without a congenital structural defect"><path d="M285 134Q323 183 325 242Q320 287 290 324M174 147Q198 179 202 220" fill="none" stroke={pv('rbc')} strokeWidth="5" /><path d="M316 221Q329 217 329 235Q318 244 313 232Z" fill={pv('mucus')} stroke={pv('alert')} strokeWidth="2" />{label(350,221,'Coronary plaque · chronic LDL exposure')}{label(351,237,'Not a septal / valvular malformation')}</g>}

    {/* Ductus arteriosus joins the aortic isthmus to the left pulmonary artery. */}
    {(ductOpen || active === 'pda') && <g aria-label="Ductus arteriosus between aortic isthmus and left pulmonary artery">
      <path d="M335 73Q292 49 251 93" fill="none" stroke={ductTone === 'red' ? red() : ductTone === 'blue' ? blue() : mixed()} strokeWidth={active === 'pda' ? 10 : 7} strokeDasharray={care && active === 'normal' ? '2 6' : undefined} />
      {label(395,67,active === 'pda' ? 'PDA: isthmus → LPA connection' : 'Ductus arteriosus')}
      {(active === 'pda' || transition) && <Flow d="M331 73Q291 53 254 91" time={time} tone={fetal ? 'blue' : 'red'} both={transition} width={3} />}
    </g>}

    {/* Directed flow is illustrative and changes with phase, not a fixed universal shunt. */}
    <Flow d="M116 57V126" time={time} tone="blue" />
    {active !== 'tapvr' && <Flow d="M411 132Q369 132 337 146" time={time} tone="red" />}
    {(active === 'asd' || avsd || ta || active === 'dtga' || hlhs || ebstein || fetal) && <Flow d={fetal || ta || hlhs ? 'M224 174H144' : 'M144 174H224'} time={time} tone="mixed" both={shuntBoth} />}
    {(active === 'vsd' || avsd || tof || truncus || active === 'dtga' || ta || active === 'interrupted-arch') && <Flow d={tof ? 'M157 270H224' : 'M278 270H244'} time={time} tone={tof ? 'blue' : 'mixed'} both={shuntBoth} />}
    {care && <g aria-label="Surgical correction principle"><path d="M212 155L257 193M211 251L254 288" stroke={pv('fluid')} strokeWidth="3" strokeDasharray="4 3" />{label(392,348,'Dashed lines = repair / palliation targets, not one universal operation')}</g>}

    {label(122,177,'RA','middle')}{label(158,287,'RV','middle')}{label(309,174,'LA','middle')}{label(276,292,'LV','middle')}
    {label(52,70,'SVC')}{label(54,316,'IVC')}{label(376,179,active === 'tapvr' ? 'PV do not enter LA directly' : 'Pulmonary veins')}
    {label(338,219,'Mitral')}{label(53,232,'Tricuspid')}
    {label(369,36,'Aortic arch')}{label(376,119,'Pulmonary arteries')}

    <g transform="translate(14 353)">
      <rect width="492" height="28" rx="5" fill={pv('panel')} stroke={pv('ink', .25)} />
      <path d="M12 10H36" stroke={blue()} strokeWidth="5" /><text x="42" y="13" fontSize="9" fill={pv('ink')}>lower oxygenation</text>
      <path d="M139 10H163" stroke={red()} strokeWidth="5" /><text x="169" y="13" fontSize="9" fill={pv('ink')}>higher oxygenation</text>
      <path d="M281 10H305" stroke={mixed()} strokeWidth="5" strokeDasharray="4 3" /><text x="311" y="13" fontSize="9" fill={pv('ink')}>mixing / variable</text>
      <text x="12" y="24" fontSize="8" fill={pv('ink', .75)}>Arrows are conceptual. Direction and magnitude depend on phase, pressure and resistance; PGE1 is lesion-specific, never universal.</text>
    </g>
  </svg>;
}

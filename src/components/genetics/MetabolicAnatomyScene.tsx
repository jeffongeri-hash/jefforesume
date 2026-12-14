import type { GeneticDisorder } from '@/data/genetics';
import { geneticAnimationState } from '@/data/genetics/animation';
import { METABOLIC_ANATOMY, type MetabolicAnatomy as MetabolicConfig } from '@/data/genetics/metabolicAnatomy';
import { pv } from '@/components/pathophysiology/sceneKit';
import SharedHeartCutaway from '@/components/anatomy/SharedHeartCutaway';
import type { GeneticStructure } from '@/components/genetics/GeneticDisorderScene';

type Props = { disorder: GeneticDisorder; config: MetabolicConfig; time: number; normal: boolean; staticMode: boolean; selected?: GeneticStructure | null; onSelect?: (id: GeneticStructure) => void };
const ink = (a = .75) => pv('ink', a);

function Mito({ abnormal }: { abnormal: boolean }) {
  return <g aria-label="Mitochondrion with inner-membrane cristae and matrix"><path d="M121 105Q157 67 244 82Q314 91 324 153Q322 219 245 239Q160 244 117 198Q86 150 121 105Z" fill={pv('serosa', .2)} stroke={abnormal ? pv('alert') : ink()} strokeWidth="3" /><path d="M134 115Q162 91 190 115T245 115T303 135M119 151Q151 126 179 153T234 151T313 165M124 190Q154 163 183 190T241 190T298 190" fill="none" stroke={pv('serosa')} strokeWidth="4" /><text x="141" y="101" fontSize="10" fontWeight="700" fill={pv('ink')}>MITOCHONDRIAL MATRIX</text></g>;
}
function Lysosome({ abnormal, progress, id }: { abnormal: boolean; progress: number; id: string }) {
  const count = abnormal ? 4 + Math.round(progress * 12) : 3;
  const r = abnormal ? 67 + progress * 7 : 56;
  return <g aria-label={`${abnormal ? 'Enlarged substrate-filled' : 'Normal'} single-membrane acidic lysosome`}>
    <circle cx="231" cy="163" r={r} fill={pv('fluid', abnormal ? .2 : .12)} stroke={abnormal ? pv('alert') : pv('serosa')} strokeWidth="4" />
    <circle cx="231" cy="163" r={r - 6} fill="none" stroke={ink(.35)} strokeWidth="1" />
    <text x="231" y={163-r-10} textAnchor="middle" fontSize="10" fontWeight="700" fill={pv('ink')}>LYSOSOME · single membrane · acidic lumen</text>
    {Array.from({ length: count }, (_, i) => {
      const x = 185 + (i % 4) * 28, y = 130 + Math.floor(i / 4) * 26;
      if (id === 'gaucher-disease') return <path key={i} d={`M${x-9} ${y-5}l18 10M${x-8} ${y+1}l14 7M${x-5} ${y-9}l15 8`} stroke={pv('alert')} strokeWidth="2.5" opacity={abnormal ? .8 : .3} />;
      if (id === 'pompe-disease') return <path key={i} d={`M${x} ${y-7}l7 4v8l-7 4l-7-4v-8Z`} fill={pv('mucus', abnormal ? .75 : .3)} stroke={pv('alert', .7)} />;
      return <circle key={i} cx={x} cy={y} r={abnormal ? 7 : 4} fill={pv('alert', abnormal ? .65 : .25)} stroke={pv('ink', .5)} />;
    })}
  </g>;
}
function Golgi({ abnormal }: { abnormal: boolean }) {
  return <g aria-label="Rough endoplasmic reticulum and trans-Golgi copper transport"><path d="M83 117Q126 90 167 114M82 132Q126 105 170 130M90 148Q131 125 166 145" fill="none" stroke={pv('serosa')} strokeWidth="5" /><text x="76" y="102" fontSize="9" fill={pv('ink')}>Rough ER</text>{[0,1,2,3].map(i => <path key={i} d={`M197 ${112+i*22}Q244 ${91+i*22} 302 ${112+i*22}`} fill="none" stroke={abnormal ? pv('alert') : pv('serosa')} strokeWidth="8" strokeLinecap="round" />)}<text x="214" y="213" fontSize="10" fontWeight="700" fill={pv('ink')}>TRANS-GOLGI · ATP7B</text></g>;
}
function Reaction({ config, abnormal, progress, time }: { config: MetabolicConfig; abnormal: boolean; progress: number; time: number }) {
  const special = config.organelle === 'hepcidin' || config.organelle === 'adrenal';
  if (special) return null;
  const y = config.organelle === 'lysosome' ? 256 : 269;
  return <g aria-label={`${config.substrate} to ${config.product} through ${config.enzyme}`}>
    <rect x="38" y={y-22} width="308" height="55" rx="7" fill={pv('panel', .88)} stroke={ink(.3)} />
    <text x="49" y={y-5} fontSize="10" fontWeight="700" fill={pv('ink')}>{config.enzyme}</text>
    <text x="49" y={y+13} fontSize="9" fill={pv('ink')}>{config.substrate}</text>
    <path d="M181 260H242" stroke={abnormal ? pv('alert') : pv('fluid')} strokeWidth="3" strokeDasharray={abnormal ? '3 4' : '8 5'} strokeDashoffset={-time*50} markerEnd="url(#metab-arrow)" />
    {abnormal && <path d="M201 245L222 273M222 245L201 273" stroke={pv('alert')} strokeWidth="4" />}
    <text x="252" y={y+13} fontSize="9" fill={pv('ink')}>{config.product}</text>
    {abnormal && <text x="49" y={y+27} fontSize="9" fontWeight="700" fill={pv('alert')}>↑ {config.accumulated}</text>}
  </g>;
}
function HepcidinPanel({ abnormal, progress }: { abnormal: boolean; progress: number }) {
  return <g aria-label="Hepatic hepcidin control of ferroportin iron export"><path d="M38 104Q101 63 164 104V191Q101 228 38 191Z" fill={pv('serosa', .2)} stroke={ink()} /><text x="52" y="91" fontSize="10" fontWeight="700" fill={pv('ink')}>HEPATOCYTE</text><text x="52" y="127" fontSize="10" fill={pv('ink')}>HFE / BMP signaling</text><text x="52" y="151" fontSize="11" fontWeight="700" fill={abnormal ? pv('alert') : pv('ink')}>Hepcidin {abnormal ? '↓' : 'regulated'}</text><path d="M166 145H213" stroke={pv('fluid')} strokeWidth="3" markerEnd="url(#metab-arrow)" /><rect x="219" y="85" width="116" height="151" rx="26" fill={pv('serosa', .18)} stroke={ink()} /><text x="230" y="107" fontSize="9" fill={pv('ink')}>ENTEROCYTE / MACROPHAGE</text><path d="M248 142V205" stroke={pv('rbc')} strokeWidth="12" /><path d="M302 142V205" stroke={pv('rbc')} strokeWidth="12" /><path d="M275 147V195" stroke={abnormal ? pv('alert') : pv('fluid')} strokeWidth="8" markerEnd="url(#metab-arrow)" /><text x="235" y="226" fontSize="9" fill={pv('ink')}>Ferroportin gate {abnormal ? 'persists' : 'internalizes'}</text>{abnormal && Array.from({length:4+Math.round(progress*8)},(_,i)=><circle key={i} cx={62+(i%4)*25} cy={176+Math.floor(i/4)*20} r="5" fill={pv('alert')} />)}</g>;
}
function AdrenalPathway({ abnormal, time }: { abnormal: boolean; time: number }) {
  return <g aria-label="Adrenal cortical steroidogenesis through 21-hydroxylase"><text x="52" y="91" fontSize="10" fontWeight="700" fill={pv('ink')}>ADRENAL CORTICAL CELL · smooth ER + mitochondria</text><path d="M66 125H288M66 177H288M66 229H288" stroke={ink(.25)} strokeWidth="2" /><text x="44" y="116" fontSize="9" fill={pv('ink')}>Zona glomerulosa</text><text x="44" y="168" fontSize="9" fill={pv('ink')}>Zona fasciculata</text><text x="44" y="221" fontSize="9" fill={pv('ink')}>Androgen pathway</text><text x="82" y="143" fontSize="10" fill={pv('ink')}>Progesterone</text><text x="82" y="195" fontSize="10" fill={pv('ink')}>17-OH-progesterone</text><text x="82" y="247" fontSize="10" fill={pv('ink')}>DHEA / androgens {abnormal ? '↑' : ''}</text><path d="M183 137H240M194 189H240" stroke={abnormal ? pv('alert') : pv('fluid')} strokeWidth="3" strokeDasharray={abnormal ? '3 4' : '8 5'} strokeDashoffset={-time*40} markerEnd="url(#metab-arrow)" />{abnormal && <><path d="M204 123L225 150M225 123L204 150M204 175L225 202M225 175L204 202" stroke={pv('alert')} strokeWidth="4" /><path d="M187 195Q240 213 282 235" fill="none" stroke={pv('alert')} strokeWidth="3" markerEnd="url(#metab-arrow)" /></>}<text x="251" y="143" fontSize="10" fill={pv('ink')}>DOC → aldosterone</text><text x="251" y="195" fontSize="10" fill={pv('ink')}>11-deoxycortisol → cortisol</text><text x="62" y="279" fontSize="10" fontWeight="700" fill={pv('ink')}>CYP21A2 · 21-hydroxylase {abnormal ? 'blocked' : 'active'} · ACTH {abnormal ? '↑' : 'feedback-regulated'}</text></g>;
}

function MyofiberOrgan({ abnormal, progress }: { abnormal: boolean; progress: number }) {
  return <g aria-label="Infantile hypertrophic heart and late-onset skeletal respiratory myofiber emphasis"><svg x="370" y="48" width="225" height="168" viewBox="0 0 520 390"><SharedHeartCutaway lesion={abnormal ? 'pompe-hcm' : 'normal'} time={.55} normal={!abnormal} showLabels={false} title="Pompe infantile hypertrophic cardiomyopathy example" /></svg><text x="379" y="221" fontSize="9" fontWeight="700" fill={pv('ink')}>INFANTILE: HCM + respiratory weakness</text>{[0,1,2].map(i => <g key={i}><path d={`M374 ${238+i*28}Q465 ${226+i*28} 590 ${238+i*28}V${258+i*28}Q476 ${270+i*28} 374 ${258+i*28}Z`} fill={pv('muscle', .5)} stroke={abnormal ? pv('alert') : ink()} />{[0,1,2,3,4,5,6].map(j => <path key={j} d={`M${392+j*29} ${236+i*28}V${260+i*28}`} stroke={pv('serosa')} strokeWidth={abnormal ? 1 : 3} strokeDasharray={abnormal ? `${2+progress*5} 4` : undefined} />)}</g>)}<text x="379" y="340" fontSize="9" fontWeight="700" fill={pv('ink')}>LATE-ONSET: skeletal / respiratory myofiber</text></g>;
}
function MacrophageOrgan({ abnormal, progress }: { abnormal: boolean; progress: number }) {
  return <g aria-label="Gaucher macrophages in spleen, liver and bone marrow"><path d="M384 74Q460 45 548 73Q566 106 532 128Q454 141 391 119Z" fill={pv('wall', .5)} stroke={ink()} /><text x="385" y="62" fontSize="10" fill={pv('ink')}>LIVER · hepatosplenomegaly is variable</text><path d="M567 72Q603 92 579 132Q552 145 540 116Q541 82 567 72Z" fill={pv('serosa', .55)} stroke={ink()} /><text x="550" y="153" fontSize="9" fill={pv('ink')}>SPLEEN</text><path d="M391 185L561 185L578 219L548 255H410L378 222Z" fill={pv('contents', .25)} stroke={ink()} strokeWidth="5" /><path d="M412 201H546V239H412Z" fill={pv('serosa', .25)} stroke={ink()} /><text x="385" y="275" fontSize="10" fill={pv('ink')}>BONE MARROW · cytopenia / bone disease</text><path d="M421 89Q446 64 474 85Q499 79 510 101Q501 126 475 122Q449 139 425 119Z" fill={pv('fluid', .2)} stroke={abnormal ? pv('alert') : ink()} strokeWidth="2" /><circle cx="447" cy="96" r="8" fill={pv('serosa')} />{abnormal && Array.from({length:7+Math.round(progress*5)},(_,i)=><path key={i} d={`M${461+(i%3)*10} ${88+Math.floor(i/3)*8}l17 5`} stroke={pv('alert')} strokeWidth="2" />)}<text x="402" y="305" fontSize="9" fill={pv('ink')}>Gaucher cell: “wrinkled tissue-paper”</text><text x="402" y="320" fontSize="9" fill={pv('ink')}>cytoplasm is a schematic histology cue.</text><text x="402" y="340" fontSize="9" fill={pv('ink')}>Neuronopathic types are separate phenotypes.</text></g>;
}
function GenericOrgan({ config, abnormal, progress }: { config: MetabolicConfig; abnormal: boolean; progress: number }) {
  const brain = config.organ === 'liver-brain' || config.organ === 'neuron';
  return <g aria-label={config.tissue}>
    <text x="375" y="64" fontSize="10" fontWeight="700" fill={pv('ink')}>DOWNSTREAM ORGAN ANATOMY</text>
    {(config.organ === 'liver-brain' || config.organ === 'liver-lens' || config.organ === 'liver-muscle' || config.organ === 'liver-pancreas') && <><path d="M375 105Q448 66 560 91Q590 117 557 158Q480 179 395 153Q371 139 375 105Z" fill={pv('wall', .5)} stroke={abnormal ? pv('alert') : ink()} strokeWidth="2" /><text x="384" y="89" fontSize="9" fill={pv('ink')}>LIVER / HEPATOCYTE EFFECT</text>{abnormal && Array.from({length:Math.round(progress*9)},(_,i)=><circle key={i} cx={407+(i%5)*29} cy={112+Math.floor(i/5)*25} r="5" fill={pv('alert')} />)}</>}
    {brain && <><path d="M413 206Q382 169 418 139Q451 111 491 136Q540 115 567 153Q597 188 565 217Q552 256 511 246Q468 268 433 240Z" fill={pv('fluid', .2)} stroke={abnormal ? pv('alert') : ink()} strokeWidth="3" /><path d="M433 159Q456 139 473 161T511 157T550 175M426 193Q449 174 468 196T509 190T552 207M452 225Q477 203 497 227" fill="none" stroke={pv('serosa')} strokeWidth="4" /><text x="402" y="280" fontSize="9" fill={pv('ink')}>{config.organelle === 'mitochondrion' ? 'BRAIN · acute metabolic crisis risk' : 'BRAIN · exposure / storage effect'}</text></>}
    {config.organ === 'neuron' && <><circle cx="465" cy="227" r={abnormal ? 42 : 31} fill={pv('fluid', .2)} stroke={abnormal ? pv('alert') : ink()} strokeWidth="3" /><path d="M431 211L385 181M438 244L393 278M491 207L540 167M495 244L558 275M467 267V319" stroke={ink()} strokeWidth="4" /><text x="402" y="343" fontSize="9" fill={pv('ink')}>NEURON · perikaryon, dendrites and axon</text></>}
    {config.organ === 'kidney-heart' && <><path d="M427 92C371 75 368 190 421 190Q459 172 438 145Q468 112 427 92Z" fill={pv('serosa', .4)} stroke={abnormal ? pv('alert') : ink()} strokeWidth="3" /><path d="M492 211Q448 172 484 130Q520 103 548 135Q584 125 591 160Q597 205 540 246Z" fill={pv('rbc', .25)} stroke={abnormal ? pv('alert') : ink()} strokeWidth="3" /><text x="381" y="217" fontSize="9" fill={pv('ink')}>KIDNEY</text><text x="511" y="266" fontSize="9" fill={pv('ink')}>HEART / VASCULAR CELL EFFECTS</text></>}
    {config.organ === 'skeleton' && <><path d="M417 84V239M544 84V239" stroke={pv('contents')} strokeWidth="28" /><path d="M394 163H567M394 181H567" stroke={abnormal ? pv('alert') : pv('fluid')} strokeWidth={abnormal ? 14 : 8} /><text x="390" y="276" fontSize="9" fill={pv('ink')}>CARTILAGE / GROWTH PLATE + VALVE / CNS EFFECTS</text></>}
    {config.organ === 'liver-lens' && <><ellipse cx="482" cy="231" rx="57" ry="38" fill={pv('fluid', abnormal ? .4 : .15)} stroke={abnormal ? pv('alert') : ink()} strokeWidth="3" /><text x="415" y="290" fontSize="9" fill={pv('ink')}>LENS · galactitol-related injury concept</text></>}
    {config.organ === 'liver-muscle' && <>{[0,1,2].map(i=><g key={i}><path d={`M382 ${205+i*29}H578V${225+i*29}H382Z`} fill={pv('muscle', .45)} stroke={ink()} /><path d={`M407 ${205+i*29}V${225+i*29}M450 ${205+i*29}V${225+i*29}M493 ${205+i*29}V${225+i*29}M536 ${205+i*29}V${225+i*29}`} stroke={pv('serosa')} strokeWidth="3" /></g>)}<text x="385" y="310" fontSize="9" fill={pv('ink')}>MYOFIBERS + LIVER · fasting energy demand</text></>}
    {config.organ === 'liver-pancreas' && <><path d="M392 213Q465 179 553 210Q576 237 546 254Q462 266 402 245Z" fill={pv('serosa', .4)} stroke={abnormal ? pv('alert') : ink()} /><text x="401" y="285" fontSize="9" fill={pv('ink')}>PANCREAS / MYOCARDIUM · iron toxicity varies</text></>}
    {config.organ === 'adrenal' && <><path d="M431 190C371 176 374 294 425 291Q459 271 439 244Q467 214 431 190Z" fill={pv('serosa', .35)} stroke={ink()} /><path d="M418 112Q477 68 534 119L504 184L448 183Z" fill={pv('mucus', .5)} stroke={abnormal ? pv('alert') : ink()} strokeWidth={abnormal ? 6 : 2} /><path d="M442 119Q478 96 510 122L493 157H459Z" fill={pv('serosa', .45)} /><text x="395" y="96" fontSize="9" fill={pv('ink')}>ADRENAL CORTEX</text><text x="464" y="176" fontSize="8" fill={pv('ink')}>MEDULLA</text><text x="386" y="320" fontSize="9" fill={pv('ink')}>KIDNEY BELOW · cortisol / aldosterone deficit varies</text></>}
    {abnormal && <text x="377" y="361" fontSize="9" fontWeight="700" fill={pv('alert')}>{config.accumulated}</text>}
  </g>;
}

export default function MetabolicAnatomyScene({ disorder, config, time, normal, staticMode, selected, onSelect }: Props) {
  const state = geneticAnimationState(disorder, normal ? 0 : time);
  const progress = normal ? 0 : Math.min(1, Math.max(0, (time - .15) * 1.25));
  const abnormal = !normal;
  return <div className="relative min-w-0" data-testid="genetic-causal-animation" data-disorder={disorder.id} data-motion-kind={state.kind} data-causal-phase={state.phase} data-state-key={state.stateKey} data-metabolic-organelle={config.organelle} data-static-state={staticMode ? (normal ? 'normal' : 'abnormal') : undefined}>
    <svg viewBox="0 0 620 400" role="img" aria-label={`${normal ? 'Normal' : disorder.name} ${config.orientation}`} data-playback-time={staticMode ? undefined : time} className="patho-scene block h-auto w-full rounded-lg">
      <title>{`${normal ? 'Normal reference' : disorder.name}: ${config.enzyme}`}</title><desc>{`${config.orientation} ${config.substrate} to ${config.product}. ${abnormal ? config.accumulated : 'Unblocked pathway.'}`}</desc>
      <defs><marker id="metab-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0L7 3.5L0 7Z" fill={pv('ink')} /></marker></defs>
      <rect width="620" height="400" fill={pv('bg')} />
      <text x="14" y="18" fontSize="11" fontWeight="700" fill={pv('ink')}>{normal ? 'NORMAL PATHWAY / SAME SCALE' : disorder.name.toUpperCase()} · {disorder.gene}</text>
      <text x="14" y="34" fontSize="9" fill={ink()}>WHAT AM I LOOKING AT? {config.organelle.toUpperCase()} → exact reaction → recognizable organ consequence</text>
      <rect x="15" y="45" width="340" height="310" rx="42" fill={pv('serosa', .08)} stroke={ink(.45)} strokeWidth="2" />
      <text x="27" y="65" fontSize="9" fill={ink()}>CELL CROSS-SECTION</text><circle cx="72" cy="94" r="30" fill={pv('fluid', .18)} stroke={ink()} strokeWidth="2" /><circle cx="72" cy="94" r="8" fill={pv('serosa', .45)} /><text x="42" y="137" fontSize="9" fill={pv('ink')}>NUCLEUS</text><text x="28" y="157" fontSize="9" fill={ink()}>CYTOSOL</text>
      {config.organelle === 'lysosome' && <Lysosome abnormal={abnormal} progress={progress} id={config.id} />}
      {config.organelle === 'mitochondrion' && <Mito abnormal={abnormal} />}
      {config.organelle === 'golgi' && <Golgi abnormal={abnormal} />}
      {config.organelle === 'cytosol' && <g aria-label="Cytosolic reaction compartment"><path d="M126 92Q210 48 307 104Q335 170 286 220Q201 249 126 207Q90 149 126 92Z" fill={pv('fluid', .08)} stroke={pv('fluid')} strokeWidth="2" strokeDasharray="6 4" /><text x="159" y="108" fontSize="11" fontWeight="700" fill={pv('ink')}>CYTOSOLIC REACTION</text></g>}
      {config.organelle === 'hepcidin' ? <HepcidinPanel abnormal={abnormal} progress={progress} /> : config.organelle === 'adrenal' ? <AdrenalPathway abnormal={abnormal} time={time} /> : <Reaction config={config} abnormal={abnormal} progress={progress} time={time} />}
      <rect x="365" y="45" width="240" height="310" rx="10" fill={pv('panel', .3)} stroke={ink(.3)} />
      {config.organ === 'myofiber' ? <MyofiberOrgan abnormal={abnormal} progress={progress} /> : config.organ === 'macrophage' ? <MacrophageOrgan abnormal={abnormal} progress={progress} /> : <GenericOrgan config={config} abnormal={abnormal} progress={progress} />}
      {state.careProgress > .5 && abnormal && <g aria-label="Mechanism-specific therapy target"><rect x="24" y="365" width="580" height="26" rx="5" fill={pv('fluid', .12)} stroke={pv('fluid')} /><text x="34" y="382" fontSize="9" fill={pv('ink')}>THERAPY TARGET: {config.therapy}</text></g>}
      {!(state.careProgress > .5 && abnormal) && <text x="24" y="382" fontSize="9" fill={ink()}>Normal / abnormal at the same scale · symbols + words encode blocks and accumulation, not color alone.</text>}
    </svg>
    <div className="mt-2 rounded-lg border border-border bg-card p-3 text-xs leading-relaxed"><p><strong>Orientation:</strong> {config.orientation}</p><p className="mt-1"><strong>Compartment:</strong> {config.enzyme}; {config.substrate} → {config.product}.</p><p className="mt-1"><strong>Limit:</strong> {config.limit}</p><a href={config.sourceUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block underline underline-offset-2">{config.sourceName}</a></div>
    <div className="mt-2 flex flex-wrap gap-2"><button type="button" aria-pressed={selected === 'molecule'} onClick={() => onSelect?.('molecule')} className="rounded border border-border px-2 py-1 text-xs">Molecule / enzyme</button><button type="button" aria-pressed={selected === 'tissue'} onClick={() => onSelect?.('tissue')} className="rounded border border-border px-2 py-1 text-xs">Organelle / tissue</button><button type="button" aria-pressed={selected === 'organ'} onClick={() => onSelect?.('organ')} className="rounded border border-border px-2 py-1 text-xs">Organ consequence</button></div>
  </div>;
}

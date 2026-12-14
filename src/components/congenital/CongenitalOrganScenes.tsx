import type { CongenitalAnomaly } from '@/data/congenital/types';
import { Label, pv } from '@/components/pathophysiology/sceneKit';

type Props = { anomaly: CongenitalAnomaly; normal: boolean; time: number; showLabels: boolean };
type GProps = { abnormal: boolean; phase: number; progress: number; showLabels: boolean; time: number };
const bone = () => pv('contents');
const tissue = () => pv('serosa', .42);
const lumen = () => pv('fluid', .32);
const defect = () => pv('alert');
const ink = (a = .75) => pv('ink', a);

// Organ-specific dashed targets appear only in the care phase; they are principles, not procedures.
const CORRECTION_GEOMETRY: Record<string, string> = {
  'congenital-hydrocephalus': 'M135 139L154 157L169 185L170 208L229 250L280 250',
  craniosynostosis: 'M137 74V144M137 205V276',
  'cleft-lip-and-palate': 'M124 204L130 236M358 139Q417 119 476 139',
  'choanal-atresia': 'M194 124V162L205 185',
  microtia: 'M139 112Q116 119 119 158Q124 190 140 200',
  'esophageal-atresia-tef': 'M173 122V174M132 168L173 177',
  'duodenal-atresia': 'M196 184Q224 181 231 202',
  'jejunoileal-atresia': 'M143 228H177',
  'hirschsprung-disease': 'M192 236V293L157 286',
  'anorectal-malformation': 'M155 248L142 284M155 248Q183 256 208 275',
  'biliary-atresia': 'M157 163V202Q170 220 164 270L194 278',
  'posterior-urethral-valves': 'M146 267Q165 250 181 268M164 247V301',
  'bladder-exstrophy': 'M110 145Q159 114 220 144L211 198L188 217L186 262H133L130 215L106 193Z',
  'developmental-dysplasia-hip': 'M183 133Q169 139 151 151',
  clubfoot: 'M145 206L169 209L179 229L154 239M180 222L205 225L213 243',
  polydactyly: 'M283 188L279 115L275 74',
  syndactyly: 'M132 109V176M171 105V176',
  'limb-reduction-defects': 'M119 181L134 267M140 179L163 265',
};

function T({ show, x, y, children, anchor = 'start', size = 9 }: { show: boolean; x: number; y: number; children: string | string[]; anchor?: 'start' | 'middle' | 'end'; size?: number }) {
  return <Label show={show} x={x} y={y} anchor={anchor} size={size}>{Array.isArray(children) ? children.join('') : children}</Label>;
}
function Arrow({ d, time, color = pv('fluid'), dashed = false }: { d: string; time: number; color?: string; dashed?: boolean }) {
  return <path d={d} fill="none" stroke={color} strokeWidth="3" strokeDasharray={dashed ? '4 4' : '9 6'} strokeDashoffset={-time * 70} markerEnd="url(#cong-arrow)" />;
}
function Region({ x = 330, y = 54, w = 174, h = 224, title, children }: { x?: number; y?: number; w?: number; h?: number; title: string; children: React.ReactNode }) {
  return <g><rect x={x} y={y} width={w} height={h} rx="9" fill={pv('panel', .5)} stroke={ink(.35)} strokeDasharray="4 3" /><text x={x + 9} y={y + 17} fontSize="9" fontWeight="700" fill={pv('ink')}>{title}</text>{children}</g>;
}
function Repair({ show, text }: { show: boolean; text: string }) {
  if (!show) return null;
  return <g aria-label="Surgical correction principle"><rect x="24" y="319" width="480" height="25" rx="5" fill={pv('fluid', .12)} stroke={pv('fluid')} strokeDasharray="4 3" /><text x="264" y="336" textAnchor="middle" fontSize="9" fill={pv('ink')}>{text}</text></g>;
}
function Orientation({ text }: { text: string }) {
  return <text x="18" y="38" fontSize="9" fill={ink()}>{text}</text>;
}

function Neural({ abnormal, phase, progress, showLabels, time, id }: GProps & { id: string }) {
  const p = abnormal ? progress : 0;
  if (id === 'spina-bifida') return <g aria-label="Posterior lumbosacral spine and meninges cutaway">
    <Orientation text="POSTERIOR SPINE · vertebral arches, meninges and cord · lumbosacral magnification" />
    <path d="M126 62Q94 106 111 162Q91 214 121 294" fill="none" stroke={bone()} strokeWidth="24" strokeLinecap="round" />
    {[0,1,2,3,4,5].map(i => <g key={i}><rect x="91" y={64+i*37} width="57" height="25" rx="8" fill={tissue()} stroke={ink()} /><path d={`M112 ${88+i*37}L${abnormal&&i>3?95:72} ${98+i*37}M139 ${88+i*37}L${abnormal&&i>3?158:173} ${98+i*37}`} stroke={bone()} strokeWidth="10" strokeLinecap="round" /></g>)}
    <path d="M126 75V274" stroke={pv('fluid')} strokeWidth="18" strokeLinecap="round" /><path d="M126 76V273" stroke={pv('contents')} strokeWidth="8" />
    {[0,1,2,3].map(i => <path key={i} d={`M126 ${114+i*37}Q${99-i*2} ${125+i*37} ${82-i*3} ${141+i*37}M126 ${114+i*37}Q${153+i*2} ${125+i*37} ${174+i*3} ${141+i*37}`} fill="none" stroke={pv('contents')} strokeWidth="2" />)}
    {abnormal && <g transform={`translate(0 ${-p*4})`}><path d="M103 235Q126 213 151 237Q169 268 143 292Q107 300 91 272Q88 250 103 235Z" fill={pv('fluid', .25)} stroke={defect()} strokeWidth="3" /><path d="M113 238Q126 229 140 241L139 269Q124 277 109 264Z" fill={pv('serosa', .55)} stroke={defect()} strokeWidth="2" /><path d="M103 237Q123 220 150 238" fill="none" stroke={pv('fluid')} strokeWidth="4" /></g>}
    <T show={showLabels} x={39} y={54}>Vertebral body</T><T show={showLabels} x={36} y={183}>Posterior arch</T><T show={showLabels} x={151} y={104}>Dura / arachnoid</T><T show={showLabels} x={150} y={124}>Spinal cord + roots</T>
    {abnormal && <T show={showLabels} x={176} y={281}>Open posterior arch + sac</T>}
    <Region title="MENINGEAL RELATIONSHIPS · schematic">
      <path d="M352 98H482M352 143H482M352 188H482" stroke={ink(.3)} />
      <text x="343" y="87" fontSize="9" fill={pv('ink')}>Skin</text><text x="343" y="132" fontSize="9" fill={pv('ink')}>Meninges / CSF</text><text x="343" y="177" fontSize="9" fill={pv('ink')}>Neural placode</text>
      {abnormal ? <><path d="M365 109Q414 71 468 111V140H365Z" fill={pv('fluid', .3)} stroke={defect()} strokeWidth="2" /><path d="M384 141H452V168H384Z" fill={tissue()} stroke={defect()} /><text x="348" y="211" fontSize="9" fill={pv('ink')}>Myelocele: placode exposed / in sac</text><text x="348" y="226" fontSize="9" fill={pv('ink')}>Meningocele: meninges, no cord in sac</text><text x="348" y="246" fontSize="8" fill={ink()}>Closed lesions have skin cover; anatomy varies.</text></> : <><path d="M362 105H474M362 150H474" stroke={pv('fluid')} strokeWidth="8" /><rect x="386" y="163" width="64" height="20" rx="9" fill={tissue()} /><text x="348" y="211" fontSize="9" fill={pv('ink')}>Continuous skin and posterior elements</text></>}
    </Region>
    <Repair show={phase===3&&abnormal} text="Correction principle: protect neural tissue, close meninges/skin; associated hydrocephalus and function require separate care." />
    <Arrow d="M126 82V112" time={time} color={pv('fluid')} />
  </g>;
  if (id === 'craniosynostosis') return <g aria-label="Superior skull with named sutures and growth vectors">
    <Orientation text="SUPERIOR SKULL · frontal, parietal and occipital bones · growth vectors are conceptual" />
    <path d={abnormal?'M138 68Q91 82 83 166Q92 257 137 285Q183 257 191 166Q183 82 138 68Z':'M137 62Q59 65 48 166Q57 272 137 288Q217 272 226 166Q215 65 137 62Z'} fill={tissue()} stroke={ink()} strokeWidth="3" />
    <path d="M137 64V286" stroke={abnormal?defect():pv('bg')} strokeWidth={abnormal?7:3} strokeDasharray={abnormal?'none':'8 5'} />
    <path d="M55 129L99 155M218 129L175 155M60 229L103 204M213 229L172 204" stroke={pv('bg')} strokeWidth="4" />
    <path d="M137 65L112 98M137 65L162 98" stroke={pv('bg')} strokeWidth="4" />
    <path d={abnormal?'M137 87V132M137 218V263':'M71 164H34M203 164H241'} stroke={defect()} strokeWidth="3" markerEnd="url(#cong-arrow)" />
    <T show={showLabels} x={146} y={153}>Sagittal suture {abnormal?'· fused example':''}</T><T show={showLabels} x={39} y={112}>Coronal</T><T show={showLabels} x={37} y={246}>Lambdoid</T><T show={showLabels} x={151} y={82}>Metopic</T>
    <Region title="SUTURE + SKULL GROWTH">
      <path d="M349 106H486" stroke={abnormal?defect():pv('bg')} strokeWidth={abnormal?8:3} /><text x="352" y="91" fontSize="9" fill={pv('ink')}>{abnormal?'Bony bridge restricts expansion':'Open suture permits growth'}</text>
      <path d={abnormal?'M417 131V191':'M371 151H463'} stroke={defect()} strokeWidth="3" markerEnd="url(#cong-arrow)" /><text x="347" y="215" fontSize="9" fill={pv('ink')}>Shape depends on which suture(s)</text><text x="347" y="231" fontSize="9" fill={pv('ink')}>fuse and when; positional flattening</text><text x="347" y="247" fontSize="9" fill={pv('ink')}>does not itself prove synostosis.</text>
    </Region><Repair show={phase===3&&abnormal} text="Correction principle: selected cranial vault remodeling / suture-release procedures depend on suture, age and raised-pressure risk." />
  </g>;
  if (id === 'microcephaly') return <g aria-label="Lateral skull and brain growth comparison">
    <Orientation text="LATERAL HEAD · cranial vault, cortical surface and facial skeleton · not a diagnostic head measurement" />
    <path d="M180 62Q94 43 66 112Q44 167 76 206L65 258L105 265L121 305L197 296L213 250Q253 220 246 150Q240 79 180 62Z" fill={tissue()} stroke={ink()} strokeWidth="3" />
    <path d={abnormal?'M168 91Q112 78 92 126Q77 171 105 199Q143 224 192 196Q213 160 195 116Q187 98 168 91Z':'M173 76Q97 61 76 123Q58 176 96 211Q147 246 207 208Q232 159 208 106Q197 83 173 76Z'} fill={pv('fluid', .25)} stroke={abnormal?defect():ink()} strokeWidth={abnormal?4:2} transform={abnormal?`translate(145 150) scale(${.88+p*.12}) translate(-145 -150)`:undefined} data-developmental-geometry="microcephaly-brain-growth" />
    {[0,1,2,3,4].map(i=><path key={i} d={`M${99+i*20} ${104+(i%2)*9}Q${84+i*24} ${135+(i%3)*12} ${103+i*18} ${163+(i%2)*9}`} fill="none" stroke={ink(.5)} strokeWidth="2" />)}
    <path d="M105 265L140 241L183 259M75 207L108 207" fill="none" stroke={bone()} strokeWidth="8" /><T show={showLabels} x={35} y={52}>Cranial vault</T><T show={showLabels} x={43} y={287}>Facial skeleton</T><T show={showLabels} x={184} y={219}>Cortical gyri</T>
    <Region title="BRAIN GROWTH · ETIOLOGY VARIES"><path d="M354 108Q415 64 478 108Q493 163 450 188Q389 204 354 162Z" fill={pv('fluid', .25)} stroke={ink()} /><path d={abnormal?'M376 127Q415 102 453 127Q460 156 436 169Q398 179 376 154Z':'M365 117Q415 82 467 117Q477 157 443 179Q393 190 365 156Z'} fill={tissue()} stroke={abnormal?defect():ink()} /><text x="348" y="215" fontSize="9" fill={pv('ink')}>Small occipitofrontal trajectory reflects</text><text x="348" y="231" fontSize="9" fill={pv('ink')}>brain growth; primary, genetic, infectious</text><text x="348" y="247" fontSize="9" fill={pv('ink')}>and acquired causes are not interchangeable.</text></Region>
  </g>;
  // Shared skull base for anencephaly, encephalocele and hydrocephalus.
  const hydro = id === 'congenital-hydrocephalus';
  const anen = id === 'anencephaly';
  return <g aria-label={`${id} sagittal skull, brain and cerebrospinal fluid pathways`}>
    <Orientation text="MIDLINE SAGITTAL HEAD · skull vault, brain, ventricles and skull base" />
    <path d="M180 57Q88 52 62 131Q42 201 91 236L85 279L126 287L150 312L211 284L218 244Q261 204 251 133Q239 67 180 57Z" fill={tissue()} stroke={ink()} strokeWidth="3" />
    {!anen && <path d="M179 72Q105 67 82 132Q66 187 102 218Q152 250 209 218Q241 172 219 112Q207 79 179 72Z" fill={pv('fluid', .2)} stroke={ink()} strokeWidth="2" />}
    {anen && abnormal && <><path d="M72 141Q104 72 181 68Q223 72 240 116" fill="none" stroke={pv('bg')} strokeWidth="58" /><path d={`M85 144Q127 ${115+p*8} 177 136Q206 139 224 162L209 214Q151 240 101 210Z`} fill={pv('serosa', .35)} stroke={defect()} strokeWidth="3" data-developmental-geometry="anencephaly-rostral-defect" /><T show={showLabels} x={32} y={85}>Absent cranial vault + cerebral hemispheres</T><T show={showLabels} x={71} y={233}>Remaining skull-base / hindbrain tissue varies</T></>}
    {!anen && <><path d={hydro&&abnormal?'M106 122Q135 91 165 121L163 175Q134 196 105 169Z':'M116 130Q136 110 155 130L153 163Q134 177 116 160Z'} fill={lumen()} stroke={hydro&&abnormal?defect():pv('fluid')} strokeWidth={hydro&&abnormal?4:2} /><path d="M158 166L174 185L169 211L190 228" fill="none" stroke={pv('fluid')} strokeWidth={hydro?8:4} /><path d="M169 211L194 204L206 222" fill="none" stroke={pv('fluid')} strokeWidth="5" /><T show={showLabels} x={47} y={111}>Lateral ventricle</T><T show={showLabels} x={179} y={181}>Aqueduct</T><T show={showLabels} x={185} y={245}>Fourth ventricle</T><Arrow d="M135 139L154 157L169 185L170 208" time={time} /></>}
    {id==='encephalocele'&&abnormal&&<g transform={`translate(${p*5} 0)`}><path d="M219 102Q267 87 285 123Q301 165 267 190Q235 195 214 169Z" fill={pv('fluid', .3)} stroke={defect()} strokeWidth="3" /><path d="M232 123Q261 111 272 137Q279 160 255 170Q234 170 224 151Z" fill={tissue()} stroke={defect()} /><path d="M214 107L236 125M215 176L235 163" stroke={bone()} strokeWidth="7" /><T show={showLabels} x={273} y={101}>Herniated meninges ± brain</T><T show={showLabels} x={261} y={207}>Occipital skull defect example</T></g>}
    <Region title={hydro?'CSF PATHWAY + VENTRICULAR SIZE':anen?'ROSTRAL NEURAL TUBE FAILURE':'SKULL-DEFECT CONTENTS'}>
      {hydro?<><path d="M355 92H383V121H411V151H445V184" fill="none" stroke={pv('fluid')} strokeWidth="6" /><text x="349" y="82" fontSize="8" fill={pv('ink')}>Lateral → third → aqueduct → fourth</text><text x="349" y="209" fontSize="9" fill={pv('ink')}>Then subarachnoid pathways / absorption.</text><text x="349" y="229" fontSize="9" fill={pv('ink')}>Obstruction and impaired absorption differ;</text><text x="349" y="245" fontSize="9" fill={pv('ink')}>head size alone does not locate the block.</text></>:<><path d="M351 102H482M351 147H482M351 192H482" stroke={ink(.25)} /><text x="348" y="89" fontSize="9" fill={pv('ink')}>Bone / skin</text><text x="348" y="134" fontSize="9" fill={pv('ink')}>Meninges + CSF</text><text x="348" y="179" fontSize="9" fill={pv('ink')}>Brain tissue (variable)</text><text x="348" y="220" fontSize="9" fill={pv('ink')}>{anen?'Not a closed skull with a small brain.':'Contents and site vary; imaging defines them.'}</text></>}
    </Region><Repair show={phase===3&&abnormal} text={hydro?'Correction principle: CSF diversion or selected endoscopic treatment depends on cause, anatomy and specialist assessment.':anen?'No corrective neurosurgery restores absent cerebral structures; care focuses on diagnosis, counseling and supportive management.':'Correction principle: protect exposed tissue and close the defect when appropriate; approach depends on contents, venous anatomy and site.'} />
  </g>;
}

function Craniofacial({ abnormal, phase, showLabels, time, id }: GProps & { id: string }) {
  if (id === 'microtia') return <g aria-label="External ear pinna and external auditory canal">
    <Orientation text="LATERAL EXTERNAL EAR · pinna, canal and middle-ear boundary · right ear shown" />
    <path d={abnormal?'M142 92Q96 100 101 161Q107 216 139 233Q164 218 153 185Q179 145 158 111Z':'M159 62Q79 53 68 144Q60 237 125 284Q185 290 184 229Q237 169 203 96Q186 67 159 62Z'} fill={tissue()} stroke={abnormal?defect():ink()} strokeWidth="3" />
    <path d={abnormal?'M139 112Q116 119 119 158Q124 190 140 200':'M156 86Q103 80 94 147Q88 218 129 253Q164 257 163 219Q200 168 178 111Q170 92 156 86Z'} fill="none" stroke={pv('serosa')} strokeWidth="9" />
    <path d="M146 124Q116 136 139 169Q165 156 158 131M143 173L120 208M151 184Q174 197 159 226" fill="none" stroke={ink()} strokeWidth="5" strokeLinecap="round" />
    <path d="M155 190L233 204" stroke={pv('fluid')} strokeWidth={abnormal?5:14} strokeLinecap="round" /><path d="M235 188V221" stroke={bone()} strokeWidth="5" /><circle cx="258" cy="204" r="14" fill={tissue()} stroke={ink()} />
    <T show={showLabels} x={44} y={75}>Helix</T><T show={showLabels} x={50} y={224}>Antihelix</T><T show={showLabels} x={183} y={177}>Tragus / canal</T><T show={showLabels} x={236} y={179}>Tympanic membrane</T>{abnormal&&<T show={showLabels} x={34} y={303}>Small / malformed pinna; canal atresia is variable</T>}
    <Region title="PINNA–CANAL DISTINCTION"><text x="347" y="91" fontSize="10" fill={pv('ink')}>Pinna shape ≠ canal patency</text><text x="347" y="114" fontSize="9" fill={pv('ink')}>Outer-ear development can coexist</text><text x="347" y="130" fontSize="9" fill={pv('ink')}>with canal or middle-ear differences.</text><text x="347" y="160" fontSize="9" fill={pv('ink')}>Hearing assessment defines function;</text><text x="347" y="176" fontSize="9" fill={pv('ink')}>the drawing cannot predict hearing.</text></Region><Repair show={phase===3&&abnormal} text="Correction principle: hearing support and canal/middle-ear assessment are distinct from optional pinna reconstruction." />
  </g>;
  if (id === 'choanal-atresia') return <g aria-label="Sagittal nasal airway and posterior choana">
    <Orientation text="SAGITTAL FACE · nasal cavity to nasopharynx · posterior nasal airway magnified" />
    <path d="M90 62Q154 39 220 72L250 119L220 132L218 206Q208 271 148 298L89 272L74 188L49 161L80 136Z" fill={tissue()} stroke={ink()} strokeWidth="3" />
    <path d="M80 140Q137 107 197 126L226 146L194 160L91 163Z" fill={lumen()} stroke={pv('fluid')} strokeWidth="2" /><path d="M91 164L193 162L204 199L189 233L117 226Z" fill={pv('serosa', .18)} stroke={ink()} />
    <path d="M95 134Q117 116 134 133M125 128Q150 107 166 129M158 127Q179 109 193 130" fill="none" stroke={pv('serosa')} strokeWidth="7" />
    <path d="M194 127V158" stroke={abnormal?defect():pv('fluid')} strokeWidth={abnormal?16:4} /><path d="M202 157L208 222Q212 248 202 286" fill="none" stroke={pv('fluid')} strokeWidth="16" />
    <path d="M112 184H185M120 197H179" stroke={pv('mucus')} strokeWidth="5" /><T show={showLabels} x={59} y={106}>Nasal cavity / turbinates</T><T show={showLabels} x={60} y={214}>Oral cavity / palate</T><T show={showLabels} x={216} y={194}>Nasopharynx</T><T show={showLabels} x={169} y={112}>Posterior choana</T>
    {abnormal&&<T show={showLabels} x={254} y={141}>Bony / membranous obstruction</T>}<Arrow d={abnormal?'M104 147H174':'M104 147H190L201 177V217'} time={time} />
    <Region title="AIRFLOW AT THE CHOANA"><path d="M354 108H479M354 157H479" stroke={pv('serosa')} strokeWidth="10" /><path d="M414 110V154" stroke={abnormal?defect():pv('fluid')} strokeWidth={abnormal?18:4} /><text x="349" y="196" fontSize="9" fill={pv('ink')}>Unilateral disease may be subtle;</text><text x="349" y="212" fontSize="9" fill={pv('ink')}>bilateral obstruction is especially</text><text x="349" y="228" fontSize="9" fill={pv('ink')}>important in neonatal breathing.</text></Region><Repair show={phase===3&&abnormal} text="Correction principle: establish a safe airway, then transnasal opening / stenting strategies depend on anatomy and recurrence risk." />
  </g>;
  return <g aria-label="Frontal face and coronal oral-nasal cleft anatomy">
    <Orientation text="FRONTAL FACE + CORONAL ORAL/NASAL INSET · lip, alveolus, hard and soft palate" />
    <path d="M135 58Q64 59 54 148Q52 242 132 297Q214 246 215 151Q207 61 135 58Z" fill={tissue()} stroke={ink()} strokeWidth="3" />
    <path d="M78 137Q99 119 119 138M151 138Q173 119 193 139" fill="none" stroke={ink()} strokeWidth="4" /><path d="M136 136L123 185L145 186" fill="none" stroke={ink()} strokeWidth="4" />
    <path d={abnormal?'M85 220Q111 205 128 219M140 218Q163 202 187 219':'M83 218Q133 193 187 218Q137 252 83 218Z'} fill={pv('serosa', .35)} stroke={abnormal?defect():ink()} strokeWidth="3" />
    {abnormal&&<path d="M130 203L124 236" stroke={pv('bg')} strokeWidth="12" />}<path d="M97 185H175" stroke={bone()} strokeWidth="9" strokeDasharray={abnormal?'42 12 25':'none'} />
    <T show={showLabels} x={31} y={200}>Upper lip / vermilion</T><T show={showLabels} x={163} y={179}>Alveolar ridge</T>{abnormal&&<T show={showLabels} x={157} y={252}>Unilateral cleft example</T>}
    <Region title="PALATE · NASAL / ORAL COMPARTMENTS"><path d="M352 99H482" stroke={pv('fluid')} strokeWidth="20" /><path d="M352 180H482" stroke={pv('serosa')} strokeWidth="20" /><path d="M350 139Q417 119 484 139" fill="none" stroke={bone()} strokeWidth={abnormal?7:12} strokeDasharray={abnormal?'48 22 48':'none'} /><text x="349" y="83" fontSize="9" fill={pv('ink')}>Nasal cavity</text><text x="349" y="208" fontSize="9" fill={pv('ink')}>Oral cavity / tongue</text>{abnormal?<text x="348" y="238" fontSize="9" fill={defect()}>Palatal gap communicates nasal ↔ oral</text>:<text x="348" y="238" fontSize="9" fill={pv('ink')}>Intact palate separates compartments</text>}<text x="348" y="258" fontSize="8" fill={ink()}>Lip, alveolus and palate involvement vary.</text></Region>
    <Repair show={phase===3&&abnormal} text="Correction principle: staged lip / palate / alveolar repair restores anatomy and function; timing and speech/hearing care are individualized." />
  </g>;
}

function Thoracic({ abnormal, phase, progress, showLabels, time }: GProps) {
  const rise = abnormal ? progress * 57 : 0;
  return <g aria-label="Anterior thoracoabdominal cutaway with diaphragm and lungs">
    <Orientation text="ANTERIOR THORAX / ABDOMEN · patient left = viewer right · posterolateral diaphragm inset" />
    <path d="M117 67Q76 76 64 130L52 238Q80 269 126 243L149 134M188 67Q229 76 240 130L252 238Q224 269 178 243L155 134" fill={pv('fluid', .22)} stroke={ink()} strokeWidth="3" />
    <path d="M151 70V142" stroke={pv('fluid')} strokeWidth="18" /><path d="M151 129L118 162M151 129L184 162" stroke={pv('fluid')} strokeWidth="10" />
    <path d="M143 126Q125 156 144 202Q165 217 185 190Q189 153 166 127Z" fill={pv('rbc', .35)} stroke={pv('rbc')} />
    <path d="M54 250Q152 220 250 250" fill="none" stroke={pv('muscle')} strokeWidth="12" strokeDasharray={abnormal?'112 35 90':'none'} />
    {[0,1,2].map(i=><g key={i} transform={`translate(0 ${-rise*(.7+i*.12)})`}><path d={`M${166+i*22} 268q18-17 27 4v25q-20 12-31-3Z`} fill={pv('mucus', .45)} stroke={abnormal?defect():ink()} strokeWidth="2" /></g>)}
    {abnormal&&<><path d="M196 259Q174 224 201 205Q225 204 228 229Q225 251 204 261Z" fill={pv('mucus', .5)} stroke={defect()} strokeWidth="3" transform={`translate(0 ${-rise})`} /><path d="M184 82Q226 94 229 162Q225 207 197 218" fill={pv('bg', .55)} stroke={defect()} strokeWidth="3" strokeDasharray="5 3" /><path d="M152 163L174 164" stroke={defect()} strokeWidth="4" markerEnd="url(#cong-arrow)" /></>}
    <T show={showLabels} x={38} y={57}>Right lung</T><T show={showLabels} x={198} y={57}>Left lung</T><T show={showLabels} x={36} y={276}>Diaphragm</T><T show={showLabels} x={179} y={310}>Abdominal viscera</T>{abnormal&&<><T show={showLabels} x={187} y={187}>Hypoplastic left lung</T><T show={showLabels} x={195} y={291}>Herniated stomach / bowel</T></>}
    <Region title="DEFECT → THORACIC CONTENTS"><path d="M350 180Q418 157 486 180" fill="none" stroke={pv('muscle')} strokeWidth="10" strokeDasharray={abnormal?'47 32 48':'none'} /><path d={abnormal?'M405 184V122Q433 95 454 127V170':'M405 199V221H454V199'} fill={pv('mucus', .45)} stroke={abnormal?defect():ink()} strokeWidth="3" /><text x="349" y="91" fontSize="9" fill={pv('ink')}>Usually left posterolateral (Bochdalek)</text><text x="349" y="217" fontSize="9" fill={pv('ink')}>Pulmonary hypoplasia + hypertension</text><text x="349" y="233" fontSize="9" fill={pv('ink')}>drive physiology; herniation alone does</text><text x="349" y="249" fontSize="9" fill={pv('ink')}>not predict severity or survival.</text></Region>
    <Repair show={phase===3&&abnormal} text="Correction principle: gentle ventilation / stabilization first; diaphragm repair follows physiology, not an emergency race to surgery." />
  </g>;
}

function GiBase({ children, abnormal }: { children?: React.ReactNode; abnormal: boolean }) {
  return <g><path d="M103 55V111Q105 132 131 139" fill="none" stroke={pv('serosa')} strokeWidth="18" /><path d="M137 130Q177 111 207 137Q223 174 192 198L142 190Q113 168 137 130Z" fill={tissue()} stroke={ink()} strokeWidth="2" /><path d="M186 186Q224 177 231 202Q235 224 204 227L128 225Q83 229 93 259Q101 280 137 271L211 260Q240 265 226 290" fill="none" stroke={pv('serosa')} strokeWidth="17" strokeLinecap="round" /><path d="M76 210Q53 235 65 283Q85 312 226 308" fill="none" stroke={pv('wall')} strokeWidth="20" strokeLinecap="round" />{children}<path d="M186 186Q224 177 231 202Q235 224 204 227" fill="none" stroke={abnormal?defect():pv('fluid')} strokeWidth="3" strokeDasharray="7 5" /></g>;
}
function Gastrointestinal({ abnormal, phase, progress, showLabels, time, id }: GProps & { id: string }) {
  if (id === 'esophageal-atresia-tef') return <g aria-label="Separate trachea and esophagus with proximal esophageal atresia and distal tracheoesophageal fistula">
    <Orientation text="ANTERIOR NECK / POSTERIOR MEDIASTINUM · airway anterior, esophagus posterior · common type-C pattern shown" />
    <path d="M113 52V214Q113 237 90 259M113 214Q137 236 151 258" fill="none" stroke={pv('fluid', .45)} strokeWidth="29" strokeLinecap="round" /><path d="M113 52V214Q113 237 90 259M113 214Q137 236 151 258" fill="none" stroke={pv('fluid')} strokeWidth="3" />
    {[0,1,2,3,4,5].map(i=><path key={i} d={`M96 ${70+i*23}H130`} stroke={bone()} strokeWidth="4" />)}
    <path d="M173 53V123" stroke={pv('serosa')} strokeWidth="22" strokeLinecap="round" /><path d={abnormal?'M174 174V239Q176 257 196 267':'M173 53V239Q176 257 196 267'} fill="none" stroke={pv('serosa')} strokeWidth="22" strokeLinecap="round" />
    {abnormal&&<><path d="M156 123H190" stroke={defect()} strokeWidth="7" /><path d="M132 168L173 177" stroke={defect()} strokeWidth="10" /><path d="M155 123L189 145M189 123L155 145" stroke={defect()} strokeWidth="3" /></>}
    <path d="M187 256Q220 243 242 267Q248 294 224 310L189 301Z" fill={tissue()} stroke={ink()} />
    <T show={showLabels} x={40} y={48}>Trachea + cartilage rings</T><T show={showLabels} x={178} y={48}>Esophagus</T>{abnormal&&<><T show={showLabels} x={184} y={118}>Blind proximal pouch</T><T show={showLabels} x={143} y={158}>Distal TEF</T></>}
    <Arrow d="M113 63V195" time={time} />{abnormal&&<Arrow d="M118 169L163 177L177 220" time={time} color={defect()} />}
    <Region title="SUBTYPE MATTERS"><text x="348" y="91" fontSize="10" fill={pv('ink')}>Shown: proximal EA + distal TEF</text><text x="348" y="119" fontSize="9" fill={pv('ink')}>Other subtypes include isolated EA,</text><text x="348" y="135" fontSize="9" fill={pv('ink')}>H-type fistula and proximal fistula.</text><text x="348" y="166" fontSize="9" fill={pv('ink')}>Airway and digestive lumen are not</text><text x="348" y="182" fontSize="9" fill={pv('ink')}>one shared tube. Site changes repair.</text></Region><Repair show={phase===3&&abnormal} text="Correction principle: pouch decompression / airway support, then fistula division and esophageal repair when anatomy and physiology permit." />
  </g>;
  if (id === 'hirschsprung-disease') return <g aria-label="Rectosigmoid colon with distal aganglionosis and proximal dilation">
    <Orientation text="ANTERIOR ABDOMEN · colon and rectum · distal bowel-wall plexus magnification" />
    <path d="M77 83Q48 124 66 176L70 249Q76 284 113 286L111 224" fill="none" stroke={pv('serosa')} strokeWidth={abnormal?34:25} strokeLinecap="round" />
    <path d="M112 86H213Q248 105 230 145L223 197Q217 224 194 238L192 288" fill="none" stroke={pv('serosa')} strokeWidth={abnormal?32:25} strokeLinecap="round" />
    <path d="M192 236V293" stroke={abnormal?defect():pv('serosa')} strokeWidth={abnormal?13:25} strokeLinecap="round" /><path d="M113 225Q149 245 192 236" fill="none" stroke={abnormal?defect():pv('serosa')} strokeWidth={abnormal?18:25} />
    {[0,1,2,3,4].map(i=><path key={i} d={`M${93+i*26} 75V95M${75+i*31} 300V315`} stroke={ink(.45)} strokeWidth="2" />)}<T show={showLabels} x={56} y={62}>Proximal ganglionated colon</T><T show={showLabels} x={158} y={213}>Transition zone (variable)</T><T show={showLabels} x={204} y={281}>Aganglionic distal bowel</T>
    <Region title="BOWEL WALL · MYENTERIC PLEXUS"><path d="M349 105H486M349 179H486" stroke={pv('serosa')} strokeWidth="19" /><path d="M349 142H486" stroke={pv('mucus')} strokeWidth="16" />{!abnormal&&[0,1,2,3,4].map(i=><g key={i}><circle cx={365+i*26} cy="105" r="5" fill={pv('contents')} /><path d={`M${365+i*26} 105l-8-10m8 10l9-9`} stroke={pv('contents')} /></g>)}{abnormal&&<path d="M361 105H476" stroke={defect()} strokeWidth="3" strokeDasharray="4 4" />}<text x="348" y="215" fontSize="9" fill={pv('ink')}>Auerbach (myenteric) + Meissner</text><text x="348" y="231" fontSize="9" fill={pv('ink')}>(submucosal) plexuses absent distally.</text><text x="348" y="251" fontSize="8" fill={ink()}>Length varies; biopsy confirms, not this art.</text></Region><Repair show={phase===3&&abnormal} text="Correction principle: confirm aganglionosis histologically; resection / pull-through removes aganglionic segment while preserving continence anatomy." />
  </g>;
  if (id === 'anorectal-malformation') return <g aria-label="Sagittal pelvis with rectum, anal canal, sphincter and fistula variant">
    <Orientation text="MIDLINE SAGITTAL PELVIS · rectum, anal sphincter, bladder / urethra and perineum" />
    <path d="M85 74Q128 56 169 82L179 198Q180 232 155 248" fill="none" stroke={pv('serosa')} strokeWidth="32" strokeLinecap="round" /><path d="M155 248L142 284" stroke={pv('serosa')} strokeWidth={abnormal?10:25} strokeLinecap="round" />
    <path d="M221 159Q185 163 186 208Q190 242 222 241Q254 236 255 203Q254 165 221 159Z" fill={lumen()} stroke={ink()} strokeWidth="3" /><path d="M220 240L208 291" stroke={pv('fluid')} strokeWidth="13" />
    <path d="M118 278Q142 258 168 278Q144 306 118 278Z" fill={pv('muscle', .5)} stroke={ink()} />{abnormal&&<path d="M155 247Q183 256 208 275" fill="none" stroke={defect()} strokeWidth="8" />}<T show={showLabels} x={63} y={61}>Rectosigmoid</T><T show={showLabels} x={68} y={307}>Anal sphincter complex</T><T show={showLabels} x={232} y={187}>Bladder</T><T show={showLabels} x={225} y={275}>Urethra</T>{abnormal&&<T show={showLabels} x={173} y={253}>Rectourethral / perineal fistula examples</T>}
    <Region title="VARIANT ANATOMY"><text x="348" y="90" fontSize="10" fill={pv('ink')}>Not one single defect</text><text x="348" y="120" fontSize="9" fill={pv('ink')}>Rectum may end blindly or communicate</text><text x="348" y="136" fontSize="9" fill={pv('ink')}>with urinary / genital tract or perineum.</text><text x="348" y="166" fontSize="9" fill={pv('ink')}>Sphincter, sacrum and associated anomalies</text><text x="348" y="182" fontSize="9" fill={pv('ink')}>affect function and operative planning.</text></Region><Repair show={phase===3&&abnormal} text="Correction principle: define fistula and sphincter anatomy; selected decompression / staged reconstruction preserves urinary and continence structures." />
  </g>;
  if (id === 'malrotation-volvulus') return <g aria-label="Midgut rotation around superior mesenteric artery with narrow mesenteric root">
    <Orientation text="ANTERIOR ABDOMEN · duodenum, cecum, small bowel and SMA mesenteric root" />
    <path d="M126 62V119Q124 140 157 151H219" fill="none" stroke={pv('serosa')} strokeWidth="19" /><path d={abnormal?'M218 151Q178 173 113 185':'M219 151Q242 196 190 213L98 222'} fill="none" stroke={pv('serosa')} strokeWidth="18" />
    <g transform={abnormal?`rotate(${progress*145} 162 201)`:undefined}><path d="M107 177Q194 151 225 196Q221 245 151 239Q96 241 100 284Q135 310 207 278" fill="none" stroke={pv('mucus', .65)} strokeWidth="18" strokeLinecap="round" /><path d="M108 177Q194 151 225 196" fill="none" stroke={abnormal?defect():pv('fluid')} strokeWidth="3" strokeDasharray="7 5" /></g>
    <path d={abnormal?'M229 86V139':'M71 247V291'} stroke={pv('serosa')} strokeWidth="25" /><path d="M161 178V241" stroke={pv('rbc')} strokeWidth="7" /><path d={abnormal?'M160 187L141 251':'M160 187L88 262M160 187L226 259'} stroke={pv('rbc')} strokeWidth="3" />
    <T show={showLabels} x={66} y={52}>Duodenum</T><T show={showLabels} x={172} y={172}>SMA</T><T show={showLabels} x={202} y={75}>Cecum {abnormal?'· abnormally high / right':''}</T>{abnormal&&<T show={showLabels} x={35} y={272}>Narrow root + volvulus twists bowel / vessels</T>}
    <Region title="ROTATION → MESENTERIC ISCHEMIA RISK"><circle cx="417" cy="139" r={abnormal?25:54} fill="none" stroke={pv('serosa')} strokeWidth="12" /><circle cx="417" cy="139" r="7" fill={pv('rbc')} /><path d={abnormal?'M377 91L457 187':'M363 139H471'} stroke={defect()} strokeWidth="3" markerEnd="url(#cong-arrow)" /><text x="348" y="215" fontSize="9" fill={pv('ink')}>Normal broad root: DJ flexure left,</text><text x="348" y="231" fontSize="9" fill={pv('ink')}>cecum right lower quadrant.</text><text x="348" y="251" fontSize="8" fill={ink()}>Volvulus can compromise SMA flow urgently.</text></Region><Repair show={phase===3&&abnormal} text="Correction principle: urgent volvulus assessment; Ladd operation derotates, broadens mesenteric base and repositions bowel, with viability guiding resection." />
  </g>;
  const duo = id === 'duodenal-atresia';
  return <g aria-label={`${id} exact gastrointestinal site with proximal dilation and distal collapsed bowel`}>
    <Orientation text={`ANTERIOR ABDOMEN · ${duo?'second portion duodenum':'jejunum / ileum'} · obstruction-site magnification`} />
    <GiBase abnormal={abnormal}><path d={duo?'M184 186Q224 177 231 202':'M204 227L156 228'} stroke={abnormal?defect():pv('serosa')} strokeWidth={abnormal?3:17} fill="none" /><path d={duo?'M132 139Q173 114 204 139':'M92 238Q80 259 103 271'} fill="none" stroke={abnormal?defect():ink()} strokeWidth={abnormal?9:2} />{abnormal&&<path d={duo?'M213 190L231 208M231 190L213 208':'M142 214L162 236M162 214L142 236'} stroke={defect()} strokeWidth="4" />}</GiBase>
    <T show={showLabels} x={48} y={48}>Esophagus</T><T show={showLabels} x={125} y={124}>Stomach</T><T show={showLabels} x={35} y={198}>{duo?'Dilated stomach + proximal duodenum':'Dilated proximal small bowel'}</T><T show={showLabels} x={195} y={308}>Collapsed distal bowel</T>
    <Region title={duo?'DUODENAL LUMEN':'JEJUNOILEAL LUMEN'}><path d="M351 123H401" stroke={pv('serosa')} strokeWidth={abnormal?35:24} /><path d="M432 123H484" stroke={pv('serosa')} strokeWidth={abnormal?13:24} />{abnormal?<path d="M402 96V151M431 96V151" stroke={defect()} strokeWidth="5" />:<path d="M402 123H432" stroke={pv('serosa')} strokeWidth="24" />}<text x="348" y="182" fontSize="9" fill={pv('ink')}>{duo?'Atresia usually near ampullary region;':'Atresia may be jejunal or ileal;'}</text><text x="348" y="198" fontSize="9" fill={pv('ink')}>{duo?'annular pancreas can coexist.':'multiple / different types can occur.'}</text><text x="348" y="226" fontSize="9" fill={pv('ink')}>Exact site and associated anomalies</text><text x="348" y="242" fontSize="9" fill={pv('ink')}>require imaging and operative definition.</text></Region><Repair show={phase===3&&abnormal} text={`Correction principle: decompress / stabilize, then ${duo?'duodenoduodenostomy or site-appropriate bypass':'resect nonviable atretic bowel and restore continuity'}; preserve viable bowel length.`} />
    <Arrow d={abnormal?(duo?'M142 148L189 158':'M109 244L128 239'):'M142 148L189 158L218 195L185 221'} time={time} />
  </g>;
}

function AbdominalWall({ abnormal, phase, progress, showLabels, id }: GProps & { id: string }) {
  const omph = id === 'omphalocele';
  return <g aria-label={`${id} anterior fetal abdominal wall and umbilical cord relationships`}>
    <Orientation text="ANTERIOR FETAL ABDOMEN · umbilical ring, cord insertion, peritoneal sac and bowel / liver" />
    <path d="M150 60Q66 62 55 166Q51 268 151 302Q249 268 247 166Q236 63 150 60Z" fill={tissue()} stroke={ink()} strokeWidth="3" /><ellipse cx="151" cy="176" rx="73" ry="90" fill={pv('bg', .35)} stroke={ink(.35)} />
    <path d="M90 208Q114 178 135 205Q153 179 177 206Q201 185 215 215Q192 246 153 231Q116 249 90 208Z" fill={pv('mucus', .45)} stroke={ink()} />
    <path d="M103 114Q149 83 201 113L188 158Q146 175 110 149Z" fill={pv('wall', .55)} stroke={ink()} />
    {abnormal ? omph ? <g transform={`translate(${progress*13} 0)`}><path d="M150 171Q215 137 260 179Q285 229 242 267Q197 281 155 237Z" fill={pv('fluid', .2)} stroke={defect()} strokeWidth="4" /><path d="M173 187Q206 158 234 181L226 218Q196 228 176 211Z" fill={pv('wall', .55)} stroke={ink()} /><path d="M160 224Q184 201 202 225Q222 209 239 232" fill="none" stroke={pv('mucus')} strokeWidth="14" /><path d="M150 291Q168 245 201 210" fill="none" stroke={pv('muscle')} strokeWidth="10" /><T show={showLabels} x={267} y={174}>Membrane-covered sac</T><T show={showLabels} x={228} y={286}>Cord inserts into sac</T></g> : <g transform={`translate(${progress*14} 0)`}><path d="M177 180Q215 146 246 183Q269 216 238 244Q209 259 180 232Z" fill={pv('bg')} stroke={defect()} strokeWidth="3" strokeDasharray="5 3" /><path d="M187 186Q210 162 230 188Q252 177 255 204Q236 233 213 218Q191 235 179 211Z" fill={pv('mucus', .6)} stroke={defect()} strokeWidth="2" /><path d="M150 291V183" stroke={pv('muscle')} strokeWidth="10" /><T show={showLabels} x={254} y={174}>Right paraumbilical opening</T><T show={showLabels} x={232} y={271}>Exposed bowel · no covering sac</T></g> : <path d="M150 291V177" stroke={pv('muscle')} strokeWidth="10" />}
    <T show={showLabels} x={36} y={88}>Liver</T><T show={showLabels} x={34} y={248}>Bowel</T><T show={showLabels} x={39} y={169}>Umbilical ring</T>
    <Region title="SAC + CORD ARE DISCRIMINATORS"><path d="M350 110Q418 77 485 110" fill="none" stroke={omph&&abnormal?defect():pv('fluid')} strokeWidth={omph&&abnormal?5:0} /><path d="M361 157Q393 128 420 158Q447 136 470 165" fill="none" stroke={pv('mucus')} strokeWidth="15" /><path d={omph&&abnormal?'M380 226Q404 188 427 161':'M418 229V102'} stroke={pv('muscle')} strokeWidth="8" fill="none" /><text x="348" y="253" fontSize="9" fill={pv('ink')}>{omph?'Omphalocele: central sac; cord joins sac.':'Gastroschisis: usually right of a normal cord;'}</text><text x="348" y="269" fontSize="9" fill={pv('ink')}>{omph?'Liver may herniate; associated anomalies matter.':'bowel uncovered. Not two names for one defect.'}</text></Region>
    <Repair show={phase===3&&abnormal} text={omph?'Correction principle: protect sac / viscera and assess associated lesions; primary or staged closure depends on size and physiology.':'Correction principle: protect exposed bowel, fluids and temperature; primary or silo-staged reduction depends on bowel and abdominal domain.'} />
  </g>;
}

function Hepatobiliary({ abnormal, phase, progress, showLabels, time }: GProps) {
  return <g aria-label="Liver, gallbladder and extrahepatic biliary tree with duodenum and pancreas">
    <Orientation text="ANTERIOR HEPATOBILIARY CUTAWAY · right / left ducts, cystic duct, common bile duct and duodenum" />
    <path d="M47 100Q136 43 259 82Q294 111 260 167Q199 194 90 172Q50 156 47 100Z" fill={pv('wall', .55)} stroke={ink()} strokeWidth="3" /><path d="M164 73L163 166" stroke={ink(.35)} strokeWidth="2" />
    <path d="M139 143L157 163L174 139M157 161V202" fill="none" stroke={abnormal?defect():pv('mucus')} strokeWidth={abnormal?3:9} strokeLinecap="round" />
    <path d="M204 146Q231 145 229 176Q224 199 206 189Q193 172 204 146Z" fill={pv('mucus', .5)} stroke={ink()} /><path d="M209 190L185 204" stroke={abnormal?defect():pv('mucus')} strokeWidth={abnormal?3:8} />
    <path d="M157 199Q170 220 164 270" fill="none" stroke={abnormal?defect():pv('mucus')} strokeWidth={abnormal?3:9} /><path d="M164 267L179 286" stroke={pv('mucus')} strokeWidth="5" /><path d="M137 259Q196 235 235 264Q220 293 165 290Z" fill={tissue()} stroke={ink()} /><path d="M178 284Q194 304 224 296" fill="none" stroke={pv('serosa')} strokeWidth="17" />
    {abnormal&&<><path d="M145 155L171 181M171 155L145 181M153 213L174 235M174 213L153 235" stroke={defect()} strokeWidth="3" /><g opacity={progress}>{[0,1,2,3].map(i=><circle key={i} cx={96+i*31} cy={113+(i%2)*25} r={5+i} fill={defect()} opacity=".45" />)}</g></>}
    <T show={showLabels} x={49} y={76}>Right / left hepatic lobes</T><T show={showLabels} x={212} y={139}>Gallbladder</T><T show={showLabels} x={177} y={204}>Cystic duct</T><T show={showLabels} x={53} y={207}>Common hepatic / bile duct</T><T show={showLabels} x={217} y={253}>Pancreas</T><T show={showLabels} x={206} y={313}>Duodenum</T>{abnormal&&<T show={showLabels} x={36} y={235}>Fibrotic / obliterated extrahepatic ducts</T>}
    <Arrow d={abnormal?'M139 143L154 158':'M139 143L157 162V207L164 259'} time={time} color={pv('mucus')} />
    <Region title="BILE-FLOW INTERRUPTION"><path d="M357 94V152L416 189V237" fill="none" stroke={abnormal?defect():pv('mucus')} strokeWidth={abnormal?3:9} strokeDasharray={abnormal?'5 5':'none'} /><path d="M416 189L474 151" stroke={abnormal?defect():pv('mucus')} strokeWidth={abnormal?3:8} /><text x="348" y="82" fontSize="9" fill={pv('ink')}>Intrahepatic ducts may remain while</text><text x="348" y="98" fontSize="9" fill={pv('ink')}>extrahepatic segments are obliterated.</text><text x="348" y="257" fontSize="8" fill={ink()}>Extent varies; cholangiography defines anatomy.</text></Region><Repair show={phase===3&&abnormal} text="Correction principle: timely hepatoportoenterostomy (Kasai) restores a bile-drainage conduit in selected infants; some later require transplant." />
  </g>;
}

function KidneyShape({ x, y, absent = false, cystic = false, hyd = 0 }: { x: number; y: number; absent?: boolean; cystic?: boolean; hyd?: number }) {
  if (absent) return <g><path d={`M${x-25} ${y+45}L${x+45} ${y+125}M${x+45} ${y+45}L${x-25} ${y+125}`} stroke={defect()} strokeWidth="4" /><text x={x-35} y={y+143} fontSize="8" fill={defect()}>Absent renal fossa</text></g>;
  return <g><path d={`M${x+17} ${y}C${x-38} ${y-13} ${x-52} ${y+80} ${x-16} ${y+121}Q${x+20} ${y+142} ${x+39} ${y+109}Q${x+5} ${y+88} ${x+27} ${y+63}Q${x+52} ${y+24} ${x+17} ${y}Z`} fill={tissue()} stroke={cystic||hyd?defect():ink()} strokeWidth="3" /><path d={`M${x+12} ${y+28}Q${x-17} ${y+64} ${x+6} ${y+98}L${x+24} ${y+76}Q${x+2} ${y+62} ${x+25} ${y+40}`} fill={pv('mucus', .25)} stroke={ink(.45)} />{cystic&&[0,1,2,3,4].map(i=><circle key={i} cx={x-6+(i%2)*26} cy={y+24+Math.floor(i/2)*34} r={12+(i%3)*4} fill={pv('fluid', .25)} stroke={defect()} strokeWidth="2" />)}{hyd>0&&<path d={`M${x+3} ${y+47}Q${x-24} ${y+70} ${x+3} ${y+102}Q${x+29} ${y+91} ${x+27} ${y+63}Z`} fill={lumen()} stroke={defect()} strokeWidth="2" transform={`translate(${x} ${y+75}) scale(${1+hyd*.3}) translate(${-x} ${-(y+75)})`} />}</g>;
}
function Renal({ abnormal, phase, progress, showLabels, time, id }: GProps & { id: string }) {
  const agen = id === 'renal-agenesis', mcdk = id === 'multicystic-dysplastic-kidney', upj = id === 'upj-obstruction';
  return <g aria-label={`${id} retroperitoneal kidneys, collecting systems, ureters and bladder`}>
    <Orientation text="ANTERIOR RETROPERITONEUM · patient left = viewer right · unilateral example with normal contralateral kidney" />
    <path d="M143 53V265M185 53V265" stroke={pv('rbc')} strokeWidth="10" /><path d="M185 53V265" stroke={pv('vein')} strokeWidth="10" /><path d="M143 103H78M185 103H249" stroke={pv('rbc')} strokeWidth="6" />
    <KidneyShape x={68} y={63} absent={abnormal&&agen} cystic={abnormal&&mcdk} hyd={abnormal&&upj?progress:0} /><KidneyShape x={233} y={63} />
    {abnormal&&(agen||mcdk)&&<path d="M185 103H249" stroke={pv('rbc')} strokeWidth={4+progress*6} data-developmental-geometry={agen?'contralateral-renal-perfusion':'contralateral-kidney-assessment'} aria-label="Contralateral kidney remains anatomically separate; function and compensation vary" />}
    <path d={abnormal&&agen?'M91 184L128 264':'M91 184Q99 220 128 264'} fill="none" stroke={abnormal&&(mcdk||agen)?defect():pv('fluid')} strokeWidth={abnormal&&mcdk?3:8} strokeDasharray={abnormal&&mcdk?'4 4':'none'} /><path d={abnormal&&upj?'M242 184V196M243 211L213 264':'M247 184Q242 223 213 264'} fill="none" stroke={abnormal&&upj?defect():pv('fluid')} strokeWidth={abnormal&&upj?4:8} />
    <path d="M128 256Q168 237 211 256L218 294Q174 320 126 294Z" fill={lumen()} stroke={ink()} strokeWidth="3" />
    {abnormal&&upj&&<path d="M232 181L250 204M250 181L232 204" stroke={defect()} strokeWidth="4" />}
    <T show={showLabels} x={34} y={50}>Right kidney</T><T show={showLabels} x={233} y={50}>Left kidney</T><T show={showLabels} x={128} y={87}>Renal artery</T><T show={showLabels} x={197} y={91}>Aorta / IVC</T><T show={showLabels} x={135} y={312}>Bladder</T>{abnormal&&<T show={showLabels} x={25} y={235}>{agen?'Unilateral agenesis example':mcdk?'Noncommunicating cysts + atretic ureter':'Pelvis / calyces upstream of UPJ'}</T>}
    <Arrow d={abnormal&&(agen||mcdk)?'M247 192L218 251':abnormal&&upj?'M247 192V204':'M91 190L122 249M247 190L218 249'} time={time} />
    <Region title={agen?'LATERALITY + FUNCTION':mcdk?'CYSTIC DYSPLASIA ≠ SIMPLE HYDRONEPHROSIS':'URINE FLOW AT THE UPJ'}>{mcdk?<>{[0,1,2].map(i=><circle key={i} cx={376+i*38} cy={115+(i%2)*22} r={17+i*3} fill={lumen()} stroke={defect()} />)}<path d="M355 176H478" stroke={defect()} strokeWidth="3" strokeDasharray="4 4" /></>:<><path d="M359 97H476M359 147H476" stroke={pv('serosa')} strokeWidth="22" /><path d="M417 98V146" stroke={abnormal&&upj?defect():pv('fluid')} strokeWidth={abnormal&&upj?5:17} /></>}<text x="348" y="207" fontSize="9" fill={pv('ink')}>{agen?'Unilateral: contralateral kidney may compensate.':mcdk?'Cysts do not form a normal connected pelvis.':'Narrow UPJ impairs pelvic emptying;'}</text><text x="348" y="223" fontSize="9" fill={pv('ink')}>{agen?'Bilateral agenesis has profoundly different':mcdk?'Contralateral kidney and later involution vary.':'ureter below the junction is not the block.'}</text><text x="348" y="239" fontSize="9" fill={pv('ink')}>{agen?'prenatal / neonatal consequences.':mcdk?'Function requires renal assessment.':'Severity and natural history vary.'}</text></Region>
    <Repair show={phase===3&&abnormal} text={agen?'No procedure creates the absent kidney; care addresses contralateral function and, in bilateral disease, severe pulmonary / renal consequences.':mcdk?'Correction is not routinely cyst removal; surveillance and blood-pressure / contralateral assessment guide selective specialist management.':'Correction principle: severe / function-threatening obstruction may require pyeloplasty to reconstruct the UPJ; observation suits selected cases.'} />
  </g>;
}

function Genitourinary({ abnormal, phase, progress, showLabels, time, id }: GProps & { id: string }) {
  if (id === 'cryptorchidism') return <g aria-label="Male inguinal region and testicular descent pathway">
    <Orientation text="ANTERIOR LOWER ABDOMEN / INGUINUM · retroperitoneal origin → inguinal canal → scrotum" />
    <path d="M55 71H276M80 91L108 205M250 91L220 205" stroke={ink(.35)} strokeWidth="8" /><path d="M108 205Q164 175 220 205L230 289Q165 327 99 289Z" fill={tissue()} stroke={ink()} strokeWidth="3" />
    <path d="M103 96Q137 139 132 206L127 263M228 96Q194 139 199 206L204 263" fill="none" stroke={ink(.5)} strokeWidth="3" strokeDasharray="5 4" /><ellipse cx={abnormal?191:204} cy={abnormal?176-progress*20:264} rx="14" ry="20" fill={pv('serosa')} stroke={abnormal?defect():ink()} strokeWidth="3" /><ellipse cx="127" cy="264" rx="14" ry="20" fill={pv('serosa')} stroke={ink()} />
    <path d="M164 189V292" stroke={ink(.25)} strokeWidth="2" /><T show={showLabels} x={62} y={60}>Retroperitoneal origin</T><T show={showLabels} x={204} y={147}>Inguinal canal</T><T show={showLabels} x={99} y={315}>Scrotum</T>{abnormal&&<T show={showLabels} x={202} y={196}>Undescended testis · position varies</T>}
    <Region title="DESCENT IS A POSITION, NOT A MASS EFFECT"><path d="M416 88V220" stroke={ink(.4)} strokeWidth="3" strokeDasharray="5 4" /><ellipse cx="416" cy={abnormal?130:208} rx="18" ry="25" fill={tissue()} stroke={abnormal?defect():ink()} /><path d="M386 91H446M386 165H446M386 224H446" stroke={ink(.25)} /><text x="348" y="251" fontSize="8" fill={ink()}>Abdominal, canalicular and ectopic positions differ.</text></Region><Repair show={phase===3&&abnormal} text="Correction principle: examination distinguishes undescended from retractile / ectopic testis; orchiopexy timing and need are specialist decisions." />
  </g>;
  if (id === 'hypospadias') return <g aria-label="Ventral penile urethra and meatal position">
    <Orientation text="VENTRAL PENIS / PERINEUM · corpus spongiosum, urethral channel and meatus · non-graphic clinical schematic" />
    <path d="M158 62Q128 67 124 105L111 256Q109 296 153 306Q195 296 194 256L190 105Q187 66 158 62Z" fill={tissue()} stroke={ink()} strokeWidth="3" /><path d="M153 99L146 270" stroke={pv('fluid')} strokeWidth="10" /><circle cx={abnormal?146:146} cy={abnormal?225-progress*18:284} r="7" fill={abnormal?defect():pv('fluid')} stroke={defect()} strokeWidth="2" />
    <path d="M124 110Q154 86 190 108" fill="none" stroke={pv('serosa')} strokeWidth={abnormal?13:8} strokeDasharray={abnormal?'34 14 32':'none'} />{abnormal&&<path d="M134 175Q153 192 174 176" fill="none" stroke={defect()} strokeWidth="3" />}
    <T show={showLabels} x={52} y={55}>Glans</T><T show={showLabels} x={45} y={148}>Urethral channel</T><T show={showLabels} x={166} y={249}>{abnormal?'Ventral proximal meatus example':'Terminal meatus'}</T><T show={showLabels} x={54} y={326}>Chordee and foreskin differences are variable</T>
    <Region title="MEATAL POSITION ALONG VENTRAL SHAFT"><path d="M417 91V222" stroke={pv('fluid')} strokeWidth="12" /><circle cx="417" cy={abnormal?179:213} r="8" fill={defect()} /><path d="M387 99H449M387 149H449M387 218H449" stroke={ink(.25)} /><text x="348" y="249" fontSize="9" fill={pv('ink')}>Distal, midshaft and proximal forms differ.</text></Region><Repair show={phase===3&&abnormal} text="Correction principle: selected urethroplasty / chordee repair depends on meatal position, curvature, tissue and urinary function." />
  </g>;
  const puv = id === 'posterior-urethral-valves';
  return <g aria-label={`${id} sagittal male pelvis with bladder, ureters, urethra and pubic anatomy`}>
    <Orientation text="MIDLINE SAGITTAL PELVIS · bladder wall, ureteric inflow, posterior / anterior urethra and pubis" />
    <path d={abnormal&&!puv?'M110 145Q159 114 220 144L211 198L188 217L186 262H133L130 215L106 193Z':'M116 129Q164 97 214 129L229 198Q218 245 164 249Q107 244 99 198Z'} fill={abnormal?defect():lumen()} fillOpacity={abnormal&&!puv?.45:1} stroke={abnormal?defect():ink()} strokeWidth={abnormal&&puv?10:3} />
    <path d="M77 70L121 155M252 70L207 155" stroke={pv('fluid')} strokeWidth={abnormal&&puv?13:8} /><path d={puv?'M164 247V301':'M164 247L153 301'} stroke={pv('fluid')} strokeWidth={abnormal&&puv?21:12} />
    {abnormal&&puv&&<><path d="M146 267Q165 250 181 268" fill="none" stroke={defect()} strokeWidth="6" /><path d="M153 273L176 289M176 273L153 289" stroke={defect()} strokeWidth="3" /></>}
    <path d="M102 113Q65 159 91 221M229 111Q267 161 238 224" fill="none" stroke={bone()} strokeWidth="14" /><path d="M92 221Q163 246 238 224" fill="none" stroke={bone()} strokeWidth="14" strokeDasharray={abnormal&&!puv?'54 31 54':'none'} />
    {abnormal&&!puv&&<><path d="M120 137L211 198M210 137L121 199" stroke={defect()} strokeWidth="3" /><path d="M139 119L133 84M188 119L194 84" stroke={pv('fluid')} strokeWidth="7" /><T show={showLabels} x={228} y={174}>Exposed posterior bladder plate</T><T show={showLabels} x={207} y={244}>Pubic diastasis</T></>}
    <T show={showLabels} x={43} y={61}>Ureter</T><T show={showLabels} x={100} y={110}>Bladder</T><T show={showLabels} x={176} y={306}>Urethra</T>{abnormal&&puv&&<T show={showLabels} x={183} y={270}>Posterior urethral leaflet obstruction</T>}
    <Arrow d={abnormal&&puv?'M83 80L116 146M164 254V270':'M83 80L116 146M164 254V293'} time={time} />
    <Region title={puv?'OBSTRUCTION BELOW BLADDER':'OPEN BLADDER + PELVIC RING'}>{puv?<><path d="M366 96H468V155H366Z" fill={lumen()} stroke={ink()} strokeWidth="4" /><path d="M417 155V219" stroke={pv('fluid')} strokeWidth="18" /><path d="M392 177Q417 158 442 177" fill="none" stroke={defect()} strokeWidth="6" /></>:<><path d="M360 113H474" stroke={defect()} strokeWidth="35" /><path d="M374 175L397 209M460 175L437 209" stroke={bone()} strokeWidth="13" /></>}<text x="348" y="239" fontSize="8" fill={ink()}>{puv?'Dilated posterior urethra / thick bladder; upstream severity varies.':'Ureteric insertion and epispadiac anatomy require definition.'}</text></Region>
    <Repair show={phase===3&&abnormal} text={puv?'Correction principle: drain / stabilize urinary tract and renal function, then valve ablation; surveillance addresses bladder and kidney outcomes.':'Correction principle: staged bladder / abdominal-wall and genital reconstruction with pelvic approximation; continence and renal protection guide care.'} />
  </g>;
}

function Musculoskeletal({ abnormal, phase, showLabels, id }: GProps & { id: string }) {
  if (id === 'developmental-dysplasia-hip') return <g aria-label="Coronal infant hip with acetabulum, femoral head, labrum and capsule">
    <Orientation text="CORONAL HIP · ossific nucleus / cartilaginous head, acetabular roof, labrum and capsule" />
    <path d="M68 68Q136 39 214 69L237 130L207 198L164 190L150 144L105 158L83 216L46 191Z" fill={bone()} fillOpacity=".45" stroke={ink()} strokeWidth="3" /><path d={abnormal?'M103 126Q150 97 204 123':'M97 123Q149 81 208 119L197 165Q150 194 104 158Z'} fill={lumen()} stroke={abnormal?defect():ink()} strokeWidth="3" />
    <circle cx={abnormal?183:151} cy={abnormal?133:151} r="29" fill={tissue()} stroke={abnormal?defect():ink()} strokeWidth="3" /><path d={abnormal?'M187 158L214 292':'M155 178L190 292'} stroke={bone()} strokeWidth="27" strokeLinecap="round" /><path d="M110 111Q153 77 203 106" fill="none" stroke={pv('serosa')} strokeWidth="8" /><path d={abnormal?'M105 105Q167 65 223 115L208 178':'M100 105Q150 70 210 109L203 176Q151 202 103 168Z'} fill="none" stroke={pv('muscle')} strokeWidth="3" />
    <T show={showLabels} x={43} y={55}>Ilium / acetabular roof</T><T show={showLabels} x={204} y={106}>Labrum</T><T show={showLabels} x={208} y={157}>Femoral head {abnormal?'· superolateral displacement':''}</T><T show={showLabels} x={207} y={275}>Femoral shaft</T>
    <Region title="SOCKET COVERAGE + STABILITY"><path d={abnormal?'M360 127Q415 100 474 123':'M357 125Q414 75 477 123'} fill="none" stroke={bone()} strokeWidth="16" /><circle cx={abnormal?443:417} cy={abnormal?119:151} r="27" fill={tissue()} stroke={abnormal?defect():ink()} /><text x="348" y="209" fontSize="9" fill={pv('ink')}>Shallow socket / instability is a spectrum.</text><text x="348" y="225" fontSize="9" fill={pv('ink')}>Not every dysplastic hip is dislocated.</text></Region><Repair show={phase===3&&abnormal} text="Correction principle: age- and stability-specific harness / closed or open reduction strategies center the head and support acetabular development." />
  </g>;
  if (id === 'clubfoot') return <g aria-label="Clubfoot skeletal alignment with cavus, adductus, varus and equinus">
    <Orientation text="LATERAL + PLANTAR FOOT · tibia, talus, calcaneus, navicular, cuboid and metatarsals" />
    <path d="M92 55L106 176" stroke={bone()} strokeWidth="23" /><path d="M88 170Q111 148 136 171L138 203L105 213L82 196Z" fill={tissue()} stroke={ink()} /><path d={abnormal?'M104 209Q136 196 163 222L142 254L99 246Z':'M103 212Q146 202 180 227L156 253L99 246Z'} fill={bone()} fillOpacity=".45" stroke={abnormal?defect():ink()} strokeWidth="3" />
    <g transform={abnormal?'rotate(-24 149 225)':undefined}><path d="M145 206L169 209L179 229L154 239Z" fill={tissue()} stroke={ink()} /><path d="M180 222L205 225L213 243L185 248Z" fill={tissue()} stroke={ink()} />{[0,1,2,3,4].map(i=><path key={i} d={`M${199+i*8} ${239+i*3}L${245+i*5} ${246+i*6}`} stroke={bone()} strokeWidth="7" strokeLinecap="round" />)}</g>
    <path d={abnormal?'M109 272Q141 244 174 274':'M105 274Q161 254 233 282'} fill="none" stroke={defect()} strokeWidth="3" markerEnd="url(#cong-arrow)" /><T show={showLabels} x={47} y={48}>Tibia</T><T show={showLabels} x={44} y={164}>Talus</T><T show={showLabels} x={42} y={239}>Calcaneus</T><T show={showLabels} x={159} y={198}>Navicular</T><T show={showLabels} x={213} y={225}>Metatarsals</T>
    <Region title="CAVE ALIGNMENT"><text x="349" y="91" fontSize="11" fontWeight="700" fill={pv('ink')}>C · Cavus</text><text x="349" y="122" fontSize="11" fontWeight="700" fill={pv('ink')}>A · forefoot Adductus</text><text x="349" y="153" fontSize="11" fontWeight="700" fill={pv('ink')}>V · hindfoot Varus</text><text x="349" y="184" fontSize="11" fontWeight="700" fill={pv('ink')}>E · Equinus</text><text x="349" y="218" fontSize="9" fill={pv('ink')}>Four linked alignment components;</text><text x="349" y="234" fontSize="9" fill={pv('ink')}>not simply a rotated ankle icon.</text></Region><Repair show={phase===3&&abnormal} text="Correction principle: sequential manipulation / casting addresses CAVE components, often with Achilles tenotomy and prolonged bracing; recurrence is monitored." />
  </g>;
  const poly = id === 'polydactyly', syn = id === 'syndactyly';
  const digitLengths = poly&&abnormal?[70,103,119,108,85,64]:[70,103,119,108,85];
  return <g aria-label={`${id} skeletal hand or limb pattern`}>
    <Orientation text={poly||syn?'DORSAL HAND · phalanges, metacarpals, rays and soft-tissue envelope':'UPPER LIMB · humerus, radius / ulna, wrist and digital rays'} />
    {poly||syn?<><path d="M104 285L117 202M194 286L181 202" stroke={bone()} strokeWidth="19" />{digitLengths.map((len,i)=>{const x=62+i*39;return <g key={i}><path d={`M${x+25} 246L${x+29} 188`} stroke={bone()} strokeWidth="12" /><path d={`M${x+29} 188L${x+27} ${188-len/2}`} stroke={bone()} strokeWidth="10" /><path d={`M${x+27} ${188-len/2}L${x+23} ${188-len}`} stroke={bone()} strokeWidth="8" />{syn&&abnormal&&(i===1||i===2)&&<path d={`M${x+20} 175Q${x+45} 152 ${x+64} 174L${x+61} 104Q${x+43} 86 ${x+24} 109Z`} fill={tissue()} stroke={defect()} strokeWidth="2" />}{poly&&abnormal&&i===5&&<T show={showLabels} x={238} y={74}>Extra postaxial ray example</T>}</g>})}<path d="M78 258Q149 280 220 253" fill="none" stroke={pv('serosa')} strokeWidth="16" /></>:<><path d="M92 62L119 181" stroke={bone()} strokeWidth="24" /><path d="M119 181L134 267M140 179L163 265" stroke={bone()} strokeWidth={abnormal?11:14} strokeDasharray={abnormal?'62 15 30':'none'} /><path d="M130 276L165 276" stroke={bone()} strokeWidth="17" />{!abnormal&&[0,1,2,3,4].map(i=><path key={i} d={`M${126+i*15} 279L${111+i*25} 314`} stroke={bone()} strokeWidth="7" />)}{abnormal&&<path d="M121 237L178 260" stroke={defect()} strokeWidth="4" />}</>}
    <T show={showLabels} x={36} y={303}>{poly?'Metacarpals':syn?'Soft-tissue / bony fusion varies':abnormal?'Transverse below-elbow reduction example':'Radius + ulna'}</T>
    <Region title="SKELETAL PATTERN ≠ GENERIC HAND"><text x="348" y="92" fontSize="10" fill={pv('ink')}>{poly?'Extra digit may be preaxial, central':' Syndactyly may be simple or complex'}{!poly&&!syn?'Transverse and longitudinal reductions differ':''}</text><text x="348" y="120" fontSize="9" fill={pv('ink')}>{poly?'or postaxial; bone / tendon anatomy varies.':syn?'and complete or incomplete; rays may fuse.':'Segment absence and ray patterns require imaging.'}</text><text x="348" y="151" fontSize="9" fill={pv('ink')}>Side, level, soft tissues and function are</text><text x="348" y="167" fontSize="9" fill={pv('ink')}>not inferred from a generic silhouette.</text></Region><Repair show={phase===3&&abnormal} text="Correction principle: hand / limb surgery and prosthetic or therapy planning follow skeletal, tendon, vascular and functional anatomy—not appearance alone." />
  </g>;
}

export default function CongenitalOrganScenes({ anomaly, normal, time, showLabels }: Props) {
  const phase = Math.min(3, Math.floor(time * 4));
  const progress = phase / 3;
  const props: GProps = { abnormal: !normal, phase, progress, showLabels, time };
  const id = anomaly.id;
  let scene: React.ReactNode;
  if (anomaly.system === 'Neural tube / CNS') scene = <Neural {...props} id={id} />;
  else if (anomaly.system === 'Craniofacial / airway') scene = <Craniofacial {...props} id={id} />;
  else if (anomaly.system === 'Thoracic') scene = <Thoracic {...props} />;
  else if (anomaly.system === 'Gastrointestinal') scene = <Gastrointestinal {...props} id={id} />;
  else if (anomaly.system === 'Abdominal wall') scene = <AbdominalWall {...props} id={id} />;
  else if (anomaly.system === 'Hepatobiliary') scene = <Hepatobiliary {...props} />;
  else if (anomaly.system === 'Renal') scene = <Renal {...props} id={id} />;
  else if (anomaly.system === 'Genitourinary') scene = <Genitourinary {...props} id={id} />;
  else scene = <Musculoskeletal {...props} id={id} />;
  return <g>{scene}{!normal && phase === 3 && CORRECTION_GEOMETRY[id] && <path d={CORRECTION_GEOMETRY[id]} fill="none" stroke={pv('fluid')} strokeWidth="4" strokeDasharray="7 5" data-developmental-geometry={`${id}-correction`} aria-label="Lesion-specific correction geometry; not a procedural simulation" />}</g>;
}

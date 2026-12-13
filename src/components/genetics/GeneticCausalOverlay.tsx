import type { GeneticDisorder } from '@/data/genetics';
import { geneticAnimationState } from '@/data/genetics/animation';
import { pv } from '@/components/pathophysiology/sceneKit';

function Particles({ count, progress, color = pv('alert') }: { count: number; progress: number; color?: string }) {
  return <>{Array.from({ length: count }, (_, index) => {
    const visible = (index + 1) / count <= progress;
    return <circle key={index} cx={304 + (index % 5) * 31} cy={74 + Math.floor(index / 5) * 29} r={visible ? 7 : 3} opacity={visible ? 0.85 : 0.12} fill={color} />;
  })}</>;
}

export default function GeneticCausalOverlay({ disorder, time, normal = false }: { disorder: GeneticDisorder; time: number; normal?: boolean }) {
  const state = geneticAnimationState(disorder, normal ? 0 : time);
  const p = normal ? 0 : state.tissueProgress;
  const molecular = normal ? 0 : state.molecularProgress;
  const findings = normal ? 0 : state.findingsProgress;
  const focus = disorder.art.focus;

  return (
    <g
      data-testid="genetic-causal-animation"
      data-disorder={disorder.id}
      data-motion-kind={state.kind}
      data-causal-phase={state.phase}
      data-state-key={state.stateKey}
      opacity={normal ? 0 : 1}
      pointerEvents="none"
    >
      <title>{`${disorder.name}: ${disorder.art.molecule}; ${disorder.art.disease}`}</title>
      {state.kind === 'chromosome-dosage' && <g transform={`translate(${330 + (1 - molecular) * 80} 55)`} opacity={molecular}>
        <path d="M0 0L18 44M18 0L0 44" stroke={pv('alert')} strokeWidth="6" strokeLinecap="round" />
        <circle cx="9" cy="22" r="5" fill={pv('serosa')} />
        <path d="M30 22H100" stroke={pv('alert')} strokeWidth="3" markerEnd="url(#gen-arrow)" />
        <text x="30" y="58" fontSize="10" fill={pv('ink')}>Dosage-sensitive expression</text>
      </g>}

      {state.kind === 'repeat-expansion' && <g>
        <text x="294" y="55" fontSize="10" fontWeight="700" fill={pv('ink')}>Repeat-length / RNA or protein effect</text>
        {Array.from({ length: 12 }, (_, index) => <rect key={index} x={296 + index * 14} y="68" width="10" height="22" rx="3" fill={index < 3 + Math.round(molecular * 9) ? pv('alert') : pv('panel')} stroke={pv('ink', .45)} />)}
        <path d="M300 112H460" stroke={pv('ink')} strokeWidth="3" strokeDasharray={`${8 + p * 18} ${12 - p * 7}`} />
        <text x="296" y="137" fontSize="10" fill={pv('ink')}>{focus.includes('spliceopathy') ? 'Toxic RNA → mis-splicing' : focus.includes('myelin') ? 'Repeat dosage → myelin' : 'Repeat → neural/muscular dysfunction'}</text>
      </g>}

      {state.kind === 'imprinting-switch' && <g>
        <text x="294" y="55" fontSize="10" fontWeight="700" fill={pv('ink')}>Parent-of-origin expression</text>
        <rect x="300" y="70" width="72" height="48" rx="7" fill={pv('panel')} stroke={pv('ink')} />
        <rect x="386" y="70" width="72" height="48" rx="7" fill={pv('panel')} stroke={pv('ink')} />
        <text x="336" y="98" textAnchor="middle" fontSize="11" fill={pv('ink')}>Maternal</text>
        <text x="422" y="98" textAnchor="middle" fontSize="11" fill={pv('ink')}>Paternal</text>
        <circle cx={focus.includes('maternal') ? 336 : 422} cy="126" r={5 + molecular * 8} fill={pv('alert')} opacity={0.35 + molecular * 0.65} />
        <path d="M310 155H448" stroke={pv('alert')} strokeWidth={2 + p * 6} strokeDasharray="7 5" />
        <text x="296" y="181" fontSize="10" fill={pv('ink')}>Imprint → hypothalamic / neuronal signaling</text>
      </g>}

      {state.kind === 'channel-abnormality' && <g>
        <text x="292" y="52" fontSize="10" fontWeight="700" fill={pv('ink')}>Ion-current → action-potential change</text>
        <path d={`M292 142 L315 142 L326 ${142 - p * 42} L339 142 L360 142 L372 ${142 - 62 * (1 - p * .45)} L388 ${142 + 24 * p} L405 142 L465 142`} fill="none" stroke={pv('alert')} strokeWidth="4" />
        <circle cx={292 + state.flowOffset * 4.2} cy="157" r="5" fill={pv('fluid')} />
        <text x="294" y="180" fontSize="10" fill={pv('ink')}>{focus.includes('rvot') ? 'SCN5A → repolarization substrate' : 'Channel current → prolonged repolarization'}</text>
      </g>}

      {state.kind === 'transport-dysfunction' && <g>
        <text x="292" y="52" fontSize="9" fontWeight="700" fill={pv('ink')}>{focus.includes('cilia') ? 'Axoneme defect → impaired ciliary beating' : 'CFTR channel dysfunction → dehydrated secretions'}</text>
        <path d="M315 70V153M360 70V153" stroke={pv('ink')} strokeWidth="3" />
        {[0, 1, 2, 3].map(index => <path key={index} d={`M${312 + index * 12} 85Q${300 + index * 12 + Math.sin(state.flowOffset) * 9} 69 ${296 + index * 12} 56`} fill="none" stroke={pv('alert')} strokeWidth="3" />)}
        <path d="M324 119H352M370 119H449" stroke={pv('mucus')} strokeWidth={3 + p * 15} strokeLinecap="round" />
        <path d="M299 174H461" stroke={pv('fluid')} strokeWidth={9 - p * 5} strokeDasharray="10 6" strokeDashoffset={-state.flowOffset} />
        <text x="296" y="198" fontSize="10" fill={pv('ink')}>Impaired clearance → airway / organ consequences</text>
      </g>}

      {state.kind === 'hemostatic-defect' && <g>
        <text x="292" y="52" fontSize="9" fontWeight="700" fill={pv('ink')}>{focus.includes('vwf') ? 'vWF defect → impaired platelet adhesion' : 'Factor defect → impaired fibrin stabilization'}</text>
        <path d="M296 162H466" stroke={pv('ink')} strokeWidth="4" />
        {[0, 1, 2, 3].map(index => <g key={index} transform={`translate(${315 + index * 40} ${135 + p * index * 7}) rotate(${p * index * 18})`}><circle r="12" fill={pv('serosa')} stroke={pv('alert')} /><path d="M-15 0H15M0-15V15" stroke={pv('ink')} strokeWidth="2" /></g>)}
        <path d="M340 161L370 109L400 161M355 139H388" fill="none" stroke={pv('alert')} strokeWidth={6 - p * 4} strokeDasharray={`${18 - p * 12} ${2 + p * 8}`} />
        <text x="296" y="194" fontSize="10" fill={pv('ink')}>Platelet plug / fibrin support becomes less effective</text>
      </g>}

      {state.kind === 'cell-deformation' && <g>
        <text x="292" y="52" fontSize="9" fontWeight="700" fill={pv('ink')}>HbS polymers → sickling → vaso-occlusion</text>
        {[0, 1, 2, 3].map(index => <g key={index} transform={`translate(${310 + index * 43 - state.flowOffset * .25} ${91 + (index % 2) * 38}) rotate(${-38 * p})`}>
          <ellipse rx={15 - p * 5} ry={9 + p * 3} fill={pv('rbc')} opacity={1 - p * .75} />
          <path d="M-14 2Q8-20 16 3Q1-3-14 2Z" fill={pv('alert')} opacity={p} />
        </g>)}
        <path d="M294 169H468" stroke={pv('ink')} strokeWidth="12" opacity=".25" />
        <path d="M294 169H468" stroke={pv('alert')} strokeWidth={2 + findings * 8} strokeDasharray={`${18 - findings * 12} 8`} />
      </g>}

      {state.kind === 'membrane-instability' && <g>
        <text x="292" y="52" fontSize="10" fontWeight="700" fill={pv('ink')}>Globin / membrane / redox injury</text>
        {[0, 1, 2, 3].map(index => <g key={index} transform={`translate(${315 + index * 43} 100)`}>
          <ellipse rx={15 - p * 4} ry={9 + p * 6} fill={pv('rbc')} stroke={pv('alert', p)} strokeWidth={1 + p * 3} />
          <ellipse rx={7 - p * 5} ry={4 + p * 3} fill={pv('bg')} opacity=".75" />
        </g>)}
        <path d="M300 150H458" stroke={pv('alert')} strokeWidth={2 + findings * 7} strokeDasharray="5 5" />
        <text x="296" y="178" fontSize="10" fill={pv('ink')}>Cell survival / oxygen-carrying consequences</text>
      </g>}

      {state.kind === 'cyst-growth' && <g>
        <text x="292" y="52" fontSize="10" fontWeight="700" fill={pv('ink')}>{focus.includes('gbm') ? 'Type IV collagen → GBM injury' : 'Tubule signaling → cyst expansion'}</text>
        {[0, 1, 2, 3].map(index => <circle key={index} cx={318 + (index % 2) * 73} cy={86 + Math.floor(index / 2) * 63} r={5 + p * (17 + index * 2)} fill={pv('alert', .2 + p * .25)} stroke={pv('alert')} strokeWidth="2" />)}
        <path d="M300 175H458" stroke={pv('ink')} strokeWidth={focus.includes('gbm') ? 3 + p * 6 : 2} strokeDasharray={focus.includes('gbm') ? '6 5' : undefined} />
      </g>}

      {state.kind === 'developmental-block' && <g>
        <text x="292" y="52" fontSize="10" fontWeight="700" fill={pv('ink')}>Precursor → maturation block</text>
        {[0, 1, 2].map(index => <circle key={index} cx={316 + index * 40} cy="91" r={10 + molecular * 5} fill={pv('fluid')} stroke={pv('ink')} />)}
        <path d="M431 91H465" stroke={pv('alert')} strokeWidth={3 + p * 6} />
        <path d="M441 76L462 108M462 76L441 108" stroke={pv('alert')} strokeWidth={2 + p * 3} opacity={p} />
        <text x="296" y="141" fontSize="10" fill={pv('ink')}>Mature compartment fails to develop normally</text>
        <text x="296" y="163" fontSize="10" fill={pv('ink', .75)}>Presentation varies by residual function</text>
      </g>}

      {state.kind === 'clonal-expansion' && <g>
        <text x="292" y="52" fontSize="10" fontWeight="700" fill={pv('ink')}>Second hit / repair loss → clonal expansion</text>
        <Particles count={15} progress={p} />
        <path d="M297 177H466" stroke={pv('alert')} strokeWidth={2 + findings * 6} />
        <text x="296" y="198" fontSize="10" fill={pv('ink')}>Risk is probabilistic, not a deterministic outcome</text>
      </g>}

      {state.kind === 'structural-remodeling' && <g>
        <text x="292" y="52" fontSize="10" fontWeight="700" fill={pv('ink')}>Molecular defect → tissue remodeling</text>
        <path d="M300 76Q350 48 402 79T463 78" fill="none" stroke={pv('serosa')} strokeWidth={14 - p * 6} />
        <path d="M300 76Q350 48 402 79T463 78" fill="none" stroke={pv('alert')} strokeWidth={1 + p * 5} strokeDasharray={`${14 - p * 9} ${3 + p * 6}`} />
        <path d="M304 127H459" stroke={pv('ink')} strokeWidth="4" />
        {[0, 1, 2, 3, 4].map(index => <circle key={index} cx={316 + index * 31} cy={127 + Math.sin(index + p * 4) * p * 18} r="5" fill={pv('alert', .4 + p * .6)} />)}
        <text x="296" y="172" fontSize="10" fill={pv('ink')}>Structure / conduction / contractile consequences</text>
      </g>}

      {state.kind === 'protein-accumulation' && <g>
        <text x="292" y="52" fontSize="10" fontWeight="700" fill={pv('ink')}>Handling defect → substrate / metal accumulation</text>
        <Particles count={15} progress={p} />
        <path d="M297 164H465" stroke={pv('ink')} strokeWidth="3" />
        <path d="M297 164H465" stroke={pv('alert')} strokeWidth={2 + findings * 9} opacity=".7" />
        <text x="296" y="190" fontSize="10" fill={pv('ink')}>Cell injury and organ findings emerge variably</text>
      </g>}

      {state.kind === 'enzyme-block' && <g>
        <text x="292" y="52" fontSize="10" fontWeight="700" fill={pv('ink')}>Enzyme / transporter defect → pathway imbalance</text>
        <Particles count={10} progress={p} />
        <path d="M305 151H445" stroke={pv('ink')} strokeWidth="3" markerEnd="url(#gen-arrow)" />
        <path d="M366 137L385 163M385 137L366 163" stroke={pv('alert')} strokeWidth={2 + molecular * 4} />
        {[0, 1, 2].map(index => <circle key={index} cx={415 + index * 18} cy="184" r="6" fill={pv('fluid')} opacity={1 - p * .85} />)}
        <text x="296" y="207" fontSize="10" fill={pv('ink')}>Substrate ↑ · downstream product ↓</text>
      </g>}
    </g>
  );
}

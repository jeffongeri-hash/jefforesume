import { useMemo, useState } from 'react';
import SchematicViewer from '@/components/atlas3d/SchematicViewer';
import { Chip, ChipRow, Panel, Transport } from '@/components/atlas3d/ui';
import { CONDUCTION, CONDUCTION_FRACTION, FIBRES, LAST_ACTIONS, LAST_SIGNS, LEVEL_TEXT, sensations, type BlockLevel } from '@/data/nerveAtlas/lidocaine';
import { blockScene } from './scenes';

const LEVELS: BlockLevel[] = ['none', 'low', 'moderate', 'high'];

function BlockGraph({ level }: { level: BlockLevel }) {
  return (
    <svg viewBox="0 0 320 190" className="w-full" role="img" aria-label={`Qualitative conduction by fibre at ${level} block: ${FIBRES.map((f) => `${f.label} ${CONDUCTION[level][f.id]}`).join(', ')}`}>
      <text x="4" y="12" fontSize="10" fill="currentColor">Impulses getting through (qualitative)</text>
      <line x1="30" y1="150" x2="314" y2="150" stroke="currentColor" opacity="0.4" />
      <text x="2" y="34" fontSize="9" fill="currentColor">all</text><text x="2" y="152" fontSize="9" fill="currentColor">none</text>
      {FIBRES.map((f, i) => {
        const height = CONDUCTION_FRACTION[CONDUCTION[level][f.id]] * 118;
        return (
          <g key={f.id} transform={`translate(${40 + i * 55},0)`}>
            <rect y="30" width="36" height="120" fill="currentColor" opacity="0.06" />
            <rect y={150 - Math.max(2, height)} width="36" height={Math.max(2, height)} fill={f.color} />
            <text x="18" y="164" textAnchor="middle" fontSize="10" fill="currentColor">{f.id === 'b' ? 'Symp.' : f.label}</text>
            <text x="18" y="178" textAnchor="middle" fontSize="9" fill="currentColor">{CONDUCTION[level][f.id]}</text>
          </g>
        );
      })}
    </svg>
  );
}

function RouteDiagram() {
  return (
    <svg viewBox="0 0 320 150" className="w-full" role="img" aria-label="Infiltration bathes nerve endings around a wound; a nerve block deposits drug around a nerve trunk and numbs its whole territory">
      {[0, 160].map((x, k) => (
        <g key={k} transform={`translate(${x},0)`}>
          <rect x="6" y="20" width="148" height="100" rx="8" fill="#f2c3b3" opacity="0.18" />
          <path d="M14 70H80M80 70L142 40M80 70L142 70M80 70L142 102" stroke="#facc15" strokeWidth="4" fill="none" />
          {k === 0 ? <circle cx="134" cy="70" r="30" fill="#8b5cf6" opacity="0.45" /> : <><circle cx="50" cy="70" r="17" fill="#8b5cf6" opacity="0.55" /><path d="M54 70H142M80 70L142 40M80 70L142 102" stroke="#8b5cf6" strokeWidth="9" opacity="0.3" fill="none" /></>}
          <path d={k === 0 ? 'M134 4V42' : 'M50 4V54'} stroke="currentColor" strokeWidth="2" />
          <text x="80" y="136" textAnchor="middle" fontSize="11" fill="currentColor">{k === 0 ? 'Infiltration: the endings' : 'Nerve block: the trunk'}</text>
          <text x="80" y="148" textAnchor="middle" fontSize="9" fill="currentColor">{k === 0 ? 'numbs only the injected area' : 'numbs everything distal it supplies'}</text>
        </g>
      ))}
    </svg>
  );
}

export default function LidocaineView() {
  const [level, setLevel] = useState<BlockLevel>('moderate');
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [run, setRun] = useState(0);
  const params = useMemo(() => ({ level }), [level]);

  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-amber-500/50 bg-amber-500/10 p-3 text-sm">
        <b>Common misconception:</b> “Lidocaine takes away pain but temperature still gets through.” Pain and temperature travel in the same small fibres and are <b>often blocked together</b>. Touch, pressure or movement may persist. Do not judge analgesia by temperature alone — check the sensation that matters (for example sharp pinprick) over the whole field.
      </div>
      <ChipRow label="Block intensity (qualitative, not a dose)">{LEVELS.map((l) => <Chip key={l} active={level === l} onClick={() => setLevel(l)}>{l[0].toUpperCase() + l.slice(1)}</Chip>)}</ChipRow>
      <p className="text-sm" aria-live="polite">{LEVEL_TEXT[level]}</p>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-3">
          <SchematicViewer label="Schematic nerve trunk cut open: five fibre types crossing a segment exposed to local anaesthetic" sceneKey={`block-${run}`} build={blockScene} params={params} playing={playing} rate={speed} heightClass="h-[52vh] min-h-[320px] lg:h-[62vh]"
            fallback={<ul className="text-sm">{FIBRES.map((f) => <li key={f.id}>{f.label}: {CONDUCTION[level][f.id]}</li>)}</ul>} />
          <Transport playing={playing} speed={speed} onSpeed={setSpeed} playLabel="Play impulses" onToggle={() => setPlaying(!playing)} onRestart={() => { setRun((r) => r + 1); setPlaying(true); }}
            status="Impulses fail at the exposed segment. Receptors and axons are not destroyed: conduction returns as the drug leaves." />
        </div>
        <aside className="space-y-3">
          <Panel title="What the patient still has">
            <table className="w-full text-left text-sm"><tbody>{sensations(level).map((s) => <tr key={s.name} className="border-t border-border"><th className="py-1 font-medium">{s.name}</th><td className={s.state === 'Lost' ? 'font-semibold text-destructive' : ''}>{s.state}</td></tr>)}</tbody></table>
          </Panel>
          <Panel title="Graph by fibre"><BlockGraph level={level} /></Panel>
        </aside>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Mechanism">
          <p>The uncharged form crosses the membrane; inside, the charged form binds the <b>voltage-gated Na⁺ channel</b> from within. Binding favours open and inactivated channels, so frequently firing fibres are blocked more (<b>use- or state-dependent block</b>). Without enough Na⁺ current, the action potential cannot propagate past the segment.</p>
          <p>Differential block is variable: drug, dose, concentration, exposure length, firing rate, fibre size and myelin all matter. In the cited review, sympathetic fibres are most easily blocked, Aδ very susceptible, C fibres relatively resistant, then proprioception and motor.</p>
          <p className="text-muted-foreground">Inflamed, acidic tissue leaves less uncharged drug to cross the membrane and can weaken the effect.</p>
        </Panel>
        <Panel title="Nerve block versus infiltration"><RouteDiagram /></Panel>
        <Panel title="LAST: recognise it early">
          <p>Local anaesthetic systemic toxicity can follow intravascular injection or rapid absorption.</p>
          <ul className="space-y-1">{LAST_SIGNS.map((s) => <li key={s.system}><b>{s.system}:</b> {s.signs}</li>)}</ul>
          <p className="font-medium text-destructive">{LAST_ACTIONS}</p>
        </Panel>
      </div>
      <p className="text-xs text-muted-foreground">No doses, concentrations or time courses are given. This is a qualitative teaching model, not pharmacokinetics or a procedure guide.</p>
    </div>
  );
}

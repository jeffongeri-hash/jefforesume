import { useMemo, useState } from 'react';
import SchematicViewer from '@/components/atlas3d/SchematicViewer';
import { Chip, ChipRow, Legend, Panel, Transport } from '@/components/atlas3d/ui';
import { CORD_PARTS, cordScene, type CordParams } from './scenes';

const LEVELS: { id: CordParams['segment']; label: string; note: string }[] = [
  { id: 'cervical', label: 'Cervical', note: 'Large oval: big ventral horns for the arm; gracile and cuneate columns.' },
  { id: 'thoracic', label: 'Thoracic', note: 'Slim horns plus a lateral horn (sympathetic, T1–L2).' },
  { id: 'lumbar', label: 'Lumbar', note: 'Large ventral horns for the leg; gracile column only.' },
  { id: 'sacral', label: 'Sacral', note: 'Small, mostly gray; S2–S4 parasympathetic neurons.' },
];

export default function CordView() {
  const [segment, setSegment] = useState<CordParams['segment']>('thoracic');
  const [highlight, setHighlight] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [run, setRun] = useState(0);
  const params = useMemo(() => ({ segment, highlight }), [segment, highlight]);
  const part = CORD_PARTS.find((p) => p.id === highlight);

  return (
    <div className="space-y-3">
      <ChipRow label="Cord level">{LEVELS.map((l) => <Chip key={l.id} active={segment === l.id} onClick={() => setSegment(l.id)}>{l.label}</Chip>)}</ChipRow>
      <p className="text-sm text-muted-foreground">{LEVELS.find((l) => l.id === segment)!.note}</p>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-3">
          <SchematicViewer label={`Schematic ${segment} spinal cord cross-section with roots, ganglion and rami`} sceneKey={`${segment}-${run}`} build={() => cordScene(segment)} params={params} playing={playing} rate={speed} onPick={(id) => setHighlight(id)}
            fallback={<ul className="space-y-1 text-sm">{CORD_PARTS.map((p) => <li key={p.id}><b>{p.name}:</b> {p.text}</li>)}</ul>} />
          <Transport playing={playing} speed={speed} onSpeed={setSpeed} playLabel="Play impulses" onToggle={() => setPlaying(!playing)} onRestart={() => { setRun((r) => r + 1); setPlaying(true); }} status="Blue = afferent (into the dorsal horn). Pink = efferent (out of the ventral horn)." />
          <Legend items={[{ color: '#8d93c7', label: 'Dorsal horn' }, { color: '#c98a8a', label: 'Ventral horn' }, { color: '#4aa8d8', label: 'Dorsal columns' }, { color: '#e0a33e', label: 'Corticospinal' }, { color: '#e2607a', label: 'Spinothalamic' }, { color: '#76b877', label: 'Spinocerebellar' }, { color: '#a78bfa', label: 'Sympathetic ganglion' }]} />
        </div>
        <aside className="space-y-3">
          <Panel title={part ? part.name : 'Choose a part'}><p>{part ? part.text : 'Select a part below or tap it in the model.'}</p></Panel>
          <Panel title="Parts">
            <div className="flex flex-wrap gap-1">{CORD_PARTS.filter((p) => p.id !== 'lateral-horn' || segment === 'thoracic').map((p) => <Chip key={p.id} active={highlight === p.id} onClick={() => setHighlight(highlight === p.id ? null : p.id)}>{p.name}</Chip>)}</div>
          </Panel>
          <p className="text-xs text-muted-foreground">Enlarged schematic. Tract sizes and borders vary by level and overlap in life.</p>
        </aside>
      </div>
    </div>
  );
}

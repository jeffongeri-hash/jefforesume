import { useState } from 'react';
import AtlasViewer, { type Flow, type Label, type Marker, type Tube } from '@/components/atlas3d/AtlasViewer';
import Fallback2D from '@/components/atlas3d/Fallback2D';
import { Chip, ChipRow, Facts, Legend, Panel, Transport } from '@/components/atlas3d/ui';
import { PATHWAYS } from '@/data/nerveAtlas/pathways';
import { STRUCTURE_BY_MESH } from '@/data/nerveAtlas/structures';

const NEURON = ['#38bdf8', '#f472b6', '#4ade80'];

export default function PathwaysView({ initial }: { initial?: string | null }) {
  const [id, setId] = useState(PATHWAYS.some((p) => p.id === initial) ? (initial as string) : 'spinothalamic');
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [run, setRun] = useState(0);
  const [step, setStep] = useState<number | null>(null);
  const path = PATHWAYS.find((p) => p.id === id)!;
  const segments = path.segments;
  const tubes: Tube[] = segments.map((s, i) => ({ id: `${id}-${i}`, points: s.points, radius: step === i ? 0.0034 : 0.0022, color: NEURON[i], opacity: step === null || step === i ? 1 : 0.28, glow: step === i }));
  const slow = id === 'spinothalamic' || id === 'trigeminal-pain';
  const flows: Flow[] = segments.map((s, i) => ({ id: `${id}-${i}-${run}`, points: s.points, color: '#ffffff', speed: slow ? 0.12 : 0.24, spacing: 0.12, size: 0.0045 }));
  const markers: Marker[] = path.stations.map((s, i) => ({ id: `st${i}`, position: s.position, radius: 0.0042, color: '#fbbf24' }));
  const labels: Label[] = path.stations.map((s, i) => ({ id: `l${i}`, position: s.position, text: s.text, tone: /cross|decuss/i.test(s.text) ? 'warn' : 'strong' }));
  const brainy = /^(Thalamus|Precentral gyrus|Postcentral gyrus|Midbrain|Pons|Medulla|Olive|Pyramid of medulla|White matter of spinal cord|Cuneate|Gracile|Caudate|Putamen|Globus)/;

  return (
    <div className="space-y-3">
      <ChipRow label="Pathway">{PATHWAYS.map((p) => <Chip key={p.id} active={id === p.id} onClick={() => { setId(p.id); setStep(null); setRun((r) => r + 1); }}>{p.name}</Chip>)}</ChipRow>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-3">
          <AtlasViewer label={`${path.name} through the brain and spinal cord`} systems={['nervous', 'skeletal']}
            meshStyle={(name, system) => {
              if (system === 'skeletal') return /tooth|incisor|canine|premolar|molar/.test(name) ? null : { color: '#cfc7b4', opacity: 0.07 };
              if (brainy.test(name)) return { color: /Thalamus/.test(name) ? '#b77f8f' : /gyrus/.test(name) ? '#d8a49a' : '#e3b28b', opacity: /gyrus/.test(name) ? 0.22 : 0.26 };
              return STRUCTURE_BY_MESH.get(name)?.division === 'pns' && !/^(Posterior root|Anterior root)/.test(name) ? { color: '#9a8a55', opacity: 0.08 } : null;
            }}
            styleKey="pathways" pickMesh={() => null} tubes={tubes} flows={flows} markers={markers} labels={labels} playing={playing} playbackRate={speed}
            focus={{ key: id, box: path.focus.box, view: path.focus.view }}
            body={{ key: 'ghost', opacity: 0.06, color: () => [214, 190, 180] }}
            fallback={<Fallback2D label={path.name} box={path.focus.box} onPick={(p) => setStep(Number(p))} paths={segments.map((s, i) => ({ id: String(i), name: s.note, points: s.points, color: NEURON[i], active: step === i }))} />} />
          <Transport playing={playing} speed={speed} onSpeed={setSpeed} playLabel="Play impulses" onToggle={() => setPlaying(!playing)} onRestart={() => { setRun((r) => r + 1); setStep(null); setPlaying(true); }}
            onPrev={() => setStep((s) => (s === null || s === 0 ? segments.length - 1 : s - 1))} onNext={() => setStep((s) => (s === null ? 0 : (s + 1) % segments.length))}
            status={step === null ? `${path.carries}. A left-sided stimulus or right motor cortex is shown.` : `Neuron ${step + 1}: ${segments[step].note}`} />
          <Legend items={segments.map((_, i) => ({ color: NEURON[i], label: `Neuron ${i + 1}` })).concat([{ color: '#fbbf24', label: 'Ganglion / synapse / crossing' }])} />
        </div>
        <aside className="space-y-3">
          <Panel title={path.name}><Facts items={[['Carries', path.carries], ['Fibres', path.fibres], ['Where it crosses', path.crossing], ['Lesion logic', path.lesion]]} /></Panel>
          <Panel title="Neuron by neuron">
            <ol className="space-y-1">{segments.map((s, i) => <li key={i}><button type="button" aria-pressed={step === i} onClick={() => setStep(step === i ? null : i)} className={`w-full rounded border-l-4 px-2 py-1 text-left hover:bg-muted ${step === i ? 'bg-muted' : ''}`} style={{ borderColor: NEURON[i] }}>{s.note}</button></li>)}</ol>
          </Panel>
          <p className="text-xs text-muted-foreground">Tract positions, nuclei and synapses are conceptual overlays on the reference brain; they are not tractography.</p>
        </aside>
      </div>
    </div>
  );
}

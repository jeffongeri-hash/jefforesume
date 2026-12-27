import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AtlasViewer, { type Flow, type Label, type Marker } from '@/components/atlas3d/AtlasViewer';
import SchematicViewer from '@/components/atlas3d/SchematicViewer';
import Fallback2D from '@/components/atlas3d/Fallback2D';
import { Chip, ChipRow, Facts, Panel, Transport } from '@/components/atlas3d/ui';
import { BRAIN } from '@/data/atlas3d/anchors';
import { smooth, type Vec3 } from '@/lib/atlas3d/geometry';
import { CHEMORECEPTORS, RECEPTORS, STIMULI, type ReceptorId, type StimulusId } from '@/data/nerveAtlas/receptors';
import { VESSEL_ROUTES } from './common';
import { olfactionScene, skinScene, tasteScene } from './scenes';

const PHASES = [
  { name: 'Resting', x: 20, text: 'About −70 mV: K⁺ permeability dominates.' },
  { name: 'Threshold', x: 80, text: 'The receptor potential reaches threshold at the spike-initiation zone.' },
  { name: 'Depolarisation', x: 112, text: 'Voltage-gated Na⁺ channels open: Na⁺ rushes in.' },
  { name: 'Repolarisation', x: 150, text: 'Na⁺ channels inactivate; K⁺ leaves.' },
  { name: 'Hyperpolarisation', x: 196, text: 'Refractory period keeps the impulse moving forward.' },
];

function ActionPotential({ playing, speed }: { playing: boolean; speed: number }) {
  const [phase, setPhase] = useState(0);
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setPhase((p) => (p + 1) % PHASES.length), 1100 / speed);
    return () => window.clearInterval(timer);
  }, [playing, speed]);
  const current = PHASES[phase];
  const y = [96, 74, 18, 62, 112][phase];
  return (
    <div>
      <svg viewBox="0 0 260 140" className="w-full" role="img" aria-label="Action potential: resting, threshold, depolarisation, repolarisation, hyperpolarisation">
        <line x1="14" y1="96" x2="250" y2="96" stroke="currentColor" opacity="0.25" strokeDasharray="4 4" />
        <line x1="14" y1="74" x2="250" y2="74" stroke="currentColor" opacity="0.25" strokeDasharray="2 4" />
        <path d="M14 96H60C76 92 84 80 90 70S104 18 112 18S130 40 150 62S176 112 196 112S226 98 250 96" fill="none" stroke="#38bdf8" strokeWidth="2.5" />
        <circle cx={current.x} cy={y} r="5" fill="#fbbf24" />
        <text x="16" y="108" fontSize="9" fill="currentColor">−70 mV</text><text x="16" y="70" fontSize="9" fill="currentColor">threshold</text><text x="118" y="22" fontSize="9" fill="currentColor">+30 mV</text><text x="200" y="134" fontSize="9" fill="currentColor">time →</text>
      </svg>
      <div className="mt-1 flex flex-wrap gap-1">{PHASES.map((p, i) => <Chip key={p.name} active={phase === i} onClick={() => setPhase(i)}>{p.name}</Chip>)}</div>
      <p className="mt-2 text-xs" aria-live="polite">{current.text}</p>
    </div>
  );
}

function SkinLab() {
  const [stimulus, setStimulus] = useState<StimulusId>('pinprick');
  const [selected, setSelected] = useState<ReceptorId | null>(null);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [run, setRun] = useState(0);
  const params = useMemo(() => ({ stimulus, selected }), [stimulus, selected]);
  const current = STIMULI.find((s) => s.id === stimulus)!;
  const receptor = RECEPTORS.find((r) => r.id === (selected ?? current.activates[0]))!;

  return (
    <div className="space-y-3">
      <ChipRow label="Stimulus">{STIMULI.map((s) => <Chip key={s.id} active={stimulus === s.id} onClick={() => { setStimulus(s.id); setSelected(null); }}>{s.name}</Chip>)}</ChipRow>
      <p className="text-sm" aria-live="polite"><b>{current.name}:</b> {current.text}</p>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-3">
          <SchematicViewer label="Schematic skin cutaway with receptors, capillaries, dorsal root ganglion and spinal cord" sceneKey={`skin-${run}`} build={skinScene} params={params} playing={playing} rate={speed} onPick={(id) => setSelected(id as ReceptorId)}
            fallback={<ul className="space-y-1 text-sm">{RECEPTORS.map((r) => <li key={r.id}><b>{r.name}</b> ({r.fibre}): {r.transduces}</li>)}</ul>} />
          <Transport playing={playing} speed={speed} onSpeed={setSpeed} playLabel="Play impulses" onToggle={() => setPlaying(!playing)} onRestart={() => { setRun((x) => x + 1); setPlaying(true); }}
            status="Myelinated fibres (beaded): the impulse jumps node to node (saltatory). Unmyelinated C fibres (thin, orange): slow continuous spread. Speeds are relative, not measured." />
        </div>
        <aside className="space-y-3">
          <Panel title={receptor.name}>
            <Facts items={[['Class', receptor.class], ['Fibre', `${receptor.fibre} — ${receptor.myelinated ? 'myelinated' : 'unmyelinated'}`], ['Location', receptor.location], ['Transduces', receptor.transduces], ['Adaptation', receptor.adaptation]]} />
            <Link className="text-primary underline" to={`/nerve-atlas?view=pathways&path=${receptor.pathway}`}>Follow this signal to the brain or reflex →</Link>
          </Panel>
          <Panel title="All receptors" defaultOpen={false}>
            <div className="flex flex-wrap gap-1">{RECEPTORS.map((r) => <Chip key={r.id} active={selected === r.id} onClick={() => setSelected(selected === r.id ? null : r.id)}>{r.name}</Chip>)}</div>
          </Panel>
          <Panel title="Action potential (labelled)"><ActionPotential playing={playing} speed={speed} /></Panel>
        </aside>
      </div>
      <Panel title="Compare the receptor families">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-xs">
            <thead><tr className="text-muted-foreground"><th className="py-1 pr-2">Family</th><th className="pr-2">Adequate stimulus</th><th className="pr-2">Fibres</th><th>Feels like</th></tr></thead>
            <tbody>
              {[['Nociceptors', 'Noxious mechanical, thermal or chemical', 'Aδ and C', 'Aδ: sharp, fast. C: burning, slow, aching'], ['Thermoreceptors', 'Innocuous warmth or cold (change in skin temperature)', 'Cold: Aδ and some C. Warm: mainly C', 'Cool or warm'], ['Chemoreceptors', 'Chemicals: tastants, odorants, blood gases/pH, irritants', 'Depends on organ', 'Taste, smell, breathing drive (not consciously felt), sting'], ['Mechanoreceptors', 'Indentation, vibration, stretch, hair movement', 'Mostly Aβ (group II)', 'Touch, pressure, flutter, vibration'], ['Proprioceptors', 'Muscle length and tension, joint position', 'Large Ia, Ib and II', 'Position and movement']].map((row) => (
                <tr key={row[0]} className="border-t border-border align-top">{row.map((c, i) => <td key={i} className={`py-1 pr-2 ${i === 0 ? 'font-semibold' : ''}`}>{c}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}

function BloodGasLab() {
  const [site, setSite] = useState<(typeof CHEMORECEPTORS)[number]['id']>('carotid');
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [run, setRun] = useState(0);
  const info = CHEMORECEPTORS.find((c) => c.id === site)!;
  const bifurcation = VESSEL_ROUTES['cca.l']?.[VESSEL_ROUTES['cca.l'].length - 1] ?? [0.024, 1.49, 0.01];
  const aortic: Vec3 = [0.012, 1.374, 0.012];
  const nts = BRAIN.nts;
  const points: Record<typeof site, Vec3[]> = {
    carotid: smooth([bifurcation, [bifurcation[0], bifurcation[1] + 0.03, bifurcation[2] - 0.008], [0.028, 1.545, -0.008], [0.02, 1.566, -0.018], nts]),
    aortic: smooth([aortic, [0.022, 1.4, 0.004], [0.027, 1.45, 0.008], [0.028, 1.52, -0.004], [0.02, 1.566, -0.018], nts]),
    central: smooth([BRAIN.ventrolateralMedulla, [0.008, 1.564, -0.018], nts]),
  };
  const flows: Flow[] = [{ id: `${site}-${run}`, points: points[site], color: '#ffffff', speed: 0.08, spacing: 0.04, size: 0.0028 }];
  const markers: Marker[] = [
    { id: 'carotid', position: bifurcation, radius: 0.0055, color: site === 'carotid' ? '#22d3ee' : '#f472b6', pickId: 'carotid' },
    { id: 'aortic', position: aortic, radius: 0.0055, color: site === 'aortic' ? '#22d3ee' : '#f472b6', pickId: 'aortic' },
    { id: 'central', position: BRAIN.ventrolateralMedulla, radius: 0.0035, color: site === 'central' ? '#22d3ee' : '#f472b6', pickId: 'central' },
  ];
  const labels: Label[] = [
    { id: 'cb', position: bifurcation, text: 'Carotid body (bifurcation)', tone: site === 'carotid' ? 'strong' : 'default' },
    { id: 'ab', position: aortic, text: 'Aortic bodies', tone: site === 'aortic' ? 'strong' : 'default' },
    { id: 'cc', position: BRAIN.ventrolateralMedulla, text: 'Central chemosensitive surface', tone: site === 'central' ? 'strong' : 'default' },
    { id: 'nts', position: nts, text: 'Nucleus of the solitary tract', tone: 'warn' },
  ];
  const style = (name: string) => {
    if (/(common carotid|internal carotid|external carotid)/i.test(name) || /^(Aortic arch|Ascending aorta|Brachiocephalic trunk)/.test(name)) return { color: '#d8434a', opacity: 0.75 };
    if (/^Glossopharyngeal/.test(name)) return { color: site === 'carotid' ? '#facc15' : '#8a7a35' };
    if (/^Vagus/.test(name)) return { color: site === 'aortic' ? '#facc15' : '#8a7a35' };
    if (/^(Medulla|Olive|Pyramid of medulla)/.test(name)) return { color: '#e3b28b', opacity: 0.45 };
    if (/^Pons/.test(name)) return { color: '#e3b28b', opacity: 0.2 };
    if (/^(Vertebra C|Atlas|Axis|Mandible)/.test(name)) return { color: '#cfc7b4', opacity: 0.14 };
    return null;
  };
  const box: [Vec3, Vec3] = [[-0.07, 1.33, -0.05], [0.08, 1.6, 0.05]];

  return (
    <div className="space-y-3">
      <ChipRow label="Chemoreceptor">{CHEMORECEPTORS.map((c) => <Chip key={c.id} active={site === c.id} onClick={() => setSite(c.id)}>{c.name}</Chip>)}</ChipRow>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-3">
          <AtlasViewer label="Carotid arteries, aortic arch, brainstem and chemoreceptor nerves" systems={['cardiovascular', 'nervous', 'skeletal']} meshStyle={style} styleKey={site} pickMesh={() => null}
            markers={markers} labels={labels} flows={flows} playing={playing} playbackRate={speed} focus={{ key: 'chemo', box, view: 'oblique' }} onPick={(id) => setSite(id as typeof site)}
            fallback={<Fallback2D label="Chemoreceptor pathways" box={box} onPick={(id) => setSite(id as typeof site)} paths={(Object.keys(points) as (typeof site)[]).map((k) => ({ id: k, name: CHEMORECEPTORS.find((c) => c.id === k)!.name, points: points[k], color: '#facc15', active: site === k, dashed: true }))} />} />
          <Transport playing={playing} speed={speed} onSpeed={setSpeed} playLabel="Play signal" onToggle={() => setPlaying(!playing)} onRestart={() => { setRun((x) => x + 1); setPlaying(true); }} status={`${info.name} → ${info.nerve}. Receptor bodies are marked, not modelled; the fine branch to them is conceptual.`} />
        </div>
        <aside className="space-y-3">
          <Panel title={info.name}><Facts items={[['Responds to', info.senses], ['Afferent route', info.nerve], ['Effect', info.effect]]} /></Panel>
          <Panel title="Not the same as pain">
            <p>Blood-gas chemoreceptors regulate ventilation and circulation without being felt as pain. Chemosensitive <b>nociceptors</b> in tissue detect irritants and inflammatory chemicals and signal pain.</p>
          </Panel>
        </aside>
      </div>
    </div>
  );
}

function TasteSmellLab() {
  const [sense, setSense] = useState<'taste' | 'smell'>('taste');
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [run, setRun] = useState(0);
  const params = useMemo(() => ({ sense }), [sense]);
  return (
    <div className="space-y-3">
      <ChipRow label="Chemical sense"><Chip active={sense === 'taste'} onClick={() => setSense('taste')}>Taste bud</Chip><Chip active={sense === 'smell'} onClick={() => setSense('smell')}>Olfactory epithelium</Chip></ChipRow>
      <SchematicViewer label={sense === 'taste' ? 'Schematic taste bud' : 'Schematic olfactory epithelium and bulb'} sceneKey={`${sense}-${run}`} build={sense === 'taste' ? tasteScene : olfactionScene} params={params} playing={playing} rate={speed}
        heightClass="h-[50vh] min-h-[320px]"
        fallback={<p className="text-sm">{sense === 'taste' ? 'Taste cells synapse on afferents of CN VII, IX and X to the solitary nucleus.' : 'Olfactory neurons send axons through the cribriform plate to glomeruli in the olfactory bulb.'}</p>} />
      <Transport playing={playing} speed={speed} onSpeed={setSpeed} playLabel="Play signal" onToggle={() => setPlaying(!playing)} onRestart={() => { setRun((x) => x + 1); setPlaying(true); }}
        status={sense === 'taste' ? 'Taste: anterior two-thirds of tongue via VII (chorda tympani), posterior third via IX, epiglottic region via X → NTS → VPM → gustatory cortex.' : 'Smell: each neuron type converges on its own glomerulus; the pathway reaches cortex without first relaying in thalamus.'} />
    </div>
  );
}

export default function ReceptorView({ initial }: { initial?: string | null }) {
  const [lab, setLab] = useState<'skin' | 'gas' | 'senses'>(initial === 'gas' || initial === 'senses' ? initial : 'skin');
  return (
    <div className="space-y-3">
      <ChipRow label="Receptor scene">
        <Chip active={lab === 'skin'} onClick={() => setLab('skin')}>Skin receptors</Chip>
        <Chip active={lab === 'gas'} onClick={() => setLab('gas')}>Carotid, aortic and brainstem chemoreceptors</Chip>
        <Chip active={lab === 'senses'} onClick={() => setLab('senses')}>Taste and smell</Chip>
      </ChipRow>
      {lab === 'skin' ? <SkinLab /> : lab === 'gas' ? <BloodGasLab /> : <TasteSmellLab />}
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import AtlasViewer, { type Flow, type Label, type Marker, type Tube } from '@/components/atlas3d/AtlasViewer';
import Fallback2D from '@/components/atlas3d/Fallback2D';
import SchematicViewer from '@/components/atlas3d/SchematicViewer';
import { Chip, ChipRow, Legend, Panel, Transport } from '@/components/atlas3d/ui';
import { stateAt, surfaceRank } from '@/data/strokeAtlas/maps';
import { clotFor, OCCLUSION_BY_ID } from '@/data/strokeAtlas/syndromes';
import type { Side } from '@/data/strokeAtlas/territories';
import {
  HOURS_MAX, MCA_DEFICIT, OUTCOMES, PROGRESSORS, REVERSIBILITY, STAGES, WINDOW_SOURCES,
  curvesAt, frameAt, functionalText, hoursFromProgress, progressFromHours, type Outcome, type Progressor, type StageId,
} from '@/data/strokeAtlas/window';
import { BRAIN_BOX, BRANCHES, STATE_COLOR, brainPart, collaterals, isCerebralVessel, meshTerritory, stateCss, vesselBase } from './common';
import { tissueCellScene } from './TissueCellScene';

const link = 'text-primary underline underline-offset-2';

export default function TimeTissueLab() {
  const [side, setSide] = useState<Side>('l');
  const [progressor, setProgressor] = useState<Progressor>('fast');
  const [outcome, setOutcome] = useState<Outcome>('none');
  const [progress, setProgress] = useState(progressFromHours(1));
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [stage, setStage] = useState<StageId>('penumbra');
  const [cellPlaying, setCellPlaying] = useState(() => !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setProgress((p) => Math.min(1, p + 0.008 * speed)), 200);
    return () => window.clearInterval(timer);
  }, [playing, speed]);
  useEffect(() => { if (progress >= 1) setPlaying(false); }, [progress]);

  const hours = hoursFromProgress(progress);
  const frame = frameAt(progressor, outcome, hours);
  const { open } = frame;
  const bridges = useMemo(() => collaterals(side), [side]);
  const strength = PROGRESSORS[progressor].collateral === 'good' ? 1 : 0.25;
  const clot = clotFor(OCCLUSION_BY_ID.get('m1')!, side)!;
  const deepOnly = Math.max(frame.hypoperfused, frame.infarct) < 100;

  const paint = useMemo(() => ({
    key: `${side}-${frame.core}-${frame.hypoperfused}-${frame.reperfused}`,
    test: (name: string) => !!brainPart(name),
    color: (name: string, x: number, y: number, z: number): [number, number, number] | null => {
      const t = meshTerritory(name, x, y, z);
      if (!t || (x > 0 ? 'l' : 'r') !== side || (t !== 'mca-sup' && t !== 'mca-inf' && t !== 'mca-deep')) return STATE_COLOR.normal;
      return STATE_COLOR[stateAt(surfaceRank(side, x, y, z), frame)];
    },
  }), [side, frame.core, frame.hypoperfused, frame.reperfused]); // eslint-disable-line react-hooks/exhaustive-deps

  const flows = useMemo<Flow[]>(() => {
    const normal = BRANCHES.filter((b) => open || !(b.side === side && (b.group === 'mca' || b.group === 'deep'))).map((b) => ({ id: b.id, points: b.points, color: '#ff8a80', speed: 0.032, spacing: 0.012, size: 0.0009 }));
    if (open) return normal;
    const back = BRANCHES.filter((b) => b.side === side && b.group === 'mca').map((b) => ({ id: `back-${b.id}`, points: [...b.points].reverse(), color: '#fbbf24', speed: 0.014 * strength, spacing: 0.014 / strength, size: 0.00085 }));
    const bridgeFlows = bridges.map((c) => ({ id: `bridge-${c.id}`, points: c.points, color: '#fbbf24', speed: 0.014 * strength, spacing: 0.006 / strength, size: 0.00085 }));
    return [...normal, ...back, ...bridgeFlows];
  }, [open, side, strength, bridges]);
  const tubes: Tube[] = bridges.map((c) => ({ id: c.id, points: c.points, radius: 0.00035 + 0.0005 * strength, color: '#fbbf24', opacity: 0.85, dashed: true }));
  const markers: Marker[] = open ? [] : [{ id: 'clot', position: clot, radius: 0.0036, color: '#111827' }, { id: 'ring', position: clot, radius: 0.009, color: '#facc15', ring: true }];
  const labels: Label[] = [{ id: 'clot', position: clot, text: open ? 'Artery reopened' : 'M1 clot', tone: open ? 'strong' : 'warn' }];

  return (
    <div className="space-y-3">
      <p className="rounded-lg border border-amber-500/50 bg-amber-500/10 p-3 text-xs"><b>Illustrative, not patient-specific.</b> Speeds, colours and curves are a teaching model. No time on this page tells you when a particular patient’s tissue dies.</p>
      <ChipRow label="Side">{(['l', 'r'] as const).map((s) => <Chip key={s} active={side === s} onClick={() => setSide(s)}>{s === 'l' ? 'Left M1' : 'Right M1'}</Chip>)}</ChipRow>
      <ChipRow label="Patient">{(Object.keys(PROGRESSORS) as Progressor[]).map((p) => <Chip key={p} active={progressor === p} onClick={() => setProgressor(p)}>{PROGRESSORS[p].name}</Chip>)}</ChipRow>
      <ChipRow label="Course">{(Object.keys(OUTCOMES) as Outcome[]).map((o) => <Chip key={o} active={outcome === o} onClick={() => setOutcome(o)}>{OUTCOMES[o].name}</Chip>)}</ChipRow>
      <p className="text-sm text-muted-foreground">{OUTCOMES[outcome].summary}{outcome === 'noReflow' && <> <a className={link} href={WINDOW_SOURCES.noReflow.url} target="_blank" rel="noreferrer">[{WINDOW_SOURCES.noReflow.label}]</a></>}</p>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0 space-y-3">
          <AtlasViewer label="Time and tissue after M1 occlusion" systems={['nervous', 'cardiovascular']}
            meshStyle={(name, system) => {
              if (system === 'cardiovascular') return isCerebralVessel(name) ? { color: vesselBase(name).includes('M1-segment') && name.endsWith(`.${side}`) && !open ? '#7f1d1d' : '#ef4444', opacity: 1 } : null;
              const part = system === 'nervous' ? brainPart(name) : null;
              return part ? { color: '#a89494', opacity: part === 'cortex' ? (deepOnly ? 0.24 : 0.55) : part === 'deep' ? 0.9 : 0.6 } : null;
            }}
            styleKey={`${side}|${open}|${deepOnly}`} paint={paint} pickMesh={() => null} tubes={tubes} markers={markers} labels={labels} flows={flows} playing
            focus={{ key: `window-${side}`, box: BRAIN_BOX, view: side === 'l' ? 'left' : 'right' }}
            fallback={<Fallback2D label="M1 occlusion" box={BRAIN_BOX} onPick={() => undefined} paths={BRANCHES.map((b) => ({ id: b.id, name: b.mesh, points: b.points, color: b.side === side && b.group === 'mca' && !open ? '#fbbf24' : '#ef4444', active: false, dashed: false }))} />} />
          <Transport playing={playing} speed={speed} onSpeed={setSpeed} playLabel="Play timeline" onToggle={() => { if (progress >= 1) setProgress(0); setPlaying(!playing); }} onRestart={() => { setProgress(0); setPlaying(true); }}
            progress={progress} onScrub={(v) => { setPlaying(false); setProgress(v); }} status={`${hours} h after onset (of ${HOURS_MAX}; early hours are stretched) · ${PROGRESSORS[progressor].name.toLowerCase()} · ${open ? 'artery open' : 'artery blocked'}`} />
          <Legend items={[{ color: stateCss('core'), label: 'Infarct core' }, { color: stateCss('penumbra'), label: 'Salvageable penumbra' }, { color: stateCss('oligemia'), label: 'Benign oligemia' }, { color: stateCss('reperfused'), label: 'Reperfused' }, { color: '#fbbf24', label: 'Collateral flow', dashed: true }]} />
        </div>
        <aside className="space-y-3">
          <Panel title="What the patient shows now">
            <p className="font-medium">{MCA_DEFICIT[side]}</p>
            <p aria-live="polite">{functionalText(progressor, outcome, hours)}</p>
          </Panel>
          <Panel title="Concept curves">
            <ConceptCurves progressor={progressor} outcome={outcome} hours={hours} />
          </Panel>
          <Panel title="Same patient, different course — infarct left at 24 h">
            <ul className="space-y-1.5">
              {(Object.keys(OUTCOMES) as Outcome[]).map((o) => (
                <li key={o} className="text-xs">
                  <span className="flex justify-between gap-2"><span className={o === outcome ? 'font-bold text-primary' : ''}>{OUTCOMES[o].name}</span></span>
                  <span className="mt-0.5 block h-2 rounded bg-muted"><span className="block h-2 rounded" style={{ width: `${Math.round((frameAt(progressor, o, HOURS_MAX).infarct / 240) * 100)}%`, background: stateCss('core') }} /></span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-muted-foreground">Relative bars from the model, not predictions.</p>
          </Panel>
        </aside>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {(Object.keys(PROGRESSORS) as Progressor[]).map((p) => (
          <Panel key={p} title={`Why a ${PROGRESSORS[p].name.toLowerCase()}?`} defaultOpen={p === progressor}>
            <dl className="space-y-1">{PROGRESSORS[p].factors.map(([k, v]) => <div key={k}><dt className="inline font-semibold">{k}: </dt><dd className="inline">{v}</dd></div>)}</dl>
            <p className="text-xs"><a className={link} href={WINDOW_SOURCES.rocha.url} target="_blank" rel="noreferrer">{WINDOW_SOURCES.rocha.label}</a></p>
          </Panel>
        ))}
      </div>

      <section className="space-y-2" aria-label="Inside the tissue">
        <h2 className="text-lg font-semibold">Inside the tissue: from silent neuron to bleeding</h2>
        <p className="text-sm text-muted-foreground">A sequence, not a clock. Different regions of one brain sit at different steps at the same moment.</p>
        <ChipRow label="Step">{STAGES.map((s) => <Chip key={s.id} active={stage === s.id} onClick={() => setStage(s.id)}>{s.name}</Chip>)}</ChipRow>
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="min-w-0 space-y-2">
            <SchematicViewer label={`Neuron and capillary: ${STAGES.find((s) => s.id === stage)!.name}`} sceneKey="tissue-cell" build={tissueCellScene} params={{ stage }} playing={cellPlaying} heightClass="h-[44vh] min-h-[300px]"
              fallback={<p>{STAGES.find((s) => s.id === stage)!.body}</p>} />
            <Chip active={cellPlaying} onClick={() => setCellPlaying(!cellPlaying)}>{cellPlaying ? 'Pause cell animation' : 'Play cell animation'}</Chip>
            <Legend items={[{ color: '#22c55e', label: 'Na⁺/K⁺ pump' }, { color: '#facc15', label: 'Na⁺' }, { color: '#22d3ee', label: 'Ca²⁺' }, { color: '#a855f7', label: 'Glutamate' }, { color: '#60a5fa', label: 'Water' }, { color: '#fde68a', label: 'Plasma' }, { color: '#b91c1c', label: 'Red cells' }]} />
          </div>
          <StagePanel stage={stage} />
        </div>
      </section>

      <Panel title="Permanent or potentially reversible?">
        <dl className="grid gap-2 md:grid-cols-3">{REVERSIBILITY.map(([k, v]) => <div key={k} className="rounded-md border border-border p-2"><dt className="font-semibold">{k}</dt><dd className="mt-1">{v}</dd></div>)}</dl>
        <p className="text-xs text-muted-foreground"><a className={link} href={WINDOW_SOURCES.cascade.url} target="_blank" rel="noreferrer">{WINDOW_SOURCES.cascade.label}</a>; <a className={link} href={WINDOW_SOURCES.recovery.url} target="_blank" rel="noreferrer">{WINDOW_SOURCES.recovery.label}</a>.</p>
      </Panel>
    </div>
  );
}

function StagePanel({ stage }: { stage: StageId }) {
  const s = STAGES.find((x) => x.id === stage)!;
  return (
    <aside className="space-y-2 rounded-lg border border-border bg-card p-3 text-sm leading-relaxed" aria-live="polite">
      <h3 className="font-semibold">{s.name}</h3>
      <p><span className="rounded-full border border-primary px-2 py-0.5 text-[11px] font-semibold text-primary">{s.fate}</span></p>
      <p>{s.body}</p>
      <p><b>At the bedside or on imaging: </b>{s.sees}</p>
      <p className="text-xs"><a className={link} href={WINDOW_SOURCES.cascade.url} target="_blank" rel="noreferrer">{WINDOW_SOURCES.cascade.label}</a></p>
    </aside>
  );
}

const SERIES = [['core', 'Infarct core', '#be185d', ''], ['salvageable', 'Salvageable tissue', '#16a34a', ''], ['bleeding', 'Bleeding vulnerability', '#f59e0b', '5 4']] as const;

function ConceptCurves({ progressor, outcome, hours }: { progressor: Progressor; outcome: Outcome; hours: number }) {
  const x = (h: number) => 22 + progressFromHours(h) * 290;
  const y = (v: number) => 130 - v * 112;
  const points = Array.from({ length: 121 }, (_, i) => curvesAt(progressor, outcome, hoursFromProgress(i / 120)));
  const openAt = OUTCOMES[outcome].openAt;
  return (
    <figure>
      <svg viewBox="0 0 320 158" className="w-full" role="img" aria-label="Qualitative curves: the infarct core grows, salvageable tissue shrinks or is rescued, and bleeding vulnerability rises as injury accumulates.">
        <line x1="22" y1="130" x2="312" y2="130" stroke="currentColor" /><line x1="22" y1="12" x2="22" y2="130" stroke="currentColor" />
        {[1.5, 4.5, 9, 24].map((h) => <g key={h}><line x1={x(h)} y1="130" x2={x(h)} y2="134" stroke="currentColor" /><text x={x(h)} y="144" fontSize="9" textAnchor={h === 24 ? 'end' : 'middle'} fill="currentColor">{h} h</text></g>)}
        <text x="167" y="155" fontSize="9" textAnchor="middle" fill="currentColor">Hours from onset (not a linear scale)</text>
        <text x="10" y="72" fontSize="9" textAnchor="middle" fill="currentColor" transform="rotate(-90 10 72)">Relative amount</text>
        {openAt !== null && <g><line x1={x(openAt)} y1="12" x2={x(openAt)} y2="130" stroke="#60a5fa" strokeDasharray="3 3" /><text x={x(openAt) + 3} y="20" fontSize="9" fill="currentColor">Artery opens</text></g>}
        {SERIES.map(([key, , color, dash]) => <polyline key={key} fill="none" stroke={color} strokeWidth="2" strokeDasharray={dash || undefined} points={points.map((p, i) => `${22 + (i / 120) * 290},${y(p[key])}`).join(' ')} />)}
        <line x1={x(hours)} y1="12" x2={x(hours)} y2="130" stroke="currentColor" strokeOpacity="0.7" />
      </svg>
      <figcaption className="space-y-1"><Legend items={SERIES.map(([, label, color, dash]) => ({ label, color, dashed: !!dash }))} /><p className="text-xs text-muted-foreground">Shape only: not validated, no probabilities.</p></figcaption>
    </figure>
  );
}

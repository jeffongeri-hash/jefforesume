import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import AtlasViewer, { type Label, type Marker } from '@/components/atlas3d/AtlasViewer';
import SchematicViewer from '@/components/atlas3d/SchematicViewer';
import Fallback2D from '@/components/atlas3d/Fallback2D';
import { Chip, ChipRow, Facts, Legend, Panel, Transport } from '@/components/atlas3d/ui';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { COMPARISONS, DDX, LOCATIONS, NEURO_RED_FLAGS, PATTERNS, PATTERN_BY_ID, REFLEX_POINTS, TIME_COURSES, WHOLE, WORKUP, type Pattern, type ReflexId, type TimeCourse } from '@/data/nerveAtlas/neuropathy';
import { NERVE_LESIONS, cmap, emg, study, type NerveLesion, type Severity } from '@/data/nerveAtlas/conduction';
import { surfacePoint, type SurfacePoint } from '@/data/nerveAtlas/skin';
import { STRUCTURE_BY_ID } from '@/data/nerveAtlas/structures';
import type { Vec3 } from '@/lib/atlas3d/geometry';
import lecture from '@/assets/lecture-neuropathy-whiteboard.webp.asset.json';
import { fallbackPaths, nerveMeshStyle, pickNerveMesh, schematicTubes } from './common';
import { nerveScene } from './neuropathyScene';

const MODES = [{ id: 'localise', label: 'Localise a pattern' }, { id: 'compare', label: 'Compare look-alikes' }, { id: 'micro', label: 'Inside the nerve + NCS/EMG' }, { id: 'recall', label: 'Time course, work-up & quiz' }] as const;
type Mode = (typeof MODES)[number]['id'];
const FAMILIES: Pattern['family'][] = ['One nerve', 'Several nerves', 'Many nerves', 'Root / plexus', 'Central mimics'];
const A: [number, number, number] = [255, 72, 120], B: [number, number, number] = [56, 189, 248], AB: [number, number, number] = [168, 110, 255], NONE: [number, number, number] = [120, 128, 145];
const REFLEX_COLOR = { normal: '#4ade80', reduced: '#fbbf24', absent: '#ef4444', brisk: '#c084fc' };
const REFLEX_ARROW = { normal: '2+', reduced: '↓', absent: '0', brisk: '↑' };

/** Body with deficit skin, weak muscles, nerves and reflexes for one pattern, or two side by side in colour. */
function PatternBody({ a, b, showSkin, showMuscles, showReflexes, positive }: { a: Pattern; b?: Pattern; showSkin: boolean; showMuscles: boolean; showReflexes: boolean; positive: boolean }) {
  const nerves = useMemo(() => new Set([...a.structures, ...(b?.structures ?? [])]), [a, b]);
  const muscleColor = useMemo(() => {
    const map = new Map<string, string>();
    for (const m of a.muscles) map.set(`${m.muscle}.${m.side}`, b ? '#ff4878' : '#f43f5e');
    for (const m of b?.muscles ?? []) { const key = `${m.muscle}.${m.side}`; map.set(key, map.has(key) ? '#a86eff' : '#38bdf8'); }
    return map;
  }, [a, b]);
  const visible = (s: { id: string; group: string }) => nerves.has(s.id) || ['cord', 'brain', 'brainstem'].includes(s.group);
  const base = nerveMeshStyle({ visible, selected: null, tract: nerves, mode: 'anatomy', bone: 0.12, cortex: 0.18 });
  const tubes = useMemo(() => schematicTubes({ visible: (s) => nerves.has(s.id), selected: null, tract: nerves, mode: 'anatomy' }), [nerves]);
  const tone = (p: SurfacePoint): number => (a.skin(p) ? 1 : 0) + (b?.skin(p) ? 2 : 0);
  const key = `${a.id}-${b?.id ?? ''}-${showSkin}-${positive}`;
  const body = {
    key, opacity: showSkin ? 0.5 : 0.09,
    color: (codes: Uint8Array, o: number, pos: Float32Array, v: number): [number, number, number] => {
      const t = showSkin ? tone(surfacePoint(codes, o, pos[v * 3], pos[v * 3 + 1])) : 0;
      return t === 3 ? AB : t === 2 ? B : t === 1 ? (positive ? [251, 191, 36] : A) : NONE;
    },
    region: showSkin ? (codes: Uint8Array, o: number, pos: Float32Array, v: number) => tone(surfacePoint(codes, o, pos[v * 3], pos[v * 3 + 1])) : undefined,
  };
  const reflexes = showReflexes && !b ? Object.entries(a.reflexes) : [];
  const reflexPoint = (key: string): Vec3 => { const [id, side] = key.split('.'); const p = REFLEX_POINTS[id as ReflexId]; return [side === 'l' ? p[0] : -p[0], p[1], p[2]]; };
  const markers: Marker[] = [
    ...[a, ...(b ? [b] : [])].flatMap((p) => p.markers.map((position, i) => ({ id: `${p.id}-${i}`, position, radius: 0.013, color: p === a ? '#ef4444' : '#0ea5e9', ring: true }))),
    ...reflexes.map(([k, state]) => ({ id: `r-${k}`, position: reflexPoint(k), radius: 0.009, color: REFLEX_COLOR[state!] })),
  ];
  const labels: Label[] = [
    ...[a, ...(b ? [b] : [])].flatMap((p) => p.markers.slice(0, 1).map((position) => ({ id: `${p.id}-site`, position, text: b ? p.name : p.markerLabel ?? 'Lesion site', tone: 'warn' as const }))),
    ...reflexes.map(([k, state]) => { const [id, side] = k.split('.'); return { id: `rl-${k}`, position: reflexPoint(k), text: `${side.toUpperCase()} ${id} ${REFLEX_ARROW[state!]}` }; }),
  ];
  const box = b ? (a.focus.box === b.focus.box ? a.focus.box : WHOLE) : a.focus.box;
  return (
    <AtlasViewer label={b ? `${a.name} compared with ${b.name}` : `${a.name}: affected skin, muscles and nerves`} systems={showMuscles ? ['nervous', 'skeletal', 'muscular'] : ['nervous', 'skeletal']}
      meshStyle={(name, system) => {
        if (system === 'muscular') { const color = muscleColor.get(name); return showMuscles && color ? { color, opacity: 0.85 } : null; }
        const style = base(name, system);
        if (!style || system !== 'nervous') return style;
        const s = pickNerveMesh(name);
        return s && nerves.has(s) ? { color: '#fde047', opacity: s === 'cortex' || s === 'thalamus' ? 0.3 : 1, glow: true } : { ...style, opacity: Math.min(style.opacity ?? 1, 0.16), color: '#a99a6a' };
      }}
      styleKey={`${key}-${showMuscles}`} pickMesh={pickNerveMesh} tubes={tubes} markers={markers} labels={labels} body={body}
      focus={{ key: `${a.id}-${b?.id ?? ''}`, box, view: a.focus.view }}
      fallback={<Fallback2D label={a.name} box={box} onPick={() => undefined} paths={fallbackPaths((s) => nerves.has(s.id), null, nerves, 'anatomy')} />} />
  );
}

export default function NeuropathyView({ initial }: { initial?: string | null }) {
  const [search, setSearch] = useSearchParams();
  const mode = (MODES.some((m) => m.id === search.get('mode')) ? search.get('mode') : 'localise') as Mode;
  const set = (key: string, value: string) => setSearch((previous) => { const next = new URLSearchParams(previous); next.set(key, value); return next; }, { replace: true });
  const [id, setId] = useState(PATTERN_BY_ID.has(initial ?? '') ? (initial as string) : 'length');

  return (
    <div className="space-y-3">
      <p className="rounded-lg border border-primary/40 bg-primary/5 p-3 text-sm"><b>Differential = location × time course.</b> “Neuropathy” is the umbrella term; one nerve, several separate nerves and many nerves are different patterns of it.</p>
      <ChipRow label="Lab">{MODES.map((m) => <Chip key={m.id} active={mode === m.id} onClick={() => set('mode', m.id)}>{m.label}</Chip>)}</ChipRow>
      {mode === 'localise' && <Localise id={id} setId={setId} />}
      {mode === 'compare' && <Compare />}
      {mode === 'micro' && <Micro />}
      {mode === 'recall' && <Recall />}
      <LectureReference />
    </div>
  );
}

function Localise({ id, setId }: { id: string; setId: (id: string) => void }) {
  const pattern = PATTERN_BY_ID.get(id)!;
  const [skin, setSkin] = useState(true);
  const [muscles, setMuscles] = useState(true);
  const [reflexes, setReflexes] = useState(true);
  const [positive, setPositive] = useState(false);
  return (
    <div className="space-y-3">
      {FAMILIES.map((f) => <ChipRow key={f} label={f}>{PATTERNS.filter((p) => p.family === f).map((p) => <Chip key={p.id} active={id === p.id} onClick={() => setId(p.id)}>{p.name}</Chip>)}</ChipRow>)}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0 space-y-3">
          <PatternBody a={pattern} showSkin={skin} showMuscles={muscles} showReflexes={reflexes} positive={positive} />
          <ChipRow label="Overlays">
            <Chip active={skin} onClick={() => setSkin(!skin)}>Skin boundaries</Chip>
            <Chip active={muscles} onClick={() => setMuscles(!muscles)}>Weak muscles</Chip>
            <Chip active={reflexes} onClick={() => setReflexes(!reflexes)}>Reflexes</Chip>
          </ChipRow>
          <ChipRow label="Sensory symptom"><Chip active={!positive} onClick={() => setPositive(false)}>Loss (negative)</Chip><Chip active={positive} onClick={() => setPositive(true)}>Positive (tingling, burning)</Chip></ChipRow>
          <Legend items={[{ color: positive ? '#fbbf24' : '#ff4878', label: positive ? 'Where positive symptoms are felt' : 'Sensory loss' }, { color: '#f43f5e', label: 'Weak muscles' }, { color: '#fde047', label: 'Nerves involved' }, { color: REFLEX_COLOR.reduced, label: 'Reflex reduced' }, { color: REFLEX_COLOR.absent, label: 'absent' }, { color: REFLEX_COLOR.brisk, label: 'brisk' }]} />
          <p className="text-xs text-muted-foreground">Nerves, muscles and bones are reference meshes (small nerves and plexus cords are dashed schematics). Skin boundaries are approximate and vary between people.</p>
        </div>
        <aside className="space-y-3">
          <Panel title={pattern.name} key={pattern.id}>
            <Facts items={[
              [positive ? 'Positive symptoms' : 'Sensory loss', positive ? pattern.positive : pattern.sensoryLoss], ['Motor', pattern.motor],
              ['Weak actions', pattern.muscles.length ? [...new Set(pattern.muscles.map((m) => `${m.side === 'l' ? 'Left' : 'Right'}: ${m.action.toLowerCase()}`))].join(' · ') : 'None'],
              ['Reflexes', Object.keys(pattern.reflexes).length ? Object.entries(pattern.reflexes).map(([k, v]) => `${k.replace('.l', ' (L)').replace('.r', ' (R)')}: ${v}`).join(', ') : 'Typically normal'],
              ['Autonomic', pattern.autonomic], ['Upper or lower motor neuron', pattern.umnLmn], ['Tests', pattern.studies], ['Time course', pattern.course], ['Recall', pattern.pearls],
            ]} />
            {pattern.redFlags && <p className="rounded-md border border-destructive/40 bg-destructive/10 p-2"><b>Red flag:</b> {pattern.redFlags}</p>}
            <p className="text-xs text-muted-foreground">Nerves shown: {pattern.structures.map((s) => STRUCTURE_BY_ID.get(s)?.name).filter(Boolean).join(', ')}.</p>
          </Panel>
          <Panel title="UMN vs LMN, and “focal”" defaultOpen={false}>
            <p><b>LMN:</b> weakness, wasting, fasciculation, low reflexes. <b>UMN:</b> spasticity, brisk reflexes, extensor plantar.</p>
            <p>Caveats: acute UMN lesions are flaccid and areflexic; some disorders are mixed (ALS, B12 myeloneuropathy). Always compare sides.</p>
            <p><b>Focal</b> means one region or function is affected — a focal sign can be central or peripheral.</p>
          </Panel>
        </aside>
      </div>
    </div>
  );
}

function Compare() {
  const [id, setId] = useState(COMPARISONS[0].id);
  const [show, setShow] = useState<'both' | 'a' | 'b'>('both');
  const item = COMPARISONS.find((c) => c.id === id)!;
  const a = PATTERN_BY_ID.get(item.a)!, b = PATTERN_BY_ID.get(item.b)!;
  return (
    <div className="space-y-3">
      <ChipRow label="Case">{COMPARISONS.map((c) => <Chip key={c.id} active={id === c.id} onClick={() => { setId(c.id); setShow('both'); }}>{c.name}</Chip>)}</ChipRow>
      <ChipRow label="Show"><Chip active={show === 'both'} onClick={() => setShow('both')}>Overlay both</Chip><Chip active={show === 'a'} onClick={() => setShow('a')}>{a.name}</Chip><Chip active={show === 'b'} onClick={() => setShow('b')}>{b.name}</Chip></ChipRow>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
        <div className="min-w-0 space-y-3">
          <PatternBody a={show === 'b' ? b : a} b={show === 'both' ? b : undefined} showSkin showMuscles showReflexes positive={false} />
          {show === 'both' && <Legend items={[{ color: 'rgb(255,72,120)', label: `Only ${a.name}` }, { color: 'rgb(56,189,248)', label: `Only ${b.name}` }, { color: 'rgb(168,110,255)', label: 'Shared by both' }]} />}
        </div>
        <Panel title={`Discriminators: ${item.name}`}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[320px] text-left text-sm">
              <thead><tr className="border-b border-border"><th className="py-1 pr-2">Test</th><th className="py-1 pr-2">{a.name}</th><th className="py-1">{b.name}</th></tr></thead>
              <tbody>{item.rows.map(([test, x, y]) => <tr key={test} className="border-b border-border/60 align-top"><th scope="row" className="py-1 pr-2 font-medium">{test}</th><td className="py-1 pr-2">{x}</td><td className="py-1">{y}</td></tr>)}</tbody>
            </table>
          </div>
          <p>{a.pearls}</p>
        </Panel>
      </div>
    </div>
  );
}

function Trace({ lesion, severity, days }: { lesion: NerveLesion; severity: Severity; days: number }) {
  const s = study(lesion, severity, days);
  const line = (values: number[], y: number) => values.map((v, i) => `${20 + i},${y - v * 7}`).join(' ');
  return (
    <figure>
      <svg viewBox="0 0 330 200" className="w-full rounded-md bg-slate-950" role="img" aria-label={`Teaching motor conduction traces. ${s.flags.join('. ') || 'Normal pattern.'}`}>
        {Array.from({ length: 7 }, (_, i) => <line key={i} x1={20 + i * 50} x2={20 + i * 50} y1="8" y2="180" stroke="#1e293b" />)}
        {([['distal', 55], ['proximal', 135]] as const).map(([site, y]) => (
          <g key={site}>
            <polyline points={line(cmap('healthy', 1, 0, site), y)} fill="none" stroke="#64748b" strokeDasharray="3 3" />
            <polyline points={line(cmap(lesion, severity, days, site), y)} fill="none" stroke={site === 'distal' ? '#4ade80' : '#38bdf8'} strokeWidth="1.6" />
            <text x="22" y={y - 36} fill="#e2e8f0" fontSize="9">{site === 'distal' ? 'Distal stimulation (wrist / ankle)' : 'Proximal stimulation (elbow / knee)'}</text>
          </g>
        ))}
        <text x="170" y="194" fill="#94a3b8" fontSize="9" textAnchor="middle">0–30 ms · 5 ms per division · dashed = healthy</text>
      </svg>
      <figcaption className="mt-2 space-y-1">
        <dl className="grid grid-cols-2 gap-1 text-xs sm:grid-cols-4">
          {[['Distal latency', s.distal.onset === null ? 'no response' : `${s.distal.onset.toFixed(1)} ms`], ['Velocity', s.velocity === null ? '—' : `${s.velocity.toFixed(0)} m/s`], ['CMAP distal', `${s.distal.amplitude.toFixed(1)} mV`], ['CMAP proximal', `${s.proximal.amplitude.toFixed(1)} mV`]].map(([k, v]) => <div key={k} className="rounded border border-border p-1"><dt className="text-muted-foreground">{k}</dt><dd className="font-semibold">{v}</dd></div>)}
        </dl>
        <ul className="flex flex-wrap gap-1" aria-label="Pattern flags">{(s.flags.length ? s.flags : ['No abnormality in this model']).map((f) => <li key={f} className="rounded-full border border-border px-2 py-0.5 text-[11px]">{f}</li>)}</ul>
      </figcaption>
    </figure>
  );
}

const DAY_STEPS = [1, 5, 10, 21, 42, 90, 180];

function Micro() {
  const [lesion, setLesion] = useState<NerveLesion>('segmental');
  const [severity, setSeverity] = useState<Severity>(2);
  const [dayStep, setDayStep] = useState(2);
  const [system, setSystem] = useState<'pns' | 'cns'>('pns');
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [run, setRun] = useState(0);
  const days = DAY_STEPS[dayStep];
  const info = NERVE_LESIONS.find((l) => l.id === lesion)!;
  const needle = emg(lesion, severity, days);
  return (
    <div className="space-y-3">
      <ChipRow label="Lesion">{NERVE_LESIONS.map((l) => <Chip key={l.id} active={lesion === l.id && system === 'pns'} onClick={() => { setLesion(l.id); setSystem('pns'); }}>{l.name}</Chip>)}</ChipRow>
      <ChipRow label="Compare"><Chip active={system === 'pns'} onClick={() => setSystem('pns')}>Peripheral nerve (Schwann cells)</Chip><Chip active={system === 'cns'} onClick={() => setSystem('cns')}>Central: oligodendrocytes and MS</Chip></ChipRow>
      <div className="grid gap-3 rounded-lg border border-border bg-card p-3 sm:grid-cols-2">
        <label className="text-sm">Severity: <b>{['Mild', 'Moderate', 'Severe'][severity - 1]}</b><input type="range" min={1} max={3} value={severity} onChange={(e) => setSeverity(Number(e.target.value) as Severity)} className="w-full" /></label>
        <label className="text-sm">Time since injury: <b>day {days}</b><input type="range" min={0} max={DAY_STEPS.length - 1} value={dayStep} onChange={(e) => setDayStep(Number(e.target.value))} className="w-full" aria-valuetext={`day ${days}`} /></label>
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0 space-y-3">
          <SchematicViewer key={run} label={system === 'cns' ? 'Central myelin and demyelination' : `Peripheral nerve cutaway: ${info.name}`} sceneKey="neuropathy-nerve" build={nerveScene} params={{ lesion, severity, days, system }} playing={playing} rate={speed} heightClass="h-[52vh] min-h-[340px]"
            fallback={<p>{info.explain}</p>} />
          <Transport playing={playing} speed={speed} onSpeed={setSpeed} playLabel="Play impulses" onToggle={() => setPlaying(!playing)} onRestart={() => { setRun(run + 1); setPlaying(true); }} status="Blue dot = action potential. Speed is greatly slowed and not to scale." />
          <Legend items={[{ color: '#f2c94c', label: 'Axon' }, { color: '#f3efe2', label: 'Myelin' }, { color: '#8b6fc9', label: 'Glial cell / nucleus' }, { color: '#22d3ee', label: 'Spread Na⁺ channels' }, { color: '#7dd3a8', label: 'Macrophage' }, { color: '#e0433f', label: 'Vasa nervorum' }]} />
          <p className="text-xs text-muted-foreground">Enlarged code-drawn teaching model, not histology and not to scale.</p>
        </div>
        <aside className="space-y-3">
          {system === 'pns' ? (
            <Panel title={info.name} key={lesion}>
              <p>{info.explain}</p>
              <Facts items={[['Clinical example', info.example], ['Recall', info.recall]]} />
            </Panel>
          ) : (
            <Panel title="Central vs peripheral myelin">
              <p>In the brain and cord one oligodendrocyte myelinates segments of several axons; in peripheral nerve each Schwann cell makes one internode of one axon and can remyelinate and guide regrowth well.</p>
              <p>Multiple sclerosis demyelinates <b>central</b> axons (optic nerve, brain, cord). GBS and CIDP demyelinate <b>peripheral</b> nerve and roots. MS does not slow a peripheral nerve conduction study.</p>
            </Panel>
          )}
          {system === 'pns' && <Panel title="Motor nerve conduction (teaching traces)"><Trace lesion={lesion} severity={severity} days={days} /><p className="text-xs text-muted-foreground">Real criteria are strict and lab-specific. Cold limbs, poor technique and entrapment sites can mimic demyelination. Sensory potentials (SNAP) fall with axon loss distal to the dorsal root ganglion.</p></Panel>}
          {system === 'pns' && <Panel title={`Needle EMG and F-waves on day ${days}`}><Facts items={[['Spontaneous activity', needle.note], ['Recruitment', needle.recruitment], ['Motor units', needle.units], ['Late responses', needle.fWave]]} /></Panel>}
        </aside>
      </div>
    </div>
  );
}

function Recall() {
  const [time, setTime] = useState<TimeCourse>('sudden');
  const [where, setWhere] = useState<(typeof LOCATIONS)[number]>('One nerve (mononeuropathy)');
  const [question, setQuestion] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const answer = PATTERNS[(question * 7 + 3) % PATTERNS.length];
  const options = [answer, PATTERNS[(question * 7 + 4) % PATTERNS.length], PATTERNS[(question * 7 + 9) % PATTERNS.length], PATTERNS[(question * 7 + 14) % PATTERNS.length]].sort((x, y) => x.name.localeCompare(y.name));
  return (
    <div className="space-y-3">
      <ChipRow label="Time course">{TIME_COURSES.map((t) => <Chip key={t.id} active={time === t.id} onClick={() => setTime(t.id)}>{t.name} · {t.span}</Chip>)}</ChipRow>
      <ChipRow label="Location">{LOCATIONS.map((l) => <Chip key={l} active={where === l} onClick={() => setWhere(l)}>{l}</Chip>)}</ChipRow>
      <div className="rounded-lg border border-primary bg-card p-4" aria-live="polite">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">{where} × {TIME_COURSES.find((t) => t.id === time)!.name}</p>
        <p className="mt-1 text-lg">{DDX[where][time]}</p>
        <p className="mt-1 text-sm text-muted-foreground">{TIME_COURSES.find((t) => t.id === time)!.think} Categories guide the differential; they are not absolute.</p>
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <Panel title="Work-up by phenotype">
          <Facts items={WORKUP.map((w) => [w.phenotype, w.tests])} />
          <p className="text-xs"><a className="text-primary underline" href="https://pmc.ncbi.nlm.nih.gov/articles/PMC7650053/" target="_blank" rel="noreferrer">Diagnosis of peripheral neuropathy (PMC7650053)</a> · <a className="text-primary underline" href="https://www.aafp.org/afp/2020/1215/p732" target="_blank" rel="noreferrer">AAFP 2020 review</a></p>
        </Panel>
        <Panel title="ED red flags"><ul className="list-disc pl-4">{NEURO_RED_FLAGS.map((f) => <li key={f}>{f}</li>)}</ul></Panel>
      </div>
      <Panel title="Quick recall quiz">
        <Facts items={[['Sensory', answer.sensoryLoss], ['Motor', answer.motor], ['Tests', answer.studies]]} />
        <p className="font-semibold">Which pattern is this?</p>
        <div className="flex flex-wrap gap-1.5">{options.map((o) => <Chip key={o.id} active={picked === o.id} onClick={() => setPicked(o.id)}>{o.name}</Chip>)}</div>
        {picked && <p aria-live="polite" className={picked === answer.id ? 'font-semibold text-primary' : 'font-semibold text-destructive'}>{picked === answer.id ? `Correct. ${answer.pearls}` : 'Not quite — try another.'}</p>}
        <Chip onClick={() => { setQuestion(question + 1); setPicked(null); }}>Next question</Chip>
      </Panel>
    </div>
  );
}

function LectureReference() {
  const alt = 'Photograph of a lecture whiteboard titled Peripheral Neuropathy: differential equals location times time course, with columns for mononeuropathy, multiplex and polyneuropathy, their first and second differentials, and a lecturer standing at the right.';
  return (
    <details className="rounded-lg border border-border bg-card p-3">
      <summary className="cursor-pointer text-sm font-semibold">Lecture reference supplied by learner</summary>
      <div className="mt-3 space-y-2">
        <Dialog>
          <DialogTrigger className="block w-full overflow-hidden rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring" aria-label="Open the lecture picture larger">
            <img src={lecture.url} alt={alt} width={1536} height={709} loading="lazy" className="h-auto w-full" />
          </DialogTrigger>
          <DialogContent className="max-h-[92dvh] w-[96vw] max-w-6xl overflow-auto p-3 pt-10">
            <DialogTitle className="text-sm">Lecture reference supplied by learner</DialogTitle>
            <DialogDescription className="text-xs">Scroll sideways to zoom in on the writing.</DialogDescription>
            <div className="overflow-auto"><img src={lecture.url} alt={alt} width={1536} height={709} className="h-auto w-full min-w-[900px]" /></div>
          </DialogContent>
        </Dialog>
        <p className="text-xs text-muted-foreground">A learner’s own reference picture; its source and author are not identified here and it has not been checked. The interactive lessons above are this atlas’s own material.</p>
      </div>
    </details>
  );
}

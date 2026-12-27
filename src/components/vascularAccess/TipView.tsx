import { useCallback, useEffect, useMemo, useState } from 'react';
import AtlasViewer, { type Label, type Marker, type Tube } from '@/components/atlas3d/AtlasViewer';
import Fallback2D from '@/components/atlas3d/Fallback2D';
import { Chip, ChipRow, Facts, Panel, Transport } from '@/components/atlas3d/ui';
import type { AtlasSystem } from '@/lib/atlas3d/loader';
import { cumulative, pointAt, type Vec3 } from '@/lib/atlas3d/geometry';
import { VESSEL_COLORS, VESSEL_ROUTES, pickVesselMesh } from '@/components/vascularAtlas/common';
import { VESSEL_BY_ID, VESSEL_BY_MESH } from '@/data/vascularAtlas/vessels';
import { CAJ } from '@/data/vascularAccess/routes';
import { TIP_SCENARIOS } from '@/data/vascularAccess/tip';
import { initialState } from '@/data/vascularAccess/sono';
import { SOURCES } from '@/data/vascularAccess/sources';
import SonoImage from './SonoImage';
import { BubbleEcho, LungPanel } from './MiniScreens';

const SKIN = () => [201, 183, 174] as [number, number, number];

/** A drawing of the catheter's frontal projection, in the spirit of a chest film. Not a radiograph. */
function FilmSketch({ path, extra }: { path: Vec3[]; extra?: Vec3[] }) {
  const d = (p: Vec3[]) => p.map((q, i) => `${i ? 'L' : 'M'}${(q[0] * 1000).toFixed(1)} ${(-q[1] * 1000).toFixed(1)}`).join('');
  return (
    <svg viewBox="-230 -1530 460 420" className="mx-auto block w-full max-w-sm rounded-md bg-slate-950" role="img" aria-label="Schematic frontal projection of the catheter course over the chest. Patient right is on the left.">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i} fill="none" stroke="#475569" strokeWidth="7" strokeLinecap="round">
          <path d={`M-14 ${-1420 + i * 38} q-70 -12 -112 ${30 + i * 3} q-4 22 18 34`} />
          <path d={`M14 ${-1420 + i * 38} q70 -12 112 ${30 + i * 3} q4 22 -18 34`} />
        </g>
      ))}
      <path d="M-12 -1400 C-60 -1420 -110 -1415 -160 -1390 M12 -1400 C60 -1420 110 -1415 160 -1390" stroke="#94a3b8" strokeWidth="11" fill="none" />
      <rect x="-13" y="-1470" width="26" height="330" rx="8" fill="#334155" />
      <path d="M-8 -1340 C-40 -1330 -48 -1270 -34 -1240 C-10 -1215 30 -1190 70 -1205 C90 -1240 60 -1300 20 -1335 Z" fill="#475569" opacity="0.75" />
      {extra && <path d={d(extra)} fill="none" stroke="#fca5a5" strokeWidth="2" />}
      <path d={d(path)} fill="none" stroke="#f8fafc" strokeWidth="4" />
      <circle cx={path[path.length - 1][0] * 1000} cy={-path[path.length - 1][1] * 1000} r="7" fill="#fde047" />
      <circle cx={CAJ[0] * 1000} cy={-CAJ[1] * 1000} r="12" fill="none" stroke="#22c55e" strokeWidth="3" />
      <text x="-220" y="-1505" fill="#7dd3fc" fontSize="24">R</text><text x="200" y="-1505" fill="#7dd3fc" fontSize="24">L</text>
      <text x="-220" y="-1122" fill="#fbbf24" fontSize="18">Schematic, not a radiograph</text>
    </svg>
  );
}

export default function TipView() {
  const [id, setId] = useState('correct');
  const [progress, setProgress] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const scenario = TIP_SCENARIOS.find((s) => s.id === id)!;
  const path = useMemo(() => scenario.path(), [scenario]);
  const extra = useMemo(() => scenario.extra?.(), [scenario]);
  const lengths = useMemo(() => cumulative(path), [path]);
  const total = lengths[lengths.length - 1];

  useEffect(() => {
    if (!playing) return;
    let raf = 0, last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = (now - last) / 1000;
      if (dt < 0.05) return;
      last = now;
      setProgress((p) => {
        const next = Math.min(1, p + dt * 0.09 * speed);
        if (next >= 1) setPlaying(false);
        return next;
      });
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed]);

  const shown = useMemo(() => {
    const n = 120;
    return Array.from({ length: n + 1 }, (_, i) => pointAt(path, lengths, (i / n) * total * Math.max(0.01, progress)));
  }, [path, lengths, total, progress]);
  const head = shown[shown.length - 1];
  const done = progress >= 0.995;

  const tubes = useMemo<Tube[]>(() => {
    const list: Tube[] = [{ id: 'cath', points: shown, radius: 0.0026, color: scenario.kind === 'correct' ? '#22d3ee' : scenario.kind === 'hazard' ? '#fb7185' : '#facc15', glow: true }];
    if (extra && done) list.push({ id: 'wire', points: extra, radius: 0.0012, color: '#f8fafc', glow: true });
    return list;
  }, [shown, scenario, extra, done]);
  const markers = useMemo<Marker[]>(() => [{ id: 'head', position: head, radius: 0.0055, color: '#fde047' }, { id: 'caj', position: CAJ, radius: 0.009, color: '#22c55e', ring: true }], [head]);
  const labels = useMemo<Label[]>(() => [
    { id: 'head', position: head, text: done ? 'Tip' : 'Advancing tip', tone: scenario.kind === 'correct' ? 'strong' : 'warn' },
    { id: 'caj', position: CAJ, text: 'Cavoatrial junction' },
    ...['ijv.r', 'subclavian-v.r', 'svc', 'bcv.l', 'basilic-v.r'].map((v) => ({ id: v, position: VESSEL_ROUTES[v][Math.floor(VESSEL_ROUTES[v].length / 2)], text: VESSEL_BY_ID.get(v)!.name })),
  ], [head, done, scenario]);

  const arterial = id === 'arterial';
  const meshStyle = useCallback((name: string, system: AtlasSystem) => {
    if (system === 'skeletal') return /tooth|incisor|canine|premolar|molar/.test(name) ? null : { color: VESSEL_COLORS.bone, opacity: 0.11 };
    const v = VESSEL_BY_MESH.get(name);
    if (!v || v.circuit === 'coronary' || v.circuit === 'portal' || v.circuit === 'pulmonary') return null;
    if (v.kind === 'chamber') return { color: VESSEL_COLORS.rightHeart, opacity: 0.2 };
    if (v.kind === 'vein') return { color: VESSEL_COLORS.vein, opacity: /^(basilic|axillary|subclavian|bcv|svc|ijv)/.test(v.id) ? 0.3 : 0.1 };
    return arterial ? { color: VESSEL_COLORS.artery, opacity: 0.4 } : null;
  }, [arterial]);

  const neck = useMemo(() => ({ ...initialState('neck'), z: 14, scenario: scenario.wireInNeck ? ('catheter' as const) : ('normal' as const) }), [scenario]);
  const checkpoint = progress < 0.3 ? 'Arm: confirm the wire or catheter in the chosen vein.' : progress < 0.55 ? 'Axilla and infraclavicular: follow it into the axillary and subclavian vein.' : progress < 0.8 ? 'Supraclavicular: it should turn down into the brachiocephalic vein, not up the neck or across.' : done ? 'End point: verify the tip by the approved method.' : 'Central: approaching the superior vena cava and atrium.';

  return (
    <div className="space-y-3">
      <ChipRow label="Course">{TIP_SCENARIOS.map((s) => <Chip key={s.id} active={id === s.id} onClick={() => { setId(s.id); setPlaying(false); setProgress(1); }}>{s.label}</Chip>)}</ChipRow>
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="space-y-2">
          <AtlasViewer label={`PICC course: ${scenario.label}`} systems={['cardiovascular', 'skeletal']} meshStyle={meshStyle} pickMesh={pickVesselMesh} styleKey={String(arterial)}
            tubes={tubes} markers={markers} labels={labels} body={{ key: 'skin', opacity: 0.09, color: SKIN }} onPick={() => undefined}
            focus={{ key: 'tip', box: [[-0.27, 1.12, -0.08], [0.11, 1.5, 0.1]], view: 'front' }}
            heightClass="h-[56vh] min-h-[360px] lg:h-[620px]"
            fallback={<Fallback2D label="PICC course" box={[[-0.27, 1.05, -0.1], [0.2, 1.55, 0.1]]} onPick={() => undefined}
              paths={[...['basilic-v.r', 'axillary-v.r', 'subclavian-v.r', 'ijv.r', 'bcv.r', 'bcv.l', 'svc'].map((v) => ({ id: v, name: VESSEL_BY_ID.get(v)!.name, points: VESSEL_ROUTES[v], color: '#3f73e0' })), { id: 'c', name: scenario.label, points: path, color: '#22d3ee', active: true }]} />} />
          <Transport playing={playing} onToggle={() => { if (!playing && progress >= 1) setProgress(0); setPlaying(!playing); }} onRestart={() => { setProgress(0); setPlaying(false); }}
            speed={speed} onSpeed={setSpeed} progress={progress} onScrub={(v) => { setPlaying(false); setProgress(v); }} playLabel="Advance catheter" status={checkpoint} />
        </div>
        <div className="space-y-2">
          <div className={`rounded-lg border p-3 text-sm ${scenario.kind === 'correct' ? 'border-emerald-500/60' : scenario.kind === 'hazard' ? 'border-rose-500/70' : 'border-amber-500/70'} bg-card`} data-testid="tip-card">
            <h2 className="font-serif text-xl">{scenario.label}</h2>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider">{scenario.kind === 'correct' ? 'Intended position' : scenario.kind === 'hazard' ? 'Hazard: stop and escalate' : 'Malposition'}</p>
            <Facts items={[['Where the tip is', scenario.where], ['Neck / chest scan', scenario.neck], ['Saline flush', scenario.flashNote], ['Intracavitary ECG', scenario.ecg], ['Radiograph', scenario.film], ['Bedside clues', scenario.clues], ['What happens next', scenario.action]]} />
          </div>
          <p className="rounded-md border border-amber-500/50 bg-amber-500/10 p-2 text-xs">Do not use a central line for central-only therapy until the tip is confirmed under your procedure. In a true emergency the treating clinicians decide.</p>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <Panel title="Supraclavicular check">
          <SonoImage state={neck} caption={scenario.wireInNeck ? 'Catheter echo in the jugular' : 'No catheter in the jugular'} />
          <p className="text-xs text-muted-foreground">An empty jugular excludes only that wrong turn.</p>
        </Panel>
        <Panel title="Right-atrial swirl (adjunct)">
          {arterial ? <p className="rounded-md bg-rose-500/10 p-2">Do not inject agitated saline when arterial placement is possible: bubbles can embolise to the brain.</p> : <BubbleEcho flash={scenario.flash} />}
          <p className="text-xs text-muted-foreground">Screening only, in trained hands. Not a fixed-seconds proof of position.</p>
        </Panel>
        <Panel title="Frontal projection">
          <FilmSketch path={path} extra={extra} />
          <p className="text-xs text-muted-foreground">Confirm with a real radiograph, fluoroscopy or ECG method per institutional approval.</p>
        </Panel>
      </div>

      <Panel title="Lung sliding after neck or chest procedures" defaultOpen={false}><LungPanel /></Panel>
      <p className="text-xs text-muted-foreground">Sources: {(['asra', 'shm', 'ins'] as const).map((s, i) => <span key={s}>{i ? '; ' : ''}<a href={SOURCES[s].url} target="_blank" rel="noreferrer" className="underline">{SOURCES[s].label}</a></span>)}. Courses are drawn on one reference body; wrong turns are illustrative.</p>
    </div>
  );
}

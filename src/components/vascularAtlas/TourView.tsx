import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download } from 'lucide-react';
import AtlasViewer, { type Flow, type Label, type Tube } from '@/components/atlas3d/AtlasViewer';
import Fallback2D from '@/components/atlas3d/Fallback2D';
import { Chip, ChipRow, Legend, Panel, Transport } from '@/components/atlas3d/ui';
import type { Vec3 } from '@/lib/atlas3d/geometry';
import { BLOOD_COLOR, bloodColorAt, buildTour, cameraAt, positionAt, stepAt, timeline, type Destination, type Drainage, type TourKind } from '@/data/vascularAtlas/tours';
import { VESSEL_BY_MESH } from '@/data/vascularAtlas/vessels';
import { TOUR_VIDEOS } from '@/data/vascularAtlas/videos';
import { LUNG_BLOBS, ORGAN_BLOBS, VESSEL_COLORS, colourOfVessel } from './common';

const DESTINATIONS: { id: Destination; label: string }[] = [{ id: 'brain', label: 'Brain' }, { id: 'arm', label: 'Arm' }, { id: 'leg', label: 'Leg' }, { id: 'kidney', label: 'Kidney' }, { id: 'gut', label: 'Gut / hepatic portal' }];
const KINDS: { id: TourKind; label: string }[] = [{ id: 'artery', label: 'Arterial tour (heart → tissue)' }, { id: 'vein', label: 'Venous tour (tissue → heart → lungs)' }, { id: 'loop', label: 'Full loop' }];
const BOX: [Vec3, Vec3] = [[-0.3, 0, -0.1], [0.34, 1.7, 0.1]];

export default function TourView() {
  const [search, setSearch] = useSearchParams();
  const kind = (KINDS.some((k) => k.id === search.get('tour')) ? search.get('tour') : 'artery') as TourKind;
  const dest = (DESTINATIONS.some((d) => d.id === search.get('to')) ? search.get('to') : 'leg') as Destination;
  const drainage = (search.get('drain') === 'superficial' ? 'superficial' : 'deep') as Drainage;
  const set = (key: string, value: string) => setSearch((previous) => { const next = new URLSearchParams(previous); next.set(key, value); return next; }, { replace: true });

  const tour = useMemo(() => timeline(buildTour(kind, dest, drainage)), [kind, dest, drainage]);
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [follow, setFollow] = useState(true);
  useEffect(() => { setProgress(0); setPlaying(false); }, [tour]);

  useEffect(() => {
    if (!playing) return;
    let raf = 0, previous = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - previous) / 1000);
      previous = now;
      setProgress((p) => Math.min(1, p + (dt * speed) / tour.seconds));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed, tour]);
  useEffect(() => { if (progress >= 1) setPlaying(false); }, [progress]);

  const index = stepAt(tour, progress);
  const step = tour.steps[index];
  const position = useMemo(() => positionAt(tour, progress), [tour, progress]);
  const camera = useMemo(() => (follow ? cameraAt(tour, progress) : null), [tour, progress, follow]);
  const stepEnd = index + 1 < tour.starts.length ? tour.starts[index + 1] : 1;
  const local = (progress - tour.starts[index]) / (stepEnd - tour.starts[index] || 1);
  const bolusColor = bloodColorAt(step, local);
  const routeIds = useMemo(() => new Set(tour.steps.filter((s) => s.vessel).map((s) => s.id)), [tour]);
  const activeId = step.vessel ? step.id : null;

  const flows = useMemo<Flow[]>(() => tour.steps.map((s, i) => ({
    id: `${i}-${s.id}`, points: s.points, speed: s.vessel ? 0.07 : 0.035, spacing: s.vessel ? 0.024 : 0.012, size: 0.0024,
    color: s.blood === 'oxygenated' || s.blood === 'deoxygenated' ? BLOOD_COLOR[s.blood] : (u: number) => bloodColorAt(s, u),
  })), [tour]);
  const tubes = useMemo<Tube[]>(() => tour.steps.filter((s) => !s.vessel).map((s, i) => ({ id: `net-${i}`, points: s.points, radius: 0.0016, color: '#d8b4fe', opacity: 0.6 })), [tour]);
  const organs = useMemo(() => [...LUNG_BLOBS, ...ORGAN_BLOBS].map((b) => ({ ...b, opacity: b.opacity * 0.6 })), []);
  const cursor = useMemo(() => ({ position, color: '#fff7ae' }), [position]);
  const labels: Label[] = [{ id: 'now', position, text: step.title, tone: 'strong' }];

  const jump = (i: number) => { setPlaying(false); setProgress(tour.starts[(i + tour.steps.length) % tour.steps.length] + 0.0005); };

  return (
    <div className="space-y-3">
      <ChipRow label="Tour">{KINDS.map((k) => <Chip key={k.id} active={kind === k.id} onClick={() => set('tour', k.id)}>{k.label}</Chip>)}</ChipRow>
      <ChipRow label="Destination">{DESTINATIONS.map((d) => <Chip key={d.id} active={dest === d.id} onClick={() => set('to', d.id)}>{d.label}</Chip>)}</ChipRow>
      {(dest === 'arm' || dest === 'leg') && kind !== 'artery' && (
        <ChipRow label="Venous drainage"><Chip active={drainage === 'deep'} onClick={() => set('drain', 'deep')}>Deep veins</Chip><Chip active={drainage === 'superficial'} onClick={() => set('drain', 'superficial')}>Superficial veins</Chip></ChipRow>
      )}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-3">
          <AtlasViewer label="Guided circulation tour" systems={['cardiovascular', 'skeletal']}
            meshStyle={(name, system) => {
              if (system === 'skeletal') return /tooth|incisor|canine|premolar|molar/.test(name) ? null : { color: VESSEL_COLORS.bone, opacity: 0.07 };
              const v = VESSEL_BY_MESH.get(name);
              if (!v) return null;
              if (v.id === activeId) return { color: colourOfVessel(v), opacity: v.kind === 'chamber' ? 0.55 : 0.62, glow: true };
              if (routeIds.has(v.id)) return { color: colourOfVessel(v), opacity: 0.34 };
              return { color: colourOfVessel(v), opacity: v.kind === 'chamber' ? 0.08 : 0.025 };
            }}
            styleKey={`${kind}|${dest}|${drainage}|${activeId}`} pickMesh={() => null} flows={flows} tubes={tubes} blobs={organs} cursor={cursor} labels={labels} clock={progress * tour.seconds} camera={camera}
            focus={{ key: `tour-${follow}`, box: BOX, view: 'front' }}
            fallback={<Fallback2D label="Circulation tour" box={BOX} onPick={(id) => jump(Number(id))} paths={tour.steps.map((s, i) => ({ id: String(i), name: s.title, points: s.points, color: BLOOD_COLOR[s.blood === 'oxygenated' || s.blood === 'exchange-in' ? 'oxygenated' : 'deoxygenated'], active: i === index, dashed: !s.vessel }))} />}
            overlay={(
              <div className="pointer-events-none absolute left-2 top-2 max-w-[75%] rounded-lg bg-slate-950/80 px-3 py-2 text-slate-100" data-testid="tour-caption">
                <p className="text-[10px] uppercase tracking-wider text-sky-300">{kind === 'artery' ? 'Arterial tour' : kind === 'vein' ? 'Venous tour' : 'Full loop'} · step {index + 1} of {tour.steps.length}</p>
                <p className="text-sm font-semibold leading-snug sm:text-base">{step.title}</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[11px]"><span className="h-2 w-2 rounded-full" style={{ background: bolusColor }} />{bolusColor === BLOOD_COLOR.oxygenated ? 'Oxygen-rich blood' : 'Oxygen-poor blood'}</p>
              </div>
            )} />
          <Transport playing={playing} speed={speed} onSpeed={setSpeed} playLabel="Play tour" onToggle={() => { if (progress >= 1) setProgress(0); setPlaying(!playing); }} onRestart={() => { setProgress(0); setPlaying(true); }}
            onPrev={() => jump(index - 1)} onNext={() => jump(index + 1)} progress={progress} onScrub={(v) => { setPlaying(false); setProgress(v); }} status={`${step.title}. ${step.detail}`} />
          <ChipRow label="Camera"><Chip active={follow} onClick={() => setFollow(!follow)}>Follow the blood</Chip></ChipRow>
          <Legend items={[{ color: BLOOD_COLOR.oxygenated, label: 'Oxygen-rich cells' }, { color: BLOOD_COLOR.deoxygenated, label: 'Oxygen-poor cells' }, { color: '#fff7ae', label: 'Tracked bolus' }, { color: '#d8b4fe', label: 'Schematic capillary network' }]} />
          <p className="text-xs text-muted-foreground">This is a playable, interactive 3D animation. Particle speed is illustrative and does not represent real velocities or transit times. The pulmonary artery carries oxygen-poor blood and the pulmonary veins oxygen-rich blood.</p>
        </div>
        <aside className="space-y-3">
          <Panel title="Route, step by step">
            <ol className="max-h-[52vh] space-y-0.5 overflow-auto">
              {tour.steps.map((s, i) => <li key={`${s.id}-${i}`}><button type="button" aria-current={i === index ? 'step' : undefined} onClick={() => jump(i)} className={`w-full rounded px-2 py-1 text-left text-sm hover:bg-muted ${i === index ? 'bg-primary text-primary-foreground hover:bg-primary' : ''}`}>{i + 1}. {s.title}</button></li>)}
            </ol>
          </Panel>
          {TOUR_VIDEOS.length > 0 && (
            <Panel title="Downloadable video clips (muted MP4)">
              <ul className="space-y-3">{TOUR_VIDEOS.map((v) => (
                <li key={v.url}>
                  <p className="mb-1 font-medium">{v.title}</p>
                  <video controls muted playsInline preload="none" src={v.url} className="w-full rounded-md bg-slate-950" aria-label={v.title} />
                  <a href={v.url} download className="mt-1 inline-flex items-center gap-1 text-primary underline"><Download className="h-3.5 w-3.5" aria-hidden="true" />Download ({v.size})</a>
                </li>
              ))}</ul>
            </Panel>
          )}
        </aside>
      </div>
    </div>
  );
}

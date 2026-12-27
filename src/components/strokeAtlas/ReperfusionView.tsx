import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';
import SchematicViewer, { type SchematicScene } from '@/components/atlas3d/SchematicViewer';
import { frac, mat, mesh, sphere, tube } from '@/components/atlas3d/kit3d';
import { Chip, ChipRow, Legend, Panel, Transport } from '@/components/atlas3d/ui';
import { THERAPIES, clotState, type ClotKind, type Therapy } from '@/data/strokeAtlas/clot';
import { LINKS, REPERFUSION_CARDS } from '@/data/strokeAtlas/guidelines';
import { GuidelineCard } from './common';

type Params = { therapy: Therapy; kind: ClotKind; progress: number };

/** Cutaway artery with a fibrin–platelet–red-cell clot. Enlarged and schematic. */
function clotScene(): SchematicScene<Params> {
  const group = new THREE.Group();
  const wall = new THREE.CylinderGeometry(0.62, 0.62, 5, 48, 1, true, Math.PI * 0.82, Math.PI * 1.36);
  wall.rotateZ(Math.PI / 2);
  mesh(group, wall, mat('#d9777a', 0.55));
  const plaque = mesh(group, new THREE.SphereGeometry(0.5, 32, 20), mat('#e8c15a'), [-0.05, -0.55, -0.1]);
  plaque.scale.set(1.6, 0.6, 0.9);
  const seeded = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  const point = (i: number): [number, number, number] => {
    const x = (seeded(i, 1) - 0.5) * 1.15, r = Math.sqrt(seeded(i, 2)) * 0.45, a = seeded(i, 3) * Math.PI * 2;
    return [x, Math.cos(a) * r, Math.sin(a) * r];
  };
  const clot = new THREE.Group();
  group.add(clot);
  const reds = Array.from({ length: 70 }, (_, i) => sphere(clot, point(i), 0.11, mat('#8f1d24')));
  const platelets = Array.from({ length: 34 }, (_, i) => sphere(clot, point(i + 100), 0.065, mat('#f4e3b2')));
  const fibrin = Array.from({ length: 30 }, (_, i) => {
    const a = point(i + 200), b = point(i + 300), c = point(i + 400);
    return tube(clot, [a, c, b], 0.012, mat('#f8f5ee'), undefined, 16);
  });
  const extension = Array.from({ length: 24 }, (_, i) => sphere(group, [0.6 + seeded(i, 7) * 0.8, (seeded(i, 8) - 0.5) * 0.7, (seeded(i, 9) - 0.5) * 0.7], 0.1, mat('#a3262d')));
  const drug = Array.from({ length: 40 }, (_, i) => sphere(group, [0, 0, 0], 0.035, new THREE.MeshBasicMaterial({ color: i % 2 ? '#22d3ee' : '#a78bfa' })));
  const cells = Array.from({ length: 46 }, (_, i) => sphere(group, [0, 0, 0], 0.085, mat('#e0433f')));
  const stent = new THREE.Group();
  group.add(stent);
  for (let i = 0; i < 9; i++) {
    const ring = mesh(stent, new THREE.TorusGeometry(0.5, 0.012, 8, 32), mat('#cbd5e1'), [-0.6 + i * 0.15, 0, 0]);
    ring.rotation.y = Math.PI / 2 + (i % 2 ? 0.35 : -0.35);
  }
  const wire = tube(stent, [[-0.7, 0, 0], [-2.6, 0, 0]], 0.025, mat('#94a3b8'));

  return {
    group,
    camera: { position: [0.4, 1.1, 8.4], target: [0, 0, 0] },
    labels: ({ therapy, kind, progress }) => {
      const s = clotState(therapy, progress);
      return [
        ...(s.clot > 0.05 ? [{ id: 'clot', position: [0, 0.72, 0] as [number, number, number], text: kind === 'embolus' ? 'Embolus lodged from upstream' : 'Thrombus on a ruptured plaque', tone: 'warn' as const }] : [{ id: 'open', position: [0, 0.72, 0] as [number, number, number], text: 'Lumen reopened', tone: 'strong' as const }]),
        ...(kind === 'plaque' ? [{ id: 'plaque', position: [-0.4, -0.75, 0.2] as [number, number, number], text: 'Atherosclerotic plaque' }] : []),
        ...(therapy === 'lytic' && progress > 0.1 ? [{ id: 'drug', position: [-1.4, 0.35, 0.3] as [number, number, number], text: 'Lytic → plasmin cuts fibrin' }] : []),
        ...(therapy === 'anticoagulant' ? [{ id: 'ac', position: [1.2, -0.45, 0.3] as [number, number, number], text: 'No further growth; clot remains' }] : []),
      ];
    },
    update: (time, { therapy, kind, progress }) => {
      const s = clotState(therapy, progress);
      plaque.visible = kind === 'plaque';
      const show = (list: THREE.Object3D[], fraction: number) => list.forEach((o, i) => { o.visible = seeded(i, 11) < fraction; });
      show(fibrin, therapy === 'lytic' ? s.clot * s.clot : s.clot);
      show(reds, s.clot);
      show(platelets, therapy === 'lytic' ? Math.min(1, s.clot * 1.4) : s.clot);
      show(extension, s.growth);
      clot.position.x = therapy === 'thrombectomy' ? -Math.max(0, progress - 0.4) * 5.5 : 0;
      stent.visible = therapy === 'thrombectomy';
      stent.position.x = progress < 0.3 ? -3 + (progress / 0.3) * 3 : -Math.max(0, progress - 0.4) * 5.5;
      wire.visible = progress > 0;
      drug.forEach((d, i) => {
        d.visible = therapy === 'lytic' && progress > 0.05;
        const u = frac(time * 0.14 + i / drug.length);
        const x = -2.5 + u * 2.3 + seeded(i, 4) * 0.5;
        d.position.set(x, (seeded(i, 5) - 0.5) * 0.85, (seeded(i, 6) - 0.5) * 0.85);
      });
      cells.forEach((c, i) => {
        const y = (seeded(i, 12) - 0.5) * 0.8, z = (seeded(i, 13) - 0.5) * 0.8;
        const u = frac(time * 0.12 * (0.3 + s.flow) + i / cells.length);
        const x = -2.5 + u * 5;
        const blocked = s.flow < 0.05;
        // upstream cells queue at the clot; downstream is empty until flow returns
        c.visible = blocked ? x < -0.75 : x < -0.75 || seeded(i, 14) < s.flow;
        c.position.set(x, y, z);
      });
    },
  };
}

export default function ReperfusionView() {
  const [therapy, setTherapy] = useState<Therapy>('lytic');
  const [kind, setKind] = useState<ClotKind>('embolus');
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  useEffect(() => {
    if (!playing) return;
    let raf = 0, previous = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - previous) / 1000);
      previous = now;
      setProgress((p) => Math.min(1, p + (dt * speed) / 12));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed]);
  useEffect(() => { if (progress >= 1) setPlaying(false); }, [progress]);
  const info = THERAPIES.find((t) => t.id === therapy)!;
  const s = clotState(therapy, progress);

  return (
    <div className="space-y-3">
      <p className="text-sm"><Link className="text-primary underline underline-offset-2" to="/stroke-atlas?view=pharmacology">Why the window? Time and tissue, doses, routes and other uses of these drugs</Link></p>
      <ChipRow label="Clot">
        <Chip active={kind === 'embolus'} onClick={() => setKind('embolus')}>Embolus (e.g. atrial fibrillation)</Chip>
        <Chip active={kind === 'plaque'} onClick={() => setKind('plaque')}>Thrombosis on plaque rupture</Chip>
      </ChipRow>
      <ChipRow label="Treatment">{THERAPIES.map((t) => <Chip key={t.id} active={therapy === t.id} onClick={() => { setTherapy(t.id); setProgress(0); setPlaying(false); }}>{t.name}</Chip>)}</ChipRow>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-3">
          <SchematicViewer label={`Clot in an artery: ${info.name}`} sceneKey="clot" build={clotScene} params={{ therapy, kind, progress }} playing={playing || progress === 1} heightClass="h-[46vh] min-h-[300px]"
            fallback={<p>{info.how}</p>} />
          <Transport playing={playing} speed={speed} onSpeed={setSpeed} playLabel="Play mechanism" onToggle={() => { if (progress >= 1) setProgress(0); setPlaying(!playing); }} onRestart={() => { setProgress(0); setPlaying(true); }}
            progress={progress} onScrub={(v) => { setPlaying(false); setProgress(v); }} status={`Clot remaining ${Math.round(s.clot * 100)}%, flow ${Math.round(s.flow * 100)}% (illustrative)`} />
          <Legend items={[{ color: '#8f1d24', label: 'Red cells' }, { color: '#f4e3b2', label: 'Platelets' }, { color: '#f8f5ee', label: 'Fibrin' }, { color: '#22d3ee', label: 'Thrombolytic / plasmin' }]} />
        </div>
        <aside className="space-y-3">
          <Panel title={info.name} key={therapy}><p>{info.how}</p><p className="text-xs text-muted-foreground">Clot behaviour and speed are conceptual; real recanalisation is often incomplete.</p></Panel>
          <p className="rounded-lg border border-amber-500/50 bg-amber-500/10 p-3 text-xs">Educational reference only. Eligibility, dosing and timing come from your stroke team, local protocol and the current guideline, not from this page. <a className="underline" href={LINKS.aisTop} target="_blank" rel="noreferrer">2026 top messages</a> · <a className="underline" href={LINKS.aisCorrection} target="_blank" rel="noreferrer">July 2026 correction</a>.</p>
        </aside>
      </div>
      <div className="grid gap-3 lg:grid-cols-2">{REPERFUSION_CARDS.map((c, i) => <GuidelineCard key={c.title} card={c} defaultOpen={i === 0} />)}</div>
    </div>
  );
}

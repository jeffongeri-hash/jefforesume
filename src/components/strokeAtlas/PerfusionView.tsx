import { useEffect, useMemo, useState } from 'react';
import AtlasViewer, { type Flow, type Label, type Marker, type Tube } from '@/components/atlas3d/AtlasViewer';
import Fallback2D from '@/components/atlas3d/Fallback2D';
import { Chip, ChipRow, Facts, Legend, Panel, Transport } from '@/components/atlas3d/ui';
import { CASCADE, EXAMPLE, curve, mapValues, mismatch, simulate, type Collateral, type TissueState } from '@/data/strokeAtlas/perfusion';
import { stateAt, surfaceRank, type PerfusionState } from '@/data/strokeAtlas/maps';
import { clotFor, OCCLUSION_BY_ID } from '@/data/strokeAtlas/syndromes';
import type { Side } from '@/data/strokeAtlas/territories';
import { LINKS } from '@/data/strokeAtlas/guidelines';
import { dist, type Vec3 } from '@/lib/atlas3d/geometry';
import { BRAIN_BOX, BRANCHES, brainPart, isCerebralVessel, meshTerritory, vesselBase } from './common';
import SliceCanvas, { type Modality } from './SliceCanvas';

const STATE_COLOR: Record<TissueState, [number, number, number]> = { normal: [168, 148, 148], oligemia: [250, 204, 21], penumbra: [52, 211, 120], core: [150, 30, 90], reperfused: [96, 165, 250] };
const css = (s: TissueState) => `rgb(${STATE_COLOR[s].join(',')})`;

/** Schematic leptomeningeal anastomoses: distal ACA/PCA ends joined to the nearest distal MCA ends. */
function collaterals(side: Side) {
  const mca = BRANCHES.filter((b) => b.side === side && b.group === 'mca');
  return BRANCHES.filter((b) => b.side === side && (b.group === 'aca' || b.group === 'pca')).map((donor) => {
    const from = donor.points[donor.points.length - 1];
    let best = mca[0];
    for (const b of mca) if (dist(b.points[b.points.length - 1], from) < dist(best.points[best.points.length - 1], from)) best = b;
    const to = best.points[best.points.length - 1];
    const sign = side === 'l' ? 1 : -1;
    const bulge: Vec3 = [(from[0] + to[0]) / 2 + sign * 0.008, (from[1] + to[1]) / 2 + 0.006, (from[2] + to[2]) / 2];
    return { id: donor.id, points: [from, bulge, to] as Vec3[] };
  });
}

export default function PerfusionView() {
  const [side, setSide] = useState<Side>('l');
  const [collateral, setCollateral] = useState<Collateral>('moderate');
  const [hours, setHours] = useState(2);
  const [reperfuseAt, setReperfuseAt] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [manual, setManual] = useState<{ core: number; hypoperfused: number } | null>(null);
  const [slice, setSlice] = useState(1);
  const [map, setMap] = useState<Modality>('summary');

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setHours((h) => Math.min(24, Math.round((h + 0.25 * speed) * 4) / 4)), 350);
    return () => window.clearInterval(timer);
  }, [playing, speed]);
  useEffect(() => { if (hours >= 24) setPlaying(false); }, [hours]);

  const sim = simulate(collateral, hours, reperfuseAt);
  const state: PerfusionState = manual
    ? { core: manual.core, hypoperfused: Math.max(manual.core, manual.hypoperfused), infarct: manual.core, reperfused: false }
    : { core: sim.core, hypoperfused: sim.hypoperfused, infarct: sim.infarct, reperfused: sim.reperfused };
  const shown = state.reperfused ? { core: 0, hypoperfused: 0 } : { core: state.core, hypoperfused: state.hypoperfused };
  const m = mismatch(shown.core, shown.hypoperfused);
  const open = state.reperfused;
  const deepOnly = Math.max(state.hypoperfused, state.infarct) < 100;

  const paint = useMemo(() => ({
    key: `${side}-${state.core}-${state.hypoperfused}-${state.infarct}-${state.reperfused}`,
    test: (name: string) => !!brainPart(name),
    color: (name: string, x: number, y: number, z: number): [number, number, number] | null => {
      const t = meshTerritory(name, x, y, z);
      if (!t || (x > 0 ? 'l' : 'r') !== side || (t !== 'mca-sup' && t !== 'mca-inf' && t !== 'mca-deep')) return STATE_COLOR.normal;
      return STATE_COLOR[stateAt(surfaceRank(side, x, y, z), state)];
    },
  }), [side, state.core, state.hypoperfused, state.infarct, state.reperfused]); // eslint-disable-line react-hooks/exhaustive-deps

  const bridges = useMemo(() => collaterals(side), [side]);
  const strength = { good: 1, moderate: 0.6, poor: 0.25 }[collateral];
  const clot = clotFor(OCCLUSION_BY_ID.get('m1')!, side)!;

  const flows = useMemo<Flow[]>(() => {
    const normal = BRANCHES.filter((b) => open || !(b.side === side && (b.group === 'mca' || b.group === 'deep'))).map((b) => ({ id: b.id, points: b.points, color: '#ff8a80', speed: 0.032, spacing: 0.012, size: 0.0009 }));
    if (open) return normal;
    // retrograde filling of distal MCA branches from the anastomoses: slower and sparser than normal flow
    const back = BRANCHES.filter((b) => b.side === side && b.group === 'mca').map((b) => ({ id: `back-${b.id}`, points: [...b.points].reverse(), color: '#fbbf24', speed: 0.014 * strength, spacing: 0.014 / strength, size: 0.00085 }));
    const bridgeFlows = bridges.map((c) => ({ id: `bridge-${c.id}`, points: c.points, color: '#fbbf24', speed: 0.014 * strength, spacing: 0.006 / strength, size: 0.00085 }));
    return [...normal, ...back, ...bridgeFlows];
  }, [open, side, strength, bridges]);
  const tubes: Tube[] = bridges.map((c) => ({ id: c.id, points: c.points, radius: 0.00035 + 0.0005 * strength, color: '#fbbf24', opacity: 0.85, dashed: true }));
  const markers: Marker[] = open ? [] : [{ id: 'clot', position: clot, radius: 0.0036, color: '#111827' }, { id: 'ring', position: clot, radius: 0.009, color: '#facc15', ring: true }];
  const labels: Label[] = [
    { id: 'clot', position: clot, text: open ? 'Recanalised M1' : 'M1 clot', tone: open ? 'strong' : 'warn' },
    ...(!open ? [{ id: 'collateral', position: bridges[0].points[1], text: 'Leptomeningeal collaterals (schematic)', tone: 'default' as const }] : []),
  ];

  const slider = (label: string, value: number, max: number, onChange: (v: number) => void) => (
    <label className="block text-sm">{label}: <b>{value} mL</b><input type="range" min={0} max={max} step={5} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full" /></label>
  );

  return (
    <div className="space-y-3">
      <ChipRow label="Side">{(['l', 'r'] as const).map((s) => <Chip key={s} active={side === s} onClick={() => setSide(s)}>{s === 'l' ? 'Left M1' : 'Right M1'}</Chip>)}</ChipRow>
      <ChipRow label="Collaterals">{(['good', 'moderate', 'poor'] as const).map((c) => <Chip key={c} active={collateral === c} onClick={() => { setCollateral(c); setManual(null); }}>{c[0].toUpperCase() + c.slice(1)}</Chip>)}</ChipRow>
      <ChipRow label="Reperfusion">
        <Chip active={reperfuseAt === null} onClick={() => setReperfuseAt(null)}>None</Chip>
        {[2, 4.5, 9].map((t) => <Chip key={t} active={reperfuseAt === t} onClick={() => { setReperfuseAt(t); setManual(null); }}>Flow restored at {t} h</Chip>)}
      </ChipRow>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-3">
          <AtlasViewer label="M1 occlusion with collateral filling" systems={['nervous', 'cardiovascular']}
            meshStyle={(name, system) => {
              if (system === 'cardiovascular') return isCerebralVessel(name) ? { color: vesselBase(name).includes('M1-segment') && name.endsWith(`.${side}`) && !open ? '#7f1d1d' : '#ef4444', opacity: 1 } : null;
              const part = system === 'nervous' ? brainPart(name) : null;
              // small injuries are deep: make the cortex more see-through so they can be seen
              return part ? { color: '#a89494', opacity: part === 'cortex' ? (deepOnly ? 0.24 : 0.55) : part === 'deep' ? 0.9 : 0.6 } : null;
            }}
            styleKey={`${side}|${open}|${deepOnly}`} paint={paint} pickMesh={() => null} tubes={tubes} markers={markers} labels={labels} flows={flows} playing
            focus={{ key: `perf-${side}`, box: BRAIN_BOX, view: side === 'l' ? 'left' : 'right' }}
            fallback={<Fallback2D label="M1 occlusion" box={BRAIN_BOX} onPick={() => undefined} paths={BRANCHES.map((b) => ({ id: b.id, name: b.mesh, points: b.points, color: b.side === side && b.group === 'mca' && !open ? '#fbbf24' : '#ef4444', active: false, dashed: false }))} />} />
          <Transport playing={playing} speed={speed} onSpeed={setSpeed} playLabel="Play time course" onToggle={() => { setManual(null); if (hours >= 24) setHours(0.5); setPlaying(!playing); }} onRestart={() => { setManual(null); setHours(0.5); setPlaying(true); }}
            progress={(hours - 0.5) / 23.5} onScrub={(v) => { setPlaying(false); setManual(null); setHours(Math.round((0.5 + v * 23.5) * 4) / 4); }} status={`${hours} hours after occlusion, ${collateral} collaterals${open ? ', flow restored' : ''}`} />
          <Legend items={[{ color: css('core'), label: 'Estimated core' }, { color: css('penumbra'), label: 'Penumbra (Tmax > 6 s)' }, { color: css('oligemia'), label: 'Benign oligemia' }, { color: css('reperfused'), label: 'Reperfused' }, { color: css('normal'), label: 'Normal' }, { color: '#fbbf24', label: 'Collateral (retrograde) flow', dashed: true }]} />
          <p className="text-xs text-muted-foreground">Arteries and gyri are reference meshes; collaterals, clot, particle speeds, tissue colours and volumes are illustrative. Tap “Play time course” to watch the core grow.</p>
        </div>
        <aside className="space-y-3">
          <Panel title="Volumes">
            <dl className="grid grid-cols-2 gap-2 text-center" aria-live="polite">
              {[['Core (rCBF < 30%)', `${shown.core} mL`], ['Tmax > 6 s', `${shown.hypoperfused} mL`], ['Mismatch', `${m.volume} mL`], ['Mismatch ratio', m.ratio === null ? (shown.hypoperfused ? 'undefined (core 0)' : '—') : m.ratio.toFixed(2)]].map(([k, v]) => (
                <div key={k} className="rounded-md border border-border p-2"><dt className="text-[10px] uppercase tracking-wider text-muted-foreground">{k}</dt><dd className="text-lg font-semibold">{v}</dd></div>
              ))}
            </dl>
            <p className="text-xs text-muted-foreground">A ratio is not treatment eligibility: age, deficit, time, vessel, ASPECTS, prior function and local criteria all matter.</p>
            {open && <p className="rounded-md border border-amber-500/50 bg-amber-500/10 p-2 text-xs">Flow is back, so automated core and Tmax read near zero, but about {state.infarct} mL has already infarcted (bright on DWI). CTP done after reperfusion can badly underestimate injury.</p>}
            <ChipRow label="Set values yourself">
              <Chip active={!!manual && manual.core === EXAMPLE.core} onClick={() => { setPlaying(false); setReperfuseAt(null); setManual(EXAMPLE); }}>Example: 15 / 65 mL</Chip>
              <Chip active={manual === null} onClick={() => setManual(null)}>Use the time model</Chip>
            </ChipRow>
            {slider('Core', state.core, 200, (v) => { setPlaying(false); setReperfuseAt(null); setManual({ core: v, hypoperfused: Math.max(v, state.hypoperfused) }); })}
            {slider('Tmax > 6 s (includes core)', state.hypoperfused, 250, (v) => { setPlaying(false); setReperfuseAt(null); setManual({ core: Math.min(state.core, v), hypoperfused: v }); })}
          </Panel>
          <Panel title="Map on an axial slice">
            <ChipRow label="Map">{(['cbf', 'cbv', 'mtt', 'tmax', 'summary', 'dwi'] as const).map((k) => <Chip key={k} active={map === k} onClick={() => setMap(k)}>{k === 'summary' ? 'Overlay' : k.toUpperCase()}</Chip>)}</ChipRow>
            <label className="flex items-center gap-2 text-xs">Level<input type="range" min={0} max={3} value={slice} onChange={(e) => setSlice(Number(e.target.value))} className="flex-1" /></label>
            <SliceCanvas modality={map} slice={slice} side={side} perfusion={state} hours={hours} collateral={collateral} />
          </Panel>
        </aside>
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <Panel title="Time–attenuation curves (AIF, VOF, tissue)">
          <Curves />
          <Facts items={[
            ['How CTP works', 'Repeated low-dose scans while a contrast bolus passes. An arterial input (AIF) and venous output (VOF) scale the calculation; each voxel’s curve is deconvolved.'],
            ['CBF, CBV, MTT', `CBV = area under the tissue curve relative to the arterial input; MTT (s) = CBV ÷ CBF × 60. Example grey matter here: CBV ${mapValues('normal', true).cbv} mL/100 g ÷ CBF ${mapValues('normal', true).cbf} mL/100 g/min = ${mapValues('normal', true).mtt.toFixed(0)} s.`],
          ]} />
        </Panel>
        <Panel title="CTP pitfalls">
          <ul className="list-disc pl-4">
            <li>Motion, poor or truncated bolus, wrong AIF/VOF selection (always check the curves return to baseline).</li>
            <li>Low cardiac output, atrial fibrillation or severe proximal stenosis: delayed contrast imitates penumbra.</li>
            <li>Very early scans can overcall core (“ghost core”); reperfused older injury can be undercalled.</li>
            <li>Small, lacunar and posterior-fossa infarcts are easily missed.</li>
            <li>Vendors give different volumes. Never refuse or offer treatment from a simulated or single automated map alone.</li>
          </ul>
          <p className="text-xs"><a className="text-primary underline" href={LINKS.ctpReview} target="_blank" rel="noreferrer">CT perfusion review (PMC6727131)</a></p>
        </Panel>
      </div>
      <Panel title="Why the penumbra still has some flow — the ischemic cascade">
        <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">{CASCADE.map((c) => <li key={c.title} className="rounded-md border border-border p-2"><b>{c.title}</b><p className="mt-1 text-muted-foreground">{c.body}</p></li>)}</ol>
      </Panel>
    </div>
  );
}

function Curves() {
  const kinds = [['aif', 'AIF', '#ef4444'], ['vof', 'VOF', '#3b82f6'], ['normal', 'Normal tissue ×5', '#a1a1aa'], ['penumbra', 'Penumbra ×5', '#34d378'], ['core', 'Core ×5', '#be185d']] as const;
  return (
    <figure>
      <svg viewBox="0 0 320 170" className="w-full" role="img" aria-label="Contrast arrives later and more slowly in penumbra, and barely at all in core.">
        <line x1="24" y1="145" x2="312" y2="145" stroke="currentColor" /><line x1="24" y1="10" x2="24" y2="145" stroke="currentColor" />
        <text x="170" y="164" fontSize="10" textAnchor="middle" fill="currentColor">Time (seconds, 0–60)</text>
        <text x="10" y="80" fontSize="10" textAnchor="middle" fill="currentColor" transform="rotate(-90 10 80)">Enhancement</text>
        {kinds.map(([k, , color]) => <polyline key={k} fill="none" stroke={color} strokeWidth="2" points={Array.from({ length: 121 }, (_, i) => `${24 + i * 2.4},${145 - curve(k, i / 2) * (k === 'aif' || k === 'vof' ? 0.38 : 1.9)}`).join(' ')} />)}
      </svg>
      <figcaption><Legend items={kinds.map(([, label, color]) => ({ label, color }))} /></figcaption>
    </figure>
  );
}

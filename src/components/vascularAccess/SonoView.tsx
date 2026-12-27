import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import SchematicViewer from '@/components/atlas3d/SchematicViewer';
import { Chip, ChipRow, Panel, Transport } from '@/components/atlas3d/ui';
import {
  NEEDLE_STATUS, SCENARIOS, SITES, SITE_BY_ID, flowKind, initialState, needleGeometry, needleSighting, shapeOf, structure, targetX,
  type ScenarioId, type SiteId, type SonoState,
} from '@/data/vascularAccess/sono';
import { RATIO_CEILING, catheterVeinRatio, frenchToMm } from '@/data/vascularAccess/selection';
import SonoImage, { SpectralTrace } from './SonoImage';
import { buildSonoScene } from './sonoScene';

const slider = 'w-full accent-[hsl(var(--primary))]';

function Slide({ label, value, min, max, step = 1, onChange, text }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; text: string }) {
  return (
    <label className="block text-xs">
      <span className="flex justify-between gap-2"><span className="font-semibold">{label}</span><span className="text-muted-foreground">{text}</span></span>
      <input type="range" min={min} max={max} step={step} value={value} aria-label={label} aria-valuetext={text} onChange={(e) => onChange(Number(e.target.value))} className={slider} />
    </label>
  );
}

const PHASES = [
  { id: 'survey', label: '1 Survey', text: 'Pre-scan without sterile commitment: identify vein, artery, nerve, depth, diameter, compression, flow and the whole course to the chest.' },
  { id: 'needle', label: '2 Needle', text: 'Sterile field, sterile cover and gel. Enter under continuous view and keep the TIP in the image; if it is lost, stop and find it before moving.' },
  { id: 'wire', label: '3 Wire', text: 'Modified Seldinger: a soft guidewire passes through the needle with no resistance. Confirm it in the vein in two planes before anything larger follows.' },
  { id: 'dilate', label: '4 Dilate', text: 'Only after the wire is confirmed intravenous. Never dilate blind, never advance against resistance, and keep hold of the wire at all times.' },
  { id: 'catheter', label: '5 Catheter', text: 'Modified Seldinger: catheter over the wire or through a peel-away sheath, then remove and count the wire. Catheter-over-needle (most PIVs): the catheter slides off the needle once its tip is well inside the lumen.' },
];

export default function SonoView() {
  const [search] = useSearchParams();
  const wantedSite = (SITE_BY_ID.has(search.get('site') as SiteId) ? search.get('site') : 'arm') as SiteId;
  const [state, setState] = useState<SonoState>(() => {
    const base = initialState(wantedSite);
    const z = Number(search.get('z'));
    const site = SITE_BY_ID.get(wantedSite)!;
    return search.get('z') !== null && Number.isFinite(z) ? { ...base, z: Math.max(0, Math.min(site.length, z)), offset: targetX(site, z) } : base;
  });
  const [color, setColor] = useState(false);
  const [labels, setLabels] = useState(true);
  const [spectral, setSpectral] = useState<'off' | 'vein' | 'artery'>('off');
  const [squeezeAt, setSqueezeAt] = useState<number | null>(null);
  const [phase, setPhase] = useState('survey');
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [french, setFrench] = useState(4);

  const site = SITE_BY_ID.get(state.site)!;
  const set = useCallback((patch: Partial<SonoState>) => setState((s) => ({ ...s, ...patch })), []);
  const info = SCENARIOS[state.scenario];
  const target = structure(site, site.target);
  const shape = shapeOf(site, target, { scenario: state.scenario, pressure: 0 }, state.z);
  const artery = site.structures.find((x) => x.type === 'artery')!;
  const sampled = spectral === 'artery' ? artery : target;
  const sampledShape = shapeOf(site, sampled, state, state.z);
  const needle = needleGeometry(site, state);
  const sighting = needleSighting(site, state);

  useEffect(() => {
    if (!playing) return;
    let raf = 0, last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = (now - last) / 1000; last = now;
      setState((s) => {
        if (!s.needle) return s;
        const advance = Math.min(1.45, s.needle.advance + dt * 0.14 * speed);
        if (advance >= 1.45) setPlaying(false);
        return { ...s, needle: { advance } };
      });
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed]);

  const pickPhase = (id: string) => {
    setPhase(id);
    setPlaying(false);
    if (id === 'survey') set({ needle: null });
    else if (id === 'needle') { setColor(false); set({ needle: { advance: state.needle?.advance ?? 0.4 }, pressure: 0, tilt: 0, angle: 0, z: site.start, offset: targetX(site, site.start) }); }
    else set({ needle: null, scenario: id === 'catheter' ? (site.scenarios.includes('catheter') ? 'catheter' : 'normal') : state.scenario, pressure: 0 });
    if (id === 'wire') set({ angle: 90, scenario: 'catheter' });
  };

  const sceneParams = useMemo(() => ({ state, labels }), [state, labels]);
  const build = useCallback(() => buildSonoScene(state.site), [state.site]);
  const ratio = catheterVeinRatio(french, shape.r * 2);
  const stop = [...site.stops].sort((a, b) => Math.abs(a.z - state.z) - Math.abs(b.z - state.z))[0];

  return (
    <div className="space-y-3">
      <ChipRow label="Site">
        {SITES.map((s) => <Chip key={s.id} active={state.site === s.id} onClick={() => { setState(initialState(s.id)); setPlaying(false); setPhase('survey'); }}>{s.name}</Chip>)}
      </ChipRow>
      <ChipRow label="Scenario">
        {site.scenarios.map((id) => <Chip key={id} active={state.scenario === id} onClick={() => set({ scenario: id as ScenarioId })}>{SCENARIOS[id].label}</Chip>)}
      </ChipRow>

      <div className="grid gap-3 lg:grid-cols-2">
        <div className="space-y-2">
          <SchematicViewer label={`3D cutaway with probe and scan plane: ${site.region}`} sceneKey={state.site} build={build} params={sceneParams} playing={false}
            heightClass="h-[340px] sm:h-[440px] lg:h-[540px]"
            fallback={<p className="text-xs">{site.region}. The simulated image and all controls still work.</p>} />
          <p className="text-xs text-muted-foreground"><strong className="text-foreground">{site.region}.</strong> {site.probeNote} Drag to rotate the cutaway; the cyan dot is the probe marker and the blue sheet is the scan plane.</p>
        </div>
        <div className="space-y-2">
          <SonoImage state={state} color={color} labels={labels} animate />
          <ChipRow label="View">
            <Chip active={state.angle === 0} onClick={() => set({ angle: 0, offset: targetX(site, state.z) })}>Short axis</Chip>
            <Chip active={state.angle === 45} onClick={() => set({ angle: 45, offset: targetX(site, state.z) })}>Oblique</Chip>
            <Chip active={state.angle === 90} onClick={() => set({ angle: 90, offset: targetX(site, state.z) })}>Long axis</Chip>
            <Chip active={color} onClick={() => { setColor(!color); if (!color && state.tilt === 0) set({ tilt: 15 }); }}>Colour Doppler</Chip>
            <Chip active={labels} onClick={() => setLabels(!labels)}>Labels</Chip>
          </ChipRow>
          {color && <p className="text-xs text-muted-foreground">Red is flow toward the probe, blue away: direction, not oxygenation. {Math.abs(state.tilt) < 3 ? 'The beam is at a right angle to the vessel, so there is little or no colour: tilt the probe.' : 'Reverse the tilt and the colours swap.'}</p>}
          <div className="space-y-1 rounded-lg border border-border bg-card p-2">
            <Slide label="Probe position along the vessel" value={Math.round(state.z)} min={0} max={site.length} onChange={(z) => set({ z, offset: state.angle === 90 ? targetX(site, z) : state.offset })} text={`${stop.label} · ${(state.z / 10).toFixed(1)} cm`} />
            <Slide label="Shift probe across" value={Math.round(state.offset * 2) / 2} min={-site.width / 2} max={site.width / 2} step={0.5} onChange={(offset) => set({ offset })} text={`${state.offset.toFixed(1)} mm`} />
            <Slide label={state.angle === 90 ? 'Beam steer' : 'Fan the probe'} value={state.tilt} min={-25} max={25} onChange={(tilt) => set({ tilt })} text={`${state.tilt}° ${state.tilt > 0 ? `toward ${site.zHigh.toLowerCase()}` : state.tilt < 0 ? `toward ${site.zLow.toLowerCase()}` : ''}`} />
            <Slide label="Probe pressure (compression)" value={Math.round(state.pressure * 100)} min={0} max={100} onChange={(p) => set({ pressure: p / 100 })} text={state.pressure === 0 ? 'none' : `${Math.round(state.pressure * 100)}%`} />
            <div className="flex flex-wrap gap-1 pt-1">
              {site.stops.map((s) => <Chip key={s.label} active={stop.label === s.label} onClick={() => set({ z: s.z, offset: targetX(site, s.z) })}>{s.label}</Chip>)}
            </div>
            <p className="text-xs text-muted-foreground" aria-live="polite">{stop.note}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <Panel title="What this shows">
          <p><strong>{info.label}.</strong> {info.read}</p>
          <p className="text-muted-foreground"><strong className="text-foreground">Caveat.</strong> {info.pitfall}</p>
          <p className="text-xs text-muted-foreground" data-testid="vein-measure">Model target at this level: diameter {(shape.r * 2).toFixed(1)} mm, centre {shape.d.toFixed(1)} mm below skin. Near wall {(shape.d - shape.r).toFixed(1)} mm.</p>
        </Panel>
        <Panel title="Spectral (pulsed-wave) Doppler">
          <ChipRow label="Sample">
            <Chip active={spectral === 'off'} onClick={() => setSpectral('off')}>Off</Chip>
            <Chip active={spectral === 'vein'} onClick={() => setSpectral('vein')}>Target vessel</Chip>
            <Chip active={spectral === 'artery'} onClick={() => setSpectral('artery')}>Artery</Chip>
          </ChipRow>
          {spectral !== 'off' && (
            <>
              <SpectralTrace kind={flowKind(site, sampled)} squeezeAt={spectral === 'vein' ? squeezeAt : null}
                occluded={sampledShape.thrombus === 'full' || (sampled.type === 'vein' && state.pressure > 0.75)}
                obstructed={spectral === 'vein' && state.scenario === 'partial'}
                label={`Simulated spectral trace: ${sampled.name}`} />
              {sampled.type === 'vein' && <button type="button" className="rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:border-primary" onClick={() => setSqueezeAt(performance.now() / 1000)}>Squeeze distally (augment)</button>}
              <p className="text-xs text-muted-foreground">Arteries are usually pulsatile; arm and leg veins vary with breathing and augment on a distal squeeze; central veins also carry cardiac pulsatility. A flat trace or missing augmentation raises concern but does not diagnose thrombosis, and its presence does not exclude it.</p>
            </>
          )}
        </Panel>
      </div>

      <Panel title="Needle guidance and Seldinger phases (conceptual)">
        <p className="rounded-md border border-amber-500/50 bg-amber-500/10 p-2 text-xs">Illustration of what trained operators watch for. It does not teach you to perform a procedure unsupervised and is not a credential.</p>
        <ChipRow label="Phase">{PHASES.map((p) => <Chip key={p.id} active={phase === p.id} onClick={() => pickPhase(p.id)}>{p.label}</Chip>)}</ChipRow>
        <p>{PHASES.find((p) => p.id === phase)!.text}</p>
        {state.needle && needle && (
          <div className="space-y-2">
            <ChipRow label="Technique">
              <Chip active={state.angle === 0} onClick={() => set({ angle: 0, offset: targetX(site, state.z) })}>Out-of-plane (short axis)</Chip>
              <Chip active={state.angle === 90} onClick={() => set({ angle: 90, offset: needle.x })}>In-plane (long axis)</Chip>
            </ChipRow>
            <Transport playing={playing} onToggle={() => { if (!playing && state.needle!.advance >= 1.45) set({ needle: { advance: 0 } }); setPlaying(!playing); }} onRestart={() => { setPlaying(false); set({ needle: { advance: 0 } }); }}
              speed={speed} onSpeed={setSpeed} progress={state.needle.advance / 1.45} onScrub={(v) => { setPlaying(false); set({ needle: { advance: v * 1.45 } }); }} playLabel="Advance" status={`Needle advance ${Math.round(state.needle.advance * 100)}% of the distance to the vessel centre`} />
            {state.angle === 0 && <button type="button" className="rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:border-primary" onClick={() => set({ z: Math.max(0, Math.min(site.length, needle.tip.z - needle.tip.d * Math.tan((state.tilt * Math.PI) / 180))) })}>Slide probe to the tip</button>}
            <div aria-live="polite" data-testid="needle-status" className="space-y-1">
              <p className={['through', 'artery', 'nerve'].includes(needle.status) ? 'font-semibold text-rose-600' : 'font-semibold'}>{NEEDLE_STATUS[needle.status]}</p>
              <p className="text-xs text-muted-foreground">{sighting === 'tip' ? 'In the image: the tip.' : sighting === 'shaft' ? `In the image: SHAFT only. It looks like a tip, but the true tip is ${needle.pastPlane.toFixed(0)} mm beyond this slice.` : sighting === 'off-axis' ? 'The needle is beside the long-axis slice: invisible here even though it is moving.' : 'Nothing in this slice: the tip has not reached it.'}</p>
            </div>
          </div>
        )}
      </Panel>

      <div className="grid gap-3 lg:grid-cols-2">
        <Panel title="Catheter-to-vein ratio (diameters)">
          <ChipRow label="Catheter">{[3, 4, 5, 6].map((f) => <Chip key={f} active={french === f} onClick={() => setFrench(f)}>{f} Fr</Chip>)}</ChipRow>
          <div className="flex items-center gap-4">
            <svg viewBox="-50 -50 100 100" className="h-32 w-32 flex-none" role="img" aria-label={`A ${french} French catheter fills ${Math.round(ratio * 100)} percent of a ${(shape.r * 2).toFixed(1)} millimetre vein diameter`}>
              <circle r="46" fill="#1d4ed8" opacity="0.35" stroke="#1d4ed8" />
              <circle r={Math.min(46, 46 * ratio)} fill={ratio > RATIO_CEILING ? '#e11d48' : '#22d3ee'} />
              <circle r={46 * RATIO_CEILING} fill="none" stroke="currentColor" strokeDasharray="4 3" />
            </svg>
            <p className="text-sm">
              <strong>{Math.round(ratio * 100)}%</strong> of the diameter ({french} Fr ≈ {frenchToMm(french).toFixed(2)} mm in a {(shape.r * 2).toFixed(1)} mm vein at this level).<br />
              <span className="text-xs text-muted-foreground">Dashed ring = 45%, a commonly cited ceiling for PICCs (ASRA article; INS). The article calls one third ideal. Thresholds vary. An illustration, not a device selector: measure the patient’s uncompressed vein.</span>
            </p>
          </div>
        </Panel>
        <Panel title="Artifacts and traps" defaultOpen={false}>
          <ul className="list-disc space-y-1 pl-4">
            <li>A short-axis dot can be shaft: fan or slide until it disappears, then come back to the first point it appears.</li>
            <li>Long axis hides structures beside the slice, including the artery.</li>
            <li>Acoustic shadow (clavicle, rib) hides whatever lies behind; absence of an image is not absence of disease.</li>
            <li>Reverberation and side-lobes can paint echoes inside a normal lumen.</li>
            <li>Colour gain too high bleeds over thrombus; too low or a right-angle beam shows no flow in a patent vein.</li>
            <li>Pressure needed to see contact flattens the very vein you are measuring.</li>
          </ul>
          <p className="text-xs text-muted-foreground">See the sources below for ACEP, SHM and AIUM guidance. Real depth, size and position vary widely from this model.</p>
        </Panel>
      </div>
    </div>
  );
}

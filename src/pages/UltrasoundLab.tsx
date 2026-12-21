import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import Lab3DView from '@/components/ultrasoundLab/Lab3DView';
import SonogramView from '@/components/ultrasoundLab/SonogramView';
import { advanceNeedle, needleStatus, sweepToTip, withdrawNeedle } from '@/data/ultrasoundLab/needle';
import type { DeviceStage, LabState, ViewId } from '@/data/ultrasoundLab/types';
import { NEEDLE_PLANS, NEEDLE_START, type VascularView } from '@/data/ultrasoundLab/vascularScenes';
import {
  DISCLAIMER, LAB_PATH, MODULES, POCUS_ATLAS_PATH, REFERENCES, buildScene, defaultState, getView, isViewId, orientationOf, prepareScene, probePose, screenLeftOf, viewsOf,
} from '@/data/ultrasoundLab/views';

const STAGE_LABEL: Record<DeviceStage, string> = { anatomy: 'Anatomy', needle: 'Needle', wire: 'Guidewire', catheter: 'Catheter' };
const STAGE_NOTE: Record<DeviceStage, string> = {
  anatomy: 'Pre-scan: identify the vein, artery, nerve and hazards in two planes before any needle.',
  needle: 'Advance only while the tip is seen. Move the probe to the tip after every step.',
  wire: 'Guidewire shown inside the vein at this window. Confirm it in short and long axis before dilation. This local view is not confirmation of where the wire or catheter tip ends.',
  catheter: 'Catheter shown in the vein at this window only. Tip position and complications are assessed after placement per local protocol.',
};

function Slider({ id, label, lo, hi, value, min = -1, max = 1, step = 0.01, onChange, readout }: { id: string; label: string; lo: string; hi: string; value: number; min?: number; max?: number; step?: number; onChange: (v: number) => void; readout?: string }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-[0.8rem] font-semibold" style={{ color: 'hsl(var(--us-ink))' }}>{label}</label>
        {readout && <span className="uslab-mono text-[0.7rem]" style={{ color: 'hsl(var(--us-cyan))' }}>{readout}</span>}
      </div>
      <input id={id} type="range" className="uslab-range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
      <div className="flex justify-between text-[0.68rem]" style={{ color: 'hsl(var(--us-muted))' }}><span>{lo}</span><span>{hi}</span></div>
    </div>
  );
}

export default function UltrasoundLab() {
  const [params, setParams] = useSearchParams();
  const raw = params.get('view');
  const viewId: ViewId = isViewId(raw) ? raw : 'ruq';
  const view = getView(viewId);
  const [stored, setStored] = useState<LabState>(() => defaultState(viewId));
  const state = stored.view === viewId ? stored : defaultState(viewId);
  const set = (patch: Partial<LabState>) => setStored({ ...state, ...patch });
  const [selected, setSelected] = useState<string | null>(null);
  const [labels, setLabels] = useState(true);
  const [cutaway, setCutaway] = useState(false);
  const [resetToken, setResetToken] = useState(0);
  const [inPlane, setInPlane] = useState<string[]>([]);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(mq.matches);
    sync(); mq.addEventListener('change', sync); return () => mq.removeEventListener('change', sync);
  }, []);
  useEffect(() => { setSelected(null); }, [viewId]);

  const go = (id: ViewId) => setParams((prev) => { const n = new URLSearchParams(prev); n.set('view', id); return n; });
  const scene = useMemo(() => prepareScene(buildScene(state)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state.view, state.finding, state.compression, state.overlap, state.needle, state.stage]);
  const pose = useMemo(() => probePose(state),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state.view, state.sweep, state.tilt, state.axis]);
  const onInPlane = useCallback((ids: string[]) => setInPlane(ids), []);

  const has = (c: string) => view.controls.includes(c as never);
  const needleOn = has('needle') && state.stage === 'needle';
  const status = needleOn ? needleStatus(scene, pose, viewId as VascularView, state.needle) : null;
  const axisB = state.axis === 'b' && view.axisB;
  const sweepSpec = axisB ? view.axisB!.sweep : view.sweep;
  const mod = MODULES.find((m) => m.id === view.module)!;
  const sel = scene.structures.find((s) => s.id === selected) ?? null;
  const resetAll = () => { setStored(defaultState(viewId)); setSelected(null); setCutaway(false); setLabels(true); setResetToken((t) => t + 1); };
  const findTip = () => {
    if (!status) return;
    const s = sweepToTip(pose, sweepSpec.dir, sweepSpec.range, state.sweep, status.tip);
    if (s !== null) set({ sweep: +s.toFixed(3) });
  };
  const canonical = `https://jeffongeri.com${LAB_PATH}`;

  return (
    <div className="uslab min-h-screen">
      <Helmet>
        <title>3D Ultrasound Lab — FAST, Peripheral IV &amp; Central Line | Jefney Ongeri, PA-C</title>
        <meta name="description" content="Interactive 3D ultrasound teaching lab for ED clinicians: move the probe over a 3D anatomy cutaway and watch the simulated scan change for FAST/eFAST, peripheral IV and central line windows." />
        <link rel="canonical" href={canonical} />
        <meta property="og:title" content="3D Ultrasound Lab — probe, plane and scan" />
        <meta property="og:description" content="Turn the anatomy, move the ultrasound plane and see the simulated 2D cut for FAST/eFAST and vascular access windows." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={canonical} />
      </Helmet>

      <header className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-x-5 gap-y-2 px-4 pb-2 pt-4 sm:px-6">
        <div className="min-w-0 flex-1">
          <div className="uslab-kick">POCUS Atlas companion</div>
          <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl" style={{ fontFamily: 'inherit' }}>3D Ultrasound Lab</h1>
        </div>
        <nav aria-label="Related pages" className="flex flex-wrap gap-2 text-sm">
          <Link className="uslab-btn" to={POCUS_ATLAS_PATH}>← POCUS Atlas</Link>
          <Link className="uslab-btn" to="/posts">All atlases</Link>
        </nav>
      </header>

      <main className="mx-auto max-w-[1500px] px-4 pb-12 sm:px-6">
        <p role="note" className="mb-3 rounded-lg border px-3 py-1.5 text-[0.78rem]" style={{ borderColor: 'hsl(var(--us-warn) / 0.45)', background: 'hsl(var(--us-warn) / 0.1)', color: 'hsl(var(--us-soft))' }}>
          <strong style={{ color: 'hsl(var(--us-ink))' }}>Simulation.</strong> {DISCLAIMER}
        </p>

        <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          <div role="group" aria-label="Module" className="flex flex-wrap gap-1.5">
            {MODULES.map((m) => (
              <button key={m.id} type="button" className="uslab-btn" aria-pressed={m.id === view.module} onClick={() => go(viewsOf(m.id)[0].id)}>{m.label}</button>
            ))}
          </div>
          <div role="group" aria-label="Window" className="flex flex-wrap gap-1.5">
            {viewsOf(view.module).map((v) => (
              <button key={v.id} type="button" className="uslab-btn" aria-pressed={v.id === viewId} onClick={() => go(v.id)}>{v.label}</button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 lg:grid-cols-2">
          <section aria-label="3D anatomy" className="uslab-frame flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b px-3 py-1.5" style={{ borderColor: 'hsl(var(--us-line))', background: 'hsl(var(--us-panel))' }}>
              <h2 className="uslab-kick" style={{ fontFamily: 'inherit' }}>3D anatomy · probe and beam plane</h2>
              <div className="flex flex-wrap gap-1.5">
                <button type="button" className="uslab-btn" aria-pressed={cutaway} onClick={() => setCutaway((c) => !c)}>Cut at beam</button>
                <button type="button" className="uslab-btn" onClick={() => setResetToken((t) => t + 1)}>Reset camera</button>
              </div>
            </div>
            <div className="relative h-[44vh] min-h-[280px] lg:h-[52vh] lg:max-h-[540px]">
              <Lab3DView scene={scene} pose={pose} viewKey={viewId} selected={selected} onSelect={setSelected} labels={labels} cutaway={cutaway} resetToken={resetToken} reducedMotion={reduced} />
            </div>
            <p className="border-t px-3 py-1.5 text-[0.7rem]" style={{ borderColor: 'hsl(var(--us-line))', color: 'hsl(var(--us-muted))' }}>Drag to rotate · scroll or pinch to zoom · arrow keys when focused · camera rotation never changes the scan</p>
          </section>

          <section aria-label="Simulated sonogram" className="uslab-frame flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b px-3 py-1.5" style={{ borderColor: 'hsl(var(--us-line))', background: 'hsl(var(--us-panel))' }}>
              <h2 className="uslab-kick" style={{ fontFamily: 'inherit' }}>Simulated sonogram · near field up</h2>
              <div className="flex flex-wrap gap-1.5">
                <button type="button" className="uslab-btn" aria-pressed={labels} onClick={() => setLabels((l) => !l)}>Labels</button>
                <button type="button" className="uslab-btn" onClick={resetAll}>Reset all</button>
              </div>
            </div>
            <div className="relative h-[44vh] min-h-[280px] p-2 lg:h-[52vh] lg:max-h-[540px]">
              <SonogramView scene={scene} pose={pose} selected={selected} onSelect={setSelected} labels={labels} screenLeft={screenLeftOf(state)} reducedMotion={reduced} onInPlane={onInPlane} />
            </div>
            <p className="border-t px-3 py-1.5 text-[0.7rem]" style={{ borderColor: 'hsl(var(--us-line))', color: 'hsl(var(--us-muted))' }}>{view.probe.name} · {orientationOf(state)} · schematic, not patient data</p>
          </section>
        </div>

        <div className="mt-3 grid gap-3 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <section aria-label="Probe controls" className="uslab-panel p-3 sm:p-4">
            <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
              {view.axisB && view.axisLabels && (
                <div role="group" aria-label="Probe axis" className="flex flex-wrap gap-1.5 sm:col-span-2">
                  <button type="button" className="uslab-btn" aria-pressed={state.axis === 'a'} onClick={() => set({ axis: 'a', sweep: 0, tilt: 0 })}>{view.axisLabels[0]}</button>
                  <button type="button" className="uslab-btn" aria-pressed={state.axis === 'b'} onClick={() => set({ axis: 'b', sweep: 0, tilt: 0 })}>{view.axisLabels[1]}</button>
                </div>
              )}
              <Slider id="us-sweep" label={sweepSpec.label} lo={sweepSpec.lo} hi={sweepSpec.hi} value={state.sweep} onChange={(v) => set({ sweep: v })} readout={`${(state.sweep * sweepSpec.range).toFixed(1)} cm`} />
              <Slider id="us-tilt" label={axisB ? axisB.tilt.label : view.tilt.label} lo={axisB ? axisB.tilt.lo : view.tilt.lo} hi={axisB ? axisB.tilt.hi : view.tilt.hi} value={state.tilt} onChange={(v) => set({ tilt: v })} readout={`${(state.tilt * view.tilt.deg).toFixed(0)}°`} />
              {has('compression') && <Slider id="us-comp" label="Probe compression" lo="Light contact" hi="Firm" min={0} value={state.compression} onChange={(v) => set({ compression: v })} readout={`${Math.round(state.compression * 100)}%`} />}
              {has('overlap') && <Slider id="us-overlap" label="Head rotation → vein-over-artery overlap" lo="Side by side" hi="Vein directly over artery" min={0} value={state.overlap} onChange={(v) => set({ overlap: v })} readout={`${Math.round(state.overlap * 100)}%`} />}
              {view.finding && (
                <div role="group" aria-label="Normal or finding" className="flex flex-wrap items-center gap-1.5 sm:col-span-2">
                  <button type="button" className="uslab-btn" aria-pressed={!state.finding} onClick={() => set({ finding: false })}>{view.finding.normal}</button>
                  <button type="button" className="uslab-btn" aria-pressed={state.finding} onClick={() => set({ finding: true })}>{view.finding.abnormal}</button>
                  {scene.lungSliding !== undefined && reduced && <span className="text-[0.72rem]" style={{ color: 'hsl(var(--us-muted))' }}>Reduced motion is on: sliding is described rather than animated — {scene.lungSliding ? 'present' : 'absent'}.</span>}
                </div>
              )}
              {view.stages && (
                <div className="sm:col-span-2">
                  <div role="group" aria-label="Device stage" className="flex flex-wrap gap-1.5">
                    {view.stages.map((s) => (
                      <button key={s} type="button" className="uslab-btn" aria-pressed={state.stage === s} onClick={() => set({ stage: s, needle: s === 'needle' ? NEEDLE_START : NEEDLE_PLANS[viewId as VascularView].lumen })}>{STAGE_LABEL[s]}</button>
                    ))}
                  </div>
                  <p className="mt-1.5 text-[0.78rem]" style={{ color: 'hsl(var(--us-soft))' }}>{STAGE_NOTE[state.stage]}</p>
                </div>
              )}
              {status && (
                <div className="rounded-lg border p-3 sm:col-span-2" aria-live="polite" style={{ borderColor: status.seen === 'tip' && !status.posteriorWall ? 'hsl(var(--us-teal))' : 'hsl(var(--us-amber))', background: 'hsl(var(--us-screen) / 0.6)' }}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong className="text-sm" style={{ color: status.seen === 'tip' && !status.posteriorWall ? 'hsl(var(--us-cyan))' : 'hsl(var(--us-amber))' }}>{status.headline}</strong>
                    <span className="uslab-mono text-[0.7rem]" style={{ color: 'hsl(var(--us-muted))' }}>needle in tissue {state.needle.toFixed(1)} cm · tip {Math.abs(status.tipOffPlane).toFixed(2)} cm off-plane (model truth)</span>
                  </div>
                  <p className="mt-1 text-[0.8rem]" style={{ color: 'hsl(var(--us-soft))' }}>{status.detail}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <button type="button" className="uslab-btn" disabled={!status.canAdvance} onClick={() => set({ needle: advanceNeedle(status, viewId as VascularView, state.needle) })}>Advance needle</button>
                    <button type="button" className="uslab-btn" disabled={state.needle <= NEEDLE_START} onClick={() => set({ needle: withdrawNeedle(state.needle) })}>Withdraw</button>
                    <button type="button" className="uslab-btn" disabled={status.seen === 'tip'} onClick={findTip}>Move probe to the tip</button>
                  </div>
                  {!status.canAdvance && !status.posteriorWall && status.seen !== 'tip' && <p className="mt-1.5 text-[0.72rem]" style={{ color: 'hsl(var(--us-muted))' }}>Advance is locked: the tip is not visualised.</p>}
                </div>
              )}
            </div>
          </section>

          <section aria-label="Structures" className="uslab-panel p-3 sm:p-4">
            <h2 className="uslab-kick mb-2" style={{ fontFamily: 'inherit' }}>Structures · select to highlight in both views</h2>
            <div className="flex flex-wrap gap-1.5">
              {scene.structures.map((s) => {
                const cut = inPlane.includes(s.id);
                return (
                  <button key={s.id} type="button" className="uslab-btn uslab-chip" aria-pressed={selected === s.id} data-inplane={cut} onClick={() => setSelected(selected === s.id ? null : s.id)}>
                    <span aria-hidden="true" className="inline-block h-2 w-2 rounded-full" style={{ background: cut ? 'hsl(var(--us-cyan))' : 'transparent', border: '1px solid hsl(var(--us-cyan))' }} />
                    {s.name}<span className="sr-only">{cut ? ' — in the scan plane' : ' — not in the scan plane'}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-[0.72rem]" style={{ color: 'hsl(var(--us-muted))' }}>● in the current scan plane · ○ outside it. Move the probe to bring a structure into the beam.</p>
            <div className="mt-2 min-h-[3.2rem] rounded-lg border p-2.5 text-[0.82rem]" aria-live="polite" style={{ borderColor: sel ? 'hsl(var(--us-amber) / 0.6)' : 'hsl(var(--us-line))', color: 'hsl(var(--us-soft))' }}>
              {sel ? (<><strong style={{ color: 'hsl(var(--us-amber))' }}>{sel.name}{sel.role !== 'landmark' ? ` · ${sel.role}` : ''}.</strong> {sel.note}{!inPlane.includes(sel.id) && ' Not cut by the beam at this probe position.'}</>) : 'Select a chip, or click a structure in either view.'}
            </div>
          </section>
        </div>

        <section aria-label="Teaching points" className="mt-3 grid gap-3 md:grid-cols-3">
          {([['Acquisition', view.acquisition], ['What to find', view.find], ['Pitfalls', view.pitfalls]] as const).map(([title, items]) => (
            <div key={title} className="uslab-panel p-3 sm:p-4">
              <h2 className="uslab-kick mb-1.5" style={{ fontFamily: 'inherit' }}>{title} · {view.label}</h2>
              <ul className="list-disc space-y-1 pl-4 text-[0.84rem]" style={{ color: 'hsl(var(--us-soft))' }}>{items.map((t) => <li key={t}>{t}</li>)}</ul>
            </div>
          ))}
        </section>

        <section aria-label="Limits and references" className="mt-3 grid gap-3 md:grid-cols-2">
          <div className="uslab-panel p-3 sm:p-4">
            <h2 className="uslab-kick mb-1.5" style={{ fontFamily: 'inherit' }}>Limits · {mod.label}</h2>
            <p className="mb-1.5 text-[0.84rem]" style={{ color: 'hsl(var(--us-ink))' }}>{mod.blurb}</p>
            <ul className="list-disc space-y-1 pl-4 text-[0.84rem]" style={{ color: 'hsl(var(--us-soft))' }}>{mod.limits.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
          <div className="uslab-panel p-3 sm:p-4">
            <h2 className="uslab-kick mb-1.5" style={{ fontFamily: 'inherit' }}>Clinical references</h2>
            <ul className="space-y-1 text-[0.84rem]">{REFERENCES.map((r) => <li key={r.url}><a href={r.url} target="_blank" rel="noopener noreferrer">{r.label}</a></li>)}</ul>
            <p className="mt-2 text-[0.76rem]" style={{ color: 'hsl(var(--us-muted))' }}>
              How it works: every structure is one geometric model. The 3D meshes and the scan are both computed from it and from the probe position, so a structure enters or leaves both together. Shapes, sizes and echo texture are simplified; real anatomy varies. {DISCLAIMER}
            </p>
            <p className="mt-2 text-sm"><Link to={POCUS_ATLAS_PATH}>← Back to the POCUS Atlas</Link></p>
          </div>
        </section>
      </main>
    </div>
  );
}

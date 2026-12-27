import { useMemo, useState } from 'react';
import SchematicViewer from '@/components/atlas3d/SchematicViewer';
import { Chip, ChipRow, Facts, Panel, Transport } from '@/components/atlas3d/ui';
import { CONTROLS, EXCHANGE_NOTES, VESSEL_TYPES, poiseuille, type VesselType } from '@/data/vascularAtlas/physiology';
import { exchangeScene, pumpScene, wallScene, type ExchangeParams, type PumpParams } from './scenes';

function Bar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  return (
    <div className="text-xs">
      <div className="flex justify-between"><span>{label}</span><span className="tabular-nums">{value >= 10 ? value.toFixed(0) : value.toFixed(2)}×</span></div>
      <div className="h-2 rounded bg-muted"><div className="h-2 rounded" style={{ width: `${Math.min(100, (value / max) * 100)}%`, background: color }} /></div>
    </div>
  );
}

function WallLab() {
  const [focus, setFocus] = useState<VesselType['id'] | 'all'>('all');
  const [radius, setRadius] = useState(1);
  const [expand, setExpand] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [run, setRun] = useState(0);
  const params = useMemo(() => ({ focus, radius, expand }), [focus, radius, expand]);
  const type = VESSEL_TYPES.find((t) => t.id === focus);
  const { resistance, flow } = poiseuille(radius);
  const canTone = !!type && type.media > 0;
  const choose = (id: VesselType['id'] | 'all') => { setFocus(id); setRadius(1); };

  return (
    <div className="space-y-3">
      <ChipRow label="Vessel wall"><Chip active={focus === 'all'} onClick={() => choose('all')}>Compare all six</Chip>{VESSEL_TYPES.map((t) => <Chip key={t.id} active={focus === t.id} onClick={() => choose(t.id)}>{t.name}</Chip>)}</ChipRow>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-3">
          <SchematicViewer label="Cutaway walls of elastic artery, muscular artery, arteriole, capillary, venule and vein" sceneKey={`wall-${run}`} build={wallScene} params={params} playing={playing} rate={speed} heightClass="h-[54vh] min-h-[320px] lg:h-[66vh]"
            fallback={<ul className="text-sm">{VESSEL_TYPES.map((t) => <li key={t.id}><b>{t.name}:</b> {t.intimaText} {t.mediaText} {t.adventitiaText}</li>)}</ul>} />
          <Transport playing={playing} speed={speed} onSpeed={setSpeed} playLabel="Play flow and pulse" onToggle={() => setPlaying(!playing)} onRestart={() => { setRun((r) => r + 1); setPlaying(true); }}
            status="Arteries expand in systole and recoil passively. Each vessel is drawn at its own magnification so the layers can be compared — real calibres differ about a thousandfold." />
          {type && (
            <div className="space-y-2 rounded-lg border border-border bg-card p-3">
              {canTone ? (
                <>
                  <label className="block text-sm font-semibold">Smooth-muscle tone: lumen radius {radius.toFixed(2)}× baseline
                    <input type="range" min={0.6} max={1.4} step={0.05} value={radius} onChange={(e) => setRadius(Number(e.target.value))} className="mt-1 w-full" aria-label="Lumen radius relative to baseline" aria-valuetext={`${radius.toFixed(2)} times baseline`} />
                  </label>
                  <div className="flex justify-between text-xs text-muted-foreground"><span>← Vasoconstriction</span><span>Vasodilation →</span></div>
                  <ChipRow label="Trigger"><Chip active={radius === 0.7} onClick={() => setRadius(0.7)}>Sympathetic α1</Chip><Chip active={radius === 1.3} onClick={() => setRadius(1.3)}>Metabolites / NO</Chip><Chip active={radius === 1} onClick={() => setRadius(1)}>Baseline</Chip></ChipRow>
                  <Bar label="Resistance (∝ 1/r⁴)" value={resistance} max={8} color="#f59e0b" />
                  <Bar label="Flow at the same pressure difference (∝ r⁴)" value={flow} max={4} color="#38bdf8" />
                  <p className="text-xs text-muted-foreground">Poiseuille assumptions: steady laminar flow in a long rigid tube of fixed length and fluid viscosity. Real vessel networks are in series and parallel and autoregulate, so whole-body changes are smaller than one tube suggests.</p>
                </>
              ) : <p className="text-sm">{type.name}s have no tunica media to constrict; flow through them is set upstream by arterioles and precapillary sphincters.</p>}
            </div>
          )}
        </div>
        <aside className="space-y-3">
          {type ? (
            <Panel title={type.name} key={type.id}><Facts items={[['Typical size', type.typical], ['Intima', type.intimaText], ['Media', type.mediaText], ['Adventitia', type.adventitiaText], ['Pressure', type.pressure], ['Pulsatility', type.pulsatility], ['Compliance', type.compliance], ['Role', type.role], ['Valves', type.valves ? 'In many limb veins — not in every vein' : 'None']]} /></Panel>
          ) : <Panel title="How to use"><p>Choose a vessel to label its layers, separate them and change its tone.</p></Panel>}
          {type && <Chip active={expand} onClick={() => setExpand(!expand)}>Expand the layers</Chip>}
          <Panel title="What changes calibre and return" defaultOpen={false}>
            <ul className="space-y-1">{CONTROLS.map((c) => <li key={c.group}><b>{c.group}</b> <span className="text-xs uppercase text-muted-foreground">{c.direction === 'other' ? '' : c.direction}</span>: {c.text}</li>)}</ul>
          </Panel>
        </aside>
      </div>
    </div>
  );
}

function ExchangeLab() {
  const [state, setState] = useState<ExchangeParams['state']>('normal');
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [run, setRun] = useState(0);
  const params = useMemo(() => ({ state }), [state]);
  const options: { id: ExchangeParams['state']; label: string }[] = [{ id: 'normal', label: 'Usual balance' }, { id: 'pressure', label: 'High venous / capillary pressure' }, { id: 'protein', label: 'Low plasma protein' }, { id: 'leak', label: 'Leaky endothelium' }, { id: 'lymph', label: 'Lymph blocked' }];
  return (
    <div className="space-y-3">
      <ChipRow label="Fluid balance">{options.map((o) => <Chip key={o.id} active={state === o.id} onClick={() => setState(o.id)}>{o.label}</Chip>)}</ChipRow>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-3">
          <SchematicViewer label="Capillary filtration and lymphatic return" sceneKey={`ex-${run}`} build={exchangeScene} params={params} playing={playing} rate={speed} heightClass="h-[46vh] min-h-[300px] lg:h-[58vh]" fallback={<ul>{EXCHANGE_NOTES.map((n) => <li key={n}>{n}</li>)}</ul>} />
          <Transport playing={playing} speed={speed} onSpeed={setSpeed} playLabel="Play exchange" onToggle={() => setPlaying(!playing)} onRestart={() => { setRun((r) => r + 1); setPlaying(true); }} status="Blue dots: filtered fluid. Green dots: lymph returning toward the veins. Amounts are qualitative." />
        </div>
        <Panel title="Capillary exchange, simplified"><ul className="list-disc space-y-1 pl-4">{EXCHANGE_NOTES.map((n) => <li key={n}>{n}</li>)}</ul></Panel>
      </div>
    </div>
  );
}

function PumpLab() {
  const [valves, setValves] = useState<PumpParams['valves']>('competent');
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [run, setRun] = useState(0);
  const params = useMemo(() => ({ valves }), [valves]);
  return (
    <div className="space-y-3">
      <ChipRow label="Valves"><Chip active={valves === 'competent'} onClick={() => setValves('competent')}>Competent</Chip><Chip active={valves === 'incompetent'} onClick={() => setValves('incompetent')}>Incompetent (reflux)</Chip></ChipRow>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-3">
          <SchematicViewer label="Calf muscle pump squeezing a deep vein with valves" sceneKey={`pump-${run}`} build={pumpScene} params={params} playing={playing} rate={speed} heightClass="h-[46vh] min-h-[300px] lg:h-[58vh]" fallback={<p>Muscle contraction squeezes veins; valves limit backflow.</p>} />
          <Transport playing={playing} speed={speed} onSpeed={setSpeed} playLabel="Play pump" onToggle={() => setPlaying(!playing)} onRestart={() => { setRun((r) => r + 1); setPlaying(true); }} status="Contraction pushes blood toward the heart. The muscle provides the energy; valves only limit backflow." />
        </div>
        <Panel title="Venous return"><p>The skeletal muscle pump, the respiratory pump (inspiration lowers thoracic pressure), sympathetic venoconstriction and a low right atrial pressure all favour return. Immobility removes the muscle pump and encourages stasis.</p></Panel>
      </div>
    </div>
  );
}

export default function PhysiologyView() {
  const [lab, setLab] = useState<'wall' | 'exchange' | 'pump'>('wall');
  return (
    <div className="space-y-3">
      <ChipRow label="Physiology scene"><Chip active={lab === 'wall'} onClick={() => setLab('wall')}>Vessel walls and tone</Chip><Chip active={lab === 'exchange'} onClick={() => setLab('exchange')}>Capillary exchange and lymph</Chip><Chip active={lab === 'pump'} onClick={() => setLab('pump')}>Muscle pump and valves</Chip></ChipRow>
      {lab === 'wall' ? <WallLab /> : lab === 'exchange' ? <ExchangeLab /> : <PumpLab />}
    </div>
  );
}

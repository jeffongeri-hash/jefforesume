import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Chip, ChipRow, Facts, Panel } from '@/components/atlas3d/ui';
import { SLICES } from '@/data/strokeAtlas/slices';
import { simulate } from '@/data/strokeAtlas/perfusion';
import { ASPECTS_REGIONS, aspectsScore, type Side } from '@/data/strokeAtlas/territories';
import { LINKS } from '@/data/strokeAtlas/guidelines';
import SliceCanvas, { MODALITY_NAMES, type Modality } from './SliceCanvas';

const SETS: { id: string; label: string; views: Modality[] }[] = [
  { id: 'code', label: 'Compare: CT · CTA · CTP · MRI', views: ['ncct', 'cta', 'summary', 'dwi'] },
  { id: 'ctp', label: 'CT perfusion maps', views: ['cbf', 'cbv', 'mtt', 'tmax', 'summary', 'ncct'] },
  { id: 'mri', label: 'MRI: DWI · ADC · FLAIR', views: ['dwi', 'adc', 'flair'] },
  { id: 'aspects', label: 'ASPECTS practice', views: ['aspects', 'ncct'] },
];

const EXPLAIN: Partial<Record<Modality, [string, string][]>> = {
  ncct: [['Question', 'Is there blood? Is there established early change? Hyperdense vessel? ASPECTS?'], ['Early signs', 'Loss of grey–white contrast, insular ribbon and basal ganglia first, sulcal effacement. A normal early CT does not exclude ischaemic stroke.']],
  cta: [['Question', 'Where is the occlusion, stenosis or dissection? Image from aortic arch to vertex; thick MIP views make cut-offs obvious.'], ['Collaterals', 'Single-phase CTA can under-call collaterals; multiphase shows delayed filling. CTA shows lumen, not whether tissue is alive.']],
  cbf: [['CBF', 'Blood flow, mL per 100 g per minute. Software often estimates core where relative CBF is below 30% of normal tissue.']],
  cbv: [['CBV', 'Blood volume, mL per 100 g. Preserved or raised where vessels dilate; low where tissue is failing.']],
  mtt: [['MTT', 'Mean transit time in seconds = CBV ÷ CBF × 60. Prolonged throughout the hypoperfused region.']],
  tmax: [['Tmax', 'Time to the peak of the deconvolved residue function: a delay measure, not MTT. Tmax > 6 s is the common software threshold for critically hypoperfused tissue.']],
  summary: [['Summary map', 'Pink = estimated core (rCBF < 30%); green = Tmax > 6 s outside the core. The green area is the “mismatch”: where reperfusion might still save tissue.']],
  dwi: [['DWI', 'Bright within minutes where water movement is restricted. Small and brainstem infarcts show far better than on CT, though early posterior-fossa strokes can be DWI-negative.']],
  adc: [['ADC', 'Dark confirms true restriction. Bright DWI with bright ADC is T2 shine-through.']],
  flair: [['FLAIR', 'Turns bright over hours. DWI positive but FLAIR still normal suggests an infarct a few hours old (used for unknown-onset selection). This is not the same as perfusion mismatch.']],
};

export default function ImagingView() {
  const [search] = useSearchParams();
  const [set, setSet] = useState(search.get('set') && SETS.some((s) => s.id === search.get('set')) ? (search.get('set') as string) : 'code');
  const [slice, setSlice] = useState(1);
  const [side, setSide] = useState<Side>('l');
  const [hours, setHours] = useState(3);
  const [haemorrhage, setHaemorrhage] = useState(search.get('finding') === 'haemorrhage');
  const [affected, setAffected] = useState<Set<string>>(new Set());
  const perfusion = useMemo(() => simulate('moderate', hours, null), [hours]);
  const views = SETS.find((s) => s.id === set)!.views;
  const toggle = (id: string) => setAffected((old) => { const next = new Set(old); if (next.has(id)) next.delete(id); else next.add(id); return next; });
  const level = SLICES[slice];

  return (
    <div className="space-y-3">
      <ChipRow label="Image set">{SETS.map((s) => <Chip key={s.id} active={set === s.id} onClick={() => { setSet(s.id); if (s.id === 'aspects') { setSlice(1); setHaemorrhage(false); } }}>{s.label}</Chip>)}</ChipRow>
      <ChipRow label="Finding">
        <Chip active={!haemorrhage} onClick={() => setHaemorrhage(false)}>Ischaemic (M1 occlusion)</Chip>
        <Chip active={haemorrhage} onClick={() => setHaemorrhage(true)}>Deep haemorrhage</Chip>
        <Chip active={side === 'l'} onClick={() => setSide('l')}>Left</Chip>
        <Chip active={side === 'r'} onClick={() => setSide('r')}>Right</Chip>
      </ChipRow>
      <div className="grid gap-3 rounded-lg border border-border bg-card p-3 sm:grid-cols-2">
        <label className="text-sm">Slice: <b>{level.name}</b>
          <input type="range" min={0} max={SLICES.length - 1} value={slice} onChange={(e) => setSlice(Number(e.target.value))} className="w-full" />
        </label>
        <label className="text-sm">Hours since onset: <b>{hours} h</b>
          <input type="range" min={1} max={24} value={hours} onChange={(e) => setHours(Number(e.target.value))} className="w-full" />
        </label>
      </div>
      {set === 'aspects' && (
        <Panel title={`ASPECTS ${aspectsScore(affected)} / 10`}>
          <p>Start at 10 and subtract one for each MCA region with early ischaemic change. Tap regions on the coloured image or below. It does not apply to posterior or global ischaemia.</p>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="ASPECTS regions">
            {ASPECTS_REGIONS.map((r) => <Chip key={r.id} active={affected.has(r.id)} onClick={() => { toggle(r.id); setSlice(r.level === 'ganglionic' ? 1 : 2); }} title={r.name}>{r.id} · {r.name}</Chip>)}
            <Chip onClick={() => setAffected(new Set())}>Clear</Chip>
          </div>
          <p className="text-xs text-muted-foreground">M1–M3 and the deep regions are read at the basal ganglia level; M4–M6 on the level above. Region outlines here are approximate.</p>
        </Panel>
      )}
      <div className={`grid gap-3 sm:grid-cols-2 ${views.length > 4 ? 'lg:grid-cols-3' : ''}`}>
        {views.map((m) => (
          <div key={m} className="min-w-0 space-y-1">
            <SliceCanvas modality={m} slice={slice} side={side} perfusion={perfusion} hours={hours} collateral="moderate" haemorrhage={haemorrhage}
              affected={affected} onRegion={m === 'aspects' ? toggle : undefined} />
            {!haemorrhage && EXPLAIN[m] && <Panel title={`Reading ${MODALITY_NAMES[m]}`} defaultOpen={false}><Facts items={EXPLAIN[m]!} /></Panel>}
          </div>
        ))}
      </div>
      {haemorrhage && <Panel title="Haemorrhage on these images"><p>Acute blood is bright (hyperdense) on non-contrast CT with a darker rim of oedema, classically in the putamen or thalamus with hypertension. It ends the thrombolysis pathway: move to the haemorrhage bundle. On MRI, blood-sensitive sequences (GRE/SWI) are needed; DWI/ADC appearance of blood changes with age.</p></Panel>}
      {set === 'ctp' && <ColourScale />}
      <Panel title="Mismatch is three different things" defaultOpen={false}>
        <Facts items={[
          ['Perfusion–core mismatch', 'Tmax > 6 s volume much larger than the estimated core (CT or MR perfusion).'],
          ['DWI–FLAIR mismatch', 'DWI positive, FLAIR not yet: a “tissue clock” for unknown onset. Says nothing about perfusion.'],
          ['Clinical–core mismatch', 'Severe deficit (high NIHSS) with a small imaging core, as used in the DAWN trial.'],
        ]} />
      </Panel>
      <Panel title="Real imaging examples" defaultOpen={false}>
        <p>Everything above is drawn from the reference anatomy to teach patterns. For real deidentified studies with licences and source cases, use the site’s <a className="text-primary underline" href="/ct-atlas">Head & Trunk CT Atlas</a> and the figures in the <a className="text-primary underline" href={LINKS.imagingBook} target="_blank" rel="noreferrer">NCBI Bookshelf acute stroke imaging chapter</a> and <a className="text-primary underline" href={LINKS.ctpReview} target="_blank" rel="noreferrer">CT perfusion review</a>.</p>
      </Panel>
    </div>
  );
}

function ColourScale() {
  return (
    <div className="rounded-lg border border-border bg-card p-3 text-xs">
      <div aria-hidden="true" className="h-3 rounded" style={{ background: 'linear-gradient(90deg,#000080,#00f,#0ff,#ff0,#f00,#800000)' }} />
      <div className="flex justify-between"><span>Low (CBF, CBV) · short (MTT, Tmax)</span><span>High / long</span></div>
      <p className="mt-1 text-muted-foreground">Colour scales, thresholds and post-processing differ between vendors. Read your software’s own legend.</p>
    </div>
  );
}

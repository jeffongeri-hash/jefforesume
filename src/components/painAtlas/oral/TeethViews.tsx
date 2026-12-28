import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Chip, ChipRow, Facts, Legend, Transport } from '@/components/atlas3d/ui';
import { coverage, DANGER_SIGNS, DISEASE, ORAL_BLOCKS, PULP_CHAMBER, PULP_NERVES, TEETH, TOOTH_SIZE, toothSupply, type Side, type Tooth } from '@/data/painAtlas/oral';
import { PAIN_SOURCES } from '@/data/painAtlas/sources';
import { IMG } from '../images';
import Plate, { type PlateGlow, type PlateMark, type PlatePath, type PlateRegion } from '../Plate';
import { Bullets, Card, Cite, PhaseList } from '../bits';
import { useTimeline } from '../useTimeline';

/** Positions around a horseshoe arch, viewed facing the patient (their right on the left). */
function place(t: Tooth): { x: number; y: number; r: number } {
  const angle = (((t.position - 0.5) / 8) * 92 * Math.PI) / 180;
  const sign = t.side === 'right' ? -1 : 1;
  const x = 200 + sign * Math.sin(angle) * 150;
  const depth = (1 - Math.cos(angle)) * 150;
  const y = t.arch === 'upper' ? 46 + depth : 434 - depth;
  return { x, y, r: t.position >= 6 ? 15 : t.position >= 4 ? 12.5 : 11 };
}

export function TeethView() {
  const [search, setSearch] = useSearchParams();
  const block = ORAL_BLOCKS.find((b) => b.id === search.get('block')) ?? ORAL_BLOCKS.find((b) => b.id === 'ian')!;
  const selected = TEETH.find((t) => t.key === search.get('tooth')) ?? TEETH.find((t) => t.key === 'lower-right-6')!;
  const [side, setSide] = useState<Side>('right');
  const [numbering, setNumbering] = useState<'universal' | 'fdi'>('universal');
  const supply = toothSupply(selected);
  const here = coverage(block, side, selected, selected.key);
  const set = (next: { block?: string; tooth?: string }) => setSearch({ view: 'teeth', block: next.block ?? block.id, tooth: next.tooth ?? selected.key }, { replace: true });

  return (
    <div className="space-y-4">
      <ChipRow label="Block or technique">{ORAL_BLOCKS.map((b) => <Chip key={b.id} active={b.id === block.id} onClick={() => set({ block: b.id })}>{b.label}</Chip>)}</ChipRow>
      <ChipRow label="Side of block">
        {(['right', 'left'] as Side[]).map((s) => <Chip key={s} active={side === s} onClick={() => setSide(s)}>Patient’s {s}</Chip>)}
        <Chip active={numbering === 'universal'} onClick={() => setNumbering('universal')}>Universal numbers</Chip>
        <Chip active={numbering === 'fdi'} onClick={() => setNumbering('fdi')}>FDI numbers</Chip>
      </ChipRow>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-2">
          <div className="relative mx-auto w-full max-w-[34rem] rounded-lg bg-[#10151d]" style={{ aspectRatio: '400 / 480' }}>
            <svg viewBox="0 0 400 480" className="absolute inset-0 h-full w-full" aria-hidden="true">
              <text x="12" y="240" fill="#94a3b8" fontSize="12">R</text><text x="380" y="240" fill="#94a3b8" fontSize="12">L</text>
              <text x="200" y="200" fill="#94a3b8" fontSize="12" textAnchor="middle">upper: palate inside</text>
              <text x="200" y="290" fill="#94a3b8" fontSize="12" textAnchor="middle">lower: tongue inside</text>
              <path d="M200 14 V110 M200 370 V466" stroke="#475569" strokeDasharray="4 4" />
              {TEETH.map((t) => {
                const { x, y, r } = place(t);
                const c = coverage(block, side, t, selected.key);
                const cx = 200; const cy = t.arch === 'upper' ? 172 : 308;
                const d = Math.hypot(x - cx, y - cy);
                const ux = (x - cx) / d; const uy = (y - cy) / d;
                return (
                  <g key={t.key}>
                    {c.buccal && <circle data-buccal={t.key} cx={x + ux * (r + 7)} cy={y + uy * (r + 7)} r="6" fill="#f472b6" />}
                    {c.inner && <circle data-inner={t.key} cx={x - ux * (r + 7)} cy={y - uy * (r + 7)} r="6" fill="#a78bfa" />}
                  </g>
                );
              })}
            </svg>
            {TEETH.map((t) => {
              const { x, y, r } = place(t);
              const c = coverage(block, side, t, selected.key);
              const fill = c.pulp ? '#22d3ee' : c.partialPulp ? 'repeating-linear-gradient(45deg,#22d3ee 0 3px,#f8fafc 3px 6px)' : '#f8fafc';
              return (
                <button key={t.key} type="button" onClick={() => set({ tooth: t.key })} aria-pressed={t.key === selected.key}
                  aria-label={`${t.name}, Universal ${t.universal}, FDI ${t.fdi}${c.pulp ? ', pulp covered' : c.partialPulp ? ', pulp variably covered' : ''}`}
                  data-pulp={c.pulp ? 'yes' : c.partialPulp ? 'partial' : 'no'}
                  className="absolute flex items-center justify-center rounded-full text-[9px] font-bold text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white sm:text-[11px]"
                  style={{ left: `${(x / 400) * 100}%`, top: `${(y / 480) * 100}%`, width: `${((r * 2) / 400) * 100}%`, aspectRatio: '1', transform: 'translate(-50%,-50%)', background: fill, boxShadow: t.key === selected.key ? '0 0 0 3px #facc15' : undefined }}>
                  {numbering === 'universal' ? t.universal : t.fdi}
                </button>
              );
            })}
          </div>
          <Legend items={[{ color: '#22d3ee', label: 'Tooth pulp covered (striped: variable)' }, { color: '#f472b6', label: 'Buccal / lip-side gum' }, { color: '#a78bfa', label: 'Palatal or lingual tissue' }]} />
          <p className="text-xs text-muted-foreground">Permanent dentition, 32 teeth. Chart of expected territory, not a guarantee; test before treating.</p>
        </div>
        <div className="min-w-0 space-y-3">
          <Card title={`${selected.name} · ${selected.universal} (FDI ${selected.fdi})`}>
            <Facts items={[['Pulp', supply.pulp], ['Buccal gum', supply.buccal], ['Inner gum', supply.inner], ['Variation', supply.note]]} />
            <p role="status" aria-label="Coverage of this tooth" className="rounded-md bg-secondary p-2 font-semibold">
              With {block.label} on the {side}: pulp {here.pulp ? 'expected' : here.partialPulp ? 'variable' : 'not covered'}; buccal gum {here.buccal ? 'covered' : 'not covered'}; inner gum {here.inner ? 'covered' : 'not covered'}.
            </p>
          </Card>
          <Card title={block.label}>
            <Facts items={[['Soft tissue', block.soft], ['Where it is placed', block.target], ['How spread changes conduction', block.spread], ['Limits and hazards', block.limit]]} />
          </Card>
        </div>
      </div>
      <Cite ids={['nysoraOral']} />
    </div>
  );
}

const PERIAPEX: [number, number][] = [[364, 1062], [642, 1068]];

export function DiseaseView() {
  const clock = useTimeline(20, [0, 0.2, 0.4, 0.6, 0.8]);
  const stage = clock.phase;
  const [labels, setLabels] = useState(true);
  const [spaces, setSpaces] = useState<'sublingual' | 'submandibular' | 'bilateral'>('submandibular');
  const regions: PlateRegion[] = [
    ...(stage >= 1 ? [{ id: 'caries', pts: [[392, 92], [450, 118], [500, 148], [478, 205], [452, 232], [420, 196], [396, 150]] as [number, number][], color: '#3f2a12', opacity: 0.88 }] : []),
    ...(stage >= 3 ? [{ id: 'necrosis', pts: PULP_CHAMBER, color: '#3f3f46', opacity: 0.8 }] : []),
  ];
  const glows: PlateGlow[] = [
    ...(stage === 1 ? [{ id: 'mild', at: [420, 300] as [number, number], r: 100, color: '#ef4444', opacity: 0.8 }] : []),
    ...(stage === 2 ? [{ id: 'severe', at: [512, 340] as [number, number], r: 220, color: '#ef4444' }] : []),
    ...(stage >= 3 ? PERIAPEX.map((at, i) => ({ id: `apex${i}`, at, r: 95, color: '#7c2d12' })) : []),
    ...(stage >= 4 ? [{ id: 'pus', at: [792, 1010] as [number, number], r: 105, color: '#eab308' }] : []),
  ];
  const paths: PlatePath[] = [
    ...PULP_NERVES.map((pts, i) => ({ id: `n${i}`, pts, color: stage >= 3 ? '#71717a' : '#fde047', width: 6, pulses: stage === 0 ? 1 : stage === 2 ? 5 : stage >= 3 ? 0 : 2, rate: stage === 2 ? 0.5 : 0.25 })),
    ...(stage >= 4 ? [{ id: 'tract', pts: [[642, 1068], [715, 1040], [790, 1010], [870, 935], [925, 840]] as [number, number][], color: '#eab308', width: 16, pulses: 3, rate: 0.2 }] : []),
  ];
  const marks: PlateMark[] = [
    { id: 'pulp', label: stage >= 3 ? 'Necrotic pulp' : stage === 2 ? 'Pressurised pulp' : 'Pulp', at: [515, 352], side: 'right', tone: 'vessel' },
    ...(stage >= 1 ? [{ id: 'decay', label: 'Decay', at: [432, 140], side: 'left', tone: 'caution' } as PlateMark] : [{ id: 'enamel', label: 'Enamel, then dentin', at: [300, 105], side: 'right' } as PlateMark]),
    ...(stage >= 3 ? [{ id: 'apex', label: 'Periapical inflammation', at: [364, 1062], side: 'right', tone: 'caution' } as PlateMark] : []),
    ...(stage >= 4 ? [{ id: 'abscess', label: 'Pus tracking through bone', at: [870, 935], side: 'left', tone: 'target' } as PlateMark] : []),
  ];
  return (
    <div className="space-y-4">
      <Transport playing={clock.playing} onToggle={clock.toggle} onRestart={clock.restart} onPrev={clock.prev} onNext={clock.next} speed={clock.speed} onSpeed={clock.setSpeed} progress={clock.t} onScrub={clock.scrub} status={`Stage ${stage + 1} of 5: ${DISEASE[stage].title}`} />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-2">
          <ChipRow label="Display"><Chip active={labels} onClick={() => setLabels(!labels)}>Labels</Chip></ChipRow>
          <Plate testId="oral-tooth-plate" maxVh={72} image={{ src: IMG.toothSection, w: TOOTH_SIZE[0], h: TOOTH_SIZE[1], alt: 'Cutaway illustration of a lower molar in bone showing enamel, dentin, pulp chamber, root canals, ligament and the nerve and vessels below.' }}
            regions={regions} glows={glows} paths={paths} marks={marks} labels={labels} clock={clock.clock}
            caption="A drawn progression over one tooth, not a radiograph. Real disease does not follow a fixed schedule and may be painless." />
        </div>
        <div className="min-w-0 space-y-3">
          <PhaseList phases={DISEASE} current={stage} onSelect={clock.go} />
          <Card title={DISEASE[stage].title}><Facts items={[['Pain pattern', DISEASE[stage].pain], ['What treats it', DISEASE[stage].care]]} /></Card>
          <Card title="Why anesthesia often fails in an inflamed tooth" tone="warn">
            <p>Local anesthetics are weak bases. In acidic inflamed tissue more of the drug stays charged and cannot cross the nerve membrane; inflamed nerves are also more excitable and blood flow carries drug away. A block placed at a distance, in healthy tissue nearer the trunk, is often chosen, and pulpal anesthesia can still be incomplete.</p>
          </Card>
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-2">
          <h2 className="font-serif text-2xl">Deep-space spread</h2>
          <ChipRow label="Space">{([['sublingual', 'Sublingual'], ['submandibular', 'Submandibular'], ['bilateral', 'Both sides (Ludwig pattern)']] as const).map(([id, label]) => <Chip key={id} active={spaces === id} onClick={() => setSpaces(id)}>{label}</Chip>)}</ChipRow>
          <DeepSpaces space={spaces} />
          <p className="text-xs text-muted-foreground">Schematic coronal section at the lower molars, not to scale. Roots ending above the mylohyoid tend to drain to the sublingual space; second and third molar roots often reach below it into the submandibular space.</p>
        </div>
        <Card title="Airway and sepsis danger signs: stop and escalate" tone="danger">
          <Bullets items={DANGER_SIGNS} />
          <p>These need emergency airway assessment, imaging and urgent OMFS care. Do not lay the patient flat to examine, do not inject through infected tissue, and do not let a numb mouth or an antibiotic prescription stand in for drainage and source control.</p>
          <p><a href={PAIN_SOURCES.adaToothache.url} target="_blank" rel="noreferrer" className="font-semibold text-sky-700 underline dark:text-sky-300">ADA nonopioid toothache guidance</a></p>
        </Card>
      </div>
      <Cite ids={['adaToothache', 'adaPulpitis', 'nysoraOral']} />
    </div>
  );
}

function DeepSpaces({ space }: { space: 'sublingual' | 'submandibular' | 'bilateral' }) {
  const both = space === 'bilateral';
  const t = { fill: '#e2e8f0', fontSize: 11 } as const;
  return (
    <svg viewBox="0 0 400 270" role="img" aria-label={`Schematic of ${both ? 'bilateral floor-of-mouth' : space} infection spread around the mylohyoid muscle.`} className="w-full rounded-lg bg-slate-950">
      <path data-tongue={both ? 'displaced' : 'normal'} d={both ? 'M110 66 C110 20 290 20 290 66 C290 100 250 108 200 108 C150 108 110 100 110 66Z' : 'M110 100 C110 50 290 50 290 100 C290 140 250 150 200 150 C150 150 110 140 110 100Z'} fill="#be6b73" />
      <text x="180" y={both ? 62 : 100} {...t}>tongue</text>
      {both && <><path d="M40 14 H360" stroke="#38bdf8" strokeWidth="6" /><text x="130" y="11" {...t}>airway above narrows</text></>}
      {[60, 340].map((x) => <g key={x}><rect x={x - 22} y="96" width="44" height="120" rx="20" fill="#e8dcc0" /><rect x={x - 12} y="62" width="24" height="42" rx="8" fill="#f8fafc" /><path d={`M${x} 96 V168`} stroke="#f8fafc" strokeWidth="9" /></g>)}
      <path d="M80 148 Q200 225 320 148" stroke="#c0645a" strokeWidth="11" fill="none" />
      <text x="168" y="200" {...t}>mylohyoid</text>
      {(space === 'sublingual' || both) && <ellipse data-space="sublingual" cx="106" cy="138" rx="30" ry="17" fill="#eab308" opacity="0.9" />}
      {(space === 'submandibular' || both) && <ellipse data-space="submandibular" cx="112" cy="207" rx="34" ry="22" fill="#eab308" opacity="0.9" />}
      {both && <><ellipse cx="294" cy="138" rx="30" ry="17" fill="#eab308" opacity="0.9" /><ellipse cx="288" cy="207" rx="34" ry="22" fill="#eab308" opacity="0.9" /></>}
      <text x="96" y="172" {...t}>sublingual above</text><text x="96" y="248" {...t}>submandibular below</text>
    </svg>
  );
}

export function OralSafetyView() {
  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2">
        <Card title="Gow-Gates: a high mandibular option">
          <p>A specialist alternative when an inferior alveolar block fails or wider coverage is needed. It aims at the condylar neck with the mouth wide open and catches the branches near the V3 trunk. Aspiration is less often positive than with the lower approach, onset is slower, and it needs supervised training.</p>
        </Card>
        <Card title="Vazirani-Akinosi: closed-mouth option">
          <p>For limited opening from trismus or a stiff jaw joint. The deposit goes into the pterygomandibular space beside the upper molars with teeth gently together. No bone is contacted, so depth is judged by landmarks alone. New trismus can mean deep-space infection: assess that before any injection.</p>
        </Card>
        <Card title="Complications" tone="warn">
          <Bullets items={[
            'Hematoma, especially with posterior superior alveolar and high approaches (pterygoid venous plexus, maxillary artery).',
            'Temporary facial weakness if solution reaches the facial nerve in the parotid; protect the eye until it recovers.',
            'Trismus, nerve paresthesia (lingual and inferior alveolar), needle breakage.',
            'Intravascular injection and local anesthetic toxicity; epinephrine effects.',
            'Self-injury of numb lip, cheek or tongue, especially in children.',
          ]} />
        </Card>
        <Card title="Habits that reduce harm">
          <Bullets items={[
            'Record what is numb and weak before injecting.',
            'Use an aspirating syringe, inject slowly in increments; a negative aspiration does not exclude a vessel.',
            'Stop and reposition for electric-shock pain: do not inject into a nerve.',
            'Count the total milligrams across every cartridge and route.',
            'Do not inject through infected tissue.',
          ]} />
        </Card>
      </div>
      <Card title="Anesthesia is temporary" tone="danger">
        <p>A successful block removes pain for a few hours. It does not treat decay, pulpitis, necrosis or an abscess. Arrange definitive dental or oral-maxillofacial care, give a nonopioid plan for when it wears off, and state what should bring the patient back.</p>
        <p><a href={PAIN_SOURCES.asraLast.url} target="_blank" rel="noreferrer" className="font-semibold text-sky-700 underline dark:text-sky-300">ASRA LAST checklist</a></p>
      </Card>
      <Cite ids={['nysoraOral', 'asraLast', 'articaineLabel']} />
    </div>
  );
}

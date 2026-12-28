import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Chip, ChipRow, Facts, Legend, Transport } from '@/components/atlas3d/ui';
import { AFFERENTS, CASES, CORD_PATHS, CORD_SIZE, DRUGS, INJURY_SIZE, MEDIATORS, medicationWarnings, NOCI_PHASES, NOCI_STARTS, ORGANS, PAIN_TYPES, PERCEPTION, PRODUCTS, ROUTES, type Perception, type ProductId, type Site } from '@/data/painAtlas/pharm';
import { IMG } from '../images';
import Plate, { type PlateGlow, type PlateMark, type PlatePath } from '../Plate';
import { Bullets, Card, Cite, PhaseList, Table } from '../bits';
import { useTimeline } from '../useTimeline';
import { BrainPathway, DrugDiagram, OrganDiagram } from './diagrams';

const INJURY_ALT = 'Cutaway illustration of skin, fat, fascia and muscle with a shallow laceration and fine nerve fibres.';
const CORD_ALT = 'Illustration of a spinal cord cross-section with dorsal root ganglion, dorsal and ventral roots and grey matter horns.';

export function NociceptionView() {
  const [labels, setLabels] = useState(true);
  const [mood, setMood] = useState<Perception>('calm');
  const clock = useTimeline(24, NOCI_STARTS);
  const phase = clock.phase;
  const gain = PERCEPTION[mood].gain;

  const injuryPaths: PlatePath[] = [
    { id: 'adelta', pts: AFFERENTS.aDelta, color: '#fde047', width: 5, pulses: phase >= 2 ? 2 : 0, rate: 0.6 },
    { id: 'cfibre', pts: AFFERENTS.cFibre, color: '#fb923c', width: 4, dashed: true, pulses: phase >= 2 ? 3 : 0, rate: 0.14 },
  ];
  const injuryMarks: PlateMark[] = phase === 0
    ? [{ id: 'wound', label: 'Laceration', at: [755, 230], tone: 'vessel' }, { id: 'end', label: 'Free nerve endings', at: [700, 430], side: 'down', tone: 'nerve' }]
    : phase === 1
      ? MEDIATORS.map((m) => ({ ...m, tone: 'caution' as const }))
      : [{ id: 'ad', label: 'Aδ: fast, sharp', at: [430, 414], side: 'up', tone: 'nerve' }, { id: 'c', label: 'C: slow, burning', at: [400, 432], side: 'down', tone: 'caution' }];
  const injuryGlows: PlateGlow[] = phase >= 1 ? [{ id: 'inflam', at: [755, 300], r: 190, color: '#ef4444', opacity: 0.75 }] : [{ id: 'hit', at: [755, 270], r: 90, color: '#f97316' }];

  const cordPaths: PlatePath[] = [
    { id: 'primary', pts: CORD_PATHS.primary, color: '#fde047', width: 7, pulses: 3, rate: 0.3, opacity: phase >= 2 ? 1 : 0.35 },
    ...(phase >= 4 ? [{ id: 'second', pts: CORD_PATHS.second, color: '#fb7185', width: 7, pulses: gain > 0.8 ? 4 : 2, rate: 0.35 }] : []),
    ...(phase >= 5 ? [{ id: 'descending', pts: CORD_PATHS.descending, color: '#4ade80', width: 7, pulses: 2, rate: 0.45 }] : []),
  ];
  const cordMarks: PlateMark[] = [
    { id: 'drg', label: 'Dorsal root ganglion', at: [340, 305], side: 'down', tone: 'nerve' },
    { id: 'horn', label: 'Dorsal horn synapse', at: [735, 300], side: 'up', tone: 'target' },
    ...(phase >= 4 ? [{ id: 'comm', label: 'Anterior white commissure', at: [912, 525], side: 'down', tone: 'vessel' } as PlateMark, { id: 'stt', label: 'Opposite spinothalamic tract', at: [1245, 690], side: 'left', tone: 'vessel' } as PlateMark] : []),
  ];

  return (
    <div className="space-y-4">
      <Transport playing={clock.playing} onToggle={clock.toggle} onRestart={clock.restart} onPrev={clock.prev} onNext={clock.next} speed={clock.speed} onSpeed={clock.setSpeed} progress={clock.t} onScrub={clock.scrub} status={`Step ${phase + 1} of 6: ${NOCI_PHASES[phase].title}`} />
      <ChipRow label="Display"><Chip active={labels} onClick={() => setLabels(!labels)}>Labels</Chip></ChipRow>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-3">
          <Plate testId="pain-injury-plate" image={{ src: IMG.skinInjury, w: INJURY_SIZE[0], h: INJURY_SIZE[1], alt: INJURY_ALT }} paths={injuryPaths} glows={injuryGlows} marks={injuryMarks} labels={labels} clock={clock.clock} />
          <Plate testId="pain-cord-plate" image={{ src: IMG.cordSection, w: CORD_SIZE[0], h: CORD_SIZE[1], alt: CORD_ALT }} paths={cordPaths} marks={cordMarks} labels={labels} clock={clock.clock}
            caption="Posterior is at the top and the injured side is on the left. Fibres may climb a segment or two before synapsing and crossing; the flat section compresses that into one plane." />
          <Legend items={[{ color: '#fde047', label: 'Aδ / primary afferent' }, { color: '#fb923c', label: 'C fibre', dashed: true }, { color: '#fb7185', label: 'Second-order, crossed' }, { color: '#4ade80', label: 'Descending control' }]} />
        </div>
        <div className="min-w-0 space-y-3">
          <PhaseList phases={NOCI_PHASES} current={phase} onSelect={clock.go} />
          <BrainPathway phase={phase} t={clock.t} gain={gain} />
        </div>
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <Card title="Pain is not a readout of tissue damage">
          <p>Intensity reflects the injury and how the nervous system processes it. Change the context; the wound stays the same.</p>
          <ChipRow label="Context">{(Object.keys(PERCEPTION) as Perception[]).map((k) => <Chip key={k} active={mood === k} onClick={() => setMood(k)}>{PERCEPTION[k].label}</Chip>)}</ChipRow>
          <p role="status">{PERCEPTION[mood].text}</p>
        </Card>
        <Card title="Which kind of pain?">
          <Facts items={PAIN_TYPES.map((p) => [p.name, p.text] as [string, string])} />
        </Card>
      </div>
      <Cite ids={['aafp']} />
    </div>
  );
}

const SITE_TEXT: Record<Site, string> = { wound: 'Injured tissue', axon: 'Nerve axon', horn: 'Dorsal horn', brain: 'Brain' };

export function DrugView() {
  const [search, setSearch] = useSearchParams();
  const drug = DRUGS.find((d) => d.id === search.get('drug')) ?? DRUGS[0];
  const clock = useTimeline(10, [0, 0.33, 0.66]);
  const on = (site: Site) => drug.sites.includes(site);
  return (
    <div className="space-y-4">
      <ChipRow label="Drug class">{DRUGS.map((d) => <Chip key={d.id} active={d.id === drug.id} onClick={() => setSearch({ view: 'drugs', drug: d.id }, { replace: true })}>{d.label}</Chip>)}</ChipRow>
      <div className="grid gap-4 lg:grid-cols-2">
        <Plate testId="pain-site-peripheral" image={{ src: IMG.skinInjury, w: INJURY_SIZE[0], h: INJURY_SIZE[1], alt: INJURY_ALT }}
          paths={[{ id: 'axon', pts: AFFERENTS.aDelta, color: on('axon') ? '#22d3ee' : '#fde047', width: 6, pulses: 3, rate: 0.4, stopAt: on('axon') ? 0.45 : undefined }]}
          glows={on('wound') ? [{ id: 'site', at: [755, 300], r: 200, color: '#22d3ee' }] : [{ id: 'inflam', at: [755, 300], r: 170, color: '#ef4444', opacity: 0.7 }]}
          marks={[...(on('wound') ? [{ id: 'w', label: 'Acts here: tissue', at: [755, 250], tone: 'target' } as PlateMark] : []), ...(on('axon') ? [{ id: 'a', label: 'Acts here: axon', at: [500, 425], side: 'down', tone: 'target' } as PlateMark] : [])]}
          clock={clock.clock} caption="Periphery. Blue marks where this class acts." />
        <Plate testId="pain-site-central" image={{ src: IMG.cordSection, w: CORD_SIZE[0], h: CORD_SIZE[1], alt: CORD_ALT }}
          paths={[{ id: 'primary', pts: CORD_PATHS.primary, color: '#fde047', width: 7, pulses: 3, rate: 0.3, stopAt: on('axon') ? 0.2 : undefined }, { id: 'second', pts: CORD_PATHS.second, color: '#fb7185', width: 7, pulses: on('horn') ? 1 : on('axon') ? 0 : 3, rate: 0.3 }]}
          glows={on('horn') ? [{ id: 'horn', at: [735, 290], r: 130, color: '#22d3ee' }] : []}
          marks={on('horn') ? [{ id: 'h', label: 'Acts here: dorsal horn', at: [735, 290], side: 'up', tone: 'target' }] : []}
          clock={clock.clock} caption="Cord. Fewer dots leaving the dorsal horn means a smaller signal going up." />
      </div>
      <p className="text-sm"><b>Sites:</b> {drug.sites.map((s) => SITE_TEXT[s]).join(' · ')}. {drug.siteText}</p>
      <Transport playing={clock.playing} onToggle={clock.toggle} onRestart={clock.restart} speed={clock.speed} onSpeed={clock.setSpeed} progress={clock.t} onScrub={clock.scrub} playLabel="Play mechanism" />
      <div className="grid gap-3 sm:grid-cols-2">
        <figure className="space-y-1"><DrugDiagram drug={drug.id} treated={false} t={clock.t} /><figcaption className="text-xs text-muted-foreground">{drug.normal}</figcaption></figure>
        <figure className="space-y-1"><DrugDiagram drug={drug.id} treated t={clock.t} /><figcaption className="text-xs text-muted-foreground">{drug.treated}</figcaption></figure>
      </div>
      <Legend items={[{ color: '#22d3ee', label: 'Drug / blocked' }, { color: '#f97316', label: 'Prostaglandin or signal' }, { color: '#facc15', label: 'Nerve / glutamate' }]} />
      <div className="grid gap-3 lg:grid-cols-2">
        <Card title={`${drug.label}: how and when`}>
          <Facts items={[['Mechanism', drug.mechanism], ['Bedside use', drug.use]]} />
        </Card>
        <Card title="Harms to check first" tone="warn"><Bullets items={drug.risks} /></Card>
      </div>
      <Cite ids={drug.sources} />
    </div>
  );
}

export function OrganView() {
  const [search, setSearch] = useSearchParams();
  const organ = ORGANS.find((o) => o.id === search.get('organ')) ?? ORGANS[0];
  const clock = useTimeline(9, [0, 0.33, 0.66]);
  return (
    <div className="space-y-4">
      <ChipRow label="Organ">{ORGANS.map((o) => <Chip key={o.id} active={o.id === organ.id} onClick={() => { clock.restart(); setSearch({ view: 'organs', organ: o.id }, { replace: true }); }}>{o.label}</Chip>)}</ChipRow>
      <h2 className="font-serif text-2xl">{organ.label}: {organ.drug}</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <figure className="space-y-1"><OrganDiagram organ={organ.id} affected={false} t={clock.t} /><figcaption className="text-sm">{organ.normal}</figcaption></figure>
        <figure className="space-y-1"><OrganDiagram organ={organ.id} affected t={clock.t} /><figcaption className="text-sm">{organ.affected}</figcaption></figure>
      </div>
      <Transport playing={clock.playing} onToggle={clock.toggle} onRestart={clock.restart} speed={clock.speed} onSpeed={clock.setSpeed} progress={clock.t} onScrub={clock.scrub} playLabel="Play physiology" />
      <Card title="At the bedside"><p>{organ.act}</p></Card>
      <p className="text-xs text-muted-foreground">Schematic drawings of mechanisms, not anatomy to scale, and no quantity is implied.</p>
      <Cite ids={organ.sources} />
    </div>
  );
}

export function CasesView() {
  const [search, setSearch] = useSearchParams();
  const chosen = CASES.find((c) => c.id === search.get('case')) ?? CASES[0];
  const steps: [string, string][] = [['1. Diagnose and do not miss', chosen.assess], ['2. Without drugs', chosen.nonDrug], ['3. Nonopioid and route', chosen.drugs], ['4. This patient’s risks', chosen.risks], ['5. Reassess pain and function', chosen.reassess], ['6. Escalate when', chosen.escalate]];
  return (
    <div className="space-y-4">
      <ChipRow label="Case">{CASES.map((c) => <Chip key={c.id} active={c.id === chosen.id} onClick={() => setSearch({ view: 'cases', case: c.id }, { replace: true })}>{c.label}</Chip>)}</ChipRow>
      <p className="rounded-lg border border-border bg-secondary/50 p-4 font-serif text-lg leading-relaxed">{chosen.story}</p>
      <ol className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {steps.map(([title, text]) => <li key={title} className="rounded-lg border border-border bg-card p-4 text-sm leading-relaxed"><h2 className="mb-1 font-semibold">{title}</h2><p>{text}</p></li>)}
      </ol>
      <p className="text-xs text-muted-foreground">Teaching scenarios with invented patients. They are not orders: no case replaces assessment, local protocol or a prescriber’s judgement.</p>
      <Cite ids={chosen.sources} />
    </div>
  );
}

export function CautionsView() {
  const [list, setList] = useState<ProductId[]>([]);
  const warnings = medicationWarnings(list);
  return (
    <div className="space-y-4">
      <h2 className="font-serif text-2xl">Route comparison</h2>
      <Table caption="Comparison of oral, intravenous, topical and regional analgesia" head={['Route', 'Onset (varies)', 'Duration', 'Watch for', 'Use when']} rows={ROUTES} />
      <Card title="Medication list check">
        <p>Tap what the patient is already taking.</p>
        <ChipRow label="Taking">{PRODUCTS.map((p) => <Chip key={p.id} active={list.includes(p.id)} onClick={() => setList((l) => (l.includes(p.id) ? l.filter((x) => x !== p.id) : [...l, p.id]))}>{p.label}</Chip>)}</ChipRow>
        <div role="status" aria-label="Medication check result">
          {warnings.length ? <Bullets items={warnings} /> : <p className="text-muted-foreground">{list.length ? 'No duplicate or sedative overlap in this short list. This is not a full interaction check.' : 'Nothing selected.'}</p>}
        </div>
      </Card>
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        <Card title="GI bleeding" tone="warn"><p>Prior ulcer or bleed, older age, steroids, SSRIs, high or prolonged NSAID dose. Ketorolac is contraindicated with active or prior ulcer or GI bleeding.</p></Card>
        <Card title="Kidneys and heart" tone="warn"><p>CKD, dehydration, heart failure, cirrhosis, coronary or cerebrovascular disease. NSAIDs raise thrombotic risk and can cause acute kidney injury.</p></Card>
        <Card title="Anticoagulants" tone="warn"><p>Avoid adding systemic NSAIDs where possible. Deep blocks and intramuscular injections carry bleeding risk; check timing and local rules.</p></Card>
        <Card title="Pregnancy and breastfeeding" tone="warn"><p>From about 20 weeks, NSAIDs can cause fetal kidney injury and low amniotic fluid; later, ductal closure. Discuss any opioid and every new drug with obstetric guidance.</p></Card>
        <Card title="Liver, alcohol, malnutrition" tone="warn"><p>Lower the acetaminophen ceiling. Advanced liver disease also makes NSAIDs and sedatives hazardous.</p></Card>
        <Card title="Opioid safety" tone="danger"><p>Screen for sleep apnoea, sedatives and prior overdose or use disorder; check the PDMP; choose immediate-release at the lowest effective dose for no longer than the severe pain is expected; offer naloxone when risk is raised.</p></Card>
      </div>
      <Card title="No single rule fits everyone">
        <p>The 2021 AAFP review advises no more than three days of opioids for acute pain. The 2022 CDC guideline does not set a fixed number: it asks for no greater quantity than the expected duration of severe pain, and warns against applying it as a rigid limit. Follow your state law and institutional policy, and do not abruptly stop long-term opioid therapy.</p>
      </Card>
      <Cite ids={['aafp', 'cdcRec', 'cdcNonopioid', 'fdaNsaidPregnancy', 'ketorolacLabel', 'acetaminophenLabel']} />
    </div>
  );
}

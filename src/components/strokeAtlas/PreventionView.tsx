import { useState } from 'react';
import { Chip, ChipRow, Panel } from '@/components/atlas3d/ui';
import { HAEMORRHAGE_CARDS, PREVENTION_CARDS, STATIN_STEPS, TIA_CARDS } from '@/data/strokeAtlas/guidelines';
import SliceCanvas from './SliceCanvas';
import { GuidelineCard } from './common';

const NO_PERFUSION = { core: 0, hypoperfused: 0, infarct: 0, reperfused: false };

export default function PreventionView() {
  const [step, setStep] = useState(0);
  return (
    <div className="space-y-4">
      <section className="space-y-2">
        <h2 className="font-serif text-xl">Haemorrhagic stroke</h2>
        <div className="grid gap-3 lg:grid-cols-[320px_minmax(0,1fr)]">
          <SliceCanvas modality="ncct" slice={1} side="l" perfusion={NO_PERFUSION} hours={2} collateral="moderate" haemorrhage />
          <div className="space-y-3">{HAEMORRHAGE_CARDS.map((c, i) => <GuidelineCard key={c.title} card={c} defaultOpen={i === 0} />)}</div>
        </div>
      </section>
      <section className="space-y-2">
        <h2 className="font-serif text-xl">Transient ischaemic attack</h2>
        {TIA_CARDS.map((c) => <GuidelineCard key={c.title} card={c} defaultOpen />)}
      </section>
      <section className="space-y-2">
        <h2 className="font-serif text-xl">Secondary prevention</h2>
        <div className="grid gap-3 lg:grid-cols-3">{PREVENTION_CARDS.map((c) => <GuidelineCard key={c.title} card={c} defaultOpen />)}</div>
        <Panel title="How a statin lowers LDL">
          <ChipRow label="Step">{STATIN_STEPS.map((s, i) => <Chip key={s} active={step === i} onClick={() => setStep(i)}>{i + 1}</Chip>)}</ChipRow>
          <ol className="grid gap-2 sm:grid-cols-5">{STATIN_STEPS.map((s, i) => <li key={s} aria-current={step === i ? 'step' : undefined} className={`rounded-md border p-2 transition-colors ${i === step ? 'border-primary bg-primary/10 font-semibold' : i < step ? 'border-primary/50' : 'border-border text-muted-foreground'}`}>{s}{i < 4 && <span aria-hidden="true"> →</span>}</li>)}</ol>
          <Chip onClick={() => setStep((step + 1) % STATIN_STEPS.length)}>Next step</Chip>
        </Panel>
      </section>
    </div>
  );
}

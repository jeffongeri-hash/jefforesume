import { useState } from 'react';
import { Chip, ChipRow, Transport } from '@/components/atlas3d/ui';
import { AGENTS, cumulativeMg, LAST_PHASES, LAST_STARTS, mgPerMl, milligrams, SAFETY_FLOW, SIZE } from '@/data/painAtlas/face';
import { PAIN_SOURCES } from '@/data/painAtlas/sources';
import { IMG } from '../images';
import Plate, { type PlateMark } from '../Plate';
import { Bullets, Card, Cite, PhaseList, Table } from '../bits';
import { useTimeline } from '../useTimeline';

export function AgentsView() {
  const [percent, setPercent] = useState(1);
  const [ml, setMl] = useState(2);
  const example = [{ percent: 1, ml: 2 }, { percent: 2, ml: 1 }];
  return (
    <div className="space-y-3">
      <h2 className="font-serif text-2xl">Labelled onset and duration</h2>
      <Table caption="Local anesthetic onset and duration from dental product labels" head={['Agent (dental labelling)', 'Onset', 'Duration', 'Label']}
        rows={AGENTS.map((a) => [a.agent, a.onset, a.duration, <a key="s" href={PAIN_SOURCES[a.source].url} target="_blank" rel="noreferrer" className="text-sky-700 underline dark:text-sky-300">Open label</a>])} />
      <p className="text-sm text-muted-foreground">These figures were measured in dental use. Facial skin blocks, different volumes, inflamed tissue and epinephrine change them. The general lidocaine injection label gives no single figure: onset and duration rise with the total dose used.</p>
      <div className="grid gap-3 lg:grid-cols-2">
        <Card title="Percent to milligrams">
          <p>A 1% solution holds 1 g in 100 mL, so <b>percent × 10 = mg/mL</b>. Then <b>mg/mL × mL = mg</b>. The numbers below are demonstrations, not doses to give.</p>
          <ChipRow label="Demonstration concentration">{[0.5, 1, 2].map((v) => <Chip key={v} active={percent === v} onClick={() => setPercent(v)}>{v}%</Chip>)}</ChipRow>
          <ChipRow label="Demonstration volume">{[1, 2, 3].map((v) => <Chip key={v} active={ml === v} onClick={() => setMl(v)}>{v} mL</Chip>)}</ChipRow>
          <p className="rounded-md bg-secondary p-3 text-base font-semibold" role="status" aria-label="Calculation">{percent}% × 10 = {mgPerMl(percent)} mg/mL; {mgPerMl(percent)} mg/mL × {ml} mL = {milligrams(percent, ml)} mg</p>
        </Card>
        <Card title="Add every source" tone="warn">
          <p>Example: {example.map((d) => `${d.ml} mL of ${d.percent}% (${milligrams(d.percent, d.ml)} mg)`).join(' plus ')} is <b>{cumulativeMg(example)} mg</b> in total.</p>
          <p>Include infiltration by anyone, topical gels and patches, and earlier blocks. Mixed agents have additive toxicity.</p>
          <p><b>The total is not the safe maximum.</b> The limit depends on the agent, formulation, epinephrine, body size, age, pregnancy, liver and heart function and the injection site. Check the current label and your pharmacy before drawing up.</p>
        </Card>
      </div>
      <Cite ids={['lidoLabel', 'articaineLabel', 'mepivacaineLabel', 'bupivacaineLabel', 'xylocaineLabel']} />
    </div>
  );
}

const COMPLICATIONS: (PlateMark & { detail: string })[] = [
  { id: 'globe', label: 'Globe injury', at: [357, 640], side: 'left', tone: 'caution', detail: 'A needle aimed into the orbit, or passed up the infraorbital canal, can injure the eye. Pain, vision change or proptosis after a block is an emergency.' },
  { id: 'hematoma', label: 'Hematoma', at: [640, 830], side: 'right', tone: 'vessel', detail: 'Vessels run with each nerve. Press firmly after injection. An expanding orbital or floor-of-mouth collection needs urgent help.' },
  { id: 'nerve', label: 'Nerve injury', at: [622, 1083], side: 'right', tone: 'nerve', detail: 'Intraneural or intraforaminal injection can leave lasting numbness or pain. Stop if the patient reports shooting pain.' },
  { id: 'vascular', label: 'Intravascular injection', at: [334, 1000], side: 'left', tone: 'vessel', detail: 'Arteries of the face and scalp can carry local anesthetic straight to the brain; small volumes may cause a seizure.' },
];

export function SafetyView() {
  const [hazard, setHazard] = useState('globe');
  const clock = useTimeline(16, LAST_STARTS);
  const [w, h] = SIZE.front;
  const chosen = COMPLICATIONS.find((c) => c.id === hazard) ?? COMPLICATIONS[0];
  return (
    <div className="space-y-4">
      <section aria-labelledby="flow-heading">
        <h2 id="flow-heading" className="mb-2 font-serif text-2xl">Before, during and after</h2>
        <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {SAFETY_FLOW.map((s, i) => (
            <li key={s.title} className="rounded-lg border border-border bg-card p-3 text-sm leading-relaxed">
              <p className="font-semibold"><span className="mr-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[11px] text-primary-foreground">{i + 1}</span>{s.title}</p>
              <p className="mt-1 text-muted-foreground">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-2">
          <h2 className="font-serif text-2xl">Where harm happens</h2>
          <Plate testId="face-complication-plate" maxVh={66} image={{ src: IMG.frontSkin, w, h, alt: 'Front of an adult face with the sites of globe injury, hematoma, nerve injury and intravascular injection marked.' }}
            over={{ src: IMG.frontSkull, opacity: 0.4 }}
            marks={COMPLICATIONS.map((c) => ({ ...c, active: c.id === hazard, onSelect: () => setHazard(c.id) }))}
            glows={[{ id: 'hz', at: chosen.at, r: 90, color: '#fb923c' }]} />
          <p className="rounded-lg border border-amber-500/60 bg-card p-3 text-sm" role="status"><b>{chosen.label}.</b> {chosen.detail}</p>
        </div>
        <div className="min-w-0 space-y-2">
          <h2 className="font-serif text-2xl">Recognise and escalate LAST</h2>
          <svg viewBox="0 0 320 110" className="w-full rounded-lg bg-slate-950" role="img" aria-label="Conceptual rising severity of local anesthetic systemic toxicity; no values or times.">
            <path d="M10 98 C 80 96, 110 72, 160 62 S 240 26, 310 14" fill="none" stroke="#f97316" strokeWidth="3" />
            <circle data-testid="last-marker" cx={10 + clock.t * 300} cy={98 - clock.t * 84} r="7" fill="#fff" />
            <text x="10" y="16" fill="#e2e8f0" fontSize="10">Concept only: order and speed vary; no numbers implied</text>
          </svg>
          <Transport playing={clock.playing} onToggle={clock.toggle} onRestart={clock.restart} onPrev={clock.prev} onNext={clock.next} speed={clock.speed} onSpeed={clock.setSpeed} progress={clock.t} onScrub={clock.scrub} status={LAST_PHASES[clock.phase].title} />
          <PhaseList phases={LAST_PHASES} current={clock.phase} onSelect={clock.go} />
        </div>
      </div>
      <Card title="Use the official checklist" tone="danger">
        <p>Keep the current ASRA LAST checklist and lipid emulsion where local anesthetic is given. It holds the lipid doses by weight and the full sequence; this page is a summary.</p>
        <p><a href={PAIN_SOURCES.asraLast.url} target="_blank" rel="noreferrer" className="font-semibold text-sky-700 underline dark:text-sky-300">Open the ASRA LAST checklist</a></p>
      </Card>
      <Card title="Contraindications in brief">
        <Bullets items={['Refusal or inability to consent when consent is possible.', 'Infection at the injection site.', 'True allergy to the agent or an excipient.', 'Relevant bleeding risk, especially for deep blocks.', 'Distorted anatomy from trauma, swelling, tumour or prior surgery that makes landmarks unreliable.']} />
      </Card>
      <Cite ids={['asraLast', 'nysoraFace']} />
    </div>
  );
}

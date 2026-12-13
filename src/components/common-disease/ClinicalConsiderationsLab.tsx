import { useState } from 'react';
import { Button } from '@/components/ui/button';
import type { ClinicalConsideration } from '@/data/commonDisease/clinicalConsiderations';

export type LinkedTarget = { id: string; name: string; target: string; text: string; caution: string };

function Evidence({ sources }: { sources: ClinicalConsideration['sources'] }) {
  return <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">{sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer" className="underline underline-offset-4">{source.name} ↗</a></li>)}</ul>;
}

export function ClinicalScenarioPanel({ profile, compact = false }: { profile: ClinicalConsideration; compact?: boolean }) {
  const [choice, setChoice] = useState<'reasonable' | 'lessAppropriate' | null>(null);
  return <section aria-label={`Clinical scenario decision teaching: ${profile.id}`} className="rounded-lg border border-border p-4">
    <p className="text-xs font-semibold uppercase text-muted-foreground">Clinical scenario · reasoning, not patient decision support</p>
    <h4 className="mt-1 font-journal text-xl">Which teaching response best fits the stated physiology?</h4>
    <p className="mt-2 text-sm leading-relaxed">{profile.scenario.prompt}</p>
    <div className="mt-3 grid gap-2 md:grid-cols-2">
      <Button variant={choice === 'reasonable' ? 'secondary' : 'outline'} aria-pressed={choice === 'reasonable'} className="h-auto min-h-14 whitespace-normal text-left" onClick={() => setChoice('reasonable')}>{profile.scenario.reasonable}</Button>
      <Button variant={choice === 'lessAppropriate' ? 'secondary' : 'outline'} aria-pressed={choice === 'lessAppropriate'} className="h-auto min-h-14 whitespace-normal text-left" onClick={() => setChoice('lessAppropriate')}>{profile.scenario.lessAppropriate}</Button>
    </div>
    <div aria-live="polite">{choice && <div className={'mt-3 rounded border p-3 text-sm leading-relaxed ' + (choice === 'reasonable' ? 'border-primary' : 'border-destructive/60')}><strong>{choice === 'reasonable' ? 'Physiologically reasonable direction. ' : 'This shortcut misses an important distinction. '}</strong>{profile.scenario.rationale}</div>}</div>
    {!compact && <p className="mt-3 text-xs text-muted-foreground">The choices are intentionally simplified for education. Real care requires examination, complete history, local guidance and individualized clinical judgment.</p>}
  </section>;
}

export default function ClinicalConsiderationsLab({ profile, targets = [], selectedTarget, onTarget }: { profile: ClinicalConsideration; targets?: LinkedTarget[]; selectedTarget?: string; onTarget?: (id: string) => void }) {
  const active = targets.find(target => target.id === selectedTarget) ?? targets[0];
  const sections: [string, string][] = [
    ['First-line and alternatives', `${profile.firstLine} Alternatives and escalation: ${profile.alternatives}`],
    ['Pharmacology and affected structures', profile.pharmacology],
    ['Initiate · continue · hold · avoid · escalate', profile.decisions],
    ['Contraindications · interactions · adverse effects', profile.safety],
    ['Renal · hepatic · pregnancy · pediatric · older adult', profile.populations],
    ['Monitoring and follow-up', profile.monitoring],
    ['Acute versus stable management', profile.acuteStable],
    ['Procedure and referral indications', profile.procedures],
    ['Differential and diagnostic pitfalls', profile.pitfalls],
  ];
  return <section aria-label={`Clinical considerations and intervention lab: ${profile.id}`} className="space-y-5 rounded-xl border border-border bg-card p-4 md:p-6">
    <div><p className="text-xs font-semibold uppercase text-muted-foreground">Clinical considerations · Intervention Lab · reviewed {profile.reviewed}</p><h3 className="mt-1 font-journal text-2xl">From mechanism to longitudinal and acute care</h3><p className="mt-2 text-sm text-muted-foreground">Source-informed teaching only. No doses, numeric response promises or individualized prescriptions.</p></div>
    <div className="grid gap-3 md:grid-cols-3">{profile.goals.map(goal => <div key={goal.kind} className="rounded-lg border border-border p-4"><p className="text-xs font-semibold uppercase text-primary">{goal.kind}</p><p className="mt-2 text-sm leading-relaxed">{goal.text}</p></div>)}</div>
    {targets.length > 0 && <section aria-label="Anatomy-linked intervention targets"><h4 className="font-journal text-xl">Select an intervention to highlight its target</h4><div className="mt-3 flex flex-wrap gap-2">{targets.map(target => <Button key={target.id} variant={active?.id === target.id ? 'secondary' : 'outline'} aria-pressed={active?.id === target.id} className="h-auto min-h-11 whitespace-normal" onClick={() => onTarget?.(target.id)}>{target.name}</Button>)}</div>{active && <div className="mt-4 grid gap-3 lg:grid-cols-2"><div className="rounded-lg border border-primary p-4"><h5 className="font-semibold">{active.target}</h5><p className="mt-2 text-sm leading-relaxed">{active.text}</p></div><div className="rounded-lg border border-border p-4"><h5 className="font-semibold">Target-specific cautions</h5><p className="mt-2 text-sm leading-relaxed">{active.caution}</p></div></div>}</section>}
    <div className="grid gap-3 md:grid-cols-2">{sections.map(([title, body], index) => <details key={title} open={index < 2} className="rounded-lg border border-border p-4"><summary className="min-h-8 cursor-pointer text-sm font-semibold">{title}</summary><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p></details>)}</div>
    <ClinicalScenarioPanel profile={profile} />
    <footer><h4 className="text-sm font-semibold">Evidence and further review</h4><Evidence sources={profile.sources} /></footer>
  </section>;
}

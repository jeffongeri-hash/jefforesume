import { useState } from 'react';
import { Button } from '@/components/ui/button';
import ClinicalConsiderationsLab from './ClinicalConsiderationsLab';
import { clinicalConsiderationFor } from '@/data/commonDisease/clinicalConsiderations';

const content = {
  'major-depressive-disorder': {
    title: 'Major depressive disorder: formulation without a fictional brain lesion',
    reason: 'No single visible structural lesion, neurotransmitter deficiency or scan establishes major depressive disorder. An anatomic animation would falsely localize a heterogeneous clinical syndrome, so this lesson deliberately retains formulation-based education instead.',
    domains: [
      { id: 'person', label: 'Person and context', text: 'Assess mood/anhedonia, associated symptoms, duration, function, trauma/stressors, sleep, substance/medication contributors, medical conditions, strengths and the patient’s own priorities.' },
      { id: 'safety', label: 'Safety and differential', text: 'Ask directly about suicidal thoughts, intent, plan and access to means; assess psychosis and self-care. Screen for prior mania/hypomania before antidepressant treatment and consider medical/substance mimics.' },
      { id: 'care', label: 'Care and pharmacology', text: 'Psychotherapy, behavioral activation, social support and antidepressants can be combined by severity and preference. Medicines have diverse receptor/network effects and delayed adaptive effects; response does not prove a simple chemical imbalance.' },
    ],
    source: ['NICE NG222 — depression in adults: treatment and management', 'https://www.nice.org.uk/guidance/ng222'],
  },
  'generalized-anxiety-disorder': {
    title: 'Generalized anxiety disorder: circuits and care without oversimplification',
    reason: 'GAD is not a discrete visible brain defect or a single excess of one chemical. Threat appraisal, learning, autonomic arousal, sleep, environment and behavior interact; this lesson therefore avoids a misleading structural animation.',
    domains: [
      { id: 'person', label: 'Person and context', text: 'Assess excessive difficult-to-control worry across domains, duration and impairment, plus restlessness, sleep, concentration and muscle tension. Explore stressors, strengths, culture and functional goals.' },
      { id: 'safety', label: 'Safety and differential', text: 'Assess suicidal risk and severe agitation. Consider substances, caffeine, medication effects, thyroid/cardiopulmonary disease and other psychiatric conditions rather than assuming every arousal symptom is GAD.' },
      { id: 'care', label: 'Care and pharmacology', text: 'CBT targets appraisal, avoidance and coping; SSRIs/SNRIs modulate distributed networks over time. Routine long-term benzodiazepine use is generally avoided because of dependence, cognition, falls and other risks.' },
    ],
    source: ['NICE CG113 — generalized anxiety disorder and panic disorder', 'https://www.nice.org.uk/guidance/cg113'],
  },
};

export default function BehavioralHealthLesson({ lessonId }: { lessonId: keyof typeof content }) {
  const lesson = content[lessonId], [domain, setDomain] = useState(lesson.domains[0].id);
  const selected = lesson.domains.find(item => item.id === domain) ?? lesson.domains[0];
  return <><section aria-label={`${lesson.title} conceptual lesson`} className="space-y-5 rounded-xl border border-border bg-card p-4 md:p-6">
    <div><p className="text-xs uppercase text-muted-foreground">Conceptual formulation · intentionally no anatomic animation</p><h3 className="mt-1 font-journal text-2xl">{lesson.title}</h3><p className="mt-2 max-w-4xl text-sm leading-relaxed text-muted-foreground">{lesson.reason}</p></div>
    <div role="group" aria-label="Formulation domains" className="flex flex-wrap gap-2">{lesson.domains.map(item => <Button key={item.id} variant={domain === item.id ? 'secondary' : 'outline'} aria-pressed={domain === item.id} onClick={() => setDomain(item.id)}>{item.label}</Button>)}</div>
    <div aria-live="polite" className="border-l-2 border-primary pl-4"><h4 className="font-journal text-xl">{selected.label}</h4><p className="mt-2 text-sm leading-relaxed">{selected.text}</p></div>
    <section className="rounded-lg border border-red-500/60 p-4"><h4 className="font-semibold">Urgent safety</h4><p className="mt-2 text-sm">Suicidal intent, psychosis, inability to maintain basic care or severe agitation requires urgent professional assessment. This educational page does not provide crisis triage.</p></section>
    <p className="text-sm"><a href={lesson.source[1]} target="_blank" rel="noreferrer" className="underline underline-offset-4">{lesson.source[0]} ↗</a></p>
  </section><ClinicalConsiderationsLab profile={clinicalConsiderationFor(lessonId)}/></>;
}

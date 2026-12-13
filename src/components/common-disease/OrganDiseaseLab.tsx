import { useState } from 'react';
import { Button } from '@/components/ui/button';
import MetabolicVascularScene from './MetabolicVascularScene';
import RenalPelvicScene from './RenalPelvicScene';
import AnatomyLessonControls from './AnatomyLessonControls';
import { useAnatomyPlayback } from './useAnatomyPlayback';
import ClinicalConsiderationsLab from './ClinicalConsiderationsLab';
import { clinicalConsiderationFor } from '@/data/commonDisease/clinicalConsiderations';
import { ORGAN_LESSONS, organPhaseIndex, type OrganKind } from '@/data/commonDisease/organLessons';

export default function OrganDiseaseLab({ kind, initialVariant, lessonId = kind }: { kind: OrganKind; initialVariant?: string; lessonId?: string }) {
  const lesson = ORGAN_LESSONS[kind], playback = useAnatomyPlayback(8);
  const [variant, setVariant] = useState(initialVariant ?? lesson.variants[0].id);
  const [showLabels, setShowLabels] = useState(true), [compare, setCompare] = useState(false), [selected, setSelected] = useState<string | null>(null);
  const [medication, setMedication] = useState(lesson.medications[0].id);
  const index = organPhaseIndex(playback.time), phase = lesson.phases[index], med = lesson.medications.find(item => item.id === medication) ?? lesson.medications[0];
  const chooseMed = (id: string) => { const next = lesson.medications.find(item => item.id === id); setMedication(id); if (next) setSelected(next.structure); };
  const scene = (normal = false) => kind === 'ckd' || kind === 'bph' || kind === 'pop' ? <RenalPelvicScene kind={kind} time={playback.time} variant={variant} normal={normal} showLabels={showLabels} selected={selected} onSelect={setSelected} target={normal ? undefined : med.structure} /> : <MetabolicVascularScene kind={kind} time={playback.time} variant={variant} normal={normal} showLabels={showLabels} selected={selected} onSelect={setSelected} target={normal ? undefined : med.structure} />;
  return <section aria-label={`${lesson.title} anatomy laboratory`} className="space-y-5 rounded-xl border border-border bg-card p-4 md:p-6">
    <div><p className="text-xs uppercase text-muted-foreground">Anatomy-first common-disease lesson</p><h3 className="mt-1 font-journal text-2xl">{lesson.title}</h3><p className="mt-2 max-w-4xl text-sm leading-relaxed text-muted-foreground">{lesson.intro} All drawings are original code-native conceptual anatomy, not diagnostic imaging, pathology or a validated clinical simulation.</p></div>
    <div role="group" aria-label="Disease phenotype" className="flex flex-wrap gap-2">{lesson.variants.map(item => <Button key={item.id} variant={variant === item.id ? 'secondary' : 'outline'} aria-pressed={variant === item.id} title={item.hint} onClick={() => { setVariant(item.id); playback.reset(); }}>{item.label}</Button>)}</div><p className="text-xs text-muted-foreground">{lesson.variants.find(item => item.id === variant)?.hint}</p>
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(290px,0.6fr)]"><div className={compare ? 'grid gap-3 md:grid-cols-2' : ''}>{compare && <figure><figcaption className="mb-2 text-sm font-semibold">Normal reference</figcaption>{scene(true)}</figure>}<figure><figcaption className="mb-2 text-sm font-semibold">{phase.short}</figcaption>{scene()}</figure></div><aside className="space-y-4"><div aria-live="polite" className="border-l-2 border-primary pl-4"><p className="text-xs uppercase text-muted-foreground">Phase {index+1}/4</p><h4 className="mt-1 font-journal text-xl">{phase.short}</h4><p className="mt-2 text-sm leading-relaxed">{phase.text}</p></div><section className="rounded-lg border border-border p-4"><h4 className="font-semibold">Pinned anatomy</h4><p className="mt-2 text-sm text-muted-foreground">{selected ? lesson.structures[selected]?.explanation : 'Select a structure in the scene or below.'}</p><div className="mt-3 flex flex-wrap gap-1">{Object.entries(lesson.structures).map(([id,item]) => <Button key={id} size="sm" variant={selected === id ? 'secondary' : 'outline'} aria-pressed={selected === id} className="h-auto min-h-9 whitespace-normal" onClick={() => setSelected(id)}>{item.label}</Button>)}</div></section></aside></div>
    <AnatomyLessonControls phases={lesson.phases} index={index} {...playback} onToggle={playback.toggle} onReset={playback.reset} onSeek={playback.seek} onSpeed={playback.setSpeed} onReduced={playback.setReduced} showLabels={showLabels} onLabels={setShowLabels} compare={compare} onCompare={setCompare} />
    <ClinicalConsiderationsLab profile={clinicalConsiderationFor(lessonId)} targets={lesson.medications.map(item=>({id:item.id,name:item.name,target:item.target,text:item.mechanism,caution:item.caution}))} selectedTarget={medication} onTarget={chooseMed}/>
    <section><h4 className="font-journal text-lg">Interpretation limits</h4><ul className="mt-2 list-disc space-y-2 pl-5 text-sm text-muted-foreground">{lesson.limits.map(item => <li key={item}>{item}</li>)}</ul></section>
    <section><h4 className="font-journal text-lg">Sources</h4><ul className="mt-2 flex flex-wrap gap-4 text-sm">{lesson.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer" className="underline underline-offset-4">{source.name} ↗</a></li>)}</ul></section>
  </section>;
}

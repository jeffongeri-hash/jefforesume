import { useState } from 'react';
import { Button } from '@/components/ui/button';
import RespiratoryScene from '@/components/pathophysiology/RespiratoryScene';
import { phasesFor, sourcesFor, STRUCTURES, type StructureId } from '@/data/pathophysiology/respiratory';
import { RESPIRATORY_MEDS } from '@/data/commonDisease/respiratoryMedications';
import AnatomyLessonControls from './AnatomyLessonControls';
import { useAnatomyPlayback } from './useAnatomyPlayback';

export default function RespiratoryDiseaseLab({ condition, initialVariant }: { condition: 'asthma' | 'copd'; initialVariant?: string }) {
  const atlasCondition = condition === 'asthma' ? 'asthma-exacerbation' : 'copd-exacerbation';
  const playback = useAnatomyPlayback(25);
  const [variant, setVariant] = useState(initialVariant ?? (condition === 'asthma' ? 'allergen' : 'bronchitic'));
  const [showLabels, setShowLabels] = useState(true), [compare, setCompare] = useState(false);
  const [selected, setSelected] = useState<StructureId | null>(null);
  const [medication, setMedication] = useState(condition === 'asthma' ? 'ics' : 'laba');
  const phases = phasesFor(atlasCondition, variant), index = Math.min(4, Math.floor(playback.time * 5)), phase = phases[index];
  const meds = RESPIRATORY_MEDS[condition], med = meds.find(item => item.id === medication) ?? meds[0];
  const chooseMed = (id: string) => { const next = meds.find(item => item.id === id); setMedication(id); if (next) setSelected(next.structure); };
  return <section aria-label={`${condition} anatomy and medication laboratory`} className="space-y-5 rounded-xl border border-border bg-card p-4 md:p-6">
    <div><p className="text-xs uppercase text-muted-foreground">Existing emergency-atlas respiratory anatomy · reused</p><h3 className="mt-1 font-journal text-2xl">{condition === 'asthma' ? 'Asthma: bronchial muscle, mucosa and expiratory flow' : 'COPD: small airways, mucus, alveolar septa and recoil'}</h3><p className="mt-2 text-sm text-muted-foreground">Anterior bronchi and separate enlarged airway/alveolar cutaways are conceptual, not scans. Playback seconds separate overlapping physiology; they are not a clinical clock.</p></div>
    <div role="group" aria-label="Respiratory phenotype" className="flex flex-wrap gap-2">{(condition === 'asthma' ? [{ id: 'allergen', label: 'Allergen-associated example' }, { id: 'viral', label: 'Viral-associated example' }] : [{ id: 'bronchitic', label: 'Airway / secretory emphasis' }, { id: 'emphysema', label: 'Emphysema emphasis' }]).map(item => <Button key={item.id} variant={variant === item.id ? 'secondary' : 'outline'} aria-pressed={variant === item.id} onClick={() => { setVariant(item.id); playback.reset(); }}>{item.label}</Button>)}</div>
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(290px,0.6fr)]"><div className={compare ? 'grid gap-3 md:grid-cols-2' : ''}>{compare && <figure><figcaption className="mb-2 text-sm font-semibold">Normal reference</figcaption><RespiratoryScene condition={atlasCondition} variant={variant} time={0} normal compact showLabels={showLabels} selected={selected} onSelect={setSelected} /></figure>}<figure><figcaption className="mb-2 text-sm font-semibold">{phase.short}</figcaption><RespiratoryScene condition={atlasCondition} variant={variant} time={playback.time * 25} showLabels={showLabels} selected={selected} onSelect={setSelected} /></figure></div>
      <aside className="space-y-4"><div aria-live="polite" className="border-l-2 border-primary pl-4"><h4 className="font-journal text-xl">{phase.name}</h4><p className="mt-2 text-sm leading-relaxed">{phase.explanation}</p></div><section className="rounded-lg border border-border p-4"><h4 className="font-semibold">Pinned anatomy</h4><p className="mt-2 text-sm text-muted-foreground">{selected ? STRUCTURES[selected].explanation : 'Select a structure in the scene or below.'}</p><div className="mt-3 flex flex-wrap gap-1">{(['bronchi','bronchiole','muscle','mucus','alveoli'] as StructureId[]).map(id => <Button key={id} size="sm" variant={selected === id ? 'secondary' : 'outline'} onClick={() => setSelected(id)}>{STRUCTURES[id].label}</Button>)}</div></section></aside>
    </div>
    <AnatomyLessonControls phases={phases} index={index} {...playback} onToggle={playback.toggle} onReset={playback.reset} onSeek={playback.seek} onSpeed={playback.setSpeed} onReduced={playback.setReduced} showLabels={showLabels} onLabels={setShowLabels} compare={compare} onCompare={setCompare} />
    <section aria-label="Respiratory medication targets"><h4 className="font-journal text-xl">Link medicines to airway targets</h4><div className="mt-3 flex flex-wrap gap-2">{meds.map(item => <Button key={item.id} variant={medication === item.id ? 'secondary' : 'outline'} aria-pressed={medication === item.id} onClick={() => chooseMed(item.id)}>{item.name}</Button>)}</div><div className="mt-4 grid gap-3 md:grid-cols-2"><div className="rounded border border-primary p-4"><h5 className="font-semibold">{med.target}</h5><p className="mt-2 text-sm">{med.mechanism}</p></div><div className="rounded border border-border p-4"><h5 className="font-semibold">Cautions and limits</h5><p className="mt-2 text-sm">{med.caution}</p></div></div></section>
    <section><h4 className="font-journal text-lg">Sources</h4><ul className="mt-2 flex flex-wrap gap-4 text-sm">{sourcesFor(atlasCondition).map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer" className="underline">{source.name} ↗</a></li>)}</ul></section>
  </section>;
}

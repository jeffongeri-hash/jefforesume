import { useState } from 'react';
import { Button } from '@/components/ui/button';
import HeartCutaway, { type HeartStructure, type RightHeartVariant } from './HeartCutaway';
import RightPressureVolumeLoop from './RightPressureVolumeLoop';
import RightHeartSupportScene from './RightHeartSupportScene';
import AnatomyLessonControls from './AnatomyLessonControls';
import { useAnatomyPlayback } from './useAnatomyPlayback';
import ClinicalConsiderationsLab from './ClinicalConsiderationsLab';
import { clinicalConsiderationFor } from '@/data/commonDisease/clinicalConsiderations';
import { HEART_PHASES, heartPhaseAt } from '@/data/commonDisease/heartFailure';
import { RV_INTERVENTIONS, RV_SOURCES, RV_VARIANTS, rvMetrics } from '@/data/commonDisease/rightHeart';

const INFO: Record<string, { name: string; text: string }> = {
  ra: { name: 'Right atrium', text: 'Receives SVC/IVC blood. RA pressure and size vary with venous return, tricuspid regurgitation, RV compliance and intrathoracic pressure.' },
  rv: { name: 'RV crescent and free wall', text: 'The RV is crescent-shaped around the LV in short axis. Pressure load can hypertrophy the free wall; volume load can dilate it; infarction can impair regional shortening without one universal shape.' },
  la: { name: 'Left atrium', text: 'Left-sided filling pressure can transmit to pulmonary veins and increase RV afterload. Left and right failure can coexist.' },
  lv: { name: 'Left ventricle', text: 'RV pressure or volume overload can alter LV filling through the shared septum and pericardial constraint. This is ventricular interdependence, not two isolated pumps.' },
  septum: { name: 'Interventricular septum', text: 'Pressure-load and volume-load examples shift septal geometry differently through the cycle. The illustration is qualitative, not an echocardiographic measurement.' },
  tricuspid: { name: 'Tricuspid valve', text: 'RA–RV inlet valve. Annular/RV remodeling can contribute to functional tricuspid regurgitation; severity and mechanism require imaging.' },
  mitral: { name: 'Mitral valve', text: 'LA–LV inlet valve. Left-heart valve disease can contribute to post-capillary pulmonary pressure and RV load.' },
  pulmonic: { name: 'Pulmonic valve', text: 'RV outlet to the PA. It opens during RV ejection and closes during relaxation; valve disease is only one possible RV-load mechanism.' },
  aorticValve: { name: 'Aortic valve', text: 'LV outlet valve shown to preserve four-chamber relationships; it is not the RV outlet.' },
  aorta: { name: 'Aorta', text: 'Systemic arterial pressure supports organ and coronary perfusion. Vasopressor decisions require the whole shock phenotype.' },
  cavae: { name: 'SVC / IVC', text: 'Systemic venous return reaches the RA through the venae cavae. Dilated veins can accompany congestion but do not alone diagnose RV failure.' },
  pulmonaryVeins: { name: 'Pulmonary veins', text: 'Return oxygenated blood from lungs to LA. Left HF can raise pulmonary venous pressure upstream of the RV.' },
  pulmonaryArtery: { name: 'Pulmonary artery / RV afterload', text: 'PA pressure and pulmonary vascular load oppose RV ejection. RV–PA coupling describes the match between RV performance and this afterload, not pressure alone.' },
  lungs: { name: 'Pulmonary circulation', text: 'PA flow passes through the lungs before pulmonary venous return to the LA. Hypoxemia and lung disease require cause-specific management.' },
  hepatic: { name: 'Hepatic veins and liver', text: 'Hepatic veins drain to the IVC. Elevated right-sided pressure can congest the liver; liver abnormalities are not specific to RV failure.' },
  perfusion: { name: 'Systemic congestion versus low output', text: 'High venous pressure and low forward output are separate dimensions. Warm/cold and wet/dry assessment complements, rather than replaces, evaluation of cause and organ perfusion.' },
};
const IDS = Object.keys(RV_VARIANTS) as RightHeartVariant[];

export default function RightHeartFailureLab() {
  const playback = useAnatomyPlayback(4);
  const [variant, setVariant] = useState<RightHeartVariant>('pressure');
  const [showLabels, setShowLabels] = useState(true), [compare, setCompare] = useState(true), [selected, setSelected] = useState<string | null>(null);
  const [intervention, setIntervention] = useState('cause');
  const index = heartPhaseAt(playback.time), phase = HEART_PHASES[index], p = RV_VARIANTS[variant], metrics = rvMetrics(variant), normalMetrics = rvMetrics('reference');
  const interventionInfo = RV_INTERVENTIONS.find(x => x.id === intervention) ?? RV_INTERVENTIONS[0];
  const select = (id: string) => setSelected(id);
  const heart = (id: RightHeartVariant) => <HeartCutaway phenotype="normal" rightVariant={id} time={playback.time} showLabels={showLabels} selected={selected as HeartStructure | null} onSelect={select} target={id === variant ? interventionInfo.target : undefined} compact={compare} />;
  return <section aria-label="Right heart failure four-chamber and RV pressure-volume anatomy laboratory" className="space-y-5 rounded-xl border border-border bg-card p-4 md:p-6">
    <div><p className="text-xs uppercase text-muted-foreground">Anatomy-first RV lesson · ECG-derived four-chamber cutaway</p><h3 className="mt-1 font-journal text-2xl md:text-3xl">Right heart failure: RV–PA coupling, interdependence and systemic congestion</h3><p className="mt-2 max-w-4xl text-sm leading-relaxed text-muted-foreground">Scrub the same valve-synchronized cardiac cycle used in the HF lab, now with RV-specific geometry, pressures and etiologic examples. Every value is an illustrative arithmetic example—not an echo, catheter measurement, clinical threshold or prediction.</p></div>
    <div role="group" aria-label="Right heart failure mechanism" className="flex flex-wrap gap-2">{IDS.filter(x => x !== 'reference').map(id => <Button key={id} variant={variant === id ? 'secondary' : 'outline'} aria-pressed={variant === id} className="h-auto min-h-11 whitespace-normal" onClick={() => { setVariant(id); setSelected(null); playback.reset(); }}>{RV_VARIANTS[id].label}</Button>)}</div>
    <div className={compare ? 'grid gap-4 md:grid-cols-2' : 'grid gap-4 md:grid-cols-2'}>{compare && <figure><figcaption className="mb-2 text-sm font-semibold">Normal RV reference</figcaption>{heart('reference')}<RightPressureVolumeLoop variant="reference" time={playback.time} /></figure>}<figure><figcaption className="mb-2 text-sm font-semibold">{p.label}</figcaption>{heart(variant)}<RightPressureVolumeLoop variant={variant} time={playback.time} /></figure></div>
    <div className="grid gap-3 sm:grid-cols-4">{[['EDV', `${metrics.edv} mL`, normalMetrics.edv], ['ESV', `${metrics.esv} mL`, normalMetrics.esv], ['SV = EDV − ESV', `${metrics.sv} mL`, normalMetrics.sv], ['EF = SV / EDV', `${metrics.ef.toFixed(0)}%`, normalMetrics.ef]].map(([name, value, ref]) => <div key={String(name)} className="rounded-lg border border-border bg-background p-3"><p className="text-xs text-muted-foreground">{name}</p><p className="mt-1 text-xl font-semibold">{value}</p><p className="mt-1 text-xs text-muted-foreground">Reference example: {typeof ref === 'number' && name === 'EF = SV / EDV' ? ref.toFixed(0) + '%' : ref + (name === 'EF = SV / EDV' ? '' : ' mL')}</p></div>)}</div>
    <AnatomyLessonControls phases={HEART_PHASES} phaseStarts={HEART_PHASES.map(x => x.start)} index={index} {...playback} onToggle={playback.toggle} onReset={playback.reset} onSeek={playback.seek} onSpeed={playback.setSpeed} onReduced={playback.setReduced} showLabels={showLabels} onLabels={setShowLabels} compare={compare} onCompare={setCompare} compareLabel="Side-by-side normal / selected RV" />
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.65fr)]"><RightHeartSupportScene variant={variant} time={playback.time} showLabels={showLabels} selected={selected} onSelect={select} target={interventionInfo.target} /><aside className="space-y-4"><div aria-live="polite" className="border-l-2 border-primary pl-4"><p className="text-xs uppercase text-muted-foreground">Cardiac phase {index + 1}/5</p><h4 className="mt-1 font-journal text-xl">{phase.name}</h4><p className="mt-2 text-sm">{phase.mechanism}</p><p className="mt-3 text-sm font-semibold">{p.short}</p><p className="mt-2 text-sm text-muted-foreground">{p.mechanism}</p></div><section className="rounded-lg border border-border p-4"><h4 className="font-semibold">Pinned anatomy</h4><p className="mt-2 text-sm text-muted-foreground">{selected ? INFO[selected]?.text : 'Select a structure in either cutaway or below.'}</p><div className="mt-3 flex flex-wrap gap-1">{Object.entries(INFO).map(([id, item]) => <Button key={id} size="sm" variant={selected === id ? 'secondary' : 'outline'} aria-pressed={selected === id} className="h-auto min-h-9 whitespace-normal text-xs" onClick={() => select(id)}>{item.name}</Button>)}</div></section></aside></div>
    <section className="rounded-lg border border-primary/50 bg-primary/5 p-4"><h4 className="font-journal text-xl">RV–PA coupling concept</h4><p className="mt-2 text-sm">{p.coupling}</p><p className="mt-2 text-xs text-muted-foreground">Pressure-overload hypertrophy, volume-overload dilation and ischemic dysfunction are different examples; RV failure does not always mean a dilated RV.</p></section>
    <ClinicalConsiderationsLab profile={clinicalConsiderationFor('right-sided-heart-failure')} targets={RV_INTERVENTIONS.map(x => ({ id: x.id, name: x.name, target: x.id === 'cause' ? 'Cause-specific RV / pulmonary / left-heart target' : x.id === 'diuretic' ? 'Venous congestion / renal sodium-water handling' : x.id === 'fluid' ? 'Individualized RV preload responsiveness' : 'Systemic perfusion / RV contractile support', text: x.text, caution: x.caution }))} selectedTarget={intervention} onTarget={setIntervention} />
    <section><h4 className="font-journal text-lg">Authoritative sources and interpretation limits</h4><ul className="mt-2 flex flex-wrap gap-4 text-sm">{RV_SOURCES.map(s => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer" className="underline underline-offset-4">{s.name} ↗</a></li>)}</ul><p className="mt-3 text-xs text-muted-foreground">Original code-native anatomy. RV and LV loops use different scales and shapes. PV examples do not calculate contractility, coupling, pulmonary resistance, tricuspid-regurgitant severity, fluid responsiveness or outcome.</p></section>
  </section>;
}

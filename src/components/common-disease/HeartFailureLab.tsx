import { useState } from 'react';
import { Button } from '@/components/ui/button';
import AnatomyLessonControls from './AnatomyLessonControls';
import HeartCutaway, { type HeartStructure } from './HeartCutaway';
import PressureVolumeLoop from './PressureVolumeLoop';
import { useAnatomyPlayback } from './useAnatomyPlayback';
import { cardiacCycleState, heartMetrics, heartPhaseAt, HEART_PHASES, HF_CLASSIFICATIONS, HF_CLINICAL_NOTES, HF_INTERVENTIONS, HF_MEDICATIONS, HF_PHENOTYPES, HF_SOURCES, type HeartPhenotype } from '@/data/commonDisease/heartFailure';
import { pv } from '@/components/pathophysiology/sceneKit';
import { ClinicalScenarioPanel } from './ClinicalConsiderationsLab';
import { clinicalConsiderationFor } from '@/data/commonDisease/clinicalConsiderations';

const STRUCTURE_INFO: Record<HeartStructure, { name: string; text: string }> = {
  ra: { name: 'Right atrium', text: 'Receives systemic venous blood from the superior and inferior venae cavae. Right atrial pressure is related to systemic venous congestion but is not directly measured by this drawing.' },
  rv: { name: 'Right ventricle', text: 'Thin-walled anterior pump sending blood through the pulmonic valve to the pulmonary arteries. RV failure can reduce LV filling while raising systemic venous pressure.' },
  la: { name: 'Left atrium', text: 'Posterior chamber exposed in this cutaway. Receives oxygenated pulmonary venous blood; elevated LA pressure can transmit backward into the pulmonary veins.' },
  lv: { name: 'Left ventricle', text: 'Thick-walled systemic pump. EF describes ejection, not filling pressure, contractility in every loading condition, stroke volume adequacy or symptoms by itself.' },
  septum: { name: 'Interventricular septum', text: 'Shared muscular wall. Geometry and motion vary with loading and ventricular interdependence; the remodeling examples are not universal.' },
  tricuspid: { name: 'Tricuspid valve', text: 'Right atrioventricular valve. Opens for RA→RV filling and closes during ventricular systole; right-sided events differ slightly from left-sided timing in vivo.' },
  mitral: { name: 'Mitral valve', text: 'Left atrioventricular valve. Opens for LA→LV filling and closes at the start of isovolumetric contraction.' },
  pulmonic: { name: 'Pulmonic valve', text: 'RV semilunar outlet valve. Opens for ejection into the pulmonary artery and closes at the start of RV relaxation.' },
  aorticValve: { name: 'Aortic valve', text: 'LV semilunar outlet valve. Opens when LV pressure exceeds aortic pressure and closes as ejection ends.' },
  aorta: { name: 'Aorta', text: 'Receives LV stroke volume and distributes systemic arterial flow. Pressure depends on more than contractility alone.' },
  cavae: { name: 'Superior and inferior venae cavae', text: 'Return systemic venous blood to the right atrium. Elevated right-sided filling pressure can be associated with systemic venous congestion.' },
  pulmonaryVeins: { name: 'Pulmonary veins', text: 'Return oxygenated blood from the lungs to the left atrium—not to the right atrium. Elevated left-sided filling pressure can transmit into this circuit.' },
  pulmonaryArtery: { name: 'Pulmonary trunk and arteries', text: 'Carry RV output toward the lungs. Pulmonary arteries carry deoxygenated blood in normal postnatal circulation; artery/vein names follow the route away from or toward the heart.' },
};
const TARGETS: Record<string, string> = { beta: 'lv rv', raas: 'aorta lv', mra: 'lv', sglt2: '', loop: '', nitrate: 'aorta' };

function CongestionKidneyInset({ intervention, medication }: { intervention: string; medication: string }) {
  const congested = intervention !== 'cold-dry' && intervention !== 'devices';
  const cold = intervention === 'cold-wet' || intervention === 'cold-dry';
  return <svg viewBox="0 0 420 190" role="img" aria-label={`${intervention} conceptual lung congestion, systemic venous return and kidney perfusion inset`} className="patho-scene mt-3 block h-auto w-full rounded-lg">
    <rect width="420" height="190" fill={pv('bg')} />
    <text x="15" y="23" fill={pv('ink')} fontSize="11" fontWeight="700">Separate organ inset · qualitative</text>
    <path d="M71 48Q35 56 31 114Q33 147 68 136L82 88M99 48Q134 57 138 114Q135 145 103 136L89 88" fill={pv('serosa',0.3)} stroke={pv('serosa')} strokeWidth="2" />
    {congested && Array.from({length:12},(_,i)=><circle key={i} cx={44+(i%4)*23} cy={83+Math.floor(i/4)*20} r={3+(i%2)} fill={pv('fluid')} opacity="0.8" />)}
    <text x="84" y="163" textAnchor="middle" fill={pv('ink',0.8)} fontSize="10">{congested ? 'Pulmonary / venous congestion' : 'No obvious congestion in profile'}</text>
    <path d="M196 60V142M190 95H145M202 95H251" stroke={cold ? pv('alert') : pv('rbc')} strokeWidth={cold ? 5 : 8} fill="none" />
    <path d="M267 55C293 46 311 65 300 86C292 102 302 112 292 132C277 151 250 132 252 105C250 81 254 62 267 55ZM350 55C324 46 306 65 317 86C325 102 315 112 325 132C340 151 367 132 365 105C367 81 363 62 350 55Z" fill={pv('serosa',0.55)} stroke={['sglt2','loop','mra'].includes(medication) ? pv('alert') : pv('ink',0.6)} strokeWidth={['sglt2','loop','mra'].includes(medication) ? 5 : 1.5} />
    <text x="309" y="163" textAnchor="middle" fill={pv('ink',0.8)} fontSize="10">Kidneys: venous pressure + arterial filling</text>
    <text x="196" y="34" textAnchor="middle" fill={cold ? pv('alert') : pv('rbc')} fontSize="10">{cold ? 'Cold: impaired perfusion profile' : 'Warm: preserved perfusion profile'}</text>
  </svg>;
}

export default function HeartFailureLab({ initialPhenotype = 'hfref', lessonId = 'hfref-systolic-heart-failure' }: { initialPhenotype?: HeartPhenotype; lessonId?: string }) {
  const playback = useAnatomyPlayback(4);
  const [phenotype, setPhenotype] = useState<HeartPhenotype>(initialPhenotype);
  const [showLabels, setShowLabels] = useState(true);
  const [compare, setCompare] = useState(false);
  const [selected, setSelected] = useState<HeartStructure | null>(null);
  const [medication, setMedication] = useState('beta');
  const [intervention, setIntervention] = useState('pulmonary-edema');
  const [hr, setHr] = useState(HF_PHENOTYPES[initialPhenotype].hr);
  const phaseIndex = heartPhaseAt(playback.time), phase = HEART_PHASES[phaseIndex];
  const state = cardiacCycleState(phenotype, playback.time), metrics = heartMetrics(phenotype, hr);
  const med = HF_MEDICATIONS.find(item => item.id === medication) ?? HF_MEDICATIONS[0];
  const interventionInfo = HF_INTERVENTIONS.find(item => item.id === intervention) ?? HF_INTERVENTIONS[0];
  const choosePhenotype = (next: HeartPhenotype) => { setPhenotype(next); setHr(HF_PHENOTYPES[next].hr); playback.reset(); };
  const displayed: HeartPhenotype[] = compare ? ['normal', 'hfref', 'hfpef'] : [phenotype];
  return <section aria-label="Heart failure anatomy and physiology laboratory" className="space-y-6 rounded-xl border border-border bg-card p-4 md:p-6">
    <div><p className="text-xs font-semibold uppercase text-muted-foreground">Anatomy-first lesson · ECG atlas heart reused</p><h3 className="mt-1 font-journal text-2xl md:text-3xl">Heart failure: chambers, cycle, pressure and congestion</h3><p className="mt-2 max-w-4xl text-sm leading-relaxed text-muted-foreground">Scrub one synchronized cardiac cycle. The left atrium is posterior but exposed in this anterior cutaway. Anatomy, pressure–volume loops and numbers are illustrative teaching examples—not echocardiography, validated simulation, patient prediction or treatment advice.</p></div>

    <div className="grid gap-3 sm:grid-cols-3">{(Object.keys(HF_PHENOTYPES) as HeartPhenotype[]).map(id => <Button key={id} variant={phenotype === id ? 'secondary' : 'outline'} aria-pressed={phenotype === id} className="h-auto min-h-14 flex-col whitespace-normal py-3" onClick={() => choosePhenotype(id)}>{HF_PHENOTYPES[id].label}<span className="block text-xs font-normal">{HF_PHENOTYPES[id].remodeling} example</span></Button>)}</div>

    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(300px,0.75fr)]">
      <div className="min-w-0">
        <div className={compare ? 'grid gap-3 md:grid-cols-3' : 'grid gap-4 md:grid-cols-2'}>
          {displayed.map(id => <figure key={id} className="min-w-0"><figcaption className="mb-2 text-sm font-semibold">{HF_PHENOTYPES[id].label}</figcaption><HeartCutaway phenotype={id} time={playback.time} showLabels={showLabels} selected={phenotype === id ? selected : null} onSelect={setSelected} target={phenotype === id ? TARGETS[medication] : undefined} intervention={phenotype === id ? intervention : undefined} compact={compare} /><p className="mt-2 text-xs text-muted-foreground">{HF_PHENOTYPES[id].note}</p></figure>)}
          {!compare && <PressureVolumeLoop phenotype={phenotype} time={playback.time} />}
        </div>
        {compare && <div className="mt-4 grid gap-3 md:grid-cols-3">{displayed.map(id => <PressureVolumeLoop key={id} phenotype={id} time={playback.time} />)}</div>}
        <div className="mt-4"><AnatomyLessonControls phases={HEART_PHASES} phaseStarts={HEART_PHASES.map(item => item.start)} index={phaseIndex} {...playback} onToggle={playback.toggle} onReset={playback.reset} onSeek={playback.seek} onSpeed={playback.setSpeed} onReduced={playback.setReduced} showLabels={showLabels} onLabels={setShowLabels} compare={compare} onCompare={setCompare} compareLabel="Compare all three phenotypes" /></div>
      </div>
      <aside className="min-w-0 space-y-4">
        <div aria-live="polite" className="border-l-2 border-primary pl-4"><p className="text-xs uppercase text-muted-foreground">Phase {phaseIndex + 1}/5 · {Math.round(playback.time * 100)}%</p><h4 className="mt-1 font-journal text-xl">{phase.name}</h4><p className="mt-2 text-sm leading-relaxed">{phase.mechanism}</p><p className="mt-3 text-sm font-semibold">{phase.valves}</p><p className="mt-2 text-xs text-muted-foreground">Current illustrative LV volume {state.volume.toFixed(0)} mL · pressure {state.pressure.toFixed(0)} mmHg. Right/left valve offsets and pressure contours are simplified.</p></div>
        <section className="rounded-lg border border-border p-4"><h4 className="font-semibold">Pinned anatomy</h4>{selected ? <><p className="mt-2 text-sm font-semibold">{STRUCTURE_INFO[selected].name}</p><p className="mt-1 text-sm text-muted-foreground">{STRUCTURE_INFO[selected].text}</p></> : <p className="mt-2 text-sm text-muted-foreground">Select a labeled structure, or choose below.</p>}<div className="mt-3 flex flex-wrap gap-1">{(Object.keys(STRUCTURE_INFO) as HeartStructure[]).map(id => <Button key={id} size="sm" variant={selected === id ? 'secondary' : 'outline'} aria-pressed={selected === id} className="h-auto min-h-9 whitespace-normal text-xs" onClick={() => setSelected(id)}>{STRUCTURE_INFO[id].name}</Button>)}</div></section>
        <section className="rounded-lg border border-border p-4"><h4 className="font-semibold">Selected phenotype physiology</h4><p className="mt-2 text-sm">{HF_PHENOTYPES[phenotype].contractility}</p><p className="mt-2 text-sm">{HF_PHENOTYPES[phenotype].filling}</p></section>
      </aside>
    </div>

    <section aria-label="Illustrative hemodynamic calculations" className="rounded-lg border border-border p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><h4 className="font-journal text-xl">Illustrative SV, EF and cardiac output</h4><p className="mt-1 text-xs text-muted-foreground">Arithmetic examples only—not measured values, targets or predictions.</p></div><label className="min-w-52 text-sm">Heart rate <strong>{hr} min⁻¹</strong><input aria-label="Illustrative heart rate" type="range" min="45" max="130" value={hr} onChange={event => setHr(Number(event.target.value))} className="mt-2 min-h-11 w-full accent-primary" /></label></div><div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">{[['EDV',`${metrics.edv} mL`],['ESV',`${metrics.esv} mL`],['SV = EDV − ESV',`${metrics.sv} mL`],['EF = SV / EDV',`${metrics.ef.toFixed(0)}%`],['CO = SV × HR',`${metrics.co.toFixed(1)} L/min`]].map(([name,value]) => <div key={name} className="rounded bg-background p-3"><p className="text-xs text-muted-foreground">{name}</p><p className="mt-1 text-lg font-semibold">{value}</p></div>)}</div><p className="mt-3 text-sm text-muted-foreground">HFpEF means <strong>preserved</strong> EF, never “reserved.” A preserved EF does not guarantee normal stroke volume, filling pressure, cardiac output or absence of HF.</p></section>

    <section aria-label="Heart failure EF classifications"><h4 className="font-journal text-xl">EF classifications: label the guideline system</h4><div className="mt-3 grid gap-4 lg:grid-cols-2">{HF_CLASSIFICATIONS.map(group => <div key={group.system} className="rounded-lg border border-border p-4"><h5 className="font-semibold">{group.system}</h5><dl className="mt-3 space-y-2">{group.rows.map(([name,value]) => <div key={name} className="grid grid-cols-[90px_1fr] gap-3 text-sm"><dt className="font-semibold">{name}</dt><dd>{value}</dd></div>)}</dl></div>)}</div><p className="mt-2 text-xs text-muted-foreground">The US 2022 categories are used for the requested labels above. The 2026 ESC taxonomy differs; do not apply one system’s thresholds while citing the other.</p></section>

    <section aria-label="Heart failure medication targets"><h4 className="font-journal text-xl">Medication selector: physiological target and clinical role</h4><div className="mt-3 flex flex-wrap gap-2">{HF_MEDICATIONS.map(item => <Button key={item.id} variant={medication === item.id ? 'secondary' : 'outline'} aria-pressed={medication === item.id} className="h-auto min-h-11 whitespace-normal" onClick={() => setMedication(item.id)}>{item.name}</Button>)}</div><div className="mt-4 grid gap-4 lg:grid-cols-[1fr_1fr_1fr]"><div className="rounded-lg border border-primary p-4"><p className="text-xs uppercase text-muted-foreground">Highlighted target · {med.role}</p><h5 className="mt-1 font-semibold">{med.target}</h5><p className="mt-2 text-sm">{med.phenotype}</p></div><div className="rounded-lg border border-border p-4"><h5 className="text-sm font-semibold">Acute versus chronic effects</h5><p className="mt-2 text-sm"><strong>Acute:</strong> {med.acute}</p><p className="mt-2 text-sm"><strong>Chronic:</strong> {med.chronic}</p></div><div className="rounded-lg border border-border p-4"><h5 className="text-sm font-semibold">Monitoring and cautions</h5><p className="mt-2 text-sm">{med.monitoring}</p></div></div></section>

    <section aria-label="Heart failure intervention overlays"><h4 className="font-journal text-xl">Interventions and hemodynamic profiles</h4><div className="mt-3 flex flex-wrap gap-2">{HF_INTERVENTIONS.map(item => <Button key={item.id} variant={intervention === item.id ? 'secondary' : 'outline'} aria-pressed={intervention === item.id} className="h-auto min-h-11 whitespace-normal" onClick={() => setIntervention(item.id)}>{item.name}</Button>)}</div><div className="mt-4 grid items-start gap-4 lg:grid-cols-2"><div><h5 className="font-semibold">{interventionInfo.target}</h5><p className="mt-2 text-sm leading-relaxed">{interventionInfo.text}</p><p className="mt-3 rounded border border-destructive/60 bg-destructive/10 p-3 text-sm"><strong>Caution:</strong> {interventionInfo.caution}</p></div><CongestionKidneyInset intervention={intervention} medication={medication} /></div><p className="mt-3 text-xs text-muted-foreground">Warm/cold describes perfusion; wet/dry describes congestion. These bedside profiles are approximations and can be mixed or misclassified. No blanket fluid or beta-blockade rule is safe.</p></section>

    <ClinicalScenarioPanel profile={clinicalConsiderationFor(lessonId)} compact />
    <section aria-label="Heart failure clinical interpretation"><h4 className="font-journal text-xl">Diagnosis, congestion and cardiorenal connections</h4><div className="mt-3 grid gap-3 md:grid-cols-2">{HF_CLINICAL_NOTES.map(note => <details key={note.title} className="rounded-lg border border-border p-4" open={note.title.startsWith('HFpEF is')}><summary className="min-h-8 cursor-pointer text-sm font-semibold">{note.title}</summary><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{note.text}</p></details>)}</div></section>
    <section aria-label="Heart failure sources"><h4 className="font-journal text-lg">Authoritative sources</h4><ul className="mt-2 grid gap-2 text-sm md:grid-cols-2">{HF_SOURCES.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer" className="underline underline-offset-4">{source.name} ↗</a></li>)}</ul><p className="mt-3 text-xs text-muted-foreground">The cutaway paths and valve choreography were adapted from this project’s existing interactive 12-Lead ECG Atlas, whose anatomy was source-checked against AHA and CDC references. All graphics are original code-native SVG; no external clinical images are used.</p></section>
  </section>;
}

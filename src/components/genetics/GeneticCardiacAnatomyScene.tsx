import { useState } from 'react';
import type { GeneticDisorder } from '@/data/genetics';
import { geneticAnimationState } from '@/data/genetics/animation';
import type { GeneticStructure } from '@/components/genetics/GeneticDisorderScene';
import SharedHeartCutaway from '@/components/anatomy/SharedHeartCutaway';
import { pv } from '@/components/pathophysiology/sceneKit';
import { GENETIC_CARDIAC_VARIANTS, type GENETIC_CARDIAC_ART } from '@/data/genetics/metabolicAnatomy';

type CardiacConfig = (typeof GENETIC_CARDIAC_ART)[string];
type Props = { disorder: GeneticDisorder; config: CardiacConfig; time: number; normal: boolean; staticMode: boolean; showLabels: boolean; selected?: GeneticStructure | null; onSelect?: (id: GeneticStructure) => void };

function SarcomereInset() {
  return <svg viewBox="0 0 520 105" role="img" aria-label="Sarcomere inset with Z discs, actin, myosin and distribution caveat" className="mt-3 h-auto w-full rounded-lg border border-border bg-background">
    <rect width="520" height="105" fill={pv('bg')} /><text x="12" y="17" fontSize="10" fontWeight="700" fill={pv('ink')}>SARCOMERE INSET · MYH7 / MYBPC3 and other sarcomere genes</text>
    <path d="M54 31V88M448 31V88" stroke={pv('contents')} strokeWidth="7" /><path d="M57 45H223M57 72H223M279 45H445M279 72H445" stroke={pv('fluid')} strokeWidth="4" /><path d="M180 58H322" stroke={pv('serosa')} strokeWidth="12" />
    {[0,1,2,3,4,5].map(i => <path key={i} d={`M${196+i*22} 50L${185+i*22} 37M${196+i*22} 66L${185+i*22} 79`} stroke={pv('alert')} strokeWidth="3" />)}
    <text x="17" y="99" fontSize="9" fill={pv('ink')}>Z disc</text><text x="103" y="40" fontSize="9" fill={pv('ink')}>Actin</text><text x="235" y="40" fontSize="9" fill={pv('ink')}>Myosin</text><text x="350" y="99" fontSize="9" fill={pv('ink')}>Hypertrophy may be septal, apical or other; LVOT obstruction is not universal.</text>
  </svg>;
}

export default function GeneticCardiacAnatomyScene({ disorder, config, time, normal, staticMode, showLabels, selected, onSelect }: Props) {
  const variants = GENETIC_CARDIAC_VARIANTS[disorder.id] ?? [{ lesion: config.lesion, label: 'Illustrated phenotype', note: config.note }];
  const [selectedLesion, setSelectedLesion] = useState(config.lesion);
  const activeVariant = variants.find(variant => variant.lesion === selectedLesion) ?? variants[0];
  const state = geneticAnimationState(disorder, normal ? 0 : time);
  const shownTime = staticMode ? .55 : time;
  const phase = Math.min(3, Math.floor(shownTime * 4));
  const lesion = normal || phase === 0 ? 'normal' : activeVariant.lesion;
  return <div className="relative min-w-0" data-testid="genetic-causal-animation" data-disorder={disorder.id} data-motion-kind={state.kind} data-causal-phase={state.phase} data-state-key={state.stateKey} data-genetic-cardiac-lesion={activeVariant.lesion} data-static-state={staticMode ? (normal ? 'normal' : 'abnormal') : undefined}>
    <SharedHeartCutaway lesion={lesion} time={shownTime} normal={normal} showLabels={showLabels} title={`${normal ? 'Structurally normal reference' : disorder.name}: ECG-atlas-derived four-chamber anatomy`} associationText={normal ? 'Normal reference; genotype does not create a universal structural phenotype.' : activeVariant.note} />
    {variants.length > 1 && <fieldset className="mt-2 rounded-lg border border-border bg-card p-3"><legend className="px-1 text-xs font-semibold">Cardiac phenotype example · not universal</legend><div className="mt-1 flex flex-wrap gap-2">{variants.map(variant => <button key={variant.lesion} type="button" aria-pressed={activeVariant.lesion === variant.lesion} onClick={() => setSelectedLesion(variant.lesion)} className="rounded border border-border px-2 py-1 text-xs aria-pressed:bg-secondary">{variant.label}</button>)}</div></fieldset>}
    <div className="mt-2 rounded-lg border border-border bg-card p-3 text-xs leading-relaxed"><p><strong>{disorder.gene}:</strong> {disorder.art.molecule}</p><p className="mt-1"><strong>Phenotype / limitation:</strong> {activeVariant.note} {disorder.penetrance}</p><p className="mt-1"><strong>Anatomic landmarks:</strong> RA / RV / LA / LV, septa, AV and semilunar valves, cavae, pulmonary veins / arteries and great-vessel origins.</p><a href={disorder.sources[0].url} target="_blank" rel="noreferrer" className="mt-2 inline-block underline underline-offset-2">{disorder.sources[0].name}</a></div>
    {disorder.id === 'sarcomeric-hypertrophic-cardiomyopathy' && <SarcomereInset />}
    <div className="mt-2 flex flex-wrap gap-2"><button type="button" aria-pressed={selected === 'molecule'} onClick={() => onSelect?.('molecule')} className="rounded border border-border px-2 py-1 text-xs">Molecule</button><button type="button" aria-pressed={selected === 'tissue'} onClick={() => onSelect?.('tissue')} className="rounded border border-border px-2 py-1 text-xs">Myocardium / vessel</button><button type="button" aria-pressed={selected === 'organ'} onClick={() => onSelect?.('organ')} className="rounded border border-border px-2 py-1 text-xs">Four-chamber organ</button></div>
  </div>;
}

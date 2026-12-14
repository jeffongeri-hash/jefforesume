import type { CongenitalAnomaly } from '@/data/congenital/types';
import { congenitalPhaseIndex } from '@/data/congenital/types';
import { congenitalAnimationState } from '@/data/congenital/animation';
import { CONGENITAL_ANATOMY_LANDMARKS, CONGENITAL_HEART_GEOMETRY } from '@/data/congenital/anatomyGeometry';
import { pv } from '@/components/pathophysiology/sceneKit';
import SharedHeartCutaway from '@/components/anatomy/SharedHeartCutaway';
import CongenitalOrganScenes from '@/components/congenital/CongenitalOrganScenes';
import { anatomyAssociationLabel } from '@/data/crossAtlas';

export type CongenitalStructure = 'anatomy' | 'flow';

export default function CongenitalAnatomyScene({ anomaly, normal = false, time, staticMode = false, showLabels = true, selected, onSelect }: { anomaly: CongenitalAnomaly; normal?: boolean; time: number; staticMode?: boolean; showLabels?: boolean; selected?: CongenitalStructure | null; onSelect?: (s: CongenitalStructure) => void }) {
  const phase = congenitalPhaseIndex(time);
  const state = congenitalAnimationState(anomaly, normal ? 0 : time);
  const cardiac = anomaly.system === 'Cardiac';
  const anatomy = CONGENITAL_ANATOMY_LANDMARKS[anomaly.id];
  const shownTime = staticMode ? .55 : time;
  const activate = (structure: CongenitalStructure) => onSelect?.(structure);
  const key = (structure: CongenitalStructure) => (event: React.KeyboardEvent) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); activate(structure); } };

  if (cardiac) return <div className="relative min-w-0" data-testid="congenital-cardiac-sequence" data-anomaly={anomaly.id} data-motion-kind={state.kind} data-causal-phase={state.phase} data-state-key={state.stateKey} data-static-state={staticMode ? (normal ? 'normal' : 'abnormal') : undefined}>
    <SharedHeartCutaway lesion={normal ? 'normal' : CONGENITAL_HEART_GEOMETRY[anomaly.id]} time={shownTime} normal={normal} showLabels={showLabels} title={`${normal ? 'Normal reference' : anomaly.name} · ${anatomy.plane}`} associationText={normal ? undefined : anatomyAssociationLabel('congenital', anomaly.id)} />
    <button type="button" aria-label="Select anatomy" aria-pressed={selected === 'anatomy'} onClick={() => activate('anatomy')} className="absolute right-3 top-10 rounded border border-border bg-card/90 px-2 py-1 text-[10px] text-foreground">Pinned anatomy</button>
    <p className="mt-2 rounded-lg border border-border bg-card p-3 text-xs leading-relaxed text-muted-foreground"><strong>Orientation:</strong> {anatomy.plane}. <strong>Landmarks:</strong> {anatomy.landmarks.join(' · ')}. <strong>Magnified region:</strong> {anatomy.magnified}.</p>
  </div>;

  return <div className="min-w-0"><svg viewBox="0 0 520 390" role="img" aria-label={`${normal ? 'Normal' : 'Anomaly'} ${anomaly.name}: ${anatomy.plane} with ${anatomy.landmarks.join(', ')}`} data-static-state={staticMode ? (normal ? 'normal' : 'abnormal') : undefined} data-playback-time={staticMode ? undefined : time} data-geometry={anomaly.id} data-testid="congenital-causal-animation" data-anomaly={anomaly.id} data-motion-kind={state.kind} data-causal-phase={state.phase} data-state-key={state.stateKey} className="patho-scene block h-auto w-full rounded-lg">
    <title>{`${normal ? 'Normal reference' : anomaly.name}: ${anatomy.plane}`}</title>
    <desc>{`Original schematic medical cutaway. Landmarks: ${anatomy.landmarks.join(', ')}. Magnified region: ${anatomy.magnified}. ${normal ? 'Normal anatomy.' : anomaly.anatomy}`}</desc>
    <defs><marker id="cong-arrow" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto" viewBox="0 0 9 9"><path d="M0 0L9 4.5L0 9Z" fill={pv('ink')} /></marker></defs>
    <rect width="520" height="390" fill={pv('bg')} />
    <text x="14" y="20" fontSize="11" fontWeight="700" fill={pv('ink')}>ORIGINAL MEDICAL CUTAWAY · {normal ? 'NORMAL REFERENCE' : anomaly.system.toUpperCase()}</text>
    <CongenitalOrganScenes anomaly={anomaly} normal={normal} time={shownTime} showLabels={showLabels} />
    <g role="button" tabIndex={0} aria-label="Select anatomy" aria-pressed={selected === 'anatomy'} onClick={() => activate('anatomy')} onKeyDown={key('anatomy')} className="cursor-pointer outline-none"><rect x="390" y="9" width="116" height="23" rx="5" fill={selected === 'anatomy' ? pv('alert', .25) : pv('panel')} stroke={pv('ink', .5)} /><text x="448" y="24" textAnchor="middle" fontSize="9" fill={pv('ink')}>Pinned anatomy</text></g>
    <g role="button" tabIndex={0} aria-label="Select congenital flow" aria-pressed={selected === 'flow'} onClick={() => activate('flow')} onKeyDown={key('flow')} className="cursor-pointer outline-none"><rect x="18" y="352" width="488" height="29" rx="5" fill={selected === 'flow' ? pv('alert', .2) : pv('panel')} stroke={pv('ink', .3)} /><text x="29" y="370" fontSize="9" fill={pv('ink')}>Phase {phase + 1}/4 · {normal ? 'Normal anatomy / physiological flow' : state.phase === 0 ? 'Established structural state; mechanism may be multifactorial or uncertain' : state.phase === 1 ? 'Anatomic consequence develops / becomes apparent' : state.phase === 2 ? anomaly.presentation.split('.')[0] : 'Correction target shown with dashed outline; not a procedural simulation'}</text></g>
  </svg><p className="mt-2 rounded-lg border border-border bg-card p-3 text-xs leading-relaxed text-muted-foreground"><strong>Orientation:</strong> {anatomy.plane}. <strong>Landmarks:</strong> {anatomy.landmarks.join(' · ')}. <strong>Magnified region:</strong> {anatomy.magnified}.</p></div>;
}

import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import AtlasViewer, { type Flow, type Label, type Marker } from '@/components/atlas3d/AtlasViewer';
import Fallback2D from '@/components/atlas3d/Fallback2D';
import { Chip, ChipRow, Facts, Legend, Panel } from '@/components/atlas3d/ui';
import { CROSSED_SYNDROMES, HOMUNCULUS, MIMICS, OCCLUSIONS, OCCLUSION_BY_ID, clotFor, nihssItems } from '@/data/strokeAtlas/syndromes';
import { TERRITORY_INFO, isWatershed, type Side, type Territory } from '@/data/strokeAtlas/territories';
import { SLICES } from '@/data/strokeAtlas/slices';
import { BRAIN_BOX, BRANCHES, VESSELS, brainPart, brainSystems, isCerebralVessel, meshTerritory, vesselBase } from './common';
import SliceCanvas from './SliceCanvas';
import FindingsFigure from './FindingsFigure';

const GROUPS = ['Anterior circulation', 'Posterior circulation', 'Small vessel (lacunar)', 'Watershed'] as const;
const NO_PERFUSION = { core: 0, hypoperfused: 0, infarct: 0, reperfused: false };

export default function TerritoryView() {
  const [search, setSearch] = useSearchParams();
  const id = OCCLUSION_BY_ID.has(search.get('occ') ?? '') ? (search.get('occ') as string) : 'm1';
  const side: Side = search.get('side') === 'r' ? 'r' : 'l';
  const set = (key: string, value: string) => setSearch((previous) => { const next = new URLSearchParams(previous); next.set(key, value); return next; }, { replace: true });
  const [all, setAll] = useState(false);
  const [homunculus, setHomunculus] = useState(false);
  const [skull, setSkull] = useState(false);
  const [flowing, setFlowing] = useState(false);
  const [slice, setSlice] = useState(1);

  const occlusion = OCCLUSION_BY_ID.get(id)!;
  const deficits = occlusion.deficits(side);
  const clot = clotFor(occlusion, side);
  const watershed = id === 'ws-aca' ? 'aca-mca' : id === 'ws-pca' ? 'mca-pca' : null;
  const lacune = occlusion.group === 'Small vessel (lacunar)';
  const affected = useMemo(() => new Set<Territory>(occlusion.territories), [occlusion]);
  const bilateral = id === 'basilar';
  const occluded = useMemo(() => new Set(occlusion.vessels), [occlusion]);

  const paint = useMemo(() => ({
    key: `${id}-${side}-${all}`,
    test: (name: string) => !!brainPart(name),
    color: (name: string, x: number, y: number, z: number): [number, number, number] | null => {
      const t = meshTerritory(name, x, y, z);
      if (!t) return null;
      const onSide = bilateral || (x > 0 ? 'l' : 'r') === side;
      if (watershed) { if (onSide && brainPart(name) === 'cortex' && isWatershed(x, y, z) === watershed) return [250, 204, 21]; }
      else if (lacune) { if (clot && Math.hypot(x - clot[0], y - clot[1], z - clot[2]) < 0.014) return [250, 204, 21]; }
      else if (onSide && affected.has(t)) return TERRITORY_INFO[t].color;
      return all ? TERRITORY_INFO[t].color.map((c) => Math.round(c * 0.45 + 70)) as [number, number, number] : [168, 148, 148];
    },
  }), [id, side, all, affected, bilateral, watershed, lacune, clot]);

  const flows = useMemo<Flow[]>(() => BRANCHES.filter((b) => {
    const blockedTree = !lacune && !watershed && b.side === side && ((b.group === 'mca' && (id === 'ica-t' || id === 'm1')) || (b.group === 'deep' && (id === 'ica-t' || id === 'm1')) || occluded.has(vesselBase(b.mesh)));
    return !blockedTree;
  }).map((b) => ({ id: b.id, points: b.points, color: '#ff8a80', speed: 0.03, spacing: 0.012, size: 0.0009 })), [id, side, occluded, lacune, watershed]);

  const markers: Marker[] = clot ? [{ id: 'clot', position: clot, radius: lacune ? 0.0045 : 0.0035, color: '#facc15' }, { id: 'ring', position: clot, radius: 0.009, color: '#facc15', ring: true }] : [];
  const labels: Label[] = [
    ...(clot ? [{ id: 'clot', position: clot, text: lacune ? 'Small deep infarct (schematic)' : 'Occlusion', tone: 'warn' as const }] : []),
    ...(homunculus ? HOMUNCULUS.map((h) => ({ id: h.part, position: [side === 'l' ? h.position[0] : -h.position[0], h.position[1], h.position[2]] as [number, number, number], text: `${h.part} · ${h.artery}`, tone: 'strong' as const })) : []),
  ];
  const items = nihssItems(deficits);

  return (
    <div className="space-y-3">
      {GROUPS.map((g) => (
        <ChipRow key={g} label={g}>{OCCLUSIONS.filter((o) => o.group === g).map((o) => <Chip key={o.id} active={id === o.id} onClick={() => set('occ', o.id)}>{o.name}</Chip>)}</ChipRow>
      ))}
      <ChipRow label="Lesion side">
        <Chip active={side === 'l'} onClick={() => set('side', 'l')}>Left brain (usually dominant)</Chip>
        <Chip active={side === 'r'} onClick={() => set('side', 'r')}>Right brain (usually non-dominant)</Chip>
      </ChipRow>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-3">
          <AtlasViewer label={`${occlusion.name}: affected territory`} systems={skull ? brainSystems : ['nervous', 'cardiovascular']}
            meshStyle={(name, system) => {
              if (system === 'skeletal') return skull && !/tooth|incisor|canine|premolar|molar/.test(name) ? { color: '#cfc7b4', opacity: 0.1 } : null;
              if (system === 'cardiovascular') {
                if (!isCerebralVessel(name)) return null;
                const mirrored = bilateral || name.endsWith(`.${side}`) || !/\.[lr]$/.test(name);
                return occluded.has(vesselBase(name)) && mirrored ? { color: '#facc15', opacity: 1, glow: true } : { color: '#ef4444', opacity: 1 };
              }
              const part = brainPart(name);
              if (!part) return null;
              // see-through cortex for deep lesions
              const deepView = lacune || id === 'basilar' || id === 'pica' || id === 'aica';
              return { color: '#a89494', opacity: part === 'cortex' ? (deepView ? 0.16 : 0.62) : part === 'deep' ? 0.9 : 0.75 };
            }}
            styleKey={`${id}|${side}|${skull}|${all}`} paint={paint} pickMesh={() => null} markers={markers} labels={labels} flows={flows} playing={flowing}
            focus={{ key: `brain-${side}-${id}`, box: BRAIN_BOX, view: occlusion.group === 'Anterior circulation' || occlusion.group === 'Watershed' ? (side === 'l' ? 'left' : 'right') : id === 'pca' || id === 'sca' || id === 'pica' ? 'back' : 'oblique' }}
            fallback={<Fallback2D label="Brain arteries" box={BRAIN_BOX} onPick={() => undefined} paths={BRANCHES.map((b) => ({ id: b.id, name: b.mesh, points: b.points, color: affected.has('mca-sup') && b.group === 'mca' && b.side === side ? '#facc15' : '#ef4444', active: false, dashed: false }))} />} />
          <ChipRow label="Show">
            <Chip active={all} onClick={() => setAll(!all)}>All territories</Chip>
            <Chip active={homunculus} onClick={() => setHomunculus(!homunculus)}>Motor homunculus</Chip>
            <Chip active={flowing} onClick={() => setFlowing(!flowing)}>{flowing ? 'Pause blood flow' : 'Animate blood flow'}</Chip>
            <Chip active={skull} onClick={() => setSkull(!skull)}>Skull</Chip>
          </ChipRow>
          <Legend items={[...[...affected].map((t) => ({ color: `rgb(${TERRITORY_INFO[t].color.join(',')})`, label: TERRITORY_INFO[t].name })), { color: '#facc15', label: watershed ? 'Watershed strip' : 'Occluded artery / lesion' }]} />
          <p className="text-xs text-muted-foreground">Arteries and gyri are reference meshes. Territory colours, clot position, flow particles and watershed strips are simplified teaching overlays; real borders vary.</p>
          <Panel title="Same lesion on an axial slice">
            <label className="flex items-center gap-2 text-xs">Level
              <input type="range" min={0} max={SLICES.length - 1} value={slice} onChange={(e) => setSlice(Number(e.target.value))} className="flex-1" aria-valuetext={SLICES[slice].name} />
              <span className="w-40">{SLICES[slice].name}</span>
            </label>
            <SliceCanvas modality="territory" slice={slice} side={side} perfusion={NO_PERFUSION} hours={0} collateral="moderate" />
            <p className="text-xs text-muted-foreground">Territory map of this level (all territories, both sides).</p>
          </Panel>
        </div>
        <aside className="space-y-3">
          <Panel title={`${side === 'l' ? 'Left' : 'Right'} ${occlusion.name}`} key={`${id}${side}`}>
            <FindingsFigure x={deficits} lesionSide={side} />
            <Facts items={[['Syndrome', occlusion.syndrome], ['Recall', occlusion.pearls], ['Vessel size and treatment relevance', occlusion.lvo]]} />
          </Panel>
          <Panel title="NIHSS items likely to score">
            {items.length ? <ul className="list-disc pl-4">{items.map((i) => <li key={i}>{i}</li>)}</ul> : <p>Possibly none.</p>}
            <p className="rounded-md border border-amber-500/50 bg-amber-500/10 p-2 text-xs">NIHSS under-represents posterior-circulation stroke (gait, swallow, vertigo, diplopia), and a low score can still be disabling. Always watch the patient walk and swallow safely.</p>
            <p className="text-xs"><b>Dysarthria</b> is slurred articulation with intact language. <b>Aphasia</b> is loss of language: test naming, repetition, comprehension.</p>
          </Panel>
          <Panel title="Crossed brainstem syndromes" defaultOpen={false}>
            <ul className="space-y-1.5">{CROSSED_SYNDROMES.map((c) => <li key={c.name}><b>{c.name}:</b> {c.finding}</li>)}</ul>
            <p>Cerebellar strokes cause <b>ipsilateral</b> dysmetria; gait testing matters because limb testing can look normal.</p>
          </Panel>
          <Panel title="Time and mimics" defaultOpen={false}>
            <p><b>Last known well</b> drives the clock, not the time the patient was found. “Discovery time” matters for imaging-selected unknown-onset pathways.</p>
            <ul className="list-disc pl-4">{MIMICS.map((m) => <li key={m}>{m}</li>)}</ul>
            <p className="text-xs text-muted-foreground">Check for mimics in parallel; do not delay stroke activation.</p>
          </Panel>
          <p className="text-xs text-muted-foreground">Typical complete-lesion patterns for learning. Not a diagnosis.</p>
        </aside>
      </div>
    </div>
  );
}

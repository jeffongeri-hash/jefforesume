import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import AtlasViewer from '@/components/atlas3d/AtlasViewer';
import SchematicViewer from '@/components/atlas3d/SchematicViewer';
import Fallback2D from '@/components/atlas3d/Fallback2D';
import { Chip, ChipRow, Panel, Transport } from '@/components/atlas3d/ui';
import { PATHOLOGIES, VASCULAR_REFERENCES, type PathologyId } from '@/data/vascularAtlas/pathology';
import { VESSEL_BY_MESH } from '@/data/vascularAtlas/vessels';
import { LUNG_BLOBS, VESSEL_COLORS, VESSEL_ROUTES, colourOfVessel, vesselName } from './common';
import { overlayFor, overlaySkin } from './overlays';
import { pathologyScene } from './scenes';

export default function PathologyView() {
  const [search, setSearch] = useSearchParams();
  const id = (PATHOLOGIES.some((p) => p.id === search.get('case')) ? search.get('case') : 'atherosclerosis') as PathologyId;
  const condition = PATHOLOGIES.find((p) => p.id === id)!;
  const [variant, setVariant] = useState<'dilated' | 'constricted'>('dilated');
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [run, setRun] = useState(0);
  const overlay = useMemo(() => overlayFor(id, variant), [id, variant]);
  const flows = useMemo(() => overlay.flows?.map((f) => ({ ...f, id: `${f.id}-${run}` })), [overlay, run]);
  const blobs = useMemo(() => overlay.blobs ?? (id === 'pe' ? LUNG_BLOBS : []), [overlay, id]);
  const params = useMemo(() => ({ variant }), [variant]);
  const source = VASCULAR_REFERENCES.find((r) => r.id === condition.source)!;
  const skin = useMemo(() => ({ key: `${id}-${variant}`, opacity: overlay.skin ? 0.3 : 0.07, color: overlaySkin(overlay) }), [overlay, id, variant]);

  return (
    <div className="space-y-3">
      <ChipRow label="Pathology">{PATHOLOGIES.map((p) => <Chip key={p.id} active={id === p.id} onClick={() => { setSearch((s) => { const n = new URLSearchParams(s); n.set('case', p.id); return n; }, { replace: true }); setRun((r) => r + 1); setPlaying(false); }}>{p.name}</Chip>)}</ChipRow>
      {id === 'shock' && <ChipRow label="Vessel state"><Chip active={variant === 'dilated'} onClick={() => setVariant('dilated')}>Vasodilation (distributive)</Chip><Chip active={variant === 'constricted'} onClick={() => setVariant('constricted')}>Vasoconstriction (compensation)</Chip></ChipRow>}
      {condition.warning && <p className="rounded-md border border-destructive/40 bg-destructive/10 p-2 text-sm font-medium" role="note">{condition.warning}</p>}
      <div className="grid gap-4 xl:grid-cols-2">
        <div className="space-y-2">
          <h3 className="text-sm font-semibold">Where it happens in the body</h3>
          <AtlasViewer label={`${condition.name}: location on the whole-body model`} systems={['cardiovascular', 'skeletal']}
            meshStyle={(name, system) => {
              if (system === 'skeletal') return /tooth|incisor|canine|premolar|molar/.test(name) ? null : { color: VESSEL_COLORS.bone, opacity: 0.08 };
              const v = VESSEL_BY_MESH.get(name);
              if (!v) return null;
              if (overlay.ischaemic?.includes(v.id)) return { color: '#8b93a3', opacity: 0.8 };
              if (overlay.focusVessels.includes(v.id)) return { color: colourOfVessel(v), opacity: v.kind === 'chamber' ? 0.35 : id === 'aneurysm' || id === 'dissection' ? 0.22 : 0.6 };
              return { color: colourOfVessel(v), opacity: 0.07 };
            }}
            styleKey={`${id}-${variant}`} pickMesh={() => null} tubes={overlay.tubes} markers={overlay.markers} flows={flows} labels={overlay.labels} blobs={blobs}
            body={skin} playing={playing} playbackRate={speed} focus={{ key: id, box: overlay.box, view: overlay.view }}
            heightClass="h-[58vh] min-h-[340px]"
            fallback={<Fallback2D label={condition.name} box={overlay.box} onPick={() => undefined} paths={overlay.focusVessels.filter((v) => VESSEL_ROUTES[v]).map((v) => ({ id: v, name: vesselName(v), points: VESSEL_ROUTES[v], color: overlay.ischaemic?.includes(v) ? '#8b93a3' : '#e5383f' }))} />} />
        </div>
        <div className="space-y-2">
          <h3 className="text-sm font-semibold">Inside the vessel: {condition.inset}</h3>
          <SchematicViewer label={condition.inset} sceneKey={`${id}-${run}`} build={() => pathologyScene(id)} params={params} playing={playing} rate={speed} heightClass="h-[58vh] min-h-[340px]"
            fallback={<p className="text-sm">{condition.mechanism}</p>} />
        </div>
      </div>
      <Transport playing={playing} speed={speed} onSpeed={setSpeed} playLabel="Play both views" onToggle={() => setPlaying(!playing)} onRestart={() => { setRun((r) => r + 1); setPlaying(true); }} status="Conceptual overlays on reference anatomy. Size and position of lesions are illustrative." />
      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Mechanism"><p>{condition.mechanism}</p></Panel>
        <Panel title="Clinical quick notes"><ul className="list-disc space-y-1 pl-4">{condition.signs.map((s) => <li key={s}>{s}</li>)}</ul><p className="text-xs text-muted-foreground">General education, not advice for a specific patient.</p></Panel>
        <Panel title="Ultrasound correlation"><p>{condition.ultrasound}</p><a className="text-primary underline" href={source.url} target="_blank" rel="noreferrer">{source.label}</a></Panel>
      </div>
    </div>
  );
}

import { useMemo, useState } from 'react';
import AtlasViewer, { type Label, type Marker } from '@/components/atlas3d/AtlasViewer';
import Fallback2D from '@/components/atlas3d/Fallback2D';
import { Chip, ChipRow, Legend, Panel } from '@/components/atlas3d/ui';
import { LESIONS } from '@/data/nerveAtlas/lesions';
import { surfacePoint } from '@/data/nerveAtlas/skin';
import { STRUCTURE_BY_ID } from '@/data/nerveAtlas/structures';
import { fallbackPaths, nerveMeshStyle, pickNerveMesh, schematicTubes } from './common';

export default function LesionView({ initial }: { initial?: string | null }) {
  const [id, setId] = useState(LESIONS.some((l) => l.id === initial) ? (initial as string) : 'carpal-tunnel');
  const [overlay, setOverlay] = useState(true);
  const [labels, setLabels] = useState(true);
  const lesion = LESIONS.find((l) => l.id === id)!;
  const involved = new Set(lesion.structures);
  const visible = (s: { id: string; group: string }) => involved.has(s.id) || ['cord', 'brain', 'brainstem', 'cranial', 'brachial', 'sacral', 'lumbar'].includes(s.group);
  const styleKey = id;
  const base = nerveMeshStyle({ visible, selected: null, tract: involved, mode: 'anatomy', bone: 0.14, cortex: 0.18 });
  const tubes = useMemo(() => schematicTubes({ visible: (s) => involved.has(s.id), selected: null, tract: involved, mode: 'anatomy' }), [id]); // eslint-disable-line react-hooks/exhaustive-deps
  const markers: Marker[] = lesion.markers.map((p, i) => ({ id: `${id}-${i}`, position: p, radius: id === 'cord-compression' ? 0.018 : 0.012, color: '#ef4444', ring: true }));
  const labelList: Label[] = !labels ? [] : lesion.markers.map((p, i) => ({ id: `${id}-l${i}`, position: p, text: 'Lesion site', tone: 'warn' as const }));
  const body = {
    key: `${id}-${overlay}`, opacity: overlay ? 0.5 : 0.1,
    color: (codes: Uint8Array, o: number, pos: Float32Array, v: number): [number, number, number] => (overlay && lesion.deficit(surfacePoint(codes, o, pos[v * 3], pos[v * 3 + 1])) ? [255, 72, 120] : [120, 128, 145]),
  };

  return (
    <div className="space-y-3">
      <ChipRow label="Lesion">{LESIONS.map((l) => <Chip key={l.id} active={id === l.id} onClick={() => setId(l.id)}>{l.name}</Chip>)}</ChipRow>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-3">
          <AtlasViewer label={`${lesion.name}: lesion site and typical deficit`} systems={['nervous', 'skeletal']}
            meshStyle={(name, system) => {
              const style = base(name, system);
              if (!style || system !== 'nervous') return style;
              const s = pickNerveMesh(name);
              return s && involved.has(s) ? { color: '#fbbf24', opacity: s === 'cortex' ? 0.3 : 1, glow: true } : { ...style, opacity: Math.min(style.opacity ?? 1, 0.18), color: '#a99a6a' };
            }}
            styleKey={styleKey} pickMesh={pickNerveMesh} tubes={tubes} markers={markers} labels={labelList} body={body}
            focus={{ key: id, box: lesion.focus.box, view: lesion.focus.view }}
            fallback={<Fallback2D label={lesion.name} box={lesion.focus.box} onPick={() => undefined} paths={fallbackPaths((s) => involved.has(s.id), null, involved, 'anatomy')} />} />
          <ChipRow label="View"><Chip active={overlay} onClick={() => setOverlay(!overlay)}>Deficit on skin</Chip><Chip active={labels} onClick={() => setLabels(!labels)}>Labels</Chip></ChipRow>
          <Legend items={[{ color: '#ef4444', label: 'Lesion site' }, { color: '#fbbf24', label: 'Structures involved' }, { color: '#ff4878', label: lesion.deficitLabel }]} />
        </div>
        <aside className="space-y-3">
          <Panel title={lesion.name} key={id}>
            <p><b>Site:</b> {lesion.site}</p>
            <p><b>Brief signs:</b></p>
            <ul className="list-disc pl-4">{lesion.signs.map((s) => <li key={s}>{s}</li>)}</ul>
            <p><b>Localisation:</b> {lesion.localisation}</p>
            {lesion.redFlags && <p className="rounded-md border border-destructive/40 bg-destructive/10 p-2"><b>Red flags:</b> {lesion.redFlags}</p>}
            <p className="text-xs text-muted-foreground">Structures shown: {lesion.structures.map((s) => STRUCTURE_BY_ID.get(s)!.name).join(', ')}.</p>
          </Panel>
          <p className="text-xs text-muted-foreground">Anatomic localisation teaching with a typical, simplified distribution. It is not a diagnostic tool.</p>
        </aside>
      </div>
    </div>
  );
}

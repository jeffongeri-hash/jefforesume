import { useMemo, useState } from 'react';
import AtlasViewer, { type Label } from '@/components/atlas3d/AtlasViewer';
import Fallback2D from '@/components/atlas3d/Fallback2D';
import { Chip, ChipRow, Legend, Panel } from '@/components/atlas3d/ui';
import type { AtlasSystem } from '@/lib/atlas3d/loader';
import type { Vec3 } from '@/lib/atlas3d/geometry';
import { STRUCTURES, STRUCTURE_BY_ID, tractOf, type NRegion, type Structure } from '@/data/nerveAtlas/structures';
import { DERMATOME_LEVELS, KEY_LEVELS, dermatomeAt, dermatomeColor, surfacePoint, territoryAt, territoryColor } from '@/data/nerveAtlas/skin';
import { NERVE_COLORS, StructureInfo, anchorOf, fallbackPaths, nerveMeshStyle, pickNerveMesh, schematicTubes, type ColourMode } from './common';

export const REGIONS: { id: 'all' | 'head' | 'upper' | 'thorax' | 'pelvis' | 'lower'; label: string; box: [Vec3, Vec3]; view: 'front' | 'oblique' }[] = [
  { id: 'all', label: 'Whole body', box: [[-0.36, 0, -0.12], [0.36, 1.71, 0.12]], view: 'front' },
  { id: 'head', label: 'Head & neck', box: [[-0.13, 1.38, -0.1], [0.13, 1.71, 0.1]], view: 'oblique' },
  { id: 'upper', label: 'Upper limb (L)', box: [[0.0, 0.68, -0.1], [0.36, 1.54, 0.1]], view: 'front' },
  { id: 'thorax', label: 'Thorax', box: [[-0.17, 1.1, -0.12], [0.17, 1.48, 0.1]], view: 'front' },
  { id: 'pelvis', label: 'Lumbar & pelvis', box: [[-0.17, 0.8, -0.1], [0.17, 1.16, 0.1]], view: 'front' },
  { id: 'lower', label: 'Lower limb', box: [[-0.19, 0, -0.11], [0.19, 1.0, 0.1]], view: 'front' },
];

const LAYERS = [
  { id: 'cns', label: 'CNS', color: NERVE_COLORS.cortex }, { id: 'pns', label: 'Peripheral (somatic)', color: NERVE_COLORS.somatic },
  { id: 'sym', label: 'Sympathetic', color: NERVE_COLORS.sympathetic }, { id: 'para', label: 'Parasympathetic', color: NERVE_COLORS.parasympathetic },
  { id: 'bone', label: 'Skeleton', color: NERVE_COLORS.bone }, { id: 'muscle', label: 'Muscles', color: '#a9514b' }, { id: 'skin', label: 'Body surface', color: '#c9b7ae' },
] as const;
type LayerId = (typeof LAYERS)[number]['id'];
type SkinMap = 'off' | 'dermatomes' | 'nerves';

export default function BodyView({ initial }: { initial?: string | null }) {
  const [layers, setLayers] = useState<Record<LayerId, boolean>>({ cns: true, pns: true, sym: true, para: true, bone: true, muscle: false, skin: true });
  const [region, setRegion] = useState<(typeof REGIONS)[number]['id']>('all');
  const [isolate, setIsolate] = useState(false);
  const [mode, setMode] = useState<ColourMode>('anatomy');
  const [labels, setLabels] = useState(true);
  const [map, setMap] = useState<SkinMap>('off');
  const [zone, setZone] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(initial && STRUCTURE_BY_ID.has(initial) ? initial : null);
  const [query, setQuery] = useState('');

  const tract = useMemo(() => (selected ? tractOf(selected) : new Set<string>()), [selected]);
  const focusRegion = REGIONS.find((r) => r.id === region)!;
  const visible = (s: Structure) => {
    if (s.id === selected || tract.has(s.id)) return true;
    const layer = s.division === 'cns' ? layers.cns : s.system === 'sympathetic' ? layers.sym : s.system === 'parasympathetic' ? layers.para : layers.pns;
    if (!layer) return false;
    if (!isolate || region === 'all') return true;
    return s.region === (region as NRegion) && (region !== 'upper' || s.side !== 'r');
  };
  const styleKey = [selected, mode, region, isolate, ...Object.values(layers)].join('|');
  const systems: AtlasSystem[] = ['nervous', ...(layers.bone ? ['skeletal' as const] : []), ...(layers.muscle ? ['muscular' as const] : [])];
  const tubes = useMemo(() => schematicTubes({ visible, selected, tract, mode }), [styleKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const labelList = useMemo<Label[]>(() => {
    if (!labels) return [];
    if (selected) return [selected, ...tract].filter((id, i, a) => a.indexOf(id) === i).slice(0, 14).map((id) => ({ id, position: anchorOf(id), text: STRUCTURE_BY_ID.get(id)!.name, tone: id === selected ? 'strong' as const : 'default' as const }));
    const names: Record<string, string[]> = {
      all: ['cortex', 'medulla', 'cord', 'cauda', 'median.l', 'sciatic.r', 'femoral.r', 'sympathetic-trunk.r', 'bp-roots.r'],
      head: ['cortex', 'cerebellum', 'pons', 'medulla', 'cn7.l', 'cn10.r', 'phrenic.l', 'cervical-roots.r'],
      upper: ['bp-roots.l', 'musculocutaneous.l', 'axillary.l', 'radial.l', 'median.l', 'ulnar.l'],
      thorax: ['cord', 'intercostal.l', 'sympathetic-trunk.r', 'phrenic.l', 'cn10.l', 'drg.l'],
      pelvis: ['cauda', 'lumbar-roots.l', 'femoral.l', 'obturator.r', 'sciatic.l', 'pudendal.r'],
      lower: ['femoral.r', 'sciatic.l', 'tibial.l', 'common-fibular.r', 'saphenous.l', 'deep-fibular.r'],
    };
    return names[region].map((id) => ({ id, position: anchorOf(id), text: STRUCTURE_BY_ID.get(id)!.name }));
  }, [labels, selected, tract, region]);

  const body = useMemo(() => (layers.skin || map !== 'off' ? {
    key: `${map}|${zone}`, opacity: map === 'off' ? 0.11 : 0.62,
    color: (codes: Uint8Array, o: number, pos: Float32Array, v: number): [number, number, number] => {
      if (map === 'off') return [214, 190, 180];
      const p = surfacePoint(codes, o, pos[v * 3], pos[v * 3 + 1]);
      const name = map === 'dermatomes' ? dermatomeAt(p) : territoryAt(p);
      if (zone && name !== zone) return [70, 74, 86];
      return map === 'dermatomes' ? dermatomeColor(name) : territoryColor(name);
    },
  } : null), [layers.skin, map, zone]);

  const results = STRUCTURES.filter((s) => s.name.toLowerCase().includes(query.trim().toLowerCase()) && (region === 'all' || query || s.region === region));
  const territories = ['Greater occipital', 'Supraclavicular', 'Axillary', 'Radial', 'Median', 'Ulnar', 'Lateral antebrachial cutaneous', 'Medial antebrachial cutaneous', 'Intercostal', 'Iliohypogastric', 'Ilioinguinal', 'Lateral femoral cutaneous', 'Femoral', 'Obturator', 'Posterior femoral cutaneous', 'Saphenous', 'Superficial fibular', 'Deep fibular', 'Sural', 'Medial plantar', 'Lateral plantar', 'Pudendal and sacrococcygeal', 'Ophthalmic (V1)', 'Maxillary (V2)', 'Mandibular (V3)'];
  const pick = (id: string) => setSelected((s) => (s === id ? null : id));

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="space-y-3">
        <ChipRow label="Region">{REGIONS.map((r) => <Chip key={r.id} active={region === r.id} onClick={() => setRegion(r.id)}>{r.label}</Chip>)}<Chip active={isolate} onClick={() => setIsolate(!isolate)}>Isolate region</Chip></ChipRow>
        <AtlasViewer
          label="Three-dimensional nervous system"
          systems={systems}
          meshStyle={nerveMeshStyle({ visible, selected, tract, mode, bone: layers.bone ? 0.17 : 0, muscle: layers.muscle ? 0.16 : 0, cortex: selected && STRUCTURE_BY_ID.get(selected)?.group !== 'brain' ? 0.2 : 0.34 })}
          pickMesh={pickNerveMesh}
          styleKey={styleKey}
          tubes={tubes}
          labels={labelList}
          body={body}
          focus={{ key: region, box: focusRegion.box, view: focusRegion.view }}
          onPick={pick}
          fallback={<Fallback2D label="Nervous system" box={focusRegion.box} onPick={pick} paths={fallbackPaths(visible, selected, tract, mode)} />}
        />
        <ChipRow label="Layers">
          {LAYERS.map((l) => <Chip key={l.id} swatch={l.color} active={layers[l.id]} onClick={() => setLayers((x) => ({ ...x, [l.id]: !x[l.id] }))}>{l.label}</Chip>)}
        </ChipRow>
        <ChipRow label="View">
          <Chip active={labels} onClick={() => setLabels(!labels)}>Labels</Chip>
          <Chip active={mode === 'function'} onClick={() => setMode(mode === 'function' ? 'anatomy' : 'function')}>Colour by sensory / motor</Chip>
          <Chip active={map === 'dermatomes'} onClick={() => { setMap(map === 'dermatomes' ? 'off' : 'dermatomes'); setZone(null); }}>Dermatomes (spinal level)</Chip>
          <Chip active={map === 'nerves'} onClick={() => { setMap(map === 'nerves' ? 'off' : 'nerves'); setZone(null); }}>Named nerve territories</Chip>
          {selected && <Chip onClick={() => setSelected(null)}>Clear selection</Chip>}
        </ChipRow>
        <Legend items={mode === 'function'
          ? [{ color: NERVE_COLORS.sensory, label: 'Afferent (sensory)' }, { color: NERVE_COLORS.motor, label: 'Efferent (motor)' }, { color: NERVE_COLORS.mixed, label: 'Mixed' }, { color: NERVE_COLORS.sympathetic, label: 'Sympathetic' }, { color: NERVE_COLORS.tract, label: 'Connected tract' }, { color: NERVE_COLORS.somatic, label: 'Schematic (dashed)', dashed: true }]
          : [{ color: NERVE_COLORS.somatic, label: 'Peripheral nerve' }, { color: NERVE_COLORS.sympathetic, label: 'Sympathetic' }, { color: NERVE_COLORS.parasympathetic, label: 'Carries parasympathetic' }, { color: NERVE_COLORS.selected, label: 'Selected' }, { color: NERVE_COLORS.tract, label: 'Parents and branches' }, { color: NERVE_COLORS.somatic, label: 'Schematic (dashed)', dashed: true }]} />
        {map !== 'off' && (
          <div className="rounded-lg border border-border bg-card p-3 text-xs">
            <p className="mb-2 font-semibold">{map === 'dermatomes' ? 'Dermatomes: one SPINAL LEVEL each (solid segmental colours).' : 'Peripheral territories: one NAMED NERVE each (pastel).'} Approximate and overlapping; the surface model is schematic.</p>
            <div className="flex max-h-32 flex-wrap gap-1 overflow-auto">
              {(map === 'dermatomes' ? DERMATOME_LEVELS : territories).map((n) => {
                const [r, g, b] = map === 'dermatomes' ? dermatomeColor(n) : territoryColor(n);
                return <Chip key={n} swatch={`rgb(${r},${g},${b})`} active={zone === n} onClick={() => setZone(zone === n ? null : n)}>{n}</Chip>;
              })}
            </div>
          </div>
        )}
      </div>

      <aside className="space-y-3">
        <Panel title="Selected structure"><StructureInfo id={selected ?? ''} /></Panel>
        <Panel title="Find a structure">
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search nerves, roots, brain…" aria-label="Search structures" className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm" />
          <ul className="max-h-64 overflow-auto" aria-label="Structures">
            {results.map((s) => (
              <li key={s.id}><button type="button" aria-pressed={selected === s.id} onClick={() => pick(s.id)} className={`w-full rounded px-2 py-1 text-left text-sm first-letter:uppercase hover:bg-muted ${selected === s.id ? 'bg-primary text-primary-foreground hover:bg-primary' : ''}`}>{s.name}</button></li>
            ))}
            {!results.length && <li className="px-2 py-1 text-muted-foreground">No structure matches.</li>}
          </ul>
        </Panel>
        <Panel title="Key levels: sensation, muscles, reflexes" defaultOpen={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead><tr className="text-muted-foreground"><th className="py-1 pr-2">Level</th><th className="pr-2">Sensory point</th><th className="pr-2">Myotome</th><th>Reflex</th></tr></thead>
              <tbody>
                {KEY_LEVELS.map((k) => (
                  <tr key={k.level} className="border-t border-border align-top">
                    <td className="py-1 pr-2"><button type="button" className="font-semibold text-primary underline" onClick={() => { setMap('dermatomes'); setZone(k.level); }}>{k.level}</button></td>
                    <td className="pr-2">{k.sensory}</td><td className="pr-2">{k.myotome}</td><td>{k.reflex ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
        <Panel title="Localising: root, plexus or nerve?" defaultOpen={false}>
          <ul className="list-disc space-y-1 pl-4">
            <li><b>Root:</b> pain radiating from the spine, one dermatome and myotome that crosses several named nerves, matching reflex loss.</li>
            <li><b>Plexus:</b> patchy deficits spanning several roots and nerves in one limb; paraspinals usually spared.</li>
            <li><b>Peripheral nerve:</b> the deficit stops at one nerve’s territory and muscles, often at a known compression site.</li>
            <li><b>Cord:</b> a sensory level, bilateral or tract-pattern signs, upper motor neuron features, bladder change.</li>
            <li><b>Autonomic:</b> sympathetic fibres leave T1–L2; parasympathetic output is cranial (III, VII, IX, X) and sacral (S2–S4).</li>
          </ul>
        </Panel>
      </aside>
    </div>
  );
}

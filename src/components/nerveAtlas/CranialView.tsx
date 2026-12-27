import { useMemo, useState } from 'react';
import AtlasViewer, { type Label, type Marker } from '@/components/atlas3d/AtlasViewer';
import Fallback2D from '@/components/atlas3d/Fallback2D';
import { Chip, ChipRow, Facts, Legend, Panel } from '@/components/atlas3d/ui';
import { mirror, type Vec3 } from '@/lib/atlas3d/geometry';
import { FORAMINA } from '@/data/atlas3d/anchors';
import { CRANIAL_NERVES } from '@/data/nerveAtlas/cranial';
import { STRUCTURE_BY_ID, STRUCTURE_BY_MESH, type Structure } from '@/data/nerveAtlas/structures';
import { NERVE_COLORS, anchorOf, fallbackPaths, nerveMeshStyle, pickNerveMesh, schematicTubes } from './common';

const SKULL = /^(Frontal|Parietal|Occipital|Temporal|Sphenoid|Ethmoid|Mandible|Maxilla|Zygomatic|Atlas|Axis)/;

function FaceWeakness() {
  const face = (x: number, upper: boolean, lower: boolean, title: string) => (
    <g transform={`translate(${x},0)`}>
      <ellipse cx="55" cy="62" rx="42" ry="54" fill="none" stroke="currentColor" />
      {/* viewer's right = patient's left, the weak side shown */}
      <rect x="55" y="10" width="42" height="50" fill={upper ? '#fb7185' : 'none'} opacity="0.45" />
      <rect x="55" y="62" width="42" height="52" fill={lower ? '#fb7185' : 'none'} opacity="0.45" />
      <path d={upper ? 'M22 30h22M68 34h20' : 'M22 30h22M66 30h22'} stroke="currentColor" fill="none" strokeWidth="2" />
      <circle cx="34" cy="48" r="5" fill="none" stroke="currentColor" /><circle cx="76" cy="48" r={upper ? 7 : 5} fill="none" stroke="currentColor" />
      <path d={lower ? 'M36 90q18 8 38 -1' : 'M36 88q19 12 38 0'} stroke="currentColor" fill="none" strokeWidth="2" />
      <text x="55" y="134" textAnchor="middle" fontSize="11" fill="currentColor">{title}</text>
    </g>
  );
  return (
    <svg viewBox="0 0 240 140" role="img" aria-label="Peripheral facial palsy weakens the forehead and lower face; a central lesion mainly weakens the lower face" className="w-full">
      {face(5, true, true, 'Peripheral (VII)')}{face(125, false, true, 'Central (cortex)')}
    </svg>
  );
}

export default function CranialView({ initial }: { initial?: string | null }) {
  const [id, setId] = useState(CRANIAL_NERVES.some((n) => n.id === initial) ? (initial as string) : 'iii');
  const [division, setDivision] = useState<string | null>(null);
  const [skull, setSkull] = useState(true);
  const [brain, setBrain] = useState(true);
  const [labels, setLabels] = useState(true);
  const [below, setBelow] = useState(false);
  const nerve = CRANIAL_NERVES.find((n) => n.id === id)!;
  const shown = division ? [`${division}.l`, `${division}.r`] : nerve.structures;
  const highlight = new Set(shown);
  const cranial = (s: Structure) => s.group === 'cranial' || (brain && (['brainstem'].includes(s.group) || s.id === 'cortex' || s.id === 'cerebellum' || s.id === 'thalamus'));
  const styleKey = [id, division, skull, brain].join('|');
  const base = nerveMeshStyle({ visible: cranial, selected: shown[0], tract: highlight, mode: 'anatomy', bone: 0, cortex: 0.1 });
  const tubes = useMemo(() => schematicTubes({ visible: (s) => s.group === 'cranial', selected: shown[0], tract: highlight, mode: 'anatomy' }), [styleKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const exits = nerve.exit.map((k) => ({ key: k, ...FORAMINA[k] }));
  const markers: Marker[] = exits.flatMap((e) => [{ id: `${e.key}-l`, position: e.p, radius: 0.0042, color: '#f472b6', ring: true }, { id: `${e.key}-r`, position: mirror(e.p), radius: 0.0042, color: '#f472b6', ring: true }]);
  const labelList: Label[] = !labels ? [] : [
    ...exits.map((e) => ({ id: e.key, position: e.p, text: `${e.name} (${e.nerves})`, tone: 'warn' as const })),
    { id: 'sel', position: anchorOf(shown[0]), text: `${nerve.numeral} ${nerve.name}`, tone: 'strong' as const },
    ...(brain ? (['midbrain', 'pons', 'medulla'] as const).map((s) => ({ id: s, position: anchorOf(s), text: STRUCTURE_BY_ID.get(s)!.name })) : []),
  ];
  const box: [Vec3, Vec3] = [[-0.085, 1.485, -0.07], [0.085, 1.66, 0.09]];
  const pickStructure = (picked: string) => {
    const found = CRANIAL_NERVES.find((n) => n.structures.includes(picked));
    if (found) { setId(found.id); setDivision(picked.startsWith('cn-v') ? picked.split('.')[0] : null); }
  };

  return (
    <div className="space-y-3">
      <ChipRow label="Cranial nerve">
        {CRANIAL_NERVES.map((n) => <Chip key={n.id} active={id === n.id} title={n.name} onClick={() => { setId(n.id); setDivision(null); }}><b>{n.numeral}</b><span className="hidden sm:inline">{n.name}</span></Chip>)}
      </ChipRow>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-3">
          <AtlasViewer
            label="Head, brain, brainstem and cranial nerves"
            systems={['nervous', 'skeletal']}
            meshStyle={(name, system) => {
              if (system === 'skeletal') return skull && SKULL.test(name) ? { color: NERVE_COLORS.bone, opacity: 0.09 } : null;
              if (/^(Sclera|Cornea)\./.test(name)) return { color: '#e2e8f0', opacity: 0.3 };
              return base(name, system);
            }}
            pickMesh={(name) => (STRUCTURE_BY_MESH.get(name)?.group === 'cranial' ? pickNerveMesh(name) : null)}
            styleKey={styleKey}
            tubes={tubes}
            markers={markers}
            labels={labelList}
            focus={{ key: `head|${below}`, box, view: below ? 'bottom' : 'oblique' }}
            onPick={pickStructure}
            fallback={<Fallback2D label="Cranial nerves" box={box} onPick={pickStructure} paths={fallbackPaths((s) => s.group === 'cranial', shown[0], highlight, 'anatomy')} />}
          />
          <ChipRow label="View">
            {id === 'v' && [['cn-v1', 'V1 ophthalmic'], ['cn-v2', 'V2 maxillary'], ['cn-v3', 'V3 mandibular']].map(([k, t]) => <Chip key={k} active={division === k} onClick={() => setDivision(division === k ? null : k)}>{t}</Chip>)}
            <Chip active={skull} onClick={() => setSkull(!skull)}>Skull</Chip>
            <Chip active={brain} onClick={() => setBrain(!brain)}>Brain and brainstem</Chip>
            <Chip active={labels} onClick={() => setLabels(!labels)}>Labels</Chip>
            <Chip active={below} onClick={() => setBelow(!below)}>Base of brain (from below)</Chip>
          </ChipRow>
          <Legend items={[{ color: NERVE_COLORS.selected, label: 'Selected nerve' }, { color: NERVE_COLORS.tract, label: 'Its divisions / other side' }, { color: '#f472b6', label: 'Skull exit (approximate marker)' }]} />
        </div>
        <aside className="space-y-3">
          <Panel title={`CN ${nerve.numeral} — ${nerve.name}`} key={id}>
            <Facts items={[
              ['Type', nerve.type], ['Origin', nerve.origin], ['Skull exit', nerve.exit.map((k) => FORAMINA[k].name).join('; ')], ['Branches', nerve.branches], ['Destinations', nerve.destinations], ['Parasympathetic', nerve.parasympathetic], ['Bedside test', nerve.test], ['Common lesion patterns', nerve.lesions],
            ]} />
          </Panel>
          {(id === 'vii') && <Panel title="Central versus peripheral facial weakness"><FaceWeakness /><p className="text-xs text-muted-foreground">Patient’s left side is shaded. A tendency, not an absolute rule: brainstem lesions can produce a peripheral pattern.</p></Panel>}
          <Panel title="Exit map" defaultOpen={false}>
            <ul className="space-y-1">{Object.values(FORAMINA).map((f) => <li key={f.name}><b>{f.name}:</b> {f.nerves}</li>)}</ul>
          </Panel>
        </aside>
      </div>
    </div>
  );
}

import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AtlasViewer, { type Label, type Marker } from '@/components/atlas3d/AtlasViewer';
import Fallback2D from '@/components/atlas3d/Fallback2D';
import { Chip, ChipRow, Facts, Legend, Panel } from '@/components/atlas3d/ui';
import type { AtlasSystem } from '@/lib/atlas3d/loader';
import type { Vec3 } from '@/lib/atlas3d/geometry';
import { VESSELS, VESSEL_BY_ID, flowPath, originAndEnd, tractOf, type BodyRegion, type Vessel } from '@/data/vascularAtlas/vessels';
import { SCAN_SITES } from '@/data/vascularAtlas/pathology';
import { LUNG_BLOBS, ORGAN_BLOBS, PULSES, VESSEL_COLORS, VESSEL_ROUTES, colourOfVessel, pickVesselMesh, routePoint, vesselName } from './common';
import { VESSEL_BY_MESH } from '@/data/vascularAtlas/vessels';

type RegionId = 'all' | BodyRegion | 'hand' | 'foot';

const REGIONS: { id: RegionId; label: string; box: [Vec3, Vec3]; view: 'front' | 'oblique'; vessel: BodyRegion[]; labels: string[] }[] = [
  { id: 'all', label: 'Whole body', box: [[-0.36, 0, -0.12], [0.36, 1.71, 0.12]], view: 'front', vessel: [], labels: ['arch', 'abdominal-aorta', 'ivc', 'femoral-a.r', 'great-saphenous-v.l', 'brachial-a.r', 'cephalic-v.l', 'ijv.r'] },
  { id: 'head', label: 'Head & neck', box: [[-0.11, 1.38, -0.1], [0.11, 1.71, 0.1]], view: 'oblique', vessel: ['head'], labels: ['cca.l', 'ica.l', 'eca.l', 'vertebral-a.l', 'basilar-a', 'mca.l', 'aca.l', 'pca.l', 'pcom.l', 'acom', 'ijv.r', 'sss'] },
  { id: 'thorax', label: 'Thorax & heart', box: [[-0.14, 1.2, -0.09], [0.14, 1.46, 0.09]], view: 'front', vessel: ['thorax'], labels: ['arch', 'svc', 'brachiocephalic-trunk', 'pulmonary-trunk', 'lad', 'rca', 'lcx', 'coronary-sinus', 'pv-ls', 'azygos'] },
  { id: 'abdomen', label: 'Abdomen', box: [[-0.14, 0.98, -0.08], [0.14, 1.23, 0.09]], view: 'front', vessel: ['abdomen'], labels: ['celiac', 'splenic-a', 'common-hepatic-a', 'sma', 'ima', 'renal-a.r', 'portal-v', 'splenic-v', 'smv', 'hepatic-v', 'renal-v.l', 'gonadal-v.l'] },
  { id: 'pelvis', label: 'Pelvis', box: [[-0.13, 0.8, -0.1], [0.13, 1.04, 0.08]], view: 'front', vessel: ['pelvis'], labels: ['common-iliac-a.r', 'common-iliac-v.l', 'internal-iliac-a.l', 'external-iliac-a.r', 'external-iliac-v.r', 'gluteal-a.l'] },
  { id: 'upper', label: 'Upper limb (L)', box: [[0.02, 0.7, -0.09], [0.32, 1.45, 0.08]], view: 'front', vessel: ['upper'], labels: ['axillary-a.l', 'brachial-a.l', 'radial-a.l', 'ulnar-a.l', 'cephalic-v.l', 'basilic-v.l', 'median-cubital-v.l', 'brachial-v.l'] },
  { id: 'hand', label: 'Hand (L)', box: [[0.2, 0.69, -0.02], [0.34, 0.9, 0.08]], view: 'front', vessel: ['upper'], labels: ['radial-a.l', 'ulnar-a.l', 'superficial-palmar-arch.l', 'deep-palmar-arch.l', 'superficial-hand-v.l'] },
  { id: 'lower', label: 'Lower limb', box: [[-0.17, 0, -0.1], [0.17, 0.95, 0.09]], view: 'front', vessel: ['lower'], labels: ['femoral-a.r', 'femoral-v.l', 'deep-femoral-a.l', 'popliteal-a.r', 'great-saphenous-v.l', 'small-saphenous-v.r', 'anterior-tibial-a.l', 'posterior-tibial-a.r'] },
  { id: 'foot', label: 'Foot (L)', box: [[0.03, 0, -0.1], [0.16, 0.14, 0.09]], view: 'oblique', vessel: ['lower'], labels: ['dorsalis-pedis.l', 'plantar-a.l', 'posterior-tibial-a.l', 'dorsal-foot-v.l', 'plantar-v.l'] },
];

const LAYERS = [
  { id: 'arteries', label: 'Systemic arteries', color: VESSEL_COLORS.artery }, { id: 'veins', label: 'Systemic veins', color: VESSEL_COLORS.vein }, { id: 'heart', label: 'Heart', color: VESSEL_COLORS.leftHeart },
  { id: 'pulmonary', label: 'Pulmonary circulation', color: VESSEL_COLORS.pulmonaryArtery }, { id: 'portal', label: 'Portal system', color: VESSEL_COLORS.portal },
  { id: 'lungs', label: 'Lungs (schematic)', color: '#f4a3b4' }, { id: 'organs', label: 'Organs (schematic)', color: '#a8553a' }, { id: 'bone', label: 'Skeleton', color: VESSEL_COLORS.bone }, { id: 'skin', label: 'Body surface', color: '#c9b7ae' }, { id: 'pulses', label: 'Pulse points', color: '#f472b6' },
] as const;
type LayerId = (typeof LAYERS)[number]['id'];

/** Schematic transverse view of a vein and artery under increasing probe pressure. */
function Compression() {
  const [site, setSite] = useState(SCAN_SITES[0].id);
  const [pressure, setPressure] = useState(0);
  const s = SCAN_SITES.find((x) => x.id === site)!;
  const artery = { x: 110 - s.veinSide * 34, y: 70 };
  const vein = { x: 110 + s.veinSide * 26, y: 70 + s.veinDepth * 70 };
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1">{SCAN_SITES.map((x) => <Chip key={x.id} active={site === x.id} onClick={() => setSite(x.id)}>{x.name}</Chip>)}</div>
      <svg viewBox="0 0 220 120" className="w-full rounded-md bg-slate-950" role="img" aria-label={`Schematic of ${s.name}: with probe pressure ${pressure}% the vein flattens while the artery stays round`}>
        <rect x="30" y={2 + pressure * 0.09} width="160" height="14" rx="4" fill="#94a3b8" />
        <ellipse cx={vein.x} cy={vein.y + pressure * 0.05} rx={23 + pressure * 0.05} ry={Math.max(0.8, 17 * (1 - pressure / 100))} fill="#1d4ed8" stroke="#bfdbfe" />
        <circle cx={artery.x} cy={artery.y} r="15" fill="#b91c1c" stroke="#fecaca" strokeWidth="3" />
        <text x={artery.x} y={artery.y + 3} textAnchor="middle" fontSize="9" fill="#fff">A</text>
        <text x={vein.x} y={vein.y + 32} textAnchor="middle" fontSize="9" fill="#bfdbfe">V</text>
        <text x="6" y="114" fontSize="8" fill="#cbd5e1">Schematic, not an ultrasound image</text>
      </svg>
      <label className="flex items-center gap-2 text-xs">Probe pressure<input type="range" min={0} max={100} value={pressure} onChange={(e) => setPressure(Number(e.target.value))} className="flex-1" /></label>
      <Facts items={[['Artery', s.artery], ['Vein', s.vein], ['Relationship', s.relation]]} />
      {s.view && <Link to={`/ultrasound-lab?view=${s.view}`} className="text-primary underline">Open this window in the 3D Ultrasound Lab →</Link>}
      <p className="text-xs text-muted-foreground">Compression and Doppler help but are not absolute: thrombus stops a vein compressing, firm pressure flattens arteries in shock, and venous Doppler can look pulsatile near the heart. Trace the vessel and use both.</p>
    </div>
  );
}

export default function BodyView({ initial }: { initial?: string | null }) {
  const [layers, setLayers] = useState<Record<LayerId, boolean>>({ arteries: true, veins: true, heart: true, pulmonary: true, portal: true, lungs: false, organs: false, bone: true, skin: true, pulses: false });
  const [region, setRegion] = useState<RegionId>('all');
  const [isolate, setIsolate] = useState(false);
  const [labels, setLabels] = useState(true);
  const [selected, setSelected] = useState<string | null>(initial && VESSEL_BY_ID.has(initial) ? initial : null);
  const [query, setQuery] = useState('');
  const cfg = REGIONS.find((r) => r.id === region)!;
  const tract = useMemo(() => (selected ? tractOf(selected) : new Set<string>()), [selected]);

  const inLayer = (v: Vessel) => {
    if (v.kind === 'chamber' || v.circuit === 'coronary') return layers.heart;
    if (v.circuit === 'pulmonary') return layers.pulmonary;
    if (v.circuit === 'portal') return layers.portal;
    return v.kind === 'artery' ? layers.arteries : layers.veins;
  };
  const visible = (v: Vessel) => {
    if (tract.has(v.id)) return true;
    if (!inLayer(v)) return false;
    return !isolate || region === 'all' || cfg.vessel.includes(v.region);
  };
  const styleKey = [selected, region, isolate, ...Object.values(layers)].join('|');
  const systems: AtlasSystem[] = ['cardiovascular', ...(layers.bone ? ['skeletal' as const] : [])];
  const meshStyle = (name: string, system: AtlasSystem) => {
    if (system === 'skeletal') return layers.bone && !/tooth|incisor|canine|premolar|molar/.test(name) ? { color: VESSEL_COLORS.bone, opacity: 0.12 } : null;
    const v = VESSEL_BY_MESH.get(name);
    if (!v || !visible(v)) return null;
    const isSelected = v.id === selected, inTract = tract.has(v.id);
    const heart = v.kind === 'chamber';
    let opacity = heart ? 0.72 : 1;
    if (selected && !inTract) opacity = 0.1;
    return { color: isSelected ? VESSEL_COLORS.selected : colourOfVessel(v), opacity, glow: isSelected };
  };

  const labelList: Label[] = [
    ...(!labels ? [] : (selected ? [...new Set([selected, ...flowPath(selected), ...tract])] : cfg.labels).slice(0, 16)
      .map((id) => ({ id, position: VESSEL_ROUTES[id] ? routePoint(id, 0.5) : ([0.02, 1.3, 0.04] as Vec3), text: vesselName(id), tone: id === selected ? 'strong' as const : 'default' as const }))),
    ...(layers.pulses ? PULSES.map((p) => ({ id: `pulse-${p.id}`, position: p.position, text: p.name, tone: 'warn' as const })) : []),
  ];
  const markers: Marker[] = layers.pulses ? PULSES.map((p) => ({ id: p.id, position: p.position, radius: 0.009, color: '#f472b6', ring: true })) : [];
  const blobs = useMemo(() => [...(layers.lungs ? LUNG_BLOBS : []), ...(layers.organs ? ORGAN_BLOBS : [])], [layers.lungs, layers.organs]);
  const pick = (id: string) => setSelected((s) => (s === id ? null : id));
  const current = selected ? VESSEL_BY_ID.get(selected)! : null;
  const results = VESSELS.filter((v) => v.name.toLowerCase().includes(query.trim().toLowerCase()) && (query || region === 'all' || cfg.vessel.includes(v.region)));
  const blood = (v: Vessel) => {
    if (v.kind === 'chamber') return v.id === 'la' || v.id === 'lv' ? 'Oxygen-rich' : 'Oxygen-poor';
    if (v.circuit === 'pulmonary') return v.kind === 'artery' ? 'Oxygen-poor (pulmonary exception)' : 'Oxygen-rich (pulmonary exception)';
    return v.kind === 'artery' ? 'Oxygen-rich' : v.circuit === 'portal' ? 'Partly deoxygenated, nutrient-rich' : 'Oxygen-poor';
  };
  const fallback = VESSELS.filter((v) => visible(v) && VESSEL_ROUTES[v.id]).map((v) => ({ id: v.id, name: v.name, points: VESSEL_ROUTES[v.id], color: colourOfVessel(v), active: selected === v.id }));

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="space-y-3">
        <ChipRow label="Region">{REGIONS.map((r) => <Chip key={r.id} active={region === r.id} onClick={() => setRegion(r.id)}>{r.label}</Chip>)}<Chip active={isolate} onClick={() => setIsolate(!isolate)}>Isolate region</Chip></ChipRow>
        <AtlasViewer label="Three-dimensional arterial and venous circulation" systems={systems} meshStyle={meshStyle} pickMesh={pickVesselMesh} styleKey={styleKey}
          labels={labelList} markers={markers} blobs={blobs}
          body={layers.skin ? { key: 'skin', opacity: 0.09, color: () => [214, 190, 180] } : null}
          focus={{ key: region, box: cfg.box, view: cfg.view }} onPick={pick}
          fallback={<Fallback2D label="Circulation" box={cfg.box} onPick={pick} paths={fallback} />} />
        <ChipRow label="Layers">{LAYERS.map((l) => <Chip key={l.id} swatch={l.color} active={layers[l.id]} onClick={() => setLayers((x) => ({ ...x, [l.id]: !x[l.id] }))}>{l.label}</Chip>)}<Chip active={labels} onClick={() => setLabels(!labels)}>Labels</Chip>{selected && <Chip onClick={() => setSelected(null)}>Clear selection</Chip>}</ChipRow>
        <Legend items={[{ color: VESSEL_COLORS.artery, label: 'Systemic artery' }, { color: VESSEL_COLORS.vein, label: 'Systemic vein' }, { color: VESSEL_COLORS.pulmonaryArtery, label: 'Pulmonary ARTERY (oxygen-poor)' }, { color: VESSEL_COLORS.pulmonaryVein, label: 'Pulmonary VEIN (oxygen-rich)' }, { color: VESSEL_COLORS.portal, label: 'Portal vein' }, { color: VESSEL_COLORS.selected, label: 'Selected' }]} />
        <p className="text-xs text-muted-foreground">Arteries carry blood AWAY from the heart and veins TOWARD it — that definition, not oxygen content, names a vessel. Red and blue are a drawing convention.</p>
      </div>
      <aside className="space-y-3">
        <Panel title="Selected vessel">
          {current ? (
            <div>
              <h3 className="mb-2 font-serif text-lg">{current.name}</h3>
              <Facts items={[
                ['Type', `${current.kind === 'chamber' ? 'Heart chamber' : current.kind === 'artery' ? 'Artery / outflow' : 'Vein'} · ${current.circuit} circulation${current.depth ? ` · ${current.depth}` : ''}`], ['Blood', blood(current)],
                ['Origin', originAndEnd(current.id).origin], ['Termination', originAndEnd(current.id).end],
                ['Flow route', current.kind === 'chamber' ? undefined : flowPath(current.id).map(vesselName).join(' → ')],
                [current.kind === 'vein' ? 'Drains' : 'Supplies', current.supplies], ['Landmarks', current.landmark], ['Notes', current.note],
              ]} />
              <p className="mt-2 text-xs text-muted-foreground">Highlighted: route to the heart, this vessel and every {current.kind === 'vein' ? 'tributary' : 'branch'}.</p>
            </div>
          ) : <p className="text-muted-foreground">Select a vessel in the model or the list.</p>}
        </Panel>
        <Panel title="Find a vessel">
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search vessels…" aria-label="Search vessels" className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm" />
          <ul className="max-h-64 overflow-auto" aria-label="Vessels">
            {results.map((v) => <li key={v.id}><button type="button" aria-pressed={selected === v.id} onClick={() => pick(v.id)} className={`flex w-full items-center gap-2 rounded px-2 py-1 text-left text-sm hover:bg-muted ${selected === v.id ? 'bg-primary text-primary-foreground hover:bg-primary' : ''}`}><span className="h-2 w-2 flex-none rounded-full" style={{ background: colourOfVessel(v) }} aria-hidden="true" />{v.name}</button></li>)}
            {!results.length && <li className="px-2 py-1 text-muted-foreground">No vessel matches.</li>}
          </ul>
        </Panel>
        <Panel title="Artery or vein on ultrasound?" defaultOpen={false}><Compression /></Panel>
        <Panel title="Neurovascular relationships" defaultOpen={false}>
          <ul className="list-disc space-y-1 pl-4">
            <li>Neck: IJ, carotid and vagus share the carotid sheath.</li>
            <li>Axilla and arm: brachial plexus cords around the axillary artery; median nerve with the brachial artery.</li>
            <li>Intercostal space, top to bottom: vein, artery, nerve.</li>
            <li>Groin, lateral to medial: nerve, artery, vein.</li>
            <li>Popliteal fossa, superficial to deep: nerve, vein, artery.</li>
          </ul>
          <Link to="/nerve-atlas" className="text-primary underline">See the nerves in the Neural Atlas →</Link>
        </Panel>
      </aside>
    </div>
  );
}

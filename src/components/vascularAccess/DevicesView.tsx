import { useCallback, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import AtlasViewer, { type Label, type Marker, type Tube } from '@/components/atlas3d/AtlasViewer';
import SchematicViewer from '@/components/atlas3d/SchematicViewer';
import Fallback2D from '@/components/atlas3d/Fallback2D';
import { Chip, ChipRow, Facts, Legend, Panel } from '@/components/atlas3d/ui';
import type { AtlasSystem } from '@/lib/atlas3d/loader';
import { LUNG_BLOBS, VESSEL_COLORS, VESSEL_ROUTES, pickVesselMesh } from '@/components/vascularAtlas/common';
import { VESSEL_BY_ID, VESSEL_BY_MESH } from '@/data/vascularAtlas/vessels';
import { DEVICES, DEVICE_BY_ID, FAMILIES } from '@/data/vascularAccess/devices';
import { ROUTES, CAJ, vessel } from '@/data/vascularAccess/routes';
import { FLOW_EXAMPLES, relativeFlow } from '@/data/vascularAccess/selection';
import { SOURCES } from '@/data/vascularAccess/sources';
import { CARE_FOR_DEVICE } from '@/data/vascularAccess/care';
import { buildCloseup } from './deviceScenes';

const LAYERS = [{ id: 'skin', label: 'Body surface' }, { id: 'bone', label: 'Skeleton' }, { id: 'arteries', label: 'Nearby arteries' }, { id: 'nerves', label: 'Nearby nerves' }, { id: 'lungs', label: 'Lungs (schematic)' }] as const;
type Layer = (typeof LAYERS)[number]['id'];

const SKIN = () => [201, 183, 174] as [number, number, number];
const ROUTE_VEINS = /^(basilic|cephalic|brachial|median-cubital|axillary|subclavian|bcv|svc|ijv|femoral|external-iliac|common-iliac|ivc|superficial-hand)(-v)?(\.r|\.l)?(-thoracic)?$|^bcv\.[rl]$/;

const bulletList = (items: string[]) => <ul className="list-disc space-y-0.5 pl-4">{items.map((i) => <li key={i}>{i}</li>)}</ul>;

export default function DevicesView() {
  const [search, setSearch] = useSearchParams();
  const id = DEVICE_BY_ID.has(search.get('device') ?? '') ? (search.get('device') as string) : 'picc';
  const device = DEVICE_BY_ID.get(id)!;
  const [variant, setVariant] = useState<string | null>(null);
  const [compare, setCompare] = useState(false);
  const [labels, setLabels] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [layers, setLayers] = useState<Record<Layer, boolean>>({ skin: true, bone: true, arteries: true, nerves: false, lungs: false });

  const chosen = device.variants?.find((v) => v.id === variant) ?? device.variants?.[0];
  const routeKey = chosen?.route ?? device.route;
  const route = useMemo(() => ROUTES[routeKey](), [routeKey]);

  const select = (next: string) => {
    setVariant(null);
    setSearch((prev) => { const p = new URLSearchParams(prev); p.set('device', next); p.set('view', 'devices'); return p; }, { replace: true });
  };

  const tubes = useMemo<Tube[]>(() => {
    const list: Tube[] = [];
    if (compare) for (const other of DEVICES) if (other.id !== id && other.id !== 'io') {
      const r = ROUTES[other.route]();
      list.push({ id: `c-${other.id}`, points: r.inside, radius: 0.0013, color: other.color, opacity: 0.45 });
      list.push({ id: `co-${other.id}`, points: r.outside, radius: 0.0013, color: other.color, opacity: 0.3 });
    }
    const thick = device.family === 'Dialysis' ? 0.0036 : id === 'piv' || id === 'art-radial' ? 0.0017 : 0.0025;
    if (id === 'io') list.push({ id: 'io', points: route.inside, radius: 0.0026, color: device.color });
    else {
      list.push({ id: 'inside', points: route.inside, radius: thick, color: device.color, glow: true });
      list.push({ id: 'outside', points: route.outside, radius: thick * 1.1, color: device.color, opacity: 0.95 });
    }
    if (id.startsWith('hd')) {
      list.push({ id: 'limb-red', points: route.outside.map(([x, y, z]) => [x + 0.006, y, z + 0.002]), radius: 0.0022, color: '#ef4444' });
      list.push({ id: 'limb-blue', points: route.outside.map(([x, y, z]) => [x - 0.006, y, z + 0.002]), radius: 0.0022, color: '#3b82f6' });
    }
    return list;
  }, [compare, id, route, device]);

  const markers = useMemo<Marker[]>(() => {
    const list: Marker[] = [
      { id: 'tip', position: route.tip, radius: 0.0052, color: '#fde047' },
      { id: 'skin', position: route.skin, radius: 0.0055, color: '#f8fafc', ring: true },
    ];
    if (route.cuff) list.push({ id: 'cuff', position: route.cuff, radius: 0.0065, color: '#ffffff' });
    if (route.reservoir) list.push({ id: 'res', position: route.reservoir, radius: 0.0115, color: device.color, ring: true });
    if (device.central === true) list.push({ id: 'caj', position: CAJ, radius: 0.009, color: '#22c55e', ring: true });
    return list;
  }, [route, device]);

  const sceneLabels = useMemo<Label[]>(() => {
    if (!labels) return [];
    const list: Label[] = [
      { id: 'tip', position: route.tip, text: id === 'io' ? 'Needle tip in marrow' : 'Catheter tip', tone: 'strong' },
      { id: 'skin', position: route.skin, text: route.reservoir ? 'Skin over reservoir' : route.cuff ? 'Chest exit site' : 'Skin entry' },
    ];
    if (route.cuff) list.push({ id: 'cuff', position: route.cuff, text: 'Dacron cuff (in tunnel)' });
    if (device.central === true) list.push({ id: 'caj', position: CAJ, text: 'Cavoatrial junction' });
    const near = (vid: string, text: string, f = 0.5) => { const p = vessel(vid); list.push({ id: vid, position: p[Math.floor(p.length * f)], text }); };
    if (['picc', 'midline', 'extended', 'armport'].includes(id)) { near('basilic-v.r', 'Basilic v.', 0.55); near('cephalic-v.r', 'Cephalic v.', 0.6); }
    if (device.central === true) { near('svc', 'SVC'); near('subclavian-v.r', 'Subclavian v.'); near('ijv.r', 'R internal jugular v.', 0.45); }
    if (id === 'piv') near('cephalic-v.r', 'Cephalic v.', 0.32);
    if (routeKey === 'cvc-fem' || routeKey === 'art-femoral') { near('femoral-v.r', 'Femoral v.', 0.8); if (layers.arteries) near('femoral-a.r', 'Femoral a.', 0.15); }
    if (id === 'art-radial' && routeKey === 'art-radial') near('radial-a.r', 'Radial artery', 0.7);
    list.push({ id: 'side', position: [-0.2, 1.62, 0], text: 'Patient RIGHT' });
    return list;
  }, [labels, route, device, id, routeKey, layers.arteries]);

  const systems: AtlasSystem[] = ['cardiovascular', ...(layers.bone ? ['skeletal' as const] : []), ...(layers.nerves && device.nerves.length ? ['nervous' as const] : [])];
  const meshStyle = useCallback((name: string, system: AtlasSystem) => {
    if (system === 'skeletal') return layers.bone && !/tooth|incisor|canine|premolar|molar/.test(name) ? { color: VESSEL_COLORS.bone, opacity: 0.13 } : null;
    if (system === 'nervous') return layers.nerves && device.nerves.includes(name) ? { color: '#f6d94b', opacity: 0.9 } : null;
    const v = VESSEL_BY_MESH.get(name);
    if (!v) return null;
    if (v.circuit === 'coronary' || v.circuit === 'portal') return null;
    if (v.kind === 'chamber') return { color: VESSEL_COLORS.rightHeart, opacity: 0.16 };
    if (v.circuit === 'pulmonary') return null;
    // veins the catheters use stay readable; other tributaries recede
    if (v.kind === 'vein') return { color: VESSEL_COLORS.vein, opacity: ROUTE_VEINS.test(v.id) ? 0.3 : 0.1 };
    if (layers.arteries && device.arteries.includes(v.id)) return { color: VESSEL_COLORS.artery, opacity: device.central === 'none' ? 0.42 : 0.62 };
    return null;
  }, [layers, device]);

  const [box, viewKey] = [route.focus, `${routeKey}`];
  const buildClose = useCallback(() => buildCloseup(id), [id]);
  const closeParams = useMemo(() => ({ labels }), [labels]);

  return (
    <div className="space-y-3">
      {FAMILIES.map((family) => (
        <ChipRow key={family} label={family}>
          {DEVICES.filter((d) => d.family === family).map((d) => <Chip key={d.id} active={id === d.id} swatch={d.color} onClick={() => select(d.id)}>{d.short}</Chip>)}
        </ChipRow>
      ))}
      {device.variants && (
        <ChipRow label="Route">
          {device.variants.map((v) => <Chip key={v.id} active={chosen?.id === v.id} onClick={() => setVariant(v.id)}>{v.label}</Chip>)}
        </ChipRow>
      )}

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="space-y-2">
          <AtlasViewer
            label={`Whole-body 3D route of the ${device.name}`}
            systems={systems} meshStyle={meshStyle} pickMesh={pickVesselMesh}
            styleKey={`${id}|${Object.values(layers).join()}`}
            tubes={tubes} markers={markers} labels={sceneLabels}
            blobs={layers.lungs ? LUNG_BLOBS : []}
            body={layers.skin ? { key: 'skin', opacity: 0.1, color: SKIN } : null}
            focus={{ key: viewKey, box, view: 'front' }}
            heightClass="h-[62vh] min-h-[380px] lg:h-[760px]"
            onPick={() => undefined}
            fallback={<Fallback2D label={`${device.name} route`} box={box} onPick={() => undefined}
              paths={[...['basilic-v.r', 'cephalic-v.r', 'axillary-v.r', 'subclavian-v.r', 'ijv.r', 'bcv.r', 'bcv.l', 'svc', 'femoral-v.r', 'ivc'].map((v) => ({ id: v, name: VESSEL_BY_ID.get(v)!.name, points: VESSEL_ROUTES[v], color: '#3f73e0' })), { id: 'route', name: device.name, points: [...route.outside, ...route.inside], color: device.color, active: true }]} />}
          />
          <ChipRow label="Layers">
            {LAYERS.map((l) => <Chip key={l.id} active={layers[l.id]} onClick={() => setLayers((s) => ({ ...s, [l.id]: !s[l.id] }))}>{l.label}</Chip>)}
            <Chip active={labels} onClick={() => setLabels(!labels)}>Labels</Chip>
            <Chip active={compare} onClick={() => setCompare(!compare)}>Compare all routes</Chip>
          </ChipRow>
          <Legend items={[{ color: device.color, label: `${device.short} catheter` }, { color: VESSEL_COLORS.vein, label: 'Veins' }, { color: VESSEL_COLORS.artery, label: 'Arteries' }, { color: '#f6d94b', label: 'Nerves' }, { color: '#fde047', label: 'Tip' }, { color: '#22c55e', label: 'Cavoatrial junction' }]} />
          <p className="text-xs text-muted-foreground">Veins and arteries are the reference model’s own; catheters follow their centrelines. Skin entry, tunnels, cuffs, reservoirs and the atrial extension are schematic. Shown on the patient’s right; either side may be used.</p>
        </div>

        <div className="space-y-2">
          <div className="rounded-lg border border-border bg-card p-3" data-testid="device-card">
            <h2 className="font-serif text-xl">{device.name}</h2>
            <p className="mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold text-slate-950" style={{ background: device.central === true ? '#86efac' : device.central === false ? '#fde68a' : '#fca5a5' }}>
              {device.central === true ? 'CENTRAL: tip in a central vein' : device.central === false ? 'PERIPHERAL: not a central line' : device.id === 'io' ? 'NOT a vein catheter' : 'ARTERIAL: not for IV drugs'}
            </p>
            <p className="mt-2 text-sm">{device.summary}</p>
            <div className="mt-2 text-sm">
              <Facts items={[['Course', device.path], ['Tip', device.tip], ['Typical duration', device.dwell], ['Size', device.size], ['Lumens', device.lumens], ['Nearby structures', device.nearby], ['Identify it', device.identify]]} />
            </div>
          </div>
          <Panel title="Reasons to choose it">{bulletList(device.uses)}</Panel>
          <Panel title="Avoid, contraindications and precautions">{bulletList(device.avoid)}</Panel>
          <Panel title="Main risks" defaultOpen={false}>{bulletList(device.risks)}</Panel>
          <Panel title="Sources for this device" defaultOpen={false}>
            <ul className="space-y-1">{device.sources.map((s) => <li key={s}><a href={SOURCES[s].url} target="_blank" rel="noreferrer" className="text-primary underline">{SOURCES[s].label}</a></li>)}</ul>
          </Panel>
          <p className="text-sm"><Link to={`/vascular-access-atlas?view=care&plan=${CARE_FOR_DEVICE[id]}`} className="text-primary underline">Care checklist for this device →</Link></p>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <section className="space-y-2" aria-label="Magnified device cutaway">
          <h2 className="text-sm font-semibold">Magnified cutaway: tip{id === 'tunneled' ? ' and cuff' : id.includes('port') ? ', reservoir and needle' : ' and lumens'}</h2>
          <SchematicViewer label={`Magnified schematic of the ${device.name}`} sceneKey={id} build={buildClose} params={closeParams} playing={playing}
            heightClass="h-[300px] sm:h-[420px]" fallback={<p className="text-xs">{device.tip} {device.lumens}</p>} />
          <ChipRow label="Animation"><Chip active={playing} onClick={() => setPlaying(!playing)}>{playing ? 'Pause flow' : 'Play flow'}</Chip></ChipRow>
          <p className="text-xs text-muted-foreground">Schematic, not to scale between devices, and not a manufacturer drawing.</p>
        </section>
        <Panel title="Why short and wide flows fastest">
          <p>For smooth laminar flow of one fluid at one pressure, flow scales with <strong>radius⁴ ÷ length</strong>. Twice the radius is 16 times the flow; twice the length halves it.</p>
          <ul className="space-y-1.5" aria-label="Idealised relative flow">
            {FLOW_EXAMPLES.map((f) => {
              const rel = relativeFlow(f.id_mm, f.length_mm);
              return (
                <li key={f.id} className="text-xs">
                  <span className="flex justify-between gap-2"><span>{f.label} <span className="text-muted-foreground">({f.id_mm} mm × {f.length_mm / 10} cm)</span></span><strong>{rel < 0.1 ? rel.toFixed(2) : rel.toFixed(1)}×</strong></span>
                  <span className="mt-0.5 block h-1.5 rounded bg-muted"><span className="block h-1.5 rounded bg-primary" style={{ width: `${Math.max(2, Math.min(100, (Math.log10(rel) + 2) / 3.4 * 100))}%` }} /></span>
                </li>
              );
            })}
          </ul>
          <p className="text-xs text-muted-foreground">Relative to a short 18 G, bars on a log scale, using assumed round internal diameters. Real flow depends on the product, fluid viscosity (blood is slower), pressure, turbulence and connectors: use the printed flow rate. Gauge numbers fall as bore rises; French numbers rise with outer diameter.</p>
        </Panel>
      </div>
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import AtlasViewer, { type Flow, type Label, type Marker, type Tube } from '@/components/atlas3d/AtlasViewer';
import Fallback2D from '@/components/atlas3d/Fallback2D';
import { Chip, ChipRow, Legend, Panel, Transport } from '@/components/atlas3d/ui';
import { mirror, type Vec3 } from '@/lib/atlas3d/geometry';
import { STRUCTURES, STRUCTURE_BY_ID, tractOf, traceTo, type Structure } from '@/data/nerveAtlas/structures';
import { NERVE_COLORS, StructureInfo, VESSEL_ROUTES, anchorOf, fallbackPaths, joinedRoute, nerveMeshStyle, pickNerveMesh, schematicTubes } from './common';

type PlexusId = 'cervical' | 'brachial' | 'lumbar' | 'sacral';

const PLEXUSES: Record<PlexusId, {
  label: string; box: [Vec3, Vec3]; groups: string[]; landmarks: string[]; markers: { p: Vec3; text: string }[]; artery?: string[]; targets: string[]; summary: string; lesion: string; view: 'front' | 'oblique' | 'back';
}> = {
  cervical: {
    label: 'Cervical C1–C4', box: [[-0.02, 1.2, -0.08], [0.16, 1.62, 0.08]], view: 'oblique', groups: ['cervical'],
    landmarks: ['Sternocleidomastoid muscle.l', 'Scalenus anterior muscle.l', 'Scalenus medius muscle.l', 'Diaphragm'],
    markers: [{ p: [0.053, 1.497, -0.004], text: 'Posterior border of SCM (nerve point)' }],
    targets: ['phrenic', 'ansa', 'great-auricular', 'lesser-occipital', 'transverse-cervical-n', 'supraclavicular'],
    summary: 'Ventral rami C1–C4 form loops deep to sternocleidomastoid. Cutaneous branches emerge at its posterior border; the phrenic nerve (C3–C5) descends on anterior scalene.',
    lesion: 'Root lesions add neck pain and paraspinal signs. A phrenic lesion raises one hemidiaphragm; bilateral loss causes ventilatory failure.',
  },
  brachial: {
    label: 'Brachial C5–T1', box: [[0, 0.72, -0.08], [0.31, 1.54, 0.08]], view: 'front', groups: ['brachial'],
    landmarks: ['Scalenus anterior muscle.l', 'Scalenus medius muscle.l', 'Pectoralis minor muscle.l', 'Coracobrachialis muscle.l', 'Flexor retinaculum of wrist.l'],
    artery: ['subclavian-a.l', 'axillary-a.l', 'brachial-a.l'],
    markers: [{ p: [0.19, 1.1, -0.04], text: 'Cubital tunnel' }, { p: [0.262, 0.858, 0.028], text: 'Carpal tunnel' }, { p: [0.195, 1.23, -0.05], text: 'Radial groove' }, { p: [0.165, 1.37, -0.03], text: 'Surgical neck (axillary n.)' }],
    targets: ['musculocutaneous', 'axillary', 'radial', 'median', 'ulnar', 'suprascapular', 'long-thoracic'],
    summary: 'Roots → upper, middle, lower trunks → anterior and posterior divisions → lateral, posterior and medial cords (named by their relation to the axillary artery) → terminal nerves.',
    lesion: 'Upper trunk (C5–C6): shoulder abduction and elbow flexion. Lower trunk (C8–T1): hand intrinsics. A single terminal nerve follows only its own muscles and skin.',
  },
  lumbar: {
    label: 'Lumbar (T12) L1–L4', box: [[-0.03, 0.62, -0.09], [0.18, 1.17, 0.08]], view: 'front', groups: ['lumbar'],
    landmarks: ['Psoas major.l', 'Iliacus muscle.l', 'Quadratus lumborum muscle.l', 'Inguinal ligament.l'],
    artery: ['external-iliac-a.l', 'femoral-a.l'],
    markers: [{ p: [0.075, 0.9, 0.055], text: 'Inguinal ligament' }, { p: [0.045, 0.868, 0.012], text: 'Obturator canal' }],
    targets: ['femoral', 'saphenous', 'obturator', 'lfcn', 'genitofemoral', 'iliohypogastric'],
    summary: 'Formed within psoas major. Femoral (L2–L4) emerges lateral to psoas and passes under the inguinal ligament; obturator (L2–L4) emerges medial to psoas toward the obturator canal.',
    lesion: 'L3–L4 root: quadriceps AND adductors weak, reduced knee reflex. Femoral nerve alone: adductors spared.',
  },
  sacral: {
    label: 'Sacral L4–S4', box: [[-0.03, 0.03, -0.11], [0.18, 1.06, 0.07]], view: 'back', groups: ['sacral'],
    landmarks: ['Piriformis muscle.l'],
    markers: [{ p: [0.054, 0.898, -0.046], text: 'Greater sciatic notch' }, { p: [0.115, 0.39, -0.045], text: 'Fibular head and neck' }, { p: [0.055, 0.075, -0.05], text: 'Tarsal tunnel' }],
    targets: ['sciatic', 'tibial', 'common-fibular', 'deep-fibular', 'superficial-fibular', 'sup-gluteal', 'inf-gluteal', 'pudendal'],
    summary: 'The lumbosacral trunk (L4–L5) joins S1–S4 on piriformis. Sciatic (L4–S3) divides into tibial and common fibular; superior (L4–S1) and inferior (L5–S2) gluteal and pudendal (S2–S4) nerves leave the plexus directly.',
    lesion: 'Sacral plexus lesions combine gluteal weakness with sciatic signs. An isolated fibular neuropathy spares inversion and hip muscles.',
  },
};

export default function PlexusView({ initial }: { initial?: string | null }) {
  const [plexus, setPlexus] = useState<PlexusId>(initial && initial in PLEXUSES ? (initial as PlexusId) : 'brachial');
  const [side, setSide] = useState<'l' | 'r'>('l');
  const [selected, setSelected] = useState<string | null>(null);
  const [target, setTarget] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [run, setRun] = useState(0);
  const [labels, setLabels] = useState(true);
  const [landmarks, setLandmarks] = useState(true);
  const cfg = PLEXUSES[plexus];

  useEffect(() => { setSelected(null); setTarget(null); setPlaying(false); }, [plexus, side]);

  const inPlexus = (s: Structure) => cfg.groups.includes(s.group) && s.side === side;
  const trace = useMemo(() => (target ? traceTo(`${target}.${side}`) : []), [target, side]);
  const tract = useMemo(() => (target ? new Set(trace) : selected ? tractOf(selected) : new Set<string>()), [selected, target, trace]);
  const active = target ? `${target}.${side}` : selected;
  const flip = (p: Vec3): Vec3 => (side === 'l' ? p : mirror(p));
  const box: [Vec3, Vec3] = side === 'l' ? cfg.box : [mirror(cfg.box[1]), mirror(cfg.box[0])].map((p, i) => [p[0], i ? cfg.box[1][1] : cfg.box[0][1], i ? cfg.box[1][2] : cfg.box[0][2]] as Vec3) as [Vec3, Vec3];
  const visible = (s: Structure) => inPlexus(s) || s.id === 'cord';
  const marks = cfg.landmarks.map((n) => (side === 'r' ? n.replace(/\.l$/, '.r') : n));
  const styleKey = [plexus, side, active, target, landmarks].join('|');

  const tubes = useMemo<Tube[]>(() => [
    ...schematicTubes({ visible, selected: active, tract, mode: 'anatomy' }),
    ...(landmarks ? (cfg.artery ?? []).map((id) => VESSEL_ROUTES[id.replace('.l', `.${side}`)]).filter(Boolean).map((points, i) => ({ id: `art-${i}`, points, radius: 0.0032, color: '#e5484d', opacity: 0.6 })) : []),
  ], [styleKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const route = useMemo(() => (target ? joinedRoute(trace) : []), [target, trace]);
  const flows = useMemo<Flow[]>(() => (route.length > 1 ? [{ id: `${target}-${run}`, points: route, color: '#ffffff', speed: 0.16, spacing: 0.09, size: 0.0042 }] : []), [route, target, run]);
  const markers: Marker[] = cfg.markers.map((m, i) => ({ id: `m${i}`, position: flip(m.p), radius: 0.008, color: '#f472b6', ring: true }));

  const members = STRUCTURES.filter(inPlexus);
  const labelList: Label[] = !labels ? [] : [
    ...(active ? [...new Set([active, ...tract])] : members.map((m) => m.id)).filter((id) => STRUCTURE_BY_ID.get(id)?.division !== 'cns').slice(0, 18).map((id) => ({ id, position: anchorOf(id), text: STRUCTURE_BY_ID.get(id)!.name.replace(/^(Left|Right) /, ''), tone: id === active ? 'strong' as const : 'default' as const })),
    ...cfg.markers.map((m, i) => ({ id: `ml${i}`, position: flip(m.p), text: m.text, tone: 'warn' as const })),
  ];
  const pick = (id: string) => { setTarget(null); setPlaying(false); setSelected((s) => (s === id ? null : id)); };

  return (
    <div className="space-y-3">
      <ChipRow label="Plexus">{(Object.keys(PLEXUSES) as PlexusId[]).map((id) => <Chip key={id} active={plexus === id} onClick={() => setPlexus(id)}>{PLEXUSES[id].label}</Chip>)}</ChipRow>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-3">
          <AtlasViewer
            label={`${cfg.label} plexus`}
            systems={['nervous', 'skeletal', ...(landmarks ? ['muscular' as const] : [])]}
            meshStyle={nerveMeshStyle({ visible, selected: active, tract, mode: 'anatomy', bone: 0.3, landmarks: landmarks ? marks : [] })}
            pickMesh={pickNerveMesh}
            styleKey={styleKey}
            tubes={tubes}
            markers={markers}
            labels={labelList}
            flows={flows}
            playing={playing}
            playbackRate={speed}
            focus={{ key: `${plexus}|${side}`, box, view: cfg.view }}
            onPick={pick}
            fallback={<Fallback2D label={cfg.label} box={box} onPick={pick} paths={fallbackPaths(inPlexus, active, tract, 'anatomy')} />}
          />
          <ChipRow label="Trace from roots to">
            {cfg.targets.map((t) => <Chip key={t} active={target === t} onClick={() => { setTarget(target === t ? null : t); setSelected(null); setRun((r) => r + 1); setPlaying(false); }}>{STRUCTURE_BY_ID.get(`${t}.${side}`)!.name.replace(/^(Left|Right) /, '')}</Chip>)}
          </ChipRow>
          {target && (
            <Transport playing={playing} speed={speed} onSpeed={setSpeed} playLabel="Play impulses" onToggle={() => setPlaying(!playing)} onRestart={() => { setRun((r) => r + 1); setPlaying(true); }}
              status={`Route: ${trace.map((id) => STRUCTURE_BY_ID.get(id)!.name.replace(/^(Left|Right) /, '')).join(' → ')}`} />
          )}
          <ChipRow label="View">
            <Chip active={side === 'l'} onClick={() => setSide('l')}>Patient left</Chip>
            <Chip active={side === 'r'} onClick={() => setSide('r')}>Patient right</Chip>
            <Chip active={labels} onClick={() => setLabels(!labels)}>Labels</Chip>
            <Chip active={landmarks} onClick={() => setLandmarks(!landmarks)}>Muscle and artery landmarks</Chip>
          </ChipRow>
          <Legend items={[{ color: NERVE_COLORS.somatic, label: 'Reference-mesh nerve' }, { color: NERVE_COLORS.somatic, label: 'Schematic nerve (dashed)', dashed: true }, { color: NERVE_COLORS.selected, label: 'Selected' }, { color: NERVE_COLORS.tract, label: 'Route / branches' }, { color: '#e5484d', label: 'Artery landmark' }, { color: '#c76b62', label: 'Muscle / ligament landmark' }]} />
        </div>
        <aside className="space-y-3">
          <Panel title={`${cfg.label}: how it is built`}><p>{cfg.summary}</p><p className="text-muted-foreground"><b className="text-foreground">Root versus peripheral: </b>{cfg.lesion}</p></Panel>
          <Panel title="Selected branch"><StructureInfo id={active ?? ''} /></Panel>
          <Panel title="All branches shown" defaultOpen={false}>
            <ul>{members.map((s) => <li key={s.id}><button type="button" aria-pressed={active === s.id} onClick={() => pick(s.id)} className={`w-full rounded px-2 py-1 text-left text-sm first-letter:uppercase hover:bg-muted ${active === s.id ? 'bg-primary text-primary-foreground hover:bg-primary' : ''}`}>{s.name}</button></li>)}</ul>
          </Panel>
        </aside>
      </div>
    </div>
  );
}

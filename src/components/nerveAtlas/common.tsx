import routes from '@/data/atlas3d/routes.json';
import { STRUCTURES, STRUCTURE_BY_ID, STRUCTURE_BY_MESH, type Structure } from '@/data/nerveAtlas/structures';
import { BRAIN } from '@/data/atlas3d/anchors';
import { dist, type Vec3 } from '@/lib/atlas3d/geometry';
import type { AtlasSystem } from '@/lib/atlas3d/loader';
import type { MeshStyle, Tube } from '@/components/atlas3d/AtlasViewer';
import type { FallbackPath } from '@/components/atlas3d/Fallback2D';
import { Facts } from '@/components/atlas3d/ui';

export const NERVE_ROUTES = routes.nerves as unknown as Record<string, Vec3[]>;
export const VESSEL_ROUTES = routes.vessels as unknown as Record<string, Vec3[]>;

export type ColourMode = 'anatomy' | 'function';
export const NERVE_COLORS = {
  somatic: '#f2c94c', sympathetic: '#b794f6', parasympathetic: '#34d399', cortex: '#d8a49a', deep: '#b77f8f', brainstem: '#e3b28b', cord: '#efe6cc',
  selected: '#22d3ee', tract: '#7dd3fc', sensory: '#38bdf8', motor: '#fb7185', mixed: '#f2c94c', central: '#d6c3b8', bone: '#cfc7b4',
};

export function colourOf(s: Structure, mode: ColourMode) {
  if (mode === 'function') {
    if (s.division === 'cns') return NERVE_COLORS.central;
    if (s.system === 'sympathetic') return NERVE_COLORS.sympathetic;
    return s.fiber === 'sensory' ? NERVE_COLORS.sensory : s.fiber === 'motor' ? NERVE_COLORS.motor : NERVE_COLORS.mixed;
  }
  if (s.system === 'sympathetic') return NERVE_COLORS.sympathetic;
  if (s.system === 'parasympathetic') return NERVE_COLORS.parasympathetic;
  if (s.id === 'cortex' || s.id === 'cerebellum') return NERVE_COLORS.cortex;
  if (s.id === 'thalamus') return NERVE_COLORS.deep;
  if (s.group === 'brainstem') return NERVE_COLORS.brainstem;
  if (s.id === 'cord') return NERVE_COLORS.cord;
  return NERVE_COLORS.somatic;
}

export type NerveStyleOptions = {
  visible: (s: Structure) => boolean;
  selected: string | null;
  tract: Set<string>;
  mode: ColourMode;
  bone: number;
  muscle?: number;
  /** reference meshes of muscles/ligaments shown as landmarks */
  landmarks?: string[];
  cortex?: number;
};

export function nerveMeshStyle(o: NerveStyleOptions) {
  return (name: string, system: AtlasSystem): MeshStyle => {
    if (system === 'skeletal') return o.bone > 0 && !/tooth|incisor|canine|premolar|molar/.test(name) ? { color: NERVE_COLORS.bone, opacity: o.bone } : null;
    if (system === 'muscular') {
      if (o.landmarks?.includes(name)) return { color: '#c76b62', opacity: 0.42 };
      return o.muscle && !/fascia|bursa|sheath|septum|aponeur|retinacul/i.test(name) ? { color: '#a9514b', opacity: o.muscle } : null;
    }
    const s = STRUCTURE_BY_MESH.get(name);
    if (!s || !o.visible(s)) return null;
    const selected = o.selected === s.id, inTract = o.tract.has(s.id);
    const dimmed = !!o.selected && !selected && !inTract;
    const central = s.id === 'cortex' || s.id === 'cerebellum';
    let opacity = central ? o.cortex ?? 0.34 : s.id === 'thalamus' ? 0.75 : 1;
    if (dimmed) opacity = central ? Math.min(opacity, 0.14) : 0.22;
    return { color: selected ? NERVE_COLORS.selected : inTract ? NERVE_COLORS.tract : colourOf(s, o.mode), opacity: selected && central ? 0.85 : opacity, glow: selected };
  };
}

export const pickNerveMesh = (name: string) => STRUCTURE_BY_MESH.get(name)?.id ?? null;

/** Dashed tubes for structures that have no separate reference mesh (or only a proximal one). */
export function schematicTubes(o: Pick<NerveStyleOptions, 'visible' | 'selected' | 'tract' | 'mode'>): Tube[] {
  return STRUCTURES.filter((s) => s.schematic.length && o.visible(s)).flatMap((s) => s.schematic.map((points, i) => {
    const selected = o.selected === s.id, inTract = o.tract.has(s.id);
    return {
      id: `${s.id}-${i}`, points, radius: selected ? 0.0026 : 0.0017, dashed: true, pickId: s.id, glow: selected,
      color: selected ? NERVE_COLORS.selected : inTract ? NERVE_COLORS.tract : colourOf(s, o.mode),
      opacity: o.selected && !selected && !inTract ? 0.25 : 0.95,
    } satisfies Tube;
  }));
}

const CENTRAL_ANCHOR: Record<string, Vec3> = {
  cortex: [0.04, 1.69, 0], thalamus: [0.012, 1.626, -0.01], cerebellum: [0.03, 1.57, -0.055], midbrain: [0.004, 1.61, -0.004], pons: [0.006, 1.588, 0], medulla: [0.006, 1.562, -0.012], cord: [0, 1.3, -0.066], cauda: [0.01, 0.98, -0.055],
};

export function pathsOf(id: string): Vec3[][] {
  const s = STRUCTURE_BY_ID.get(id);
  if (!s) return [];
  const out: Vec3[][] = [];
  if (NERVE_ROUTES[id]) out.push(NERVE_ROUTES[id]);
  return [...out, ...s.schematic];
}

export function anchorOf(id: string): Vec3 {
  if (CENTRAL_ANCHOR[id]) return CENTRAL_ANCHOR[id];
  const path = pathsOf(id)[0];
  return path ? path[Math.floor(path.length * 0.55)] : BRAIN.medulla;
}

/** One continuous polyline from plexus roots to the chosen target (for impulse animation). */
export function joinedRoute(ids: string[]): Vec3[] {
  const out: Vec3[] = [];
  ids.forEach((id) => {
    const options = pathsOf(id);
    if (!options.length) return;
    const last = out[out.length - 1];
    let path = options[0];
    if (last) {
      // choose the branch of this structure that starts closest to where we are
      for (const p of options) if (Math.min(dist(p[0], last), dist(p[p.length - 1], last)) < Math.min(dist(path[0], last), dist(path[path.length - 1], last))) path = p;
      if (dist(path[path.length - 1], last) < dist(path[0], last)) path = [...path].reverse();
      // join where the previous structure meets this one, not necessarily at its first point
      let start = 0;
      path.forEach((q, i) => { if (i < path.length * 0.5 && dist(q, last) < dist(path[start], last)) start = i; });
      path = path.slice(start);
    }
    out.push(...path);
  });
  return out;
}

export function fallbackPaths(visible: (s: Structure) => boolean, selected: string | null, tract: Set<string>, mode: ColourMode): FallbackPath[] {
  return STRUCTURES.filter((s) => visible(s) && s.side !== 'mid').flatMap((s) => pathsOf(s.id).map((points, i) => ({
    id: s.id, name: s.name, points, color: tract.has(s.id) ? NERVE_COLORS.tract : colourOf(s, mode), active: selected === s.id, dashed: !NERVE_ROUTES[s.id] || i > 0,
  }))).map((p, i) => ({ ...p, id: p.id, name: p.name, key: i }));
}

export function StructureInfo({ id }: { id: string }) {
  const s = STRUCTURE_BY_ID.get(id);
  if (!s) return <p className="text-muted-foreground">Select a structure in the model or the list.</p>;
  const source = s.meshes.length && s.schematic.length ? 'Reference mesh plus schematic extension (dashed)' : s.meshes.length ? 'Reference mesh (BodyParts3D / Z-Anatomy)' : 'Schematic path — no separate mesh in the reference model';
  const system = s.system === 'somatic' ? 'Somatic' : s.system === 'sympathetic' ? 'Autonomic — sympathetic' : s.system === 'parasympathetic' ? 'Somatic/visceral with parasympathetic fibres' : 'Autonomic';
  const fibre = { motor: 'Efferent (motor)', sensory: 'Afferent (sensory)', mixed: 'Mixed: afferent and efferent', integrative: 'Integration and relay', autonomic: 'Visceral efferent with accompanying afferents' }[s.fiber];
  return (
    <div>
      <h3 className="mb-2 font-serif text-lg first-letter:uppercase">{s.name}</h3>
      <Facts items={[
        ['Classification', `${s.division.toUpperCase()} · ${system} · ${fibre}`], ['Segments', s.segments], ['Origin', s.origin], ['Termination', s.termination], ['Neighbouring landmarks', s.landmarks], ['Distribution', s.distribution], ['Clinical note', s.clinical], ['Model source', source],
      ]} />
    </div>
  );
}

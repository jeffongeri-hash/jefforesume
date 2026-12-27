import { ExternalLink } from 'lucide-react';
import { Panel } from '@/components/atlas3d/ui';
import { SOURCES, type Card } from '@/data/strokeAtlas/guidelines';
import { STRUCTURE_BY_MESH } from '@/data/nerveAtlas/structures';
import { VESSEL_BY_MESH } from '@/data/vascularAtlas/vessels';
import { cortexTerritory, sliceTerritory, type Territory } from '@/data/strokeAtlas/territories';
import { TISSUE } from '@/data/strokeAtlas/slices';
import branches from '@/data/strokeAtlas/branches.json';
import routes from '@/data/atlas3d/routes.json';
import type { Vec3 } from '@/lib/atlas3d/geometry';
import type { AtlasSystem } from '@/lib/atlas3d/loader';

export const BRAIN_BOX: [Vec3, Vec3] = [[-0.078, 1.54, -0.1], [0.078, 1.702, 0.09]];
export const BRANCHES = branches as unknown as { id: string; group: 'mca' | 'aca' | 'pca' | 'deep'; side: 'l' | 'r'; mesh: string; points: Vec3[] }[];
export const VESSELS = routes.vessels as unknown as Record<string, Vec3[]>;

const CEREBRAL = new Set(['ica', 'mca', 'aca', 'pca', 'basilar-a', 'vertebral-a', 'pica', 'aica', 'sca', 'pcom', 'acom']);
export const vesselBase = (mesh: string) => mesh.replace(/\.[lr]$/, '');
export const isCerebralVessel = (mesh: string) => {
  const v = VESSEL_BY_MESH.get(mesh);
  return (v && CEREBRAL.has(v.id.replace(/\.[lr]$/, ''))) || /striate branches|Posterior communicating|Anterior communicating/i.test(mesh);
};

export type BrainPart = 'cortex' | 'deep' | 'cerebellum' | 'brainstem';
export function brainPart(mesh: string): BrainPart | null {
  if (/tract|Stria|Fornix|ventricle|Hypothalamus/i.test(mesh)) return null;
  const s = STRUCTURE_BY_MESH.get(mesh);
  if (!s) return /gyr|Insula|Precuneus|Cuneus|lobule|pole/i.test(mesh) && !/quadrangular|semilunar|biventral|gracile|central lobule/i.test(mesh) ? 'cortex' : null;
  if (s.id === 'cortex') return 'cortex';
  if (s.id === 'thalamus') return 'deep';
  if (s.id === 'cerebellum') return 'cerebellum';
  return s.id === 'pons' || s.id === 'midbrain' || s.id === 'medulla' ? 'brainstem' : null;
}

/** Territory at a vertex of a brain mesh. */
export function meshTerritory(mesh: string, x: number, y: number, z: number): Territory | null {
  const part = brainPart(mesh);
  if (part === 'deep') return mesh.startsWith('Thalamus') ? 'thalamic' : 'mca-deep';
  if (part === 'brainstem') return /Medulla|Olive|Pyramid of medulla/.test(mesh) ? 'medulla' : 'pons';
  if (part === 'cerebellum') return sliceTerritory(TISSUE.cerebellum, x, y, z);
  if (part !== 'cortex') return null;
  if (/^Insula/.test(mesh)) return z > -0.008 ? 'mca-sup' : 'mca-inf';
  return cortexTerritory(x, y, z);
}

export const brainSystems: AtlasSystem[] = ['nervous', 'cardiovascular', 'skeletal'];

export function GuidelineCard({ card, defaultOpen = false }: { card: Card; defaultOpen?: boolean }) {
  const source = SOURCES[card.source];
  return (
    <Panel title={card.title} defaultOpen={defaultOpen}>
      {card.cor && <p><span className="rounded-full border border-primary px-2 py-0.5 text-[11px] font-semibold text-primary">{card.cor}</span></p>}
      <ul className="list-disc space-y-1 pl-4">{card.points.map((p) => <li key={p}>{p}</li>)}</ul>
      <p className="text-xs text-muted-foreground">
        <a href={source.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-primary underline">{source.label}<ExternalLink className="h-3 w-3" aria-hidden="true" /></a>. {source.dated}.
      </p>
    </Panel>
  );
}

import type { DiseasePathway, PathwayNode, PathwayNodeKind, PathwayEdge, MedicationTarget, PathwaySource } from '../dermatologyPathways';
export type Step = { id: string; label: string; detail: string; kind?: PathwayNodeKind; location?: string; why?: string };
export const sourceList = (sources: { name: string; url: string }[]): PathwaySource[] => Array.from(new Map(sources.map(s => [s.url, s])).values()).map((s, i) => ({ ...s, id: `reference-${i}` }));
function wrapLabel(label: string) {
  if (label.includes('\n')) return label;
  const words=label.split(/\s+/); const lines:string[]=[];let line='';
  for(const word of words){if((line+' '+word).trim().length>30&&line){lines.push(line);line=word;}else line=(line+' '+word).trim();}
  if(line)lines.push(line);return lines.length>3?lines.slice(0,2).concat(lines[2].slice(0,27)+'…').join('\n'):lines.join('\n');
}
export const nodeList = (steps: Step[], sources: PathwaySource[]): PathwayNode[] => steps.map((s, i) => ({
  ...s, label: wrapLabel(s.label), detail: s.label.length > 95 ? s.label + ': ' + s.detail : s.detail, kind: s.kind ?? 'signal', why: s.why ?? 'Connects the stated mechanism to anatomy and clinical interpretation; this step alone does not establish a diagnosis.',
  location: s.location ?? 'Named organ / cellular compartment; conceptual schematic', sourceIds: sources.map(r => r.id),
  x: 24 + (i % 3) * 300, y: 28 + Math.floor(i / 3) * 170, w: 260, h: 92,
}));
export const edge = (from: string, to: string, label: string, kind: PathwayEdge['kind'] = 'activation', bend = 0): PathwayEdge => ({ from, to, label, kind, bend });
export const target = (id: string, name: string, targetNode: string, targetType: string, use: string, safety: string, source: {name:string;url:string}, status = 'Established option in selected patients; use current indication-specific guidance'): MedicationTarget => ({id,name,targetNode,targetType,use,safety,source,status});
export function graph(id: string, title: string, steps: Step[], edges: PathwayEdge[], sources: {name:string;url:string}[], extra: Partial<DiseasePathway> = {}): DiseasePathway {
  const refs = sourceList(sources);
  return { conditionId: id, title, summary: 'A directed mechanism map alongside the existing anatomy and playback. Arrows describe possible causal contributions, not inevitable stages or measured patient physiology.', normal: 'Regulated organ structure and function support homeostasis; the original normal-comparison anatomy remains above.', abnormal: 'The selected lesson depicts a specific structural, cellular or physiologic perturbation and its possible consequences.', caveat: 'Conceptual, not validated physiology or patient decision support. Mechanisms overlap, timing varies and a diagnostic association is not proof of causation. Medication targets and outcomes are distinct; no doses or universal treatment sequence are provided.', nodes: nodeList(steps, refs), edges, medications: [], sources: refs, ...extra };
}
export function chain(steps: Step[]) { return steps.slice(1).map((s, i) => edge(steps[i].id, s.id, 'contributes; conditional on phenotype')); }

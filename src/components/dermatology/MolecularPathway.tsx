import { useId, useMemo, useState, type KeyboardEvent } from 'react';
import { ArrowDown, Ban, ExternalLink, GitBranch, MapPin } from 'lucide-react';
import { getDermatologyPathway, type PathwayEdge, type PathwayNode, type PathwayNodeKind, type DiseasePathway } from '@/data/dermatologyPathways';
// Retain atlas palette where supplied; standalone companions inherit the site theme.
const pv = (name: 'bg' | 'panel' | 'ink') => `hsl(var(--patho-${name}, var(--${name === 'ink' ? 'foreground' : name === 'panel' ? 'card' : 'background'})))`;

const kindLabels: Record<PathwayNodeKind, string> = {
  trigger: 'Trigger', producer: 'Producing cell', mediator: 'Mediator', receptor: 'Receptor / target cell',
  signal: 'Molecular / mechanical signal', tissue: 'Tissue / histology', morphology: 'Clinical morphology',
  cell: 'Effector cell', organism: 'Organism', barrier: 'Barrier change', diagnostic: 'Diagnostic correlate', physiology: 'Physiologic change', complication: 'Complication', intervention: 'Intervention target',
};
const kindOrder: PathwayNodeKind[] = ['trigger', 'producer', 'mediator', 'receptor', 'signal', 'tissue', 'morphology'];
const kindStroke: Record<PathwayNodeKind, string> = {
  trigger: 'hsl(var(--destructive) / .7)', producer: 'hsl(var(--primary) / .8)', mediator: 'hsl(var(--primary) / .65)',
  receptor: 'hsl(var(--primary))', signal: 'hsl(var(--secondary-foreground) / .7)', tissue: 'hsl(var(--accent-foreground) / .75)',
  morphology: 'hsl(var(--destructive))', cell: 'hsl(var(--primary) / .75)', organism: 'hsl(var(--secondary-foreground))', barrier: 'hsl(var(--primary) / .65)', diagnostic: 'hsl(var(--muted-foreground))', physiology: 'hsl(var(--primary))', complication: 'hsl(var(--destructive))', intervention: 'hsl(var(--primary))',
};

function edgePoints(a: PathwayNode, b: PathwayNode) {
  const ac = { x: a.x + a.w / 2, y: a.y + a.h / 2 };
  const bc = { x: b.x + b.w / 2, y: b.y + b.h / 2 };
  const dx = bc.x - ac.x, dy = bc.y - ac.y;
  const intersect = (from: typeof ac, toward: typeof bc, node: PathwayNode) => {
    const vx = toward.x - from.x, vy = toward.y - from.y;
    if (!vx && !vy) return from;
    const tx = vx ? (node.w / 2) / Math.abs(vx) : Infinity;
    const ty = vy ? (node.h / 2) / Math.abs(vy) : Infinity;
    const t = Math.min(tx, ty) * 1.03;
    return { x: from.x + vx * t, y: from.y + vy * t };
  };
  return { start: intersect(ac, bc, a), end: intersect(bc, ac, b), ac, bc, dx, dy };
}

function DirectedEdge({ edge, nodes, marker }: { edge: PathwayEdge; nodes: Map<string, PathwayNode>; marker: string }) {
  const a = nodes.get(edge.from), b = nodes.get(edge.to);
  if (!a || !b) return null;
  const { start, end, dx, dy } = edgePoints(a, b);
  const kind = edge.kind ?? 'activation';
  const mx = (start.x + end.x) / 2, my = (start.y + end.y) / 2;
  const length = Math.max(1, Math.hypot(dx, dy));
  const bend = edge.bend ?? 0;
  const cx = mx - (dy / length) * bend, cy = my + (dx / length) * bend;
  const d = bend ? `M ${start.x} ${start.y} Q ${cx} ${cy} ${end.x} ${end.y}` : `M ${start.x} ${start.y} L ${end.x} ${end.y}`;
  const color = kind === 'feedback' ? 'hsl(var(--destructive))' : kind === 'inhibition' ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))';
  const connectorLength = Math.hypot(end.x - start.x, end.y - start.y);
  const showLabel = edge.label && (connectorLength > 130 || kind === 'feedback' || edge.label === 'NOT JAK–STAT');
  return <g data-edge={`${edge.from}-${edge.to}`} data-edge-kind={kind}>
    <path d={d} fill="none" stroke={color} strokeWidth={kind === 'feedback' ? 2.5 : 1.8} strokeDasharray={kind === 'feedback' || kind === 'association' ? '7 5' : undefined} markerEnd={`url(#${marker}-${kind})`} />
    {showLabel && <text x={bend ? cx : mx} y={(bend ? cy : my) - 6} textAnchor="middle" fontSize="10.5" fill={color} style={{ paintOrder: 'stroke', stroke: pv('bg'), strokeWidth: 4 }}>{edge.label}</text>}
  </g>;
}

function PathwayNodeShape({ node, selected, targeted, onSelect }: { node: PathwayNode; selected: boolean; targeted: boolean; onSelect: () => void }) {
  const lines = node.label.split('\n');
  const key = (event: KeyboardEvent<SVGGElement>) => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onSelect(); }
  };
  return <g role="button" tabIndex={0} aria-label={`${node.label.replace('\n', ' ')}, ${kindLabels[node.kind]}: explain this step`} aria-pressed={selected}
    data-node={node.id} data-node-kind={node.kind} data-targeted={targeted || undefined} onClick={onSelect} onFocus={onSelect} onKeyDown={key} className="cursor-pointer outline-none">
    <rect x={node.x} y={node.y} width={node.w} height={node.h} rx="12" fill={selected ? 'hsl(var(--primary) / .14)' : pv('panel')} stroke={targeted ? 'hsl(var(--primary))' : kindStroke[node.kind]} strokeWidth={targeted ? 4 : selected ? 3 : 1.6} />
    <text x={node.x + 10} y={node.y + 16} fontSize="9.5" fontWeight="700" letterSpacing=".6" fill="hsl(var(--muted-foreground))">{kindLabels[node.kind].toUpperCase()}</text>
    <text x={node.x + node.w / 2} y={node.y + 39} textAnchor="middle" fontSize="13.5" fontWeight="600" fill={pv('ink')}>
      {lines.map((line, index) => <tspan key={line} x={node.x + node.w / 2} dy={index ? 18 : 0}>{line}</tspan>)}
    </text>
    {targeted && <g aria-hidden><path d={`M ${node.x + node.w - 45} ${node.y + 8} h34`} stroke="hsl(var(--primary))" strokeWidth="4" /><text x={node.x + node.w - 28} y={node.y + 24} textAnchor="middle" fontSize="9" fontWeight="700" fill="hsl(var(--primary))">TARGET</text></g>}
  </g>;
}

export default function MolecularPathway({ conditionId, providedPathway }: { conditionId: string; providedPathway?: DiseasePathway }) {
  const pathway = providedPathway ?? getDermatologyPathway(conditionId);
  const general = !!providedPathway;
  const reactId = useId().replace(/:/g, '');
  const [selectedId, setSelectedId] = useState(pathway.nodes[0].id);
  const [medicationId, setMedicationId] = useState(pathway.medications[0]?.id ?? '');
  const nodes = useMemo(() => new Map(pathway.nodes.map(node => [node.id, node])), [pathway]);
  const selected = nodes.get(selectedId) ?? pathway.nodes[0];
  const medication = pathway.medications.find(item => item.id === medicationId);
  const target = medication ? nodes.get(medication.targetNode) : undefined;
  const width = Math.max(...pathway.nodes.map(node => node.x + node.w)) + 24;
  const height = Math.max(...pathway.nodes.map(node => node.y + node.h)) + 28;
  const marker = `derm-${conditionId}-${reactId}`;
  const sourceFor = (ids: string[]) => pathway.sources.filter(source => ids.includes(source.id));

  return <section aria-labelledby={`${marker}-title`} className="mt-8 rounded-2xl border border-border bg-card p-4 sm:p-6" data-pathway={conditionId}>
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="max-w-4xl"><p className="text-xs font-semibold uppercase tracking-wide text-primary">{general ? 'Static mechanism pathway · conceptual education' : 'Static molecular pathway · not a movie'}</p>
        <h2 id={`${marker}-title`} className="mt-2 font-journal text-2xl sm:text-3xl">{pathway.title}</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{pathway.summary}</p></div>
      <span className="rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-semibold">Interactive SVG + full text map</span>
    </div>

    <div className="mt-5 grid gap-3 md:grid-cols-2">
      <div className="rounded-xl border border-border bg-background p-4"><h3 className="text-sm font-semibold">{general ? 'Normal anatomy / physiology' : 'Normal skin location / state'}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{pathway.normal}</p></div>
      <div className="rounded-xl border border-destructive/40 bg-background p-4"><h3 className="text-sm font-semibold">{general ? 'Perturbation / abnormal state' : 'Abnormal skin location / state'}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{pathway.abnormal}</p></div>
    </div>

    <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-lg border border-border bg-background p-3 text-xs" aria-label="Pathway legend">
      <span className="inline-flex items-center gap-2"><ArrowDown className="h-4 w-4 text-muted-foreground" aria-hidden /> Activating arrow</span>
      <span className="inline-flex items-center gap-2"><Ban className="h-4 w-4 text-primary" aria-hidden /> Blunt end = inhibits/interrupts; target badge alone does not mean inhibition</span>
      <span className="inline-flex items-center gap-2"><GitBranch className="h-4 w-4 text-destructive" aria-hidden /> Red dashed = positive feedback; gray dashed = association, not causation</span>
      <span className="inline-flex items-center gap-2"><MapPin className="h-4 w-4" aria-hidden /> Click or Tab + Enter for location and significance</span>
    </div>

    <div className="mt-4 overflow-x-auto rounded-xl border border-border bg-background" tabIndex={0} role="region" aria-label={`${pathway.title}; scrollable diagram. The complete pathway is also listed below.`}>
      <svg viewBox={`0 0 ${width} ${height}`} className="block h-auto min-w-[960px] w-full" role="group" aria-label={`${pathway.title} directed pathway diagram`}>
        <defs>
          <marker id={`${marker}-activation`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="hsl(var(--muted-foreground))" /></marker>
          <marker id={`${marker}-feedback`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="hsl(var(--destructive))" /></marker>
          <marker id={`${marker}-inhibition`} viewBox="0 0 10 12" refX="1" refY="6" markerWidth="7" markerHeight="9" orient="auto"><path d="M 1 0 V 12" stroke="hsl(var(--primary))" strokeWidth="2" /></marker>
          <marker id={`${marker}-association`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M 0 0 L 10 5 L 0 10" fill="none" stroke="hsl(var(--muted-foreground))" /></marker>
        </defs>
        <g aria-label="Directed relationships">{pathway.edges.map(edge => <DirectedEdge key={`${edge.from}-${edge.to}-${edge.label}`} edge={edge} nodes={nodes} marker={marker} />)}</g>
        {target && !medication?.targetType.startsWith('Non-inhibitory') && <g data-selected-target={target.id} aria-hidden>
          {target.y < 75 ? <>
            <path d={`M ${target.x + target.w / 2} ${target.y + target.h + 35} V ${target.y + target.h + 5}`} stroke="hsl(var(--primary))" strokeWidth="4" />
            <path d={`M ${target.x + target.w / 2 - 10} ${target.y + target.h + 5} h20`} stroke="hsl(var(--primary))" strokeWidth="4" />
          </> : <>
            <path d={`M ${target.x + target.w / 2} ${target.y - 35} V ${target.y - 5}`} stroke="hsl(var(--primary))" strokeWidth="4" />
            <path d={`M ${target.x + target.w / 2 - 10} ${target.y - 5} h20`} stroke="hsl(var(--primary))" strokeWidth="4" />
          </>}
        </g>}
        <g aria-label="Selectable pathway nodes">{pathway.nodes.map(node => <PathwayNodeShape key={node.id} node={node} selected={selected.id === node.id} targeted={target?.id === node.id} onSelect={() => setSelectedId(node.id)} />)}</g>
      </svg>
    </div>
    <p className="mt-2 text-xs text-muted-foreground">Small screens: scroll the diagram horizontally. Every node and directed relationship remains readable in the text map below without interaction.</p>

    <div className="mt-5 grid items-start gap-5 xl:grid-cols-2">
      <section aria-live="polite" className="rounded-xl border border-primary/40 bg-background p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-primary">{kindLabels[selected.kind]}</p>
        <h3 className="mt-1 text-lg font-semibold">{selected.label.replace('\n', ' ')}</h3>
        <p className="mt-3 text-sm leading-relaxed">{selected.detail}</p>
        <p className="mt-3 text-sm leading-relaxed"><strong>Why this step matters:</strong> {selected.why}</p>
        <p className="mt-3 text-xs text-muted-foreground"><strong>{general ? 'Anatomical / cellular location:' : 'Skin / cell location:'}</strong> {selected.location}</p>
        {selected.sourceIds.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{sourceFor(selected.sourceIds).map(source => <a key={source.id} href={source.url} target="_blank" rel="noreferrer" className="text-xs underline underline-offset-4">Source: {source.name} ↗</a>)}</div>}
      </section>

      <section className="rounded-xl border border-border bg-background p-4" aria-labelledby={`${marker}-medication`}>
        <label htmlFor={`${marker}-select`} id={`${marker}-medication`} className="text-sm font-semibold">Medication / intervention target selector</label>
        <select id={`${marker}-select`} value={medicationId} disabled={!pathway.medications.length} onChange={event => { setMedicationId(event.target.value); const next = pathway.medications.find(item => item.id === event.target.value); if (next) setSelectedId(next.targetNode); }} className="mt-2 min-h-12 w-full rounded-lg border border-border bg-card px-3 text-sm">
          {!pathway.medications.length && <option value="">No exact therapeutic target newly asserted</option>}
          {pathway.medications.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        {!medication && <p className="mt-3 text-sm text-muted-foreground">Refer to the preserved clinical considerations and source-linked lesson for care. This map does not invent a drug target for every mechanism.</p>}
        {medication && <div className="mt-4 space-y-3 text-sm leading-relaxed" data-medication={medication.id}>
          <div className="flex flex-wrap gap-2"><span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold">Target: {target?.label.replace('\n', ' ')}</span><span className="rounded-full bg-secondary px-3 py-1 text-xs">{medication.targetType}</span></div>
          <p><strong>Approved / evidence status:</strong> {medication.status}</p>
          <p><strong>Mechanism and role:</strong> {medication.use}</p>
          <p><strong>Safety, screening and monitoring:</strong> {medication.safety}</p>
          <a href={medication.source.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs underline underline-offset-4">{medication.source.name} <ExternalLink className="h-3 w-3" aria-hidden /></a>
        </div>}
      </section>
    </div>

    <section className="mt-5 rounded-xl border border-border bg-background p-4" aria-labelledby={`${marker}-text-map`}>
      <h3 id={`${marker}-text-map`} className="font-semibold">Complete readable pathway and feedback map</h3>
      <div className="mt-3 grid gap-3 md:grid-cols-2">{pathway.nodes.map(node => <details key={node.id} className="rounded-lg border border-border p-3"><summary className="cursor-pointer text-sm font-semibold">{node.label.replace(/\n/g, ' ')}</summary><p className="mt-2 text-sm">{node.detail}</p><p className="mt-2 text-xs text-muted-foreground">Why: {node.why} Location: {node.location}</p>{sourceFor(node.sourceIds).map(source => <a key={source.id} href={source.url} target="_blank" rel="noreferrer" className="mt-2 block text-xs underline">{source.name} ↗</a>)}</details>)}</div>
      <ol className="mt-3 grid gap-2 text-sm md:grid-cols-2">
        {pathway.edges.map((edge, index) => <li key={`${edge.from}-${edge.to}-${index}`} className="rounded-lg bg-card p-3">
          <span className="font-medium">{nodes.get(edge.from)?.label.replace('\n', ' ')}</span>{' '}
          <span className={edge.kind === 'feedback' ? 'text-destructive' : 'text-muted-foreground'}>{edge.kind === 'feedback' ? '⇢ positive feedback:' : edge.kind === 'inhibition' ? '—| inhibits:' : edge.kind === 'association' ? '⇢ associated with:' : '→ contributes to:'}</span>{' '}
          <span className="font-medium">{nodes.get(edge.to)?.label.replace('\n', ' ')}</span>
          {edge.label && <span className="block text-xs text-muted-foreground">{edge.label}</span>}
        </li>)}
      </ol>
      <div className="mt-4 flex flex-wrap gap-2">{kindOrder.map(kind => <span key={kind} className="rounded-full border border-border px-2 py-1 text-[11px]">{kindLabels[kind]}</span>)}</div>
    </section>

    <div className="mt-5 rounded-xl border border-border p-4"><h3 className="text-sm font-semibold">Mechanism limits</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{pathway.caveat}</p>
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2">{pathway.sources.map((source, index) => <a key={source.id} href={source.url} target="_blank" rel="noreferrer" className="text-xs underline underline-offset-4">[{index + 1}] {source.name} ↗</a>)}</div>
      <p className="mt-4 text-xs text-muted-foreground">Conceptual clinician education, not individualized prescribing or a dosing guide. Approved populations, contraindications and monitoring can change; check the linked current label and guideline.</p>
    </div>
  </section>;
}

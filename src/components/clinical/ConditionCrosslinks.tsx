import { Link } from 'react-router-dom';
import { crossAtlasLinks, type CrossAtlasKind } from '@/data/crossAtlas';

export default function ConditionCrosslinks({ kind, id }: { kind: CrossAtlasKind; id: string }) {
  const links = crossAtlasLinks(kind, id);
  if (!links.length) return null;
  return <section aria-label="Related cross-atlas phenotype associations" className="rounded-xl border border-primary/40 bg-primary/5 p-4">
    <h3 className="font-journal text-xl">Related genetic syndrome / anomaly / emergency lessons</h3>
    <p className="mt-1 text-xs text-muted-foreground">These are phenotype associations or explicit lesson crossovers—not deterministic outcomes. Reverse links appear on the destination when its lesson exists.</p>
    <div className="mt-3 grid gap-3 md:grid-cols-2">{links.map(({ association, target, direction }) => <div key={association.id} className="rounded-lg border border-border bg-card p-3">
      <p className="text-xs uppercase text-muted-foreground">{target.kind} · {direction === 'reverse' ? 'reciprocal association' : 'related lesson'}</p>
      {target.route ? <Link to={target.route} className="mt-1 inline-block font-semibold underline underline-offset-4">{target.title} →</Link> : <p className="mt-1 font-semibold">{target.title}</p>}
      <p className="mt-2 text-sm text-muted-foreground">{association.rationale}</p>
      {!target.route && <p className="mt-2 text-xs font-semibold">Named association only — no dedicated lesson route exists.</p>}
      <a href={association.source.url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs underline underline-offset-2">{association.source.name} ↗</a>
    </div>)}</div>
  </section>;
}

import type { ReactNode } from 'react';
import { ExternalLink } from 'lucide-react';
import { Chip, ChipRow } from '@/components/atlas3d/ui';
import { PAIN_SOURCES, type SourceId } from '@/data/painAtlas/sources';
import { cn } from '@/lib/utils';

/** Per-section citation line. */
export function Cite({ ids }: { ids: SourceId[] }) {
  return (
    <p className="text-xs leading-relaxed text-muted-foreground">
      <span className="font-semibold">Sources: </span>
      {ids.map((id, i) => (
        <span key={id}>
          {i > 0 && '; '}
          <a href={PAIN_SOURCES[id].url} target="_blank" rel="noreferrer" className="text-sky-700 underline underline-offset-2 dark:text-sky-300">
            {PAIN_SOURCES[id].label}<ExternalLink className="ml-0.5 inline h-3 w-3" aria-hidden="true" />
          </a>
        </span>
      ))}
    </p>
  );
}

export function Card({ title, children, tone, className }: { title: string; children: ReactNode; tone?: 'warn' | 'danger'; className?: string }) {
  return (
    <section className={cn('rounded-lg border bg-card p-4 text-sm leading-relaxed text-card-foreground', tone === 'danger' ? 'border-destructive/60' : tone === 'warn' ? 'border-amber-500/60' : 'border-border', className)}>
      <h2 className="mb-2 font-serif text-lg leading-snug">{title}</h2>
      <div className="space-y-2">{children}</div>
    </section>
  );
}

export function Bullets({ items }: { items: ReactNode[] }) {
  return <ul className="list-disc space-y-1 pl-4">{items.map((item, i) => <li key={i}>{item}</li>)}</ul>;
}

export function Choice<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { id: T; label: string }[]; onChange: (id: T) => void }) {
  return (
    <ChipRow label={label}>
      {options.map((o) => <Chip key={o.id} active={value === o.id} onClick={() => onChange(o.id)}>{o.label}</Chip>)}
    </ChipRow>
  );
}

export function PhaseList({ phases, current, onSelect }: { phases: { title: string; text: string }[]; current: number; onSelect: (i: number) => void }) {
  return (
    <ol className="space-y-1.5" aria-label="Animation steps">
      {phases.map((p, i) => (
        <li key={p.title}>
          <button type="button" aria-current={i === current ? 'step' : undefined} onClick={() => onSelect(i)}
            className={cn('w-full rounded-md border px-3 py-2 text-left text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring', i === current ? 'border-primary bg-primary/10' : 'border-border hover:border-primary')}>
            <span className="font-semibold">{i + 1}. {p.title}</span>
            {i === current && <span className="mt-1 block leading-relaxed">{p.text}</span>}
          </button>
        </li>
      ))}
    </ol>
  );
}

export function Table({ caption, head, rows }: { caption: string; head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="max-w-full overflow-x-auto rounded-lg border border-border" tabIndex={0} role="region" aria-label={caption}>
      <table className="w-full min-w-[34rem] border-collapse bg-card text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead><tr className="border-b border-border bg-secondary/60">{head.map((h) => <th key={h} scope="col" className="px-3 py-2 font-semibold">{h}</th>)}</tr></thead>
        <tbody>{rows.map((row, i) => (
          <tr key={i} className="border-b border-border align-top last:border-0">
            {row.map((cell, j) => (j === 0 ? <th key={j} scope="row" className="px-3 py-2 font-semibold">{cell}</th> : <td key={j} className="px-3 py-2">{cell}</td>))}
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}

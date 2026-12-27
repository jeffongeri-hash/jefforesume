import { useState, type ReactNode } from 'react';
import { ChevronDown, ExternalLink, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Chip({ active, onClick, children, title, swatch }: { active?: boolean; onClick: () => void; children: ReactNode; title?: string; swatch?: string }) {
  return (
    <button type="button" aria-pressed={!!active} onClick={onClick} title={title}
      className={cn('inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 py-1 text-left text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring',
        active ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-foreground hover:border-primary')}>
      {swatch && <span className="h-2.5 w-2.5 flex-none rounded-full ring-1 ring-black/20" style={{ background: swatch }} aria-hidden="true" />}
      {children}
    </button>
  );
}

export function ChipRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-1.5">
      <span className="mr-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
      {children}
    </div>
  );
}

/** Collapsible panel so phone layouts stay short. */
export function Panel({ title, children, defaultOpen = true, className }: { title: string; children: ReactNode; defaultOpen?: boolean; className?: string }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className={cn('rounded-lg border border-border bg-card text-card-foreground', className)}>
      <h2>
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-sm font-semibold">
          {title}
          <ChevronDown className={cn('h-4 w-4 flex-none transition-transform', open && 'rotate-180')} aria-hidden="true" />
        </button>
      </h2>
      {open && <div className="space-y-2 border-t border-border px-3 py-3 text-sm leading-relaxed">{children}</div>}
    </section>
  );
}

export function Facts({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="space-y-1.5">
      {items.filter(([, v]) => v).map(([k, v]) => (
        <div key={k}>
          <dt className="text-[10px] font-semibold uppercase tracking-wider text-primary">{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Legend({ items }: { items: { color: string; label: string; dashed?: boolean }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground" aria-label="Colour legend">
      {items.map((i) => (
        <li key={i.label} className="flex items-center gap-1.5">
          <span aria-hidden="true" className="h-1.5 w-5 rounded" style={i.dashed ? { backgroundImage: `repeating-linear-gradient(90deg, ${i.color} 0 5px, transparent 5px 8px)` } : { background: i.color }} />
          {i.label}
        </li>
      ))}
    </ul>
  );
}

const SPEEDS = [0.5, 1, 2];

export function Transport({ playing, onToggle, onRestart, onPrev, onNext, speed, onSpeed, progress, onScrub, status, playLabel = 'Play' }: {
  playing: boolean; onToggle: () => void; onRestart: () => void; onPrev?: () => void; onNext?: () => void; speed: number; onSpeed: (s: number) => void;
  progress?: number; onScrub?: (v: number) => void; status?: string; playLabel?: string;
}) {
  const button = 'inline-flex h-9 min-w-9 items-center justify-center gap-1 rounded-md border border-border bg-card px-2 text-xs font-medium hover:border-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring';
  return (
    <div className="space-y-2 rounded-lg border border-border bg-card p-2" role="group" aria-label="Playback controls">
      {onScrub && (
        <input type="range" min={0} max={1000} step={1} value={Math.round((progress ?? 0) * 1000)} onChange={(e) => onScrub(Number(e.target.value) / 1000)} aria-label="Timeline" aria-valuetext={status} className="w-full accent-[hsl(var(--primary))]" />
      )}
      <div className="flex flex-wrap items-center gap-1.5">
        <button type="button" className={cn(button, 'border-primary bg-primary text-primary-foreground')} onClick={onToggle}>
          {playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}{playing ? 'Pause' : playLabel}
        </button>
        <button type="button" className={button} onClick={onRestart}><RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />Restart</button>
        {onPrev && <button type="button" className={button} onClick={onPrev} aria-label="Previous step"><SkipBack className="h-3.5 w-3.5" aria-hidden="true" /></button>}
        {onNext && <button type="button" className={button} onClick={onNext} aria-label="Next step"><SkipForward className="h-3.5 w-3.5" aria-hidden="true" /></button>}
        <label className="ml-auto flex items-center gap-1 text-xs text-muted-foreground">
          Speed
          <select value={speed} onChange={(e) => onSpeed(Number(e.target.value))} className="h-9 rounded-md border border-border bg-card px-1 text-foreground">
            {SPEEDS.map((s) => <option key={s} value={s}>{s}×</option>)}
          </select>
        </label>
      </div>
      {status && <p className="text-xs text-muted-foreground" aria-live="polite">{status}</p>}
    </div>
  );
}

export type Reference = { label: string; url: string };

export function References({ items, note }: { items: Reference[]; note?: string }) {
  return (
    <section className="rounded-lg border border-border bg-card p-4" aria-label="Sources">
      <h2 className="text-sm font-semibold">Sources</h2>
      <ul className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
        {items.map((r) => (
          <li key={r.url}>
            <a href={r.url} target="_blank" rel="noreferrer" className="inline-flex items-start gap-1 text-primary underline-offset-2 hover:underline">
              {r.label}<ExternalLink className="mt-1 h-3 w-3 flex-none" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
      {note && <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{note}</p>}
    </section>
  );
}

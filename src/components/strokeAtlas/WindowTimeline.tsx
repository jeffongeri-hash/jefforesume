import { useState } from 'react';
import { Chip, ChipRow, Panel } from '@/components/atlas3d/ui';
import { CLOCKS, WHY_WINDOW, WINDOWS, WINDOW_SOURCES } from '@/data/strokeAtlas/window';

const link = 'text-primary underline underline-offset-2';

/** Why 4.5 h, which windows exist, and which clock each one is measured from. */
export default function WindowTimeline() {
  const [clock, setClock] = useState(CLOCKS[0].id);
  const current = CLOCKS.find((c) => c.id === clock)!;
  return (
    <div className="space-y-3">
      <div className="grid gap-3 lg:grid-cols-2">
        <Panel title="Why 4.5 hours — and why it is not a cliff">
          <ul className="list-disc space-y-1.5 pl-4">
            {WHY_WINDOW.map((w) => (
              <li key={w.point}>{w.point} <a className={link} href={WINDOW_SOURCES[w.source].url} target="_blank" rel="noreferrer">[{WINDOW_SOURCES[w.source].label}]</a></li>
            ))}
          </ul>
        </Panel>
        <Panel title="Which clock? Onset, recognition, door, needle">
          <ChipRow label="Scenario">{CLOCKS.map((c) => <Chip key={c.id} active={clock === c.id} onClick={() => setClock(c.id)}>{c.name}</Chip>)}</ChipRow>
          <ol className="relative ml-2 space-y-2 border-l-2 border-primary/40 pl-4">
            {current.steps.map(([name, text]) => (
              <li key={name} className="relative">
                <span className="absolute -left-[23px] top-1.5 h-2.5 w-2.5 rounded-full bg-primary" aria-hidden="true" />
                <b>{name}</b> <span className="text-muted-foreground">— {text}</span>
              </li>
            ))}
          </ol>
          <p className="text-xs text-muted-foreground">{current.note}</p>
        </Panel>
      </div>
      <Panel title="Treatment windows: label, thrombolysis and thrombectomy">
        <ul className="grid gap-2 md:grid-cols-2" aria-label="Treatment windows">
          {WINDOWS.map((w) => (
            <li key={w.id} className="rounded-md border border-border p-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded bg-primary/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-foreground">{w.kind === 'EVT' ? 'Thrombectomy' : w.kind === 'IVT' ? 'IV thrombolysis' : 'US label'}</span>
                <span className="rounded-full border border-border px-2 py-0.5 text-[10px]">{w.cor}</span>
              </div>
              <p className="mt-1 font-semibold">{w.name}</p>
              <p className="text-sm"><b>{w.from}</b></p>
              <p className="text-xs text-muted-foreground">{w.who}</p>
            </li>
          ))}
        </ul>
        <p className="rounded-md border border-amber-500/50 bg-amber-500/10 p-2 text-xs">Nothing here is automatic eligibility. Thrombectomy is chosen by vessel, deficit, prior function and tissue, on its own time limits: give the eligible thrombolytic, call the thrombectomy centre and transfer at the same time.</p>
        <p className="text-xs text-muted-foreground"><a className={link} href={WINDOW_SOURCES.ais.url} target="_blank" rel="noreferrer">{WINDOW_SOURCES.ais.label}</a>; <a className={link} href="https://www.ahajournals.org/doi/10.1161/STR.0000000000000530" target="_blank" rel="noreferrer">July 2026 correction</a>.</p>
      </Panel>
    </div>
  );
}

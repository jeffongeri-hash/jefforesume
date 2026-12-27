import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Chip, ChipRow, Panel } from '@/components/atlas3d/ui';
import { CARE_PLANS, DOCUMENT_FIELDS, EVERY_ACCESS, FLUSH_FACTS, IDENTIFY_STEPS, type CheckItem } from '@/data/vascularAccess/care';
import { SOURCES, type SourceId } from '@/data/vascularAccess/sources';

const Cite = ({ ids }: { ids: SourceId[] }) => (
  <span className="ml-1 text-[11px] text-muted-foreground">
    [{ids.map((s, i) => <span key={s}>{i ? ', ' : ''}<a href={SOURCES[s].url} target="_blank" rel="noreferrer" className="underline" title={SOURCES[s].label}>{s === 'who24' ? 'WHO 2024' : s === 'who26' ? 'WHO 2026' : s === 'mskTunneled' || s === 'mskPort' ? 'MSK' : s === 'airEmbolism' ? 'StatPearls' : s.toUpperCase()}</a></span>)}]
  </span>
);

export default function CareView() {
  const [search] = useSearchParams();
  const wanted = search.get('plan');
  const [planId, setPlan] = useState(CARE_PLANS.some((p) => p.id === wanted) ? (wanted as string) : 'picc');
  const [done, setDone] = useState<Record<string, boolean>>({});
  const plan = CARE_PLANS.find((p) => p.id === planId)!;
  const items: (CheckItem & { key: string; group: string })[] = [
    ...EVERY_ACCESS.map((x, i) => ({ ...x, key: `${plan.id}-e${i}`, group: 'Every access' })),
    ...plan.items.map((x, i) => ({ ...x, key: `${plan.id}-d${i}`, group: plan.label })),
  ];
  const count = items.filter((i) => done[i.key]).length;

  return (
    <div className="space-y-3">
      <p className="rounded-md border border-amber-500/50 bg-amber-500/10 p-3 text-sm">A teaching checklist, not a medical record: ticks stay only while this page is open. Your hospital procedure and the device instructions override it.</p>
      <ChipRow label="Device">{CARE_PLANS.map((p) => <Chip key={p.id} active={planId === p.id} onClick={() => setPlan(p.id)}>{p.label}</Chip>)}</ChipRow>

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <section className="rounded-lg border border-border bg-card p-3" aria-label={`${plan.label} checklist`}>
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif text-xl">{plan.label}</h2>
            <span className="text-sm text-muted-foreground" aria-live="polite" data-testid="check-count">{count} of {items.length}</span>
          </div>
          <div className="my-2 h-1.5 rounded bg-muted" aria-hidden="true"><div className="h-1.5 rounded bg-primary transition-all" style={{ width: `${(count / items.length) * 100}%` }} /></div>
          {['Every access', plan.label].map((group) => (
            <fieldset key={group} className="mt-2">
              <legend className="text-[10px] font-semibold uppercase tracking-wider text-primary">{group}</legend>
              {items.filter((i) => i.group === group).map((i) => (
                <label key={i.key} className="flex cursor-pointer items-start gap-2 border-t border-border py-2 text-sm">
                  <input type="checkbox" checked={!!done[i.key]} onChange={(e) => setDone((d) => ({ ...d, [i.key]: e.target.checked }))} className="mt-1 h-4 w-4 flex-none accent-[hsl(var(--primary))]" />
                  <span className={done[i.key] ? 'text-muted-foreground line-through' : ''}>{i.text}<Cite ids={i.sources} /></span>
                </label>
              ))}
            </fieldset>
          ))}
          <button type="button" onClick={() => setDone({})} className="mt-2 rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:border-primary">Clear ticks</button>
        </section>

        <div className="space-y-2">
          <Panel title="Dressing"><p>{plan.dressing}</p></Panel>
          <Panel title="Flush and lock"><p>{plan.flush}</p></Panel>
          <Panel title="Replacement and removal"><p>{plan.replace}</p></Panel>
          <Panel title="Patient teaching and warning signs">
            <ul className="list-disc space-y-1 pl-4">{plan.patient.map((p) => <li key={p}>{p}</li>)}</ul>
          </Panel>
          <Panel title="Which line is this?" defaultOpen={false}>
            <ol className="list-decimal space-y-1 pl-4">{IDENTIFY_STEPS.map((p) => <li key={p}>{p}</li>)}</ol>
          </Panel>
          <Panel title="Documentation" defaultOpen={false}>
            <ul className="list-disc space-y-1 pl-4">{DOCUMENT_FIELDS.map((p) => <li key={p}>{p}</li>)}</ul>
          </Panel>
        </div>
      </div>

      <Panel title="Flushing, locking and lumen management">
        <ul className="grid gap-2 sm:grid-cols-2">
          {FLUSH_FACTS.map((f) => <li key={f.title} className="rounded-md border border-border p-2"><strong>{f.title}.</strong> {f.text}<Cite ids={f.sources} /></li>)}
        </ul>
      </Panel>
    </div>
  );
}

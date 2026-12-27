import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Chip, ChipRow, Facts, Panel } from '@/components/atlas3d/ui';
import { DEVICE_BY_ID } from '@/data/vascularAccess/devices';
import { ACR_VARIANTS, FACTORS, PRECAUTIONS, RATING_LABEL, SCENARIOS } from '@/data/vascularAccess/selection';
import { SOURCES, type SourceId } from '@/data/vascularAccess/sources';

const Cite = ({ ids }: { ids: SourceId[] }) => (
  <span className="mt-1 block text-[11px] text-muted-foreground">
    Sources: {ids.map((s, i) => <span key={s}>{i ? '; ' : ''}<a href={SOURCES[s].url} target="_blank" rel="noreferrer" className="underline">{SOURCES[s].label}</a></span>)}
  </span>
);

const TONE = { U: 'bg-emerald-600 text-white', M: 'bg-amber-300 text-slate-950', N: 'bg-rose-600 text-white' };

export default function SelectionView() {
  const [scenario, setScenario] = useState(SCENARIOS[0].id);
  const [variant, setVariant] = useState(1);
  const s = SCENARIOS.find((x) => x.id === scenario)!;
  const v = ACR_VARIANTS.find((x) => x.id === variant)!;
  const device = DEVICE_BY_ID.get(s.leading.device)!;

  return (
    <div className="space-y-3">
      <p className="rounded-md border border-amber-500/50 bg-amber-500/10 p-3 text-sm">Worked teaching examples, not advice about a patient. Duration alone never chooses a device. Follow your hospital’s procedure, the device instructions and the vascular access, interventional radiology or nephrology team.</p>
      <Panel title="What goes into the choice">
        <dl className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {FACTORS.map(([k, text]) => <div key={k} className="rounded-md border border-border p-2"><dt className="text-xs font-semibold uppercase tracking-wider text-primary">{k}</dt><dd>{text}</dd></div>)}
        </dl>
      </Panel>

      <section className="space-y-2" aria-label="Practical examples">
        <h2 className="font-serif text-xl">Practical examples</h2>
        <ChipRow label="Situation">{SCENARIOS.map((x) => <Chip key={x.id} active={scenario === x.id} onClick={() => setScenario(x.id)}>{x.title}</Chip>)}</ChipRow>
        <div className="rounded-lg border border-border bg-card p-3 text-sm" data-testid="scenario-card">
          <h3 className="font-semibold">{s.title}</h3>
          <p className="text-muted-foreground">{s.situation}</p>
          <div className="mt-2">
            <Facts items={[
              ['Usually leading choice', <span key="d"><Link to={`/vascular-access-atlas?view=devices&device=${device.id}`} className="font-semibold text-primary underline">{device.name}</Link>. {s.leading.why}</span>],
              ['Also consider', s.consider.join(' · ')],
              ['Avoid', s.avoid],
              ['Escalate', s.escalate],
            ]} />
          </div>
          <Cite ids={s.sources} />
        </div>
      </section>

      <Panel title="Indications, contraindications and precautions that cross devices">
        <ul className="grid gap-2 sm:grid-cols-2">
          {PRECAUTIONS.map((p) => <li key={p.title} className="rounded-md border border-border p-2"><strong>{p.title}.</strong> {p.detail}<Cite ids={p.sources} /></li>)}
        </ul>
      </Panel>

      <Panel title="ACR Appropriateness Criteria ratings (adults)">
        <p className="text-xs text-muted-foreground">The current document available from ACR is marked “new 2022”; no 2026 revision was found when this page was written (December 2026). Ratings rank imaging-guided device and site choices; they do not replace judgement.</p>
        <label className="block text-xs font-semibold">
          Clinical variant
          <select value={variant} onChange={(e) => setVariant(Number(e.target.value))} className="mt-1 block w-full rounded-md border border-border bg-card p-2 text-sm font-normal text-foreground">
            {ACR_VARIANTS.map((x) => <option key={x.id} value={x.id}>{x.id}. {x.title}</option>)}
          </select>
        </label>
        <table className="w-full text-sm">
          <caption className="sr-only">ACR ratings for variant {v.id}: {v.title}</caption>
          <tbody>
            {v.ratings.map(([name, rating]) => (
              <tr key={name} className="border-t border-border">
                <th scope="row" className="py-1.5 pr-2 text-left font-medium">{name}</th>
                <td className="py-1.5 text-right"><span className={`rounded px-2 py-0.5 text-xs font-semibold ${TONE[rating]}`}>{RATING_LABEL[rating]}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
        <Cite ids={['acr', 'acrPdf']} />
      </Panel>

      <Panel title="Peripheral, midline or PICC: what the evidence adds" defaultOpen={false}>
        <p><strong>MAGIC</strong> (expert appropriateness criteria, 2015): for peripherally compatible therapy, a PIV for very short courses, a midline for about 6–14 days, a PICC from about 15 days; avoid PICCs for short courses and in eGFR &lt; 45.</p>
        <p><strong>Michigan registry cohort</strong> (10,863 patients, therapy ≤30 days): midlines had fewer major complications than PICCs, mainly less occlusion and bloodstream infection. Deep vein thrombosis was not different overall, and signals differed between analyses. Observational data, not a trial.</p>
        <p><strong>WHO 2024</strong> suggests either a PICC or a midline for longer intravenous therapy (very low-certainty evidence).</p>
        <Cite ids={['magic', 'midlineCohort', 'who24']} />
      </Panel>
    </div>
  );
}

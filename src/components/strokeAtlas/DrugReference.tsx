import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Chip, ChipRow, Panel } from '@/components/atlas3d/ui';
import { COMPARE, DRUGS, DRUG_SOURCES, LABELS_CHECKED, LABEL_VS_GUIDELINE, SUPPORT, TNK_BANDS, type DrugSourceId, type Route, type Target } from '@/data/strokeAtlas/drugs';

const link = 'text-primary underline underline-offset-2';

function Sources({ ids }: { ids: DrugSourceId[] }) {
  return (
    <p className="text-xs text-muted-foreground">
      Sources: {ids.map((id, i) => <span key={id}>{i > 0 && '; '}<a className={link} href={DRUG_SOURCES[id].url} target="_blank" rel="noreferrer">{DRUG_SOURCES[id].label}</a></span>)}.
    </p>
  );
}

export function RouteBadges({ routes }: { routes: Route[] }) {
  return (
    <ul className="flex flex-wrap gap-1" aria-label="Routes">
      {routes.map((r) => <li key={r} className="rounded border border-primary bg-primary/20 px-1.5 py-0.5 text-[11px] font-bold text-foreground">{r}</li>)}
    </ul>
  );
}

const Basis = ({ basis }: { basis: 'FDA label' | 'Guideline' }) => (
  <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${basis === 'FDA label' ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300' : 'bg-violet-500/15 text-violet-700 dark:text-violet-300'}`}>{basis}</span>
);

/** Where each drug acts, from platelet and thrombin to the fibrin it makes or breaks. */
function TargetMap({ target }: { target: Target }) {
  const node = (x: number, y: number, w: number, text: string) => (
    <g key={text}><rect x={x} y={y} width={w} height="26" rx="6" fill="none" stroke="currentColor" strokeOpacity="0.45" /><text x={x + w / 2} y={y + 17} fontSize="11" textAnchor="middle" fill="currentColor">{text}</text></g>
  );
  const drug = (id: Target, x: number, y: number, w: number, text: string, path: string) => {
    const on = id === target;
    return (
      <g opacity={on ? 1 : 0.4} data-active={on || undefined}>
        <path d={path} stroke={on ? '#f59e0b' : 'currentColor'} strokeWidth={on ? 2.5 : 1.2} fill="none" />
        <rect x={x} y={y} width={w} height="24" rx="12" fill={on ? '#f59e0b' : 'none'} stroke={on ? '#f59e0b' : 'currentColor'} />
        <text x={x + w / 2} y={y + 16} fontSize="10.5" fontWeight="700" textAnchor="middle" fill={on ? '#111827' : 'currentColor'}>{text}</text>
      </g>
    );
  };
  return (
    <svg viewBox="0 0 360 250" className="mx-auto w-full max-w-md" role="img" aria-label="Clot map: antiplatelets act on platelets, anticoagulants on thrombin and factor Xa, thrombolytics turn plasminogen into plasmin that cuts fibrin, statins lower plaque cholesterol.">
      {node(8, 44, 96, 'Platelets')}
      {node(132, 44, 92, 'Factor Xa')}
      {node(252, 44, 100, 'Thrombin IIa')}
      {node(8, 110, 96, 'Platelet plug')}
      {node(132, 110, 220, 'Fibrinogen → fibrin mesh')}
      {node(132, 176, 92, 'Plasminogen')}
      {node(252, 176, 100, 'Plasmin')}
      <g stroke="currentColor" strokeOpacity="0.6" fill="none">
        <path d="M56 70 V110" /><path d="M224 57 H252" /><path d="M302 70 V110" /><path d="M224 189 H252" /><path d="M302 176 V136" strokeDasharray="4 3" />
      </g>
      <text x="308" y="160" fontSize="10" fill="currentColor">cuts</text>
      {drug('platelet-cox', 8, 6, 62, 'Aspirin', 'M36 30 L36 44')}
      {drug('platelet-p2y12', 76, 6, 74, 'Clopidogrel', 'M100 30 L84 44')}
      {drug('xa', 156, 6, 80, 'Enoxaparin', 'M186 30 L180 44')}
      {drug('coagulation', 262, 6, 74, 'Heparin', 'M300 30 L302 44')}
      {drug('fibrinolysis', 162, 220, 130, 'Alteplase / TNK', 'M227 220 L238 190')}
      {node(8, 176, 100, 'Artery wall')}
      {drug('cholesterol', 8, 220, 100, 'Statin → plaque', 'M58 220 L58 202')}
    </svg>
  );
}

export function DrugCards({ initial = 'tnk' }: { initial?: string }) {
  const [id, setId] = useState(initial);
  const drug = DRUGS.find((d) => d.id === id) ?? DRUGS[0];
  const groups = [...new Set(DRUGS.map((d) => d.group))];
  return (
    <div className="space-y-3">
      <p className="rounded-lg border border-amber-500/50 bg-amber-500/10 p-3 text-xs">Adult reference examples, not orders: these drugs are <b>not all given together</b>. Verify dose, route and contraindications against the current label and your stroke-team protocol. No dose is calculated for a patient. Labels read {LABELS_CHECKED}.</p>
      {groups.map((g) => (
        <ChipRow key={g} label={g}>{DRUGS.filter((d) => d.group === g).map((d) => <Chip key={d.id} active={d.id === drug.id} onClick={() => setId(d.id)}>{d.name}</Chip>)}</ChipRow>
      ))}
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
        <article className="min-w-0 space-y-3 rounded-lg border border-border bg-card p-3 text-sm leading-relaxed" aria-label={drug.name}>
          <header className="space-y-1">
            <h2 className="text-base font-semibold">{drug.name}</h2>
            <RouteBadges routes={drug.routes} />
            <p className="text-xs text-muted-foreground">{drug.notRoutes}</p>
          </header>
          <p>{drug.action}</p>
          <ul className="space-y-2">
            {drug.uses.map((u) => (
              <li key={u.indication + u.basis} className="rounded-md border border-border p-2">
                <div className="flex flex-wrap items-center gap-1.5"><Basis basis={u.basis} /><b>{u.indication}</b></div>
                <p className="mt-1">{u.dose}</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2"><RouteBadges routes={u.route} /><a className={`${link} text-xs`} href={DRUG_SOURCES[u.source].url} target="_blank" rel="noreferrer">{DRUG_SOURCES[u.source].label}</a></div>
              </li>
            ))}
          </ul>
          <details className="rounded-md border border-border p-2" key={drug.id}>
            <summary className="cursor-pointer font-semibold">Contraindications and cautions</summary>
            <ul className="mt-1 list-disc space-y-1 pl-4">{drug.cautions.map((c) => <li key={c}>{c}</li>)}</ul>
          </details>
          {drug.id === 'tnk' && <p className="text-xs text-muted-foreground">Pharmacology: <a className={link} href={DRUG_SOURCES.tnkReview.url} target="_blank" rel="noreferrer">{DRUG_SOURCES.tnkReview.label}</a> and the labels.</p>}
        </article>
        <aside className="min-w-0 space-y-3">
          <Panel title="Where it acts">
            <TargetMap target={drug.target} />
            <p className="text-xs text-muted-foreground"><b>Thrombolytic</b> breaks fibrin that already exists. <b>Anticoagulant</b> stops more fibrin forming. <b>Antiplatelet</b> stops more platelets sticking. <b>Thrombectomy</b> pulls the clot out.</p>
            <Link className={`${link} text-sm`} to="/stroke-atlas?view=reperfusion">Watch the 3D clot animations for each</Link>
          </Panel>
        </aside>
      </div>
      <Panel title="Tenecteplase label weight bands: stroke and STEMI are different tables">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[300px] text-left text-xs">
            <thead><tr className="border-b border-border"><th scope="col" className="py-1 pr-2">Weight</th><th scope="col" className="py-1 pr-2">Acute ischaemic stroke</th><th scope="col" className="py-1">STEMI</th></tr></thead>
            <tbody>{TNK_BANDS.map((b) => <tr key={b.weight} className="border-b border-border/60"><th scope="row" className="py-1 pr-2 font-medium">{b.weight}</th><td className="py-1 pr-2">{b.stroke} ({b.strokeMl})</td><td className="py-1">{b.stemi} ({b.stemiMl})</td></tr>)}</tbody>
          </table>
        </div>
        <Sources ids={['tnk']} />
      </Panel>
      <Panel title="US label versus guideline in acute ischaemic stroke">
        <dl className="space-y-2">
          {LABEL_VS_GUIDELINE.map((r) => (
            <div key={r.drug} className="rounded-md border border-border p-2">
              <dt className="font-semibold">{r.drug}</dt>
              <dd className="mt-1 grid gap-2 sm:grid-cols-2">
                <p><Basis basis="FDA label" /><span className="mt-1 block">{r.label}</span></p>
                <p><Basis basis="Guideline" /><span className="mt-1 block">{r.guideline}</span></p>
              </dd>
            </div>
          ))}
        </dl>
        <Sources ids={['tnk', 'activase', 'ais']} />
      </Panel>
    </div>
  );
}

const ROWS: [keyof (typeof COMPARE)[number], string][] = [['goal', 'Goal'], ['time', 'Timeline'], ['reperfusion', 'Drug and dose'], ['basis', 'Label or guideline'], ['alongside', 'Given alongside'], ['bleeding', 'Bleeding and exclusions']];

export function IndicationCompare() {
  return (
    <div className="space-y-3">
      <p className="rounded-lg border border-amber-500/50 bg-amber-500/10 p-3 text-xs">Same drug, different disease, different dose. Never carry a dose, bag or route from one column to another.</p>
      <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-4">
        {COMPARE.map((c) => (
          <article key={c.id} className="space-y-2 rounded-lg border border-border bg-card p-3 text-sm leading-relaxed" aria-label={c.name}>
            <h2 className="text-base font-semibold">{c.name}</h2>
            <RouteBadges routes={c.route} />
            <dl className="space-y-1.5">
              {ROWS.map(([key, label]) => (
                <div key={key}><dt className="text-[10px] font-semibold uppercase tracking-wider text-primary">{label}</dt><dd>{c[key] as string}</dd></div>
              ))}
            </dl>
            <Sources ids={c.sources} />
          </article>
        ))}
      </div>
    </div>
  );
}

export function SupportCare() {
  return (
    <div className="space-y-3">
      <p className="rounded-lg border border-border bg-card p-3 text-sm">Support and complication care sit <b>beside</b> reperfusion, never instead of it, and each applies only when its own indication is present.</p>
      <div className="grid gap-3 lg:grid-cols-2">
        {SUPPORT.map((s, i) => (
          <Panel key={s.title} title={s.title} defaultOpen={i < 2}>
            <ul className="list-disc space-y-1 pl-4">{s.points.map((p) => <li key={p}>{p}</li>)}</ul>
            <Sources ids={s.sources} />
          </Panel>
        ))}
      </div>
    </div>
  );
}

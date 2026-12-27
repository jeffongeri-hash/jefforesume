import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Chip, ChipRow } from '@/components/atlas3d/ui';
import { CASES } from '@/data/strokeAtlas/cases';

export default function CasesView() {
  const [id, setId] = useState(CASES[0].id);
  const [shown, setShown] = useState(0);
  const item = CASES.find((c) => c.id === id)!;
  return (
    <div className="space-y-3">
      <ChipRow label="Case">{CASES.map((c) => <Chip key={c.id} active={id === c.id} onClick={() => { setId(c.id); setShown(0); }}>{c.title}</Chip>)}</ChipRow>
      <article className="space-y-3 rounded-lg border border-border bg-card p-4">
        <h2 className="font-serif text-xl">{item.title}</h2>
        <p>{item.stem}</p>
        <ol className="space-y-3">
          {item.steps.map((step, i) => (
            <li key={step.question} className="rounded-md border border-border p-3">
              <p className="font-semibold">{i + 1}. {step.question}</p>
              {i < shown ? (
                <div className="mt-1 text-sm">
                  <p>{step.answer}</p>
                  {step.open && <Link className="mt-1 inline-block text-primary underline" to={step.open.to}>{step.open.label} →</Link>}
                </div>
              ) : i === shown ? <button type="button" className="mt-2 rounded-md border border-primary px-3 py-1.5 text-sm font-medium text-primary" onClick={() => setShown(i + 1)}>Reveal answer</button> : <p className="mt-1 text-sm text-muted-foreground">Answer the step above first.</p>}
            </li>
          ))}
        </ol>
        <p className="text-xs text-muted-foreground">Invented teaching vignettes, not real patients, and not a substitute for your stroke protocol.</p>
      </article>
    </div>
  );
}

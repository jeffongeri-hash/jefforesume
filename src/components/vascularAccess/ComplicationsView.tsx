import { useCallback, useState } from 'react';
import SchematicViewer from '@/components/atlas3d/SchematicViewer';
import { Chip, ChipRow, Facts, Panel } from '@/components/atlas3d/ui';
import { COMPLICATIONS, QUIZ, type Complication, type CutScene } from '@/data/vascularAccess/complications';
import { initialState } from '@/data/vascularAccess/sono';
import { SOURCES } from '@/data/vascularAccess/sources';
import { buildCut } from './complicationScenes';
import SonoImage from './SonoImage';
import { CollectionScreen, LungPanel } from './MiniScreens';

function CutImagePanel({ c }: { c: Complication }) {
  const image = c.image;
  if (image.type === 'sono') {
    return (
      <>
        <SonoImage state={{ ...initialState(image.site), scenario: image.scenario, angle: image.angle ?? 0 }} />
        <p className="text-xs text-muted-foreground">{image.caption}</p>
      </>
    );
  }
  if (image.type === 'lung') return <><LungPanel /><p className="text-xs text-muted-foreground">{image.caption}</p></>;
  if (image.type === 'none') return <p className="rounded-md border border-border p-3 text-muted-foreground">{image.caption}</p>;
  return <><CollectionScreen type={image.type} /><p className="text-xs text-muted-foreground">{image.caption}</p></>;
}

function Quiz() {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const answered = Object.keys(answers).length;
  const correct = QUIZ.filter((q, i) => answers[i] === q.answer).length;
  return (
    <Panel title="Self-check quiz" defaultOpen={false}>
      <p className="text-xs text-muted-foreground" aria-live="polite">{correct} correct of {answered} answered ({QUIZ.length} questions). Learning only; it does not diagnose anyone or certify competence.</p>
      {QUIZ.map((q, i) => (
        <fieldset key={q.q} className="rounded-md border border-border p-2">
          <legend className="px-1 font-semibold">{i + 1}. {q.q}</legend>
          {q.options.map((o, j) => (
            <label key={o} className="flex cursor-pointer items-start gap-2 py-1">
              <input type="radio" name={`quiz-${i}`} checked={answers[i] === j} onChange={() => setAnswers((a) => ({ ...a, [i]: j }))} className="mt-1 accent-[hsl(var(--primary))]" />
              <span>{o}</span>
            </label>
          ))}
          {answers[i] !== undefined && <p className={`mt-1 text-sm ${answers[i] === q.answer ? 'text-emerald-600' : 'text-rose-600'}`}>{answers[i] === q.answer ? 'Correct. ' : 'Not quite. '}<span className="text-foreground">{q.why}</span></p>}
        </fieldset>
      ))}
      <button type="button" onClick={() => setAnswers({})} className="rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:border-primary">Reset quiz</button>
    </Panel>
  );
}

export default function ComplicationsView() {
  const [id, setId] = useState<CutScene>('extravasation');
  const [playing, setPlaying] = useState(false);
  const c = COMPLICATIONS.find((x) => x.id === id)!;
  const build = useCallback(() => buildCut(id), [id]);
  return (
    <div className="space-y-3">
      <ChipRow label="Complication">{COMPLICATIONS.map((x) => <Chip key={x.id} active={id === x.id} onClick={() => setId(x.id)}>{x.title}</Chip>)}</ChipRow>
      <div className="grid gap-3 lg:grid-cols-2">
        <div className="space-y-2">
          <SchematicViewer label={`Schematic cutaway: ${c.title}`} sceneKey={id} build={build} params={null} playing={playing}
            heightClass="h-[300px] sm:h-[420px]" fallback={<p className="text-xs">{c.why}</p>} />
          <ChipRow label="Animation"><Chip active={playing} onClick={() => setPlaying(!playing)}>{playing ? 'Pause' : 'Play'}</Chip></ChipRow>
          <p className="text-xs text-muted-foreground">Schematic cutaway, not to scale.</p>
          <CutImagePanel c={c} />
        </div>
        <div className="rounded-lg border border-border bg-card p-3 text-sm" data-testid="complication-card">
          <h2 className="font-serif text-xl">{c.title}</h2>
          {c.urgent && <p className="mt-1 inline-block rounded bg-rose-600 px-2 py-0.5 text-[11px] font-semibold text-white">Time-sensitive: get help now</p>}
          <p className="mt-2 rounded-md bg-muted p-2"><strong>Case.</strong> {c.story}</p>
          <div className="mt-2">
            <Facts items={[
              ['Signs', <ul key="s" className="list-disc pl-4">{c.signs.map((x) => <li key={x}>{x}</li>)}</ul>],
              ['Why it happens', c.why],
              ['First priorities', <ol key="f" className="list-decimal pl-4">{c.first.map((x) => <li key={x}>{x}</li>)}</ol>],
              ['Escalate', c.escalate],
            ]} />
          </div>
          <p className="mt-3 text-[11px] text-muted-foreground">Sources: {c.sources.map((s, i) => <span key={s}>{i ? '; ' : ''}<a href={SOURCES[s].url} target="_blank" rel="noreferrer" className="underline">{SOURCES[s].label}</a></span>)}</p>
          <p className="mt-2 text-xs text-muted-foreground">Response principles only. Your emergency and line-care protocols decide the actual steps.</p>
        </div>
      </div>
      <Quiz />
    </div>
  );
}

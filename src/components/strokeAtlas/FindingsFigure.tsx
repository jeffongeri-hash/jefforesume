import type { Deficits } from '@/data/strokeAtlas/syndromes';

const shade = (level: number) => (level === 2 ? '#f43f5e' : level === 1 ? '#fda4af' : 'hsl(var(--muted))');

/** Front-view figure (patient's right on the viewer's left), with gaze and visual fields. */
export default function FindingsFigure({ x, lesionSide }: { x: Deficits; lesionSide: 'l' | 'r' }) {
  const on = (side: 'l' | 'r', level: number) => (x.body === side || x.body === 'both' ? shade(level) : shade(0));
  // gaze deviates toward a hemispheric lesion, i.e. away from the weak side (mirrored for the viewer)
  const look = x.gaze && x.body !== 'both' ? (lesionSide === 'r' ? -3 : 3) : 0;
  const contra = lesionSide === 'l' ? 'right' : 'left';
  const field = (cx: number) => {
    if (x.field === 'none') return null;
    const right = contra === 'right';
    if (x.field === 'hemianopia') return <path d={`M${cx} 4 A14 14 0 0 ${right ? 1 : 0} ${cx} 32 Z`} fill="#f43f5e" />;
    const top = x.field === 'upper-quadrant';
    return <path d={`M${cx} 18 L${cx} ${top ? 4 : 32} A14 14 0 0 ${right === top ? 1 : 0} ${cx + (right ? 14 : -14)} 18 Z`} fill="#f43f5e" />;
  };
  const badges = [x.speech !== 'none' && x.speech, x.neglect && `neglect of the ${contra} side`, x.ataxia && 'ataxia', x.consciousness && 'reduced arousal', x.gaze && (x.body === 'both' ? 'gaze palsy' : 'gaze toward lesion')].filter(Boolean) as string[];
  const summary = `Face ${x.face}, arm ${x.arm}, leg ${x.leg} on the ${x.body === 'both' ? 'both sides' : x.body === 'none' ? 'neither side' : x.body === 'l' ? 'left' : 'right'}; visual field ${x.field}.`;

  return (
    <div className="space-y-2">
      <svg viewBox="0 0 200 250" className="mx-auto block w-full max-w-[220px]" role="img" aria-label={`Typical findings: ${summary}`}>
        <text x="30" y="14" fontSize="10" fill="currentColor">Pt R</text><text x="150" y="14" fontSize="10" fill="currentColor">Pt L</text>
        {/* face halves */}
        <path d="M100 16 A24 27 0 0 0 100 70 Z" fill={on('r', x.face)} stroke="currentColor" />
        <path d="M100 16 A24 27 0 0 1 100 70 Z" fill={on('l', x.face)} stroke="currentColor" />
        {[90, 110].map((cx) => <g key={cx}><circle cx={cx} cy="38" r="6" fill="#fff" stroke="currentColor" /><circle cx={cx + look} cy="38" r="2.6" fill="#0f172a" /></g>)}
        <rect x="74" y="76" width="26" height="78" rx="6" fill={on('r', x.sensory ? 1 : 0)} stroke="currentColor" />
        <rect x="100" y="76" width="26" height="78" rx="6" fill={on('l', x.sensory ? 1 : 0)} stroke="currentColor" />
        <rect x="46" y="78" width="22" height="92" rx="10" fill={on('r', x.arm)} stroke="currentColor" transform="rotate(8 57 82)" />
        <rect x="132" y="78" width="22" height="92" rx="10" fill={on('l', x.arm)} stroke="currentColor" transform="rotate(-8 143 82)" />
        <rect x="75" y="158" width="23" height="88" rx="10" fill={on('r', x.leg)} stroke="currentColor" />
        <rect x="102" y="158" width="23" height="88" rx="10" fill={on('l', x.leg)} stroke="currentColor" />
      </svg>
      <div className="flex items-center justify-center gap-3 text-xs">
        <span>Visual fields (as the patient sees):</span>
        <svg viewBox="0 0 80 36" className="h-9 w-20" role="img" aria-label={`Visual fields: ${x.field === 'none' ? 'full' : `${contra} ${x.field}`}`}>
          {[20, 60].map((cx) => <g key={cx}><circle cx={cx} cy="18" r="14" fill="hsl(var(--muted))" />{field(cx)}<circle cx={cx} cy="18" r="14" fill="none" stroke="currentColor" /></g>)}
        </svg>
      </div>
      {badges.length > 0 && <ul className="flex flex-wrap justify-center gap-1" aria-label="Other findings">{badges.map((b) => <li key={b} className="rounded-full border border-destructive/50 bg-destructive/10 px-2 py-0.5 text-[11px]">{b}</li>)}</ul>}
      {x.crossed && <p className="rounded-md border border-border bg-muted p-2 text-xs"><b>Crossed sign:</b> {x.crossed}.</p>}
      <p className="text-center text-[11px] text-muted-foreground">Dark = typical and marked · light = mild or variable</p>
    </div>
  );
}

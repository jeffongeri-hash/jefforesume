import { useId, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { pointAt, smoothPath, viewBoxFor, type Pt } from '@/data/painAtlas/geometry';

export type PlateImage = { src: string; w: number; h: number; alt: string };
export type PlatePath = {
  id: string; pts: Pt[]; color: string; width?: number; dashed?: boolean; opacity?: number;
  /** Number of moving impulses, travelling from the first point to the last. */
  pulses?: number; rate?: number;
  /** Fraction along the path where conduction fails; impulses do not pass it. */
  stopAt?: number;
};
export type PlateRegion = { id: string; pts: Pt[]; color: string; opacity?: number; numb?: boolean; dashed?: boolean };
export type PlateGlow = { id: string; at: Pt; r: number; color: string; opacity?: number };
export type PlateMark = { id: string; at: Pt; label: string; side?: 'left' | 'right' | 'up' | 'down'; tone?: 'nerve' | 'bone' | 'vessel' | 'caution' | 'target'; active?: boolean; onSelect?: () => void };

const TONE: Record<NonNullable<PlateMark['tone']>, string> = { nerve: '#facc15', bone: '#e2e8f0', vessel: '#f87171', caution: '#fb923c', target: '#22d3ee' };

export default function Plate({ image, over, regions = [], paths = [], glows = [], marks = [], labels = true, clock = 0, focus, zoom = 1, maxVh = 78, children, caption, className, testId }: {
  image: PlateImage; over?: { src: string; opacity: number }; regions?: PlateRegion[]; paths?: PlatePath[]; glows?: PlateGlow[]; marks?: PlateMark[];
  labels?: boolean; clock?: number; focus?: Pt; zoom?: number; maxVh?: number; children?: ReactNode; caption?: ReactNode; className?: string; testId?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const { w, h } = image;
  const [vx, vy, vw, vh] = viewBoxFor(w, h, focus, zoom);
  const unit = vw / 1000;
  const shown = marks.map((m, i) => ({ ...m, n: i + 1, x: ((m.at[0] - vx) / vw) * 100, y: ((m.at[1] - vy) / vh) * 100 })).filter((m) => m.x >= 0 && m.x <= 100 && m.y >= 0 && m.y <= 100);

  return (
    <figure className={cn('min-w-0', className)} data-testid={testId}>
      <div className="relative mx-auto w-full overflow-hidden rounded-lg bg-[#10151d]" style={{ aspectRatio: `${w} / ${h}`, maxWidth: `${(maxVh * w) / h}vh` }}>
        <svg viewBox={`${vx} ${vy} ${vw} ${vh}`} className="absolute inset-0 h-full w-full" role="img" aria-label={image.alt}>
          <defs>
            <pattern id={`numb-${uid}`} width={14 * unit} height={14 * unit} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width={5 * unit} height={14 * unit} fill="#e0f2fe" opacity="0.75" />
            </pattern>
            {glows.map((g) => (
              <radialGradient id={`glow-${uid}-${g.id}`} key={g.id}>
                <stop offset="0%" stopColor={g.color} stopOpacity="0.85" />
                <stop offset="65%" stopColor={g.color} stopOpacity="0.4" />
                <stop offset="100%" stopColor={g.color} stopOpacity="0" />
              </radialGradient>
            ))}
          </defs>
          <image href={image.src} x="0" y="0" width={w} height={h} />
          {over && <image href={over.src} x="0" y="0" width={w} height={h} opacity={over.opacity} />}
          {regions.map((r) => (
            <g key={r.id} data-region={r.id} data-numb={r.numb || undefined}>
              <polygon points={r.pts.join(' ')} fill={r.color} opacity={r.opacity ?? 0.34} stroke={r.color} strokeWidth={2 * unit} strokeDasharray={r.dashed ? `${8 * unit} ${6 * unit}` : undefined} strokeLinejoin="round" />
              {r.numb && <polygon points={r.pts.join(' ')} fill={`url(#numb-${uid})`} opacity={0.55} />}
            </g>
          ))}
          {glows.map((g) => <circle key={g.id} data-glow={g.id} cx={g.at[0]} cy={g.at[1]} r={g.r} fill={`url(#glow-${uid}-${g.id})`} opacity={g.opacity ?? 1} />)}
          {paths.map((p) => {
            const width = (p.width ?? 5) * unit;
            const d = smoothPath(p.pts);
            const count = p.pulses ?? 0;
            const stop = p.stopAt === undefined ? null : pointAt(p.pts, p.stopAt);
            return (
              <g key={p.id} data-path={p.id} opacity={p.opacity ?? 1}>
                <path d={d} fill="none" stroke="#06090d" strokeOpacity="0.55" strokeWidth={width * 1.9} strokeLinecap="round" strokeLinejoin="round" />
                <path d={d} fill="none" stroke={p.color} strokeWidth={width} strokeDasharray={p.dashed ? `${width * 2.4} ${width * 1.8}` : undefined} strokeLinecap="round" strokeLinejoin="round" />
                {Array.from({ length: count }, (_, k) => {
                  const f = (((clock * (p.rate ?? 0.35) + k / count) % 1) + 1) % 1;
                  if (p.stopAt !== undefined && f > p.stopAt) return null;
                  const [x, y] = pointAt(p.pts, f);
                  return <circle key={k} data-pulse cx={x} cy={y} r={width * 1.25} fill="#fff" stroke={p.color} strokeWidth={width * 0.7} />;
                })}
                {stop && <g data-block={p.id}>
                  <circle cx={stop[0]} cy={stop[1]} r={width * 2.6} fill="#0f172a" stroke="#22d3ee" strokeWidth={width * 0.7} />
                  <path d={`M${stop[0] - width},${stop[1] - width}L${stop[0] + width},${stop[1] + width}M${stop[0] + width},${stop[1] - width}L${stop[0] - width},${stop[1] + width}`} stroke="#22d3ee" strokeWidth={width * 0.7} strokeLinecap="round" />
                </g>}
              </g>
            );
          })}
          {children}
        </svg>
        {shown.map((m) => {
          const tone = TONE[m.tone ?? 'bone'];
          const side = m.side ?? (m.x > 62 ? 'left' : 'right');
          const chip = (
            <>
              <span className="flex h-5 w-5 flex-none items-center justify-center rounded-full border-2 text-[10px] font-bold text-slate-950" style={{ background: tone, borderColor: m.active ? '#fff' : '#0f172a' }}>{m.n}</span>
              {labels && (
                <span className={cn('pointer-events-none absolute hidden whitespace-nowrap rounded bg-slate-950/85 px-1.5 py-0.5 text-[11px] font-medium leading-tight text-white sm:block',
                  side === 'right' && 'left-6', side === 'left' && 'right-6', side === 'up' && 'bottom-6 left-1/2 -translate-x-1/2', side === 'down' && 'left-1/2 top-6 -translate-x-1/2', m.active && 'ring-1 ring-white')}>
                  {m.label}
                </span>
              )}
            </>
          );
          const style = { left: `${m.x}%`, top: `${m.y}%` };
          return m.onSelect
            ? <button key={m.id} type="button" onClick={m.onSelect} aria-label={m.label} aria-pressed={!!m.active} style={style} className="absolute flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">{chip}</button>
            : <span key={m.id} style={style} className="absolute flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center">{chip}</span>;
        })}
      </div>
      {labels && shown.length > 0 && (
        <ol className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground sm:hidden" aria-label="Label key">
          {shown.map((m) => <li key={m.id}><b className="text-foreground">{m.n}</b> {m.label}</li>)}
        </ol>
      )}
      {caption && <figcaption className="mt-2 text-xs leading-relaxed text-muted-foreground">{caption}</figcaption>}
    </figure>
  );
}

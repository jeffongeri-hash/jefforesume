import type { Vec3 } from '@/lib/atlas3d/geometry';

export type FallbackPath = { id: string; name: string; points: Vec3[]; color: string; active?: boolean; dashed?: boolean };

/**
 * WebGL-free front view: the same 3D centrelines projected onto the coronal plane.
 * Patient left is on the viewer's right. Every path is keyboard selectable.
 */
export default function Fallback2D({ paths, box, onPick, label }: { paths: FallbackPath[]; box: [Vec3, Vec3]; onPick: (id: string) => void; label: string }) {
  const [lo, hi] = box;
  const view = `${lo[0] * 1000 - 20} ${-hi[1] * 1000 - 20} ${(hi[0] - lo[0]) * 1000 + 40} ${(hi[1] - lo[1]) * 1000 + 40}`;
  return (
    <svg viewBox={view} className="mx-auto h-[85%] w-full" role="group" aria-label={`${label}, 2D front view. Patient left is on your right.`}>
      <text x={lo[0] * 1000} y={-hi[1] * 1000 + 10} fill="#7dd3fc" fontSize="16">R</text>
      <text x={hi[0] * 1000} y={-hi[1] * 1000 + 10} fill="#7dd3fc" fontSize="16">L</text>
      {[...paths].sort((a, b) => Number(!!a.active) - Number(!!b.active)).map((p) => (
        <path key={p.id} d={p.points.map((q, i) => `${i ? 'L' : 'M'}${(q[0] * 1000).toFixed(1)} ${(-q[1] * 1000).toFixed(1)}`).join('')}
          fill="none" stroke={p.active ? '#fbbf24' : p.color} strokeWidth={p.active ? 5 : 2.4} strokeDasharray={p.dashed ? '8 5' : undefined} strokeLinecap="round"
          role="button" tabIndex={0} aria-label={p.name} aria-pressed={!!p.active} className="cursor-pointer focus-visible:stroke-sky-300"
          onClick={() => onPick(p.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(p.id); } }}>
          <title>{p.name}</title>
        </path>
      ))}
    </svg>
  );
}

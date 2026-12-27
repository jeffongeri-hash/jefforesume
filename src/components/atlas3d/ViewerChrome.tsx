import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { Maximize2, Minimize2, RotateCcw } from 'lucide-react';

export type ViewName = 'front' | 'back' | 'left' | 'right' | 'top' | 'bottom' | 'oblique';

const VIEWS: { id: ViewName; label: string; title: string }[] = [
  { id: 'front', label: 'Front', title: 'Anterior view (patient left is on your right)' },
  { id: 'back', label: 'Back', title: 'Posterior view' },
  { id: 'left', label: 'L side', title: "Patient's left side" },
  { id: 'right', label: 'R side', title: "Patient's right side" },
  { id: 'top', label: 'Top', title: 'Superior view' },
];

/** Patient axes: +x = patient left, +y = superior, +z = anterior. */
const AXES: [string, string, string][] = [
  ['1,0,0', 'L', '#7dd3fc'], ['-1,0,0', 'R', '#7dd3fc'], ['0,1,0', 'S', '#a7f3d0'], ['0,-1,0', 'I', '#a7f3d0'], ['0,0,1', 'A', '#fde68a'], ['0,0,-1', 'P', '#fde68a'],
];

/** Dark anatomy viewport with view presets, orientation compass and full screen. */
export default function ViewerChrome({ children, compass, showCompass, showControls = showCompass, onView, onReset, overlay, heightClass = 'h-[62vh] min-h-[360px] lg:h-[74vh]' }: {
  children: ReactNode; compass: RefObject<SVGSVGElement>; showCompass: boolean; showControls?: boolean; onView: (view: ViewName) => void; onReset: () => void; overlay?: ReactNode; heightClass?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [full, setFull] = useState(false);

  useEffect(() => {
    const sync = () => setFull(document.fullscreenElement === root.current);
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  useEffect(() => {
    if (!full) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !document.fullscreenElement) setFull(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [full]);

  const toggle = () => {
    const el = root.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else if (full) setFull(false);
    else if (el.requestFullscreen) el.requestFullscreen().catch(() => setFull(true));
    else setFull(true); // iOS Safari has no element full screen
  };

  const button = 'rounded-md border border-white/15 bg-slate-900/80 px-2 py-1.5 text-[11px] font-medium text-slate-100 hover:bg-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300';

  return (
    <div ref={root} className={`relative w-full overflow-hidden bg-[radial-gradient(ellipse_at_50%_35%,#1b2533,#0a0e15_72%)] ${full ? 'fixed inset-0 z-[100] h-[100dvh]' : `rounded-xl border border-border ${heightClass}`}`}>
      {children}
      {showControls && (
          <div className={`absolute bottom-2 left-2 right-2 flex flex-wrap items-end justify-end gap-1 ${showCompass ? 'pl-20' : ''}`}>
            {VIEWS.map((v) => (
              <button key={v.id} type="button" className={button} title={v.title} onClick={() => onView(v.id)}>{v.label}</button>
            ))}
            <button type="button" className={button} onClick={onReset}><RotateCcw className="mr-1 inline h-3 w-3" aria-hidden="true" />Reset</button>
            <button type="button" className={button} onClick={toggle} aria-label={full ? 'Exit full screen' : 'Full screen'}>
              {full ? <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" /> : <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />}
            </button>
          </div>
      )}
      {showCompass && (
          <svg ref={compass} viewBox="0 0 72 72" className="pointer-events-none absolute bottom-1 left-1 h-[72px] w-[72px]" role="img" aria-label="Orientation: L and R are the patient's left and right; A anterior, P posterior, S superior, I inferior">
            {AXES.map(([axis, letter, color]) => (
              <g key={axis} data-axis={axis}>
                <line x1="36" y1="36" x2="36" y2="36" stroke={color} strokeWidth="1.5" />
                <text textAnchor="middle" fontSize="10" fontWeight="700" fill={color}>{letter}</text>
              </g>
            ))}
          </svg>
      )}
      {overlay}
    </div>
  );
}

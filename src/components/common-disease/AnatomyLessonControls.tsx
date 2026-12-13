import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { Button } from '@/components/ui/button';

type Phase = { id: string; short: string };
type Props = {
  phases: Phase[]; index: number; time: number; playing: boolean; speed: number; reduced: boolean;
  onToggle: () => void; onReset: () => void; onSeek: (time: number) => void; onSpeed: (speed: number) => void; onReduced: (reduced: boolean) => void;
  showLabels: boolean; onLabels: (show: boolean) => void; compare?: boolean; onCompare?: (compare: boolean) => void; phaseStarts?: number[]; compareLabel?: string;
};

export default function AnatomyLessonControls({ phases, index, time, playing, speed, reduced, onToggle, onReset, onSeek, onSpeed, onReduced, showLabels, onLabels, compare, onCompare, phaseStarts, compareLabel = 'Compare with normal' }: Props) {
  const startFor = (phaseIndex: number) => phaseStarts?.[phaseIndex] ?? phaseIndex / phases.length;
  return <div className="rounded-lg border border-border bg-card p-3" aria-label="Animation controls">
    <div className="flex flex-wrap items-center gap-2">
      <Button size="icon" aria-label={playing ? 'Pause anatomy animation' : 'Play anatomy animation'} disabled={reduced} onClick={onToggle}>{playing ? <Pause /> : <Play />}</Button>
      <Button size="icon" variant="outline" aria-label="Restart anatomy animation" onClick={onReset}><RotateCcw /></Button>
      <Button size="icon" variant="outline" aria-label="Previous anatomy phase" disabled={index === 0} onClick={() => onSeek(startFor(Math.max(0, index - 1)) + 0.0001)}><SkipBack /></Button>
      <Button size="icon" variant="outline" aria-label="Next anatomy phase" disabled={index === phases.length - 1} onClick={() => onSeek(startFor(index + 1) + 0.0001)}><SkipForward /></Button>
      <span className="text-xs tabular-nums text-muted-foreground">Phase {index + 1}/{phases.length} · {Math.round(time * 100)}%</span>
      <div role="group" aria-label="Anatomy playback speed" className="ml-auto flex gap-1">{[0.5, 1, 1.5].map(value => <Button key={value} size="sm" variant={speed === value ? 'secondary' : 'ghost'} aria-pressed={speed === value} onClick={() => onSpeed(value)}>{value}×</Button>)}</div>
    </div>
    <input type="range" aria-label="Anatomy animation timeline" min="0" max="0.999" step="0.001" value={time} onChange={event => onSeek(Number(event.target.value))} className="mt-3 min-h-11 w-full accent-primary" />
    <div className={`grid gap-1 text-[10px] text-muted-foreground sm:text-xs ${phases.length > 4 ? 'grid-cols-2 sm:grid-cols-5' : 'grid-cols-2 sm:grid-cols-4'}`}>{phases.map((item, itemIndex) => <button key={item.id} type="button" onClick={() => onSeek(startFor(itemIndex) + 0.0001)} aria-current={itemIndex === index ? 'step' : undefined} className={`min-h-11 rounded px-2 py-1 text-left ${itemIndex === index ? 'bg-secondary font-semibold text-secondary-foreground' : 'hover:bg-secondary/50'}`}>{itemIndex + 1}. {item.short}</button>)}</div>
    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
      <label className="flex min-h-11 items-center gap-2"><input type="checkbox" checked={showLabels} onChange={event => onLabels(event.target.checked)} />Show labels</label>
      {onCompare && <label className="flex min-h-11 items-center gap-2"><input type="checkbox" checked={compare} onChange={event => onCompare(event.target.checked)} />{compareLabel}</label>}
      <label className="flex min-h-11 items-center gap-2"><input type="checkbox" checked={reduced} onChange={event => onReduced(event.target.checked)} />Reduced motion</label>
    </div>
    {reduced && <p role="status" className="mt-2 text-xs font-semibold">Reduced motion on: continuous playback is disabled. Use phase steps or the scrubber for static states.</p>}
  </div>;
}

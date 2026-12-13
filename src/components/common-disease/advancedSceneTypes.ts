import type { KeyboardEvent } from 'react';
import type { AdvancedLessonId } from '@/data/commonDisease/advancedLessons';
import { pv } from '@/components/pathophysiology/sceneKit';

export type AdvancedSceneProps = {
  lessonId: AdvancedLessonId; time: number; variant: string; normal?: boolean;
  showLabels: boolean; selected: string | null; onSelect: (id: string) => void; target?: string;
};

export function structureHit(id: string, selected: string | null, onSelect: (id: string) => void) {
  return {
    role: 'button' as const, tabIndex: 0, 'aria-label': `${id}: show anatomy explanation`,
    'aria-pressed': selected === id, onClick: () => onSelect(id),
    onKeyDown: (event: KeyboardEvent) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onSelect(id); } },
    className: 'patho-hit cursor-pointer outline-none', 'data-structure': id,
  };
}
export function structureStroke(id: string, selected: string | null, target?: string, fallback = pv('ink', 0.55)) {
  return target === id ? pv('alert') : selected === id ? pv('contents') : fallback;
}

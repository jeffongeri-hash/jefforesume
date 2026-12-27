import { useSearchParams } from 'react-router-dom';
import { Chip, ChipRow } from '@/components/atlas3d/ui';
import TimeTissueLab from './TimeTissueLab';
import WindowTimeline from './WindowTimeline';
import { DrugCards, IndicationCompare, SupportCare } from './DrugReference';

const PARTS = [
  { id: 'window', label: 'Why the window?' }, { id: 'drugs', label: 'Medicines & doses' },
  { id: 'compare', label: 'Compare indications' }, { id: 'support', label: 'Support & complications' },
];

export default function PharmacologyView() {
  const [search, setSearch] = useSearchParams();
  const part = PARTS.some((p) => p.id === search.get('part')) ? (search.get('part') as string) : 'window';
  return (
    <div className="space-y-4">
      <ChipRow label="Section">
        {PARTS.map((p) => <Chip key={p.id} active={part === p.id} onClick={() => setSearch((prev) => { const next = new URLSearchParams(prev); next.set('part', p.id); return next; })}>{p.label}</Chip>)}
      </ChipRow>
      {part === 'window' && <><TimeTissueLab /><WindowTimeline /></>}
      {part === 'drugs' && <DrugCards />}
      {part === 'compare' && <IndicationCompare />}
      {part === 'support' && <SupportCare />}
    </div>
  );
}

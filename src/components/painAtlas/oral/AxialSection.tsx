import { AXIAL_SLICE } from '@/data/painAtlas/axialSlice';
import { Legend } from '@/components/atlas3d/ui';

const LAYERS: [keyof typeof AXIAL_SLICE, string][] = [
  ['masseter', '#9f4a42'], ['pterygoid', '#c0645a'], ['constrictor', '#d5897a'], ['buccinator', '#b97264'],
  ['bone', '#e8dcc0'], ['teeth', '#ffffff'], ['vein', '#3b82f6'], ['artery', '#ef4444'], ['facial', '#fb923c'], ['ian', '#facc15'],
];

/** A true horizontal cut through the reference meshes, with the soft structures the model lacks drawn in. */
export default function AxialSection({ labels, spread }: { labels: boolean; spread: boolean }) {
  const tag = (x: number, y: number, tx: number, ty: number, text: string) => (
    <g key={text}>
      <path d={`M${x} ${y} L${tx} ${ty}`} stroke="#94a3b8" strokeWidth="0.25" />
      <circle cx={x} cy={y} r="0.6" fill="#f8fafc" />
      <text x={tx} y={ty} fill="#f8fafc" fontSize="2.5" textAnchor={tx > x ? 'start' : 'end'}>{text}</text>
    </g>
  );
  return (
    <figure className="min-w-0">
      <svg viewBox="-78 -74 100 90" role="img" aria-label="Horizontal section through the right jaw just above the lingula: ramus, muscles, pterygomandibular space, nerves and vessels, with the parotid behind." className="w-full rounded-lg bg-[#10151d]">
        <path d="M-52 -20 C-50 -6 -42 8 -31 6 C-27 2 -30 -5 -36 -7 C-40 -6 -42 -9 -44 -15 C-46 -20 -50 -24 -52 -20 Z" fill="#a16207" opacity="0.55" stroke="#facc15" strokeWidth="0.3" strokeDasharray="1.2 0.8" />
        <path d="M-36 -29 C-33 -32 -27 -30 -27.5 -26 C-29 -20 -31 -15 -35.5 -12 C-35 -17 -38.5 -22 -36 -29 Z" fill="#fde68a" opacity="0.22" stroke="#fde68a" strokeWidth="0.25" />
        {LAYERS.map(([key, color]) => AXIAL_SLICE[key]?.map((d, i) => <path key={`${key}-${i}`} d={d} fill={color} stroke={color} strokeWidth="0.3" />))}
        <circle cx="-31.6" cy="-23.4" r="1.05" fill="#4ade80" />
        <circle cx="-38.5" cy="-1" r="0.9" fill="#fb923c" />
        {spread && <circle data-testid="axial-spread" cx="-33.5" cy="-21" r="6.5" fill="#22d3ee" opacity="0.4" />}
        {labels && <>
          {tag(-39, -30, -55, -44, 'Ramus')}
          {tag(-50, -38, -56, -55, 'Masseter')}
          {tag(-29, -17, -18, -12, 'Medial pterygoid')}
          {tag(-36, -20, -55, -30, 'IA nerve, artery')}
          {tag(-31.6, -23.4, -18, -20, 'Lingual nerve')}
          {tag(-20, -18, -8, -28, 'Superior constrictor')}
          {tag(-33.5, -45, -20, -40, 'Buccinator')}
          {tag(-22, -62, -12, -58, 'Maxilla and upper molars')}
          {tag(-42, -4, -55, -2, 'Parotid (drawn)')}
          {tag(-38.5, -1, -48, 11, 'VII in parotid (drawn)')}
          {tag(-33, -27, -18, -33, 'Pterygomandibular space')}
          <text x="-76" y="-69" fill="#94a3b8" fontSize="2.6">Front ↑  ·  patient’s right on the left, midline at right</text>
        </>}
      </svg>
      <figcaption className="mt-2 text-xs leading-relaxed text-muted-foreground">Bone, muscle, vessel and inferior alveolar outlines are cut from the 3D model. The parotid, the deep facial nerve, the space shading and the lingual nerve position (set to its usual front-and-inner relation) are drawn.</figcaption>
      <Legend items={[{ color: '#facc15', label: 'Inferior alveolar' }, { color: '#4ade80', label: 'Lingual' }, { color: '#ef4444', label: 'Artery' }, { color: '#3b82f6', label: 'Vein' }, { color: '#fb923c', label: 'Facial nerve (VII)' }]} />
    </figure>
  );
}

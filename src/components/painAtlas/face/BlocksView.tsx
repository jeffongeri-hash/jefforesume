import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Chip, ChipRow, Facts, Legend, Panel, Transport } from '@/components/atlas3d/ui';
import { BLOCK_PHASES, BLOCK_STARTS, FACE_BLOCKS, SIZE, type FaceBlock } from '@/data/painAtlas/face';
import { IMG } from '../images';
import Plate, { type PlateMark, type PlatePath } from '../Plate';
import { Bullets, Card, Cite, PhaseList } from '../bits';
import { useTimeline } from '../useTimeline';

const CLOSE_UP: Record<FaceBlock['plate'], { src: string; size: readonly [number, number] }> = {
  orbit: { src: IMG.orbit, size: SIZE.square }, cheek: { src: IMG.cheek, size: SIZE.square }, chin: { src: IMG.chin, size: SIZE.square },
  ear: { src: IMG.ear, size: SIZE.square }, back: { src: IMG.backSkin, size: SIZE.back }, pathway: { src: IMG.pathway, size: SIZE.pathway },
};
const WHOLE = { front: { src: IMG.frontSkin, size: SIZE.front }, side: { src: IMG.sideSkin, size: SIZE.side }, back: { src: IMG.backSkin, size: SIZE.back } };

/** A drawing of the sonographic idea, deliberately unlike a real scan. */
function BoneGapSim() {
  return (
    <figure>
      <svg viewBox="0 0 320 180" role="img" aria-label="Schematic simulation of a transverse scan: a bright bone line with a gap at the foramen, shadow below and a vessel beside it." className="w-full rounded-md bg-slate-950">
        <rect x="0" y="0" width="320" height="22" fill="#1e293b" />
        <text x="8" y="15" fill="#f8fafc" fontSize="11">SCHEMATIC SIMULATION: not an ultrasound image</text>
        <path d="M14 98 Q 80 84 138 92" stroke="#f8fafc" strokeWidth="5" fill="none" />
        <path d="M182 92 Q 244 86 306 100" stroke="#f8fafc" strokeWidth="5" fill="none" />
        <path d="M14 104 Q 80 90 138 98 L138 172 L14 172 Z M182 98 Q 244 92 306 106 L306 172 L182 172 Z" fill="#020617" opacity="0.7" />
        <circle cx="198" cy="72" r="8" fill="#ef4444" />
        <ellipse cx="160" cy="74" rx="11" ry="8" fill="#facc15" />
        <g fill="#e2e8f0" fontSize="11">
          <text x="24" y="70">bone line</text>
          <text x="134" y="120">gap: foramen</text>
          <text x="212" y="66">Doppler: vessel</text>
          <text x="112" y="55">nerve (not always seen)</text>
          <text x="30" y="150">acoustic shadow</text>
        </g>
      </svg>
    </figure>
  );
}

export default function BlocksView() {
  const [search, setSearch] = useSearchParams();
  const block = FACE_BLOCKS.find((b) => b.id === search.get('block')) ?? FACE_BLOCKS[0];
  const [labels, setLabels] = useState(true);
  const [zoomed, setZoomed] = useState(false);
  const clock = useTimeline(20, BLOCK_STARTS);
  const phase = clock.phase;
  const { src, size } = CLOSE_UP[block.plate];
  const whole = WHOLE[block.territory.angle];
  const spread = Math.max(0, Math.min(1, (clock.t - 0.4) / 0.22));
  const fading = phase >= 3;

  const paths: PlatePath[] = [
    ...block.vessels.map((v) => ({ id: v.id, pts: v.pts, color: '#ef4444', width: 9 })),
    ...block.nerves.map((n) => ({
      id: n.id, pts: n.pts, color: '#fde047', width: 7, dashed: n.dashed,
      pulses: n.dashed ? 0 : 3, rate: 0.28, stopAt: fading ? n.stopAt : undefined,
    })),
  ];
  const marks: PlateMark[] = block.marks.map((m) => ({ ...m, active: phase === 1 && (m.tone === 'caution' || m.tone === 'vessel') }));

  return (
    <div className="space-y-3">
      <ChipRow label="Block">
        {FACE_BLOCKS.map((b) => <Chip key={b.id} active={b.id === block.id} onClick={() => { clock.restart(); setSearch({ view: 'blocks', block: b.id }, { replace: true }); }}>{b.label}</Chip>)}
      </ChipRow>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-2">
          <ChipRow label="Display">
            <Chip active={labels} onClick={() => setLabels(!labels)}>Labels</Chip>
            <Chip active={zoomed} onClick={() => setZoomed(!zoomed)}>Magnify target 2×</Chip>
          </ChipRow>
          <Plate testId="face-block-plate" image={{ src, w: size[0], h: size[1], alt: block.alt }}
            paths={paths} marks={marks} labels={labels} clock={clock.clock}
            zoom={zoomed ? 2 : 1} focus={block.target[0]}
            glows={spread > 0 ? block.target.map((at, i) => ({ id: `la-${i}`, at, r: block.spreadRadius * (0.35 + 0.65 * spread), color: '#22d3ee', opacity: 0.95 })) : []}
            caption="Nerve and vessel positions are drawn teaching overlays. Blue is the intended spread beside the nerve. No needle path is shown." />
          <Legend items={[{ color: '#fde047', label: 'Sensory nerve' }, { color: '#ef4444', label: 'Artery' }, { color: '#22d3ee', label: 'Local anesthetic spread' }]} />
          <Transport playing={clock.playing} onToggle={clock.toggle} onRestart={clock.restart} onPrev={clock.prev} onNext={clock.next} speed={clock.speed} onSpeed={clock.setSpeed} progress={clock.t} onScrub={clock.scrub} status={`Step ${phase + 1} of 5: ${BLOCK_PHASES[phase].title}`} />
        </div>
        <div className="min-w-0 space-y-3">
          <PhaseList phases={BLOCK_PHASES} current={phase} onSelect={clock.go} />
          <Plate testId="face-territory-plate" maxVh={46} image={{ src: whole.src, w: whole.size[0], h: whole.size[1], alt: `Area supplied: ${block.territory.note}` }}
            regions={block.territory.areas.map((pts, i) => ({ id: `t-${i}`, pts, color: block.territory.color, opacity: 0.45, numb: fading }))}
            caption={<><b className="text-foreground">{fading ? 'Numb area' : 'Area supplied'} (patient’s right):</b> {block.territory.note}</>} />
        </div>
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <Card title={block.nerve}>
          <Facts items={[['Anatomy', block.anatomy], ['Clinical use', <Bullets key="u" items={block.uses} />], ['Landmark approach (orientation only)', block.landmark]]} />
        </Card>
        <Card title="Landmark versus ultrasound">
          <p>{block.ultrasound}</p>
          {block.boneGap && <BoneGapSim />}
          <p>Landmarks are quick and need no equipment but assume average anatomy. Ultrasound can show bone breaks, vessels and spread, but needs training and does not remove the risks.</p>
        </Card>
      </div>
      <Panel title="Safety for this block">
        <Bullets items={block.safety} />
      </Panel>
      <Cite ids={['nysoraFace']} />
    </div>
  );
}

import { useState } from 'react';
import { Legend, Transport } from '@/components/atlas3d/ui';
import type { Pt } from '@/data/painAtlas/geometry';
import { DIVISION_COLOR, SIZE } from '@/data/painAtlas/face';
import { IMG } from '../images';
import Plate, { type PlateMark, type PlatePath } from '../Plate';
import { Card, Choice, Cite, PhaseList } from '../bits';
import { useTimeline } from '../useTimeline';

type Route = 'all' | 'v1' | 'v2' | 'v3' | 'motor';

const ROOT: Pt[] = [[425, 345], [412, 420], [372, 510], [312, 580], [272, 660]];
const PATHS: { id: string; route: Exclude<Route, 'all'>; pts: Pt[]; dashed?: boolean }[] = [
  { id: 'v1', route: 'v1', dashed: true, pts: [[1045, 225], [985, 215], [885, 262], [760, 252], [630, 258], [520, 272], [430, 300], [425, 345], ...ROOT.slice(1)] },
  { id: 'v2', route: 'v2', pts: [[1040, 470], [990, 512], [940, 470], [800, 430], [745, 345], [700, 330], [600, 320], [518, 273], [430, 300], [425, 345], ...ROOT.slice(1)] },
  { id: 'ian', route: 'v3', pts: [[980, 945], [820, 840], [680, 715], [628, 630], [636, 520], [606, 420], [590, 340], [518, 273], [430, 300], [425, 345], ...ROOT.slice(1)] },
  { id: 'lingual', route: 'v3', pts: [[928, 760], [860, 720], [745, 662], [690, 570], [650, 505], [606, 420], [590, 340], [518, 273], [430, 300], [425, 345], ...ROOT.slice(1)] },
  { id: 'motor', route: 'motor', dashed: true, pts: [[425, 345], [396, 305], [430, 285], [518, 280], [575, 345], [600, 440], [668, 478], [745, 505]] },
];

const PHASES = [
  { title: 'Receptor to terminal branch', text: 'A cut or a sore tooth depolarizes free nerve endings. Impulses travel toward the brain along the branch that serves that patch of skin or tooth.' },
  { title: 'Through the skull openings', text: 'V1 passes back through the superior orbital fissure, V2 through foramen rotundum, V3 through foramen ovale.' },
  { title: 'Trigeminal ganglion', text: 'The sensory cell bodies sit in the ganglion, inside Meckel’s cave beside the tip of the petrous temporal bone.' },
  { title: 'Pons and spinal trigeminal tract', text: 'The root enters the pons. Pain and temperature fibres descend in the spinal trigeminal tract toward the upper cord before crossing to the thalamus.' },
];

const MARKS: PlateMark[] = [
  { id: 'gg', label: 'Trigeminal ganglion', at: [425, 345], side: 'left', tone: 'nerve' },
  { id: 'root', label: 'Spinal trigeminal tract', at: [330, 560], side: 'left', tone: 'nerve' },
  { id: 'v2', label: 'V2 → infraorbital', at: [800, 430], side: 'up', tone: 'nerve' },
  { id: 'v3', label: 'V3 trunk', at: [592, 362], side: 'left', tone: 'nerve' },
  { id: 'ian', label: 'Inferior alveolar', at: [642, 665], side: 'left', tone: 'nerve' },
  { id: 'mental', label: 'Mental area', at: [960, 885], side: 'left', tone: 'nerve' },
];

export default function PathwaysView() {
  const [route, setRoute] = useState<Route>('all');
  const [labels, setLabels] = useState(true);
  const clock = useTimeline(14, [0, 0.25, 0.5, 0.75]);
  const [w, h] = SIZE.pathway;
  const paths: PlatePath[] = PATHS.filter((p) => route === 'all' || p.route === route).map((p) => ({
    id: p.id, pts: p.pts, dashed: p.dashed, width: 4,
    color: p.route === 'motor' ? '#fb7185' : p.route === 'v1' ? DIVISION_COLOR.v1 : p.route === 'v2' ? DIVISION_COLOR.v2 : DIVISION_COLOR.v3,
    pulses: 2, rate: 0.22,
  }));

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-2">
        <Choice label="Trace" value={route} options={[{ id: 'all', label: 'All' }, { id: 'v1', label: 'V1' }, { id: 'v2', label: 'V2' }, { id: 'v3', label: 'V3 sensory' }, { id: 'motor', label: 'V3 motor' }]} onChange={(v) => setRoute(v as Route)} />
        <Choice label="Labels" value={labels ? 'on' : 'off'} options={[{ id: 'on', label: 'Shown' }, { id: 'off', label: 'Hidden' }]} onChange={(v) => setLabels(v === 'on')} />
        <Plate testId="face-pathway-plate" image={{ src: IMG.pathway, w, h, alt: 'Three-dimensional render of the right side of a translucent skull showing the trigeminal ganglion, maxillary and mandibular nerves and their branches.' }}
          paths={paths} marks={MARKS} labels={labels} clock={clock.clock}
          caption="Nerves in the render come from the 3D anatomy model. V1 and the motor route are dashed schematic overlays. Sensory dots run toward the brain; motor dots run away from it." />
        <Legend items={[{ color: DIVISION_COLOR.v1, label: 'V1 (schematic)', dashed: true }, { color: DIVISION_COLOR.v2, label: 'V2' }, { color: DIVISION_COLOR.v3, label: 'V3 sensory' }, { color: '#fb7185', label: 'V3 motor to chewing muscles', dashed: true }]} />
        <Transport playing={clock.playing} onToggle={clock.toggle} onRestart={clock.restart} onPrev={clock.prev} onNext={clock.next} speed={clock.speed} onSpeed={clock.setSpeed} progress={clock.t} onScrub={clock.scrub} status={`Step ${clock.phase + 1} of 4: ${PHASES[clock.phase].title}`} />
      </div>
      <div className="min-w-0 space-y-3">
        <PhaseList phases={PHASES} current={clock.phase} onSelect={clock.go} />
        <Card title="Two nerves that are often confused" tone="warn">
          <p><b>Trigeminal (V):</b> face sensation, plus motor supply to masseter, temporalis, the pterygoids, mylohyoid, anterior digastric and the two tensors, all through V3.</p>
          <p><b>Facial (VII):</b> the muscles of expression, including buccinator. A trigeminal sensory block should not paralyse the face. New weakness after an injection suggests spread to VII, often near the parotid, and needs eye protection if the lid cannot close.</p>
        </Card>
        <Cite ids={['nysoraFace', 'nysoraOral']} />
      </div>
    </div>
  );
}

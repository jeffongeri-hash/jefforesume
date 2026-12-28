import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Chip, ChipRow, Legend, Transport } from '@/components/atlas3d/ui';
import { BACK_LANDMARKS, BACK_NERVES, DIVISION_COLOR, FRONT_LANDMARKS, FRONT_NERVES, FRONT_VESSELS, PUPIL_LINES, SIDE_LANDMARKS, SIDE_NERVES, SIZE, TERRITORIES, type Angle } from '@/data/painAtlas/face';
import { IMG } from '../images';
import Plate, { type PlateMark, type PlatePath } from '../Plate';
import { Bullets, Card, Choice, Cite } from '../bits';
import { useTimeline } from '../useTimeline';

const ANGLES: { id: Angle; label: string }[] = [{ id: 'front', label: 'Front' }, { id: 'side', label: 'Right side' }, { id: 'back', label: 'Back of head' }];

const PICTURES = {
  front: { skin: IMG.frontSkin, skull: IMG.frontSkull, alt: 'Front view of an adult head that can be faded to the skull beneath it, with facial nerve territories and terminal trigeminal nerves overlaid.' },
  side: { skin: IMG.sideSkin, skull: IMG.sideSkull, alt: 'Right side view of an adult head that can be faded to the skull, with trigeminal and cervical nerve territories overlaid.' },
  back: { skin: IMG.backSkin, skull: IMG.backSkull, alt: 'Back of an adult head that can be faded to the skull, with occipital and auricular nerve territories overlaid.' },
};

export default function AnatomyView() {
  const [search, setSearch] = useSearchParams();
  const angle = (ANGLES.find((a) => a.id === search.get('angle'))?.id ?? 'front') as Angle;
  const [skull, setSkull] = useState(angle === 'back' ? 0 : 0.35);
  const [layers, setLayers] = useState({ territories: true, nerves: true, vessels: false, landmarks: true, pupil: false, labels: true });
  const [zoom, setZoom] = useState(1);
  const clock = useTimeline(12, [0, 0.25, 0.5, 0.75]);
  const flip = (key: keyof typeof layers) => setLayers((l) => ({ ...l, [key]: !l[key] }));
  const [w, h] = SIZE[angle];

  const nerveLines: PlatePath[] = angle === 'front'
    ? FRONT_NERVES.map((n) => ({ id: n.id, pts: n.pts, color: DIVISION_COLOR[n.division], pulses: 1, width: 4.5 }))
    : angle === 'back'
      ? BACK_NERVES.map((n) => ({ id: n.id, pts: n.pts, color: '#fde047', pulses: 1, width: 5 }))
      : SIDE_NERVES.map((n) => ({ id: n.id, pts: n.pts, color: '#fde047', pulses: 1, width: 3.5 }));
  const paths: PlatePath[] = [
    ...(layers.vessels && angle === 'front' ? FRONT_VESSELS.map((v) => ({ id: v.id, pts: v.pts, color: '#ef4444', width: 6 })) : []),
    ...(layers.pupil && angle === 'front' ? PUPIL_LINES.map((v) => ({ id: v.id, pts: v.pts, color: '#f8fafc', width: 2.5, dashed: true })) : []),
    ...(layers.nerves ? nerveLines : []),
  ];
  const marks: PlateMark[] = layers.landmarks
    ? (angle === 'front' ? FRONT_LANDMARKS : angle === 'side' ? SIDE_LANDMARKS : BACK_LANDMARKS)
    : [];
  const legend = angle === 'back'
    ? [{ color: DIVISION_COLOR.c2d, label: 'Greater occipital (C2)' }, { color: '#fbbf24', label: 'Lesser occipital' }, { color: DIVISION_COLOR.c23, label: 'Great auricular' }]
    : [{ color: DIVISION_COLOR.v1, label: 'V1' }, { color: DIVISION_COLOR.v2, label: 'V2' }, { color: DIVISION_COLOR.v3, label: 'V3' }, { color: DIVISION_COLOR.c23, label: 'C2–3' }, ...(angle === 'side' ? [{ color: DIVISION_COLOR.c2d, label: 'C2 dorsal ramus' }, { color: DIVISION_COLOR.vagal, label: 'Ear: mixed' }] : [])];

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-2">
        <Choice label="View" value={angle} options={ANGLES} onChange={(id) => { setZoom(1); setSearch({ view: 'anatomy', angle: id }, { replace: true }); }} />
        <ChipRow label="Layers">
          <Chip active={layers.territories} onClick={() => flip('territories')}>Skin territories</Chip>
          <Chip active={layers.nerves} onClick={() => flip('nerves')}>Nerves</Chip>
          {angle === 'front' && <Chip active={layers.vessels} onClick={() => flip('vessels')}>Facial artery</Chip>}
          {angle === 'front' && <Chip active={layers.pupil} onClick={() => flip('pupil')}>Pupil line</Chip>}
          <Chip active={layers.landmarks} onClick={() => flip('landmarks')}>Landmarks</Chip>
          <Chip active={layers.labels} onClick={() => flip('labels')}>Labels</Chip>
        </ChipRow>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex min-w-[14rem] flex-1 items-center gap-2 text-xs font-medium">
            Skin
            <input type="range" min={0} max={100} value={Math.round(skull * 100)} onChange={(e) => setSkull(Number(e.target.value) / 100)} aria-label="Fade from skin to skull" aria-valuetext={`${Math.round(skull * 100)}% skull`} className="w-full accent-[hsl(var(--primary))]" />
            Skull
          </label>
          <ChipRow label="Magnify">{[1, 1.7, 2.5].map((z) => <Chip key={z} active={zoom === z} onClick={() => setZoom(z)}>{z}×</Chip>)}</ChipRow>
        </div>
        <Plate
          testId="face-anatomy-plate"
          image={{ src: PICTURES[angle].skin, w, h, alt: PICTURES[angle].alt }}
          over={{ src: PICTURES[angle].skull, opacity: skull }}
          regions={layers.territories ? TERRITORIES[angle].map((a) => ({ id: a.id, pts: a.pts, color: a.color, opacity: 0.3 })) : []}
          paths={paths} marks={marks} labels={layers.labels} clock={clock.clock}
          zoom={zoom} focus={angle === 'front' ? [400, 720] : angle === 'side' ? [700, 560] : [600, 450]}
          caption="Territory outlines and terminal branches are approximate drawings over a rendered head; neighbouring nerves overlap and individuals vary. Dots show sensory impulses travelling from skin toward the brain."
        />
        <Legend items={legend} />
        <Transport playing={clock.playing} onToggle={clock.toggle} onRestart={clock.restart} speed={clock.speed} onSpeed={clock.setSpeed} progress={clock.t} onScrub={clock.scrub} playLabel="Play impulses" />
      </div>
      <div className="min-w-0 space-y-3">
        <Card title="Think territory first, then depth">
          <p>Name the skin that needs to be numb, work back to the nerve that supplies it, then choose the most superficial safe place to reach that nerve.</p>
          <Bullets items={[
            <><b>V1 ophthalmic</b> (sensory): forehead, upper lid, front of scalp, bridge of nose. Enters the orbit through the superior orbital fissure.</>,
            <><b>V2 maxillary</b> (sensory): lower lid, side of nose, cheek, upper lip, upper teeth and palate. Leaves through foramen rotundum.</>,
            <><b>V3 mandibular</b> (sensory and motor): lower lip, chin, jaw, front of ear and temple, tongue sensation; motor to the muscles of chewing. Leaves through foramen ovale.</>,
            <><b>Not trigeminal:</b> angle of the jaw and most of the ear’s back (C2–3), posterior scalp (C2 dorsal ramus). Facial expression is cranial nerve VII, not V.</>,
          ]} />
        </Card>
        <Card title="The pupil line is a guide, not a ruler">
          <p>The supraorbital, infraorbital and mental exits lie near one vertical line through a forward-looking pupil. Side-to-side position, notch versus foramen and extra openings vary, so palpate and, where trained, use ultrasound.</p>
        </Card>
        <Cite ids={['nysoraFace']} />
      </div>
    </div>
  );
}

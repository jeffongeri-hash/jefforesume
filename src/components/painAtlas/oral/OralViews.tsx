import { useState } from 'react';
import { Chip, ChipRow, Facts, Legend, Transport } from '@/components/atlas3d/ui';
import { MAND_PATHS, MAND_SITES, MAND_SIZE, MAXILLA_NERVES, MAXILLA_SIZE, MOUTH_LANDMARKS, MOUTH_PALATE_ZONES, MOUTH_SIZE, PALATE_NERVES, PALATE_SIZE, PALATE_ZONES, RAPHE, type MandSite } from '@/data/painAtlas/oral';
import { mirror, type Pt } from '@/data/painAtlas/geometry';
import { IMG } from '../images';
import Plate, { type PlateMark, type PlatePath, type PlateRegion } from '../Plate';
import { Bullets, Card, Cite } from '../bits';
import { useTimeline } from '../useTimeline';
import AxialSection from './AxialSection';

export function SurfaceView() {
  const [labels, setLabels] = useState(true);
  const [picked, setPicked] = useState('raphe');
  const [step, setStep] = useState<number | null>(null);
  const [answer, setAnswer] = useState<string | null>(null);
  const [w, h] = MOUTH_SIZE;
  const quiz = step === null ? null : MOUTH_LANDMARKS[step];
  const chosen = MOUTH_LANDMARKS.find((l) => l.id === picked) ?? MOUTH_LANDMARKS[0];
  const marks: PlateMark[] = MOUTH_LANDMARKS.map((l) => ({
    id: l.id, at: l.at, side: l.side, tone: l.tone,
    label: quiz ? `Point ${MOUTH_LANDMARKS.indexOf(l) + 1}` : l.label,
    active: quiz ? answer === l.id : l.id === picked,
    onSelect: () => (quiz ? setAnswer(l.id) : setPicked(l.id)),
  }));
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-2">
        <ChipRow label="Display">
          <Chip active={labels && !quiz} onClick={() => setLabels(!labels)}>Labels</Chip>
          <Chip active={step !== null} onClick={() => { setStep(step === null ? 0 : null); setAnswer(null); }}>Landmark practice</Chip>
        </ChipRow>
        <Plate testId="oral-mouth-plate" image={{ src: IMG.openMouth, w, h, alt: 'Illustration of a wide open mouth showing both dental arches, palate, soft palate, the pterygomandibular folds, cheeks and tongue.' }}
          regions={quiz ? [] : MOUTH_PALATE_ZONES.map((pts, i) => ({ id: `p${i}`, pts, color: '#a78bfa', opacity: 0.18 }))}
          paths={quiz ? [] : [{ id: 'raphe-r', pts: RAPHE, color: '#fde047', width: 4, dashed: true }, { id: 'raphe-l', pts: mirror(RAPHE, 624), color: '#fde047', width: 4, dashed: true }]}
          marks={marks} labels={labels && !quiz}
          caption="The patient’s right is on the left of the picture. This is a rendered illustration: use the tooth chart, not this picture, for tooth numbers." />
        {!quiz && <Legend items={[{ color: '#a78bfa', label: 'Palatal mucosa (V2)' }, { color: '#fde047', label: 'Pterygomandibular raphe', dashed: true }]} />}
      </div>
      <div className="min-w-0 space-y-3">
        {quiz ? (
          <Card title={`Practice ${step! + 1} of ${MOUTH_LANDMARKS.length}: find the ${quiz.label}`}>
            <p>Choose the numbered point on the picture.</p>
            <p role="status" className="font-semibold">{answer === null ? 'No answer yet.' : answer === quiz.id ? `Correct. ${quiz.text}` : `Not that one: that is the ${MOUTH_LANDMARKS.find((l) => l.id === answer)!.label}. Try again.`}</p>
            <div className="flex flex-wrap gap-2">
              <Chip onClick={() => { setStep((step! + 1) % MOUTH_LANDMARKS.length); setAnswer(null); }}>Next landmark</Chip>
              <Chip onClick={() => { setStep(null); setAnswer(null); }}>Finish practice</Chip>
            </div>
          </Card>
        ) : (
          <Card title={chosen.label}><p role="status">{chosen.text}</p></Card>
        )}
        <Card title="Reading the mouth before any block">
          <Bullets items={[
            'Buccal (cheek or lip side), lingual and palatal tissues have different nerves from the tooth pulp. Numb gum does not mean a numb tooth.',
            'The inferior alveolar approach is read from three things: the coronoid notch, the pterygomandibular raphe and the plane of the lower teeth; the needle target sits above that plane.',
            'Inspect for swelling, pus, floor-of-mouth fullness and limited opening first: they change the plan.',
          ]} />
        </Card>
        <Cite ids={['nysoraOral']} />
      </div>
    </div>
  );
}

export function MandibleView() {
  const [site, setSite] = useState<MandSite>('none');
  const [labels, setLabels] = useState(true);
  const clock = useTimeline(12, [0, 0.3, 0.65]);
  const current = MAND_SITES.find((s) => s.id === site)!;
  const [w, h] = MAND_SIZE;
  const onset = clock.t >= 0.65;
  const growth = Math.min(1, clock.t / 0.65);
  const numb = (n: 'ian' | 'lingual' | 'buccal') => current.blocks.includes(n) && onset;
  const fraction: Record<string, number> = { ian: site === 'gowgates' ? 0.9 : site === 'akinosi' ? 0.8 : 0.74, lingual: site === 'gowgates' ? 0.9 : site === 'akinosi' ? 0.76 : 0.66, buccal: site === 'gowgates' ? 0.86 : site === 'akinosi' ? 0.68 : 0.32 };
  const line = (id: 'ian' | 'lingual' | 'buccal', pts: Pt[], color: string): PlatePath => ({ id, pts, color, width: 6, pulses: 3, rate: 0.26, stopAt: numb(id) ? fraction[id] : undefined });
  const paths: PlatePath[] = [
    { id: 'artery', pts: MAND_PATHS.artery, color: '#ef4444', width: 8 },
    { id: 'mylo', pts: MAND_PATHS.mylohyoid, color: '#e879f9', width: 4 },
    line('ian', MAND_PATHS.ian, '#fde047'),
    { id: 'canal', pts: MAND_PATHS.ianCanal, color: '#7c6a12', width: 2.5, dashed: true },
    line('lingual', MAND_PATHS.lingual, '#4ade80'),
    line('buccal', MAND_PATHS.buccal, '#fb923c'),
  ];
  const marks: PlateMark[] = [
    { id: 'condyle', label: 'Condyle', at: [1000, 92], side: 'left' },
    { id: 'coronoid', label: 'Coronoid process', at: [598, 195], side: 'left' },
    { id: 'lingula', label: 'Lingula, mandibular foramen', at: [830, 445], side: 'right', tone: 'bone' },
    { id: 'ian', label: 'Inferior alveolar (in canal below)', at: [672, 668], side: 'down', tone: 'nerve' },
    { id: 'lingual', label: 'Lingual nerve', at: [590, 665], side: 'left', tone: 'nerve' },
    { id: 'buccal', label: 'Long buccal nerve', at: [742, 390], side: 'left', tone: 'nerve' },
    { id: 'mylo', label: 'Nerve to mylohyoid', at: [874, 540], side: 'right', tone: 'nerve' },
    { id: 'artery', label: 'Inferior alveolar artery', at: [945, 282], side: 'right', tone: 'vessel' },
  ];
  return (
    <div className="space-y-4">
      <ChipRow label="Block">{MAND_SITES.map((s) => <Chip key={s.id} active={site === s.id} onClick={() => { setSite(s.id); clock.restart(); }}>{s.label}</Chip>)}</ChipRow>
      <ChipRow label="Display"><Chip active={labels} onClick={() => setLabels(!labels)}>Labels</Chip></ChipRow>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-2">
          <h2 className="font-serif text-xl">Inner face of the right mandible</h2>
          <Plate testId="oral-mandible-plate" image={{ src: IMG.mandibleMedial, w, h, alt: 'Render of the tongue side of the right half of the lower jaw with lingula, mandibular foramen and teeth; nerves and artery overlaid.' }}
            paths={paths} marks={marks} labels={labels} clock={clock.clock}
            glows={growth > 0 ? current.spread.map((s, i) => ({ id: `s${i}`, at: s.at, r: s.r * (0.35 + 0.65 * growth), color: '#22d3ee' })) : []}
            caption="Front of the jaw is on the left. Nerve courses are teaching overlays guided by the 3D model; branches vary. No needle path is shown." />
          <Transport playing={clock.playing} onToggle={clock.toggle} onRestart={clock.restart} speed={clock.speed} onSpeed={clock.setSpeed} progress={clock.t} onScrub={clock.scrub} playLabel="Play spread" status={site === 'none' ? 'Choose a block, then play.' : onset ? 'Conduction blocked at the soaked segment.' : 'Solution spreading; impulses still pass.'} />
        </div>
        <div className="min-w-0 space-y-2">
          <h2 className="font-serif text-xl">Section above the lingula</h2>
          <AxialSection labels={labels} spread={(site === 'ian' || site === 'lingual' || site === 'akinosi') && growth > 0.3} />
          <Card title={current.label}><p role="status">{current.text}</p></Card>
        </div>
      </div>
      <Card title="Why the space matters">
        <p>The pterygomandibular space lies between the ramus (outside) and medial pterygoid (inside). The inferior alveolar nerve runs with its artery and vein; the lingual nerve lies in front and toward the tongue. The parotid, carrying the facial nerve, wraps the back of the ramus: a deposit too far back can cause temporary facial weakness. Muscle injection can cause trismus.</p>
      </Card>
      <Cite ids={['nysoraOral']} />
    </div>
  );
}

type Upper = 'psa' | 'msa' | 'asa' | 'gp' | 'np';
const UPPER: { id: Upper; label: string; text: string }[] = [
  { id: 'psa', label: 'PSA', text: 'Upper molars and their buccal gum; the first molar’s mesiobuccal root may be spared.' },
  { id: 'msa', label: 'MSA', text: 'Premolars, when the nerve exists. Otherwise the plexus is fed from PSA and ASA.' },
  { id: 'asa', label: 'ASA / infraorbital', text: 'Incisors and canine, with lip, side of nose and lower eyelid.' },
  { id: 'gp', label: 'Greater palatine', text: 'Back of the hard palate on that side: soft tissue only.' },
  { id: 'np', label: 'Nasopalatine', text: 'Front palate from canine to canine: soft tissue only.' },
];

export function MaxillaView() {
  const [block, setBlock] = useState<Upper>('psa');
  const [msa, setMsa] = useState(true);
  const [labels, setLabels] = useState(true);
  const clock = useTimeline(10, [0, 0.3, 0.65]);
  const growth = Math.min(1, clock.t / 0.65);
  const onset = clock.t >= 0.65;
  const chosen = UPPER.find((u) => u.id === block)!;
  const N = MAXILLA_NERVES;
  const line = (id: string, pts: Pt[], on: boolean, color = '#fde047'): PlatePath => ({ id, pts, color: on ? '#22d3ee' : color, width: on ? 7 : 5, pulses: 2, rate: 0.3, stopAt: on && onset ? 0.3 : undefined });
  const side: PlatePath[] = [
    line('io', N.infraorbital, block === 'asa'),
    line('psa', N.psa, block === 'psa'),
    ...(msa ? [line('msa', N.msa, block === 'msa')] : []),
    line('asa', N.asa, block === 'asa'),
    ...N.face.map((pts, i) => line(`face${i}`, pts, block === 'asa')),
    { id: 'plexus', pts: N.plexus, color: '#fde047', width: 3, dashed: true },
  ];
  const sideSpread: Record<Upper, Pt | null> = { psa: [470, 540], msa: [752, 720], asa: [805, 540], gp: null, np: null };
  const gp = PALATE_NERVES.gp.map((pts, i): PlatePath => ({ id: `gp${i}`, pts, color: block === 'gp' && i === 0 ? '#22d3ee' : '#fde047', width: 6, pulses: 2, rate: 0.3, stopAt: block === 'gp' && i === 0 && onset ? 0.1 : undefined }));
  const np = PALATE_NERVES.np.map((pts, i): PlatePath => ({ id: `np${i}`, pts, color: block === 'np' ? '#22d3ee' : '#fde047', width: 5, pulses: 1, rate: 0.4, stopAt: block === 'np' && onset ? 0.4 : undefined }));
  const zones: PlateRegion[] = [
    { id: 'np', pts: PALATE_ZONES.np, color: '#38bdf8', opacity: block === 'np' ? 0.5 : 0.15, numb: block === 'np' && onset },
    { id: 'gp-r', pts: PALATE_ZONES.gpRight, color: '#a78bfa', opacity: block === 'gp' ? 0.5 : 0.15, numb: block === 'gp' && onset },
    { id: 'gp-l', pts: mirror(PALATE_ZONES.gpRight, 512), color: '#a78bfa', opacity: 0.15 },
  ];
  const sideMarks: PlateMark[] = [
    { id: 'io', label: 'Infraorbital nerve and foramen', at: [796, 506], side: 'right', tone: 'nerve' },
    { id: 'psa', label: 'PSA', at: [478, 570], side: 'left', tone: 'nerve' },
    ...(msa ? [{ id: 'msa', label: 'MSA (variable)', at: [704, 585], side: 'left', tone: 'nerve' } as PlateMark] : []),
    { id: 'asa', label: 'ASA', at: [868, 675], side: 'right', tone: 'nerve' },
    { id: 'sinus', label: 'Maxillary sinus (behind this wall)', at: [640, 590], side: 'left', tone: 'bone' },
    { id: 'tub', label: 'Tuberosity', at: [470, 690], side: 'left' },
  ];
  return (
    <div className="space-y-4">
      <ChipRow label="Upper block">{UPPER.map((u) => <Chip key={u.id} active={u.id === block} onClick={() => { setBlock(u.id); clock.restart(); }}>{u.label}</Chip>)}</ChipRow>
      <ChipRow label="Display">
        <Chip active={msa} onClick={() => setMsa(!msa)}>MSA present</Chip>
        <Chip active={labels} onClick={() => setLabels(!labels)}>Labels</Chip>
      </ChipRow>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-2">
          <h2 className="font-serif text-xl">Right maxilla from the side</h2>
          <Plate testId="oral-maxilla-plate" image={{ src: IMG.maxillaSide, w: MAXILLA_SIZE[0], h: MAXILLA_SIZE[1], alt: 'Render of the outer side of the right upper jaw with teeth; superior alveolar and infraorbital nerves overlaid.' }}
            paths={side} marks={sideMarks} labels={labels} clock={clock.clock}
            glows={growth > 0 && sideSpread[block] ? [{ id: 's', at: sideSpread[block]!, r: 90 * (0.35 + 0.65 * growth), color: '#22d3ee' }] : []}
            caption="Superior alveolar nerves run inside bone and the sinus wall; they are drawn on the surface to show their order.">
            <ellipse cx="648" cy="588" rx="108" ry="100" fill="#38bdf8" opacity="0.14" stroke="#7dd3fc" strokeWidth="3" strokeDasharray="10 8" />
          </Plate>
        </div>
        <div className="min-w-0 space-y-2">
          <h2 className="font-serif text-xl">Palate from below</h2>
          <Plate testId="oral-palate-plate" image={{ src: IMG.palate, w: PALATE_SIZE[0], h: PALATE_SIZE[1], alt: 'Render of the hard palate and upper dental arch from below; greater palatine and nasopalatine nerves and their territories overlaid.' }}
            regions={zones} paths={[...gp, ...np]} labels={labels} clock={clock.clock}
            marks={[{ id: 'papilla', label: 'Incisive foramen', at: [512, 150], side: 'down', tone: 'target' }, { id: 'gpf', label: 'Greater palatine foramen', at: [326, 606], side: 'right', tone: 'target' }]}
            glows={growth > 0 && (block === 'gp' || block === 'np') ? [{ id: 's', at: block === 'gp' ? [340, 575] : [512, 160], r: 70 * (0.35 + 0.65 * growth), color: '#22d3ee' }] : []}
            caption="Patient’s right is on the left." />
        </div>
      </div>
      <Transport playing={clock.playing} onToggle={clock.toggle} onRestart={clock.restart} speed={clock.speed} onSpeed={clock.setSpeed} progress={clock.t} onScrub={clock.scrub} playLabel="Play spread" />
      <Card title={chosen.label}>
        <p role="status">{chosen.text}</p>
        <Facts items={[['Canals and sinus', 'The descending palatine vessels and nerves travel in the palatine canal from the pterygopalatine fossa to the greater palatine foramen. The maxillary sinus sits above the back teeth: sinusitis can mimic toothache and an apical infection can involve the sinus.']]} />
      </Card>
      <Cite ids={['nysoraOral']} />
    </div>
  );
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { Chip, ChipRow, Panel } from '@/components/atlas3d/ui';
import { ASRA_ARTICLE, SOURCES } from '@/data/vascularAccess/sources';

const RAPEVA = [
  { title: 'Antecubital fossa', site: 'arm', z: 10, look: 'Start low: basilic, cephalic, median cubital veins, brachial artery, median nerve.' },
  { title: 'Bicipital–humeral groove', site: 'arm', z: 110, look: 'Basilic first choice, then the paired brachial veins beside the artery and median nerve. Measure diameter and depth; compress.' },
  { title: 'Axilla', site: 'arm', z: 195, look: 'Follow the vein into the axilla where basilic and brachial veins form the axillary vein.' },
  { title: 'Infraclavicular', site: 'infraclav', z: 22, look: 'Axillary / subclavian vein, artery, cords and pleura; the cephalic vein joins here, often with a valve.' },
  { title: 'Supraclavicular and neck', site: 'neck', z: 6, look: 'Internal jugular, subclavian junction and brachiocephalic vein; confirm the whole pathway is patent.' },
];

const ZONES = [
  { id: 'red', label: 'Red zone · distal third', color: '#ef4444', text: 'Avoid for both puncture and exit: elbow movement raises dislodgement risk.' },
  { id: 'green', label: 'Green zone · middle third', color: '#22c55e', text: 'The ideal venepuncture and exit site.' },
  { id: 'yellow', label: 'Yellow zone · proximal third', color: '#eab308', text: 'Vein is larger but skin near the axilla is more contaminated; if punctured here, tunnel the exit down into the green zone.' },
] as const;

export default function ArticleView() {
  const [step, setStep] = useState(1);
  const [zone, setZone] = useState<(typeof ZONES)[number]['id']>('green');
  const current = RAPEVA[step];
  const z = ZONES.find((x) => x.id === zone)!;
  const link = 'text-primary underline underline-offset-2';

  return (
    <div className="space-y-3">
      <section className="rounded-xl border-2 border-primary/50 bg-card p-4" aria-label="Featured article">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">Featured article</p>
        <h2 className="mt-1 font-serif text-xl">{ASRA_ARTICLE.title}</h2>
        <p className="text-sm text-muted-foreground">{ASRA_ARTICLE.authors} {ASRA_ARTICLE.journal}. Published {ASRA_ARTICLE.date}.</p>
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          <a href={ASRA_ARTICLE.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-md bg-primary px-3 py-2 font-semibold text-primary-foreground">Read the ASRA article and watch its video clips<ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /></a>
          <a href={ASRA_ARTICLE.doi} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-2">DOI 10.52211/asra050126.009<ExternalLink className="h-3.5 w-3.5" aria-hidden="true" /></a>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">The summary and graphics below are our own. No ASRA figures or videos are copied here; the official clips (vein tracking, compression, augmentation, valves, wire tracking, swirl test) are on the article page.</p>
      </section>

      <Panel title="RaPeVA: a dynamic survey, elbow to neck">
        <ChipRow label="Step">{RAPEVA.map((r, i) => <Chip key={r.title} active={step === i} onClick={() => setStep(i)}>{i + 1}. {r.title}</Chip>)}</ChipRow>
        <p>{current.look}</p>
        <p><Link to={`/vascular-access-atlas?view=ultrasound&site=${current.site}&z=${current.z}`} className={link}>Scan this level in the simulated ultrasound →</Link></p>
        <p className="text-xs text-muted-foreground">The article favours veins about 0.3–1.5 cm deep and over 4 mm across, assessed with compression (B or M mode), colour and pulsed-wave Doppler, respiratory phasicity, augmentation by distal squeeze or deep breath, and a search for valves, thrombus and outside compression.</p>
      </Panel>

      <div className="grid gap-3 lg:grid-cols-2">
        <Panel title="ZIM: Dawson’s zone insertion method">
          <svg viewBox="0 0 360 150" className="w-full rounded-md bg-slate-950" role="img" aria-label="Upper arm divided into thirds from axilla to elbow: yellow proximal, green middle, red distal">
            <path d="M20 40 Q120 24 240 44 T345 62 L345 100 Q300 112 240 106 T20 124 Z" fill="#7c5a4c" />
            {[['yellow', 30, '#eab308'], ['green', 135, '#22c55e'], ['red', 240, '#ef4444']].map(([zid, x, color]) => (
              <rect key={zid as string} x={x as number} y="30" width="103" height="96" rx="8" fill={color as string} opacity={zone === zid ? 0.6 : 0.22} stroke={color as string} strokeWidth={zone === zid ? 3 : 1} onClick={() => setZone(zid as typeof zone)} className="cursor-pointer" />
            ))}
            <path d="M24 66 C120 78 230 90 340 84" stroke="#60a5fa" strokeWidth="7" fill="none" />
            <text x="24" y="20" fontSize="12" fill="#e2e8f0">Axilla</text><text x="300" y="20" fontSize="12" fill="#e2e8f0">Elbow</text>
            <text x="150" y="142" fontSize="11" fill="#cbd5e1">Schematic right medial arm · basilic vein in blue</text>
          </svg>
          <ChipRow label="Zone">{ZONES.map((x) => <Chip key={x.id} active={zone === x.id} swatch={x.color} onClick={() => setZone(x.id)}>{x.label}</Chip>)}</ChipRow>
          <p aria-live="polite">{z.text}</p>
          <p className="text-xs text-muted-foreground">RAVESTO is the article’s companion approach for choosing an exit site away from the puncture by short tunnelling, for example in cognitive impairment or long-term nutrition.</p>
        </Panel>
        <Panel title="Size, access and aseptic points">
          <ul className="list-disc space-y-1 pl-4">
            <li>Measure the vein with minimal probe pressure. The article calls a catheter-to-vein ratio of 1:3 or less ideal and reports 45% as a cut-off predicting thrombosis. 1 Fr ≈ 0.33 mm.</li>
            <li>Order of preference it gives: basilic, then brachial, then axillary.</li>
            <li>Maximal barrier precautions; sterile cover for probe and cable.</li>
            <li>Short-, long- or oblique-axis puncture, in- or out-of-plane; modified Seldinger preferred.</li>
            <li>Record arm circumference 10 cm above the elbow crease beforehand.</li>
          </ul>
          <p><Link to="/vascular-access-atlas?view=ultrasound&site=arm" className={link}>Ratio visual and needle views →</Link></p>
        </Panel>
      </div>

      <Panel title="ECHOTIP: following the wire and the tip">
        <ol className="list-decimal space-y-1 pl-4">
          <li>Track the wire from the puncture through axillary, subclavian and brachiocephalic veins with a linear probe. The authors name its bright passage into the brachiocephalic trunk the “sparkling guidewire sign”.</li>
          <li>Check the same-side jugular and, if the wire is not where expected, the opposite side.</li>
          <li>Phased-array apical four-chamber or subcostal views: see the tip at the SVC–atrial junction, often after seeing it in the atrium and pulling back.</li>
          <li>Agitated-saline (“bubble”) test as an indirect sign: the article reports bubbles in the right atrium in under 2 seconds as placement near the atrium.</li>
        </ol>
        <p className="rounded-md border border-amber-500/50 bg-amber-500/10 p-2"><strong>Read the timing with care.</strong> A prompt swirl is a screening adjunct in trained hands. Protocols and cut-offs differ, it does not show how deep the tip is, and it cannot exclude every malposition. Intracavitary ECG, fluoroscopy or a chest radiograph, per institutional policy, define the tip.</p>
        <p><Link to="/vascular-access-atlas?view=tip" className={link}>Try the tip navigation and malposition lab →</Link></p>
      </Panel>

      <Panel title="Where other sources differ from the article" defaultOpen={false}>
        <ul className="list-disc space-y-1 pl-4">
          <li><strong>Flush and lock:</strong> the article uses heparinised saline 10 units/mL after each use. WHO 2024 suggests saline over heparinised saline for locking PICCs. Heparin is not universal: follow the device instructions and local policy.</li>
          <li><strong>Vein ratio:</strong> one third (article ideal) versus 45% (commonly cited ceiling).</li>
          <li><strong>Axillary node dissection:</strong> listed as a relative contraindication; individualise.</li>
          <li><strong>Post-procedure manipulation:</strong> the article notes current guidance does not support pushing the catheter in afterwards.</li>
        </ul>
      </Panel>

      <Panel title="Further POCUS references">
        <ul className="space-y-1">{(['acep', 'shm', 'aium'] as const).map((s) => <li key={s}><a href={SOURCES[s].url} target="_blank" rel="noreferrer" className={link}>{SOURCES[s].label}</a></li>)}</ul>
        <p className="text-xs text-muted-foreground">SHM recommends real-time (not mark-and-stick) guidance for central lines, PICCs, arterial lines and difficult PIVs, confirmation of needle and wire in the vein before dilation, and supervised training with proctored competence before independent practice.</p>
      </Panel>
    </div>
  );
}

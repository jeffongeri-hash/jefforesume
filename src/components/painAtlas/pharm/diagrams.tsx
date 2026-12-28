/** Original schematic physiology drawings. All motion comes from the shared timeline value `t` (0–1). */
import type { DrugId, OrganId } from '@/data/painAtlas/pharm';

const TXT = { fill: '#e2e8f0', fontSize: 11 } as const;
const cycle = (t: number, speed: number, offset: number) => (((t * speed + offset) % 1) + 1) % 1;

function Frame({ label, children, title }: { label: string; title: string; children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 320 210" role="img" aria-label={label} className="w-full rounded-lg bg-slate-950">
      <text x="10" y="17" fill="#f8fafc" fontSize="12" fontWeight="700">{title}</text>
      {children}
    </svg>
  );
}

const Block = ({ x, y }: { x: number; y: number }) => (
  <g data-blocked><circle cx={x} cy={y} r="11" fill="#0f172a" stroke="#22d3ee" strokeWidth="2.5" /><path d={`M${x - 5} ${y - 5}l10 10M${x + 5} ${y - 5}l-10 10`} stroke="#22d3ee" strokeWidth="2.5" /></g>
);

function Cyclooxygenase({ treated, t, topical }: { treated: boolean; t: number; topical?: boolean }) {
  const dots = treated ? 3 : 10;
  return (
    <>
      {topical && <><rect x="14" y="30" width="190" height="10" rx="4" fill={treated ? '#67e8f9' : '#334155'} /><text x="212" y="39" {...TXT}>{treated ? 'gel on skin' : 'intact skin'}</text></>}
      <rect x="14" y="48" width="84" height="30" rx="6" fill="#334155" /><text x="22" y="67" {...TXT}>arachidonic</text>
      <path d="M100 63 H128" stroke="#94a3b8" strokeWidth="2" markerEnd="none" />
      <rect x="130" y="46" width="56" height="34" rx="8" fill="#7c3aed" /><text x="145" y="67" {...TXT}>COX</text>
      {treated && <Block x={158} y={63} />}
      <text x="196" y="57" {...TXT}>prostaglandins</text>
      {Array.from({ length: dots }, (_, i) => {
        const f = cycle(t, 3, i / dots);
        return <circle key={i} data-pg cx={190 + f * 70} cy={68 + f * 62 + ((i % 3) - 1) * 6} r="4" fill="#f97316" />;
      })}
      <path d="M40 150 H300" stroke="#facc15" strokeWidth="6" strokeLinecap="round" />
      <circle cx="270" cy="150" r="13" fill={treated ? '#facc15' : '#ef4444'} />
      {Array.from({ length: treated ? 1 : 4 }, (_, i) => <circle key={i} cx={270 - cycle(t, 2, i / 4) * 230} cy="150" r="5" fill="#fff" />)}
      <text x="40" y="172" {...TXT}>nociceptor: {treated ? 'threshold restored, fewer impulses' : 'sensitized, many impulses'}</text>
      <text x="40" y="196" {...TXT}>{topical ? 'kidneys and stomach: little drug arrives' : treated ? 'kidney and stomach prostaglandins also fall' : 'prostaglandins also protect kidney and stomach'}</text>
    </>
  );
}

function Central({ treated, t }: { treated: boolean; t: number }) {
  return (
    <>
      <circle cx="45" cy="120" r="24" fill="#b91c1c" opacity="0.8" /><text x="14" y="164" {...TXT}>wound: same</text>
      <path d="M70 120 H170" stroke="#facc15" strokeWidth="5" />
      {Array.from({ length: 3 }, (_, i) => <circle key={i} cx={70 + cycle(t, 2, i / 3) * 100} cy="120" r="5" fill="#fff" />)}
      <ellipse cx="190" cy="120" rx="24" ry="20" fill="#64748b" /><text x="172" y="162" {...TXT}>cord</text>
      <path d="M212 110 L262 70" stroke="#facc15" strokeWidth={treated ? 2 : 5} />
      {Array.from({ length: treated ? 1 : 3 }, (_, i) => { const f = cycle(t, 2, i / 3); return <circle key={i} cx={212 + f * 50} cy={110 - f * 40} r="4" fill="#fff" />; })}
      <ellipse cx="270" cy="58" rx="36" ry="28" fill={treated ? '#475569' : '#f97316'} /><text x="254" y="62" {...TXT}>brain</text>
      <text x="140" y="190" {...TXT}>{treated ? 'central relay turned down (incompletely understood)' : 'central relay amplifying'}</text>
    </>
  );
}

function SodiumChannels({ treated, t }: { treated: boolean; t: number }) {
  const front = cycle(t, 3, 0) * 300 + 10;
  const stop = 150;
  const x = treated ? Math.min(front, stop) : front;
  return (
    <>
      <rect x="10" y="82" width="300" height="46" fill="#1e3a5f" /><path d="M10 82 H310 M10 128 H310" stroke="#93c5fd" strokeWidth="4" />
      {[45, 100, 155, 210, 265].map((cx) => {
        const blocked = treated && cx >= 150 && cx <= 220;
        const open = !blocked && Math.abs(x - cx) < 22 && !(treated && cx > stop);
        return (
          <g key={cx} data-channel={blocked ? 'blocked' : open ? 'open' : 'closed'}>
            <rect x={cx - 11} y="70" width="9" height="26" rx="3" fill="#a78bfa" /><rect x={cx + 2} y="70" width="9" height="26" rx="3" fill="#a78bfa" />
            {blocked && <rect x={cx - 5} y="86" width="10" height="12" rx="2" fill="#22d3ee" />}
            {open && <path d={`M${cx} 56 V112`} stroke="#fde047" strokeWidth="3" />}
          </g>
        );
      })}
      <circle cx={x} cy="105" r="9" fill="#fde047" />
      <text x="12" y="52" {...TXT}>Na⁺ outside</text><text x="12" y="150" {...TXT}>axon interior</text>
      <text x="12" y="190" {...TXT}>{treated ? 'bound channels (blue): impulse stops' : 'impulse regenerates channel by channel'}</text>
    </>
  );
}

function Synapse({ treated, t }: { treated: boolean; t: number }) {
  const n = treated ? 2 : 8;
  return (
    <>
      <path d="M60 30 H200 V70 Q200 96 160 96 H100 Q60 96 60 70 Z" fill="#334155" /><text x="66" y="44" {...TXT}>primary afferent</text>
      <rect x="40" y="134" width="190" height="34" rx="10" fill={treated ? '#1e3a8a' : '#7c2d12'} /><text x="70" y="155" {...TXT}>dorsal horn neuron {treated ? '(quiet)' : '(firing)'}</text>
      <text x="212" y="52" {...TXT}>Ca²⁺ in {treated ? '↓' : ''}</text>
      {Array.from({ length: treated ? 1 : 4 }, (_, i) => <circle key={i} cx={222 - cycle(t, 3, i / 4) * 40} cy={60 + cycle(t, 3, i / 4) * 14} r="3.5" fill="#38bdf8" />)}
      {Array.from({ length: n }, (_, i) => <circle key={i} data-vesicle cx={88 + ((i * 37) % 88)} cy={96 + cycle(t, 4, i / n) * 34} r="4" fill={i % 3 === 0 ? '#f472b6' : '#facc15'} />)}
      <text x="240" y="155" {...TXT}>K⁺ out {treated ? '↑' : ''}</text>
      {treated && <><circle cx="70" cy="80" r="9" fill="#22d3ee" /><text x="14" y="78" {...TXT}>μ</text><circle cx="58" cy="140" r="9" fill="#22d3ee" /><text x="14" y="145" {...TXT}>μ</text></>}
      <text x="12" y="190" {...TXT}>yellow glutamate, pink substance P</text>
      <text x="12" y="204" {...TXT}>{treated ? 'Gi/o: less release, next cell hyperpolarised' : 'full release across the cleft'}</text>
    </>
  );
}

function Adjunct({ treated, t }: { treated: boolean; t: number }) {
  const amp = treated ? 10 : 22;
  const d = Array.from({ length: 61 }, (_, i) => `${i === 0 ? 'M' : 'L'}${20 + i * 4.6},${92 + Math.sin(i / 3 + t * 30) * amp}`).join(' ');
  return (
    <>
      <text x="20" y="48" {...TXT}>central excitability</text><path d={d} fill="none" stroke="#c084fc" strokeWidth="3" />
      <text x="20" y="146" {...TXT}>alertness</text>
      <rect x="20" y="154" width="260" height="12" rx="6" fill="#334155" /><rect x="20" y="154" width={treated ? 130 : 260} height="12" rx="6" fill="#22c55e" />
      <text x="20" y="190" {...TXT}>{treated ? 'some relief, more sleepiness' : 'tissue injury unchanged either way'}</text>
    </>
  );
}

export function DrugDiagram({ drug, treated, t }: { drug: DrugId; treated: boolean; t: number }) {
  const title = treated ? 'With drug' : 'Untreated';
  return (
    <Frame title={title} label={`${title}: schematic of ${drug} mechanism`}>
      {drug === 'nsaid' && <Cyclooxygenase treated={treated} t={t} />}
      {drug === 'topical' && <Cyclooxygenase treated={treated} t={t} topical />}
      {drug === 'acetaminophen' && <Central treated={treated} t={t} />}
      {drug === 'la' && <SodiumChannels treated={treated} t={t} />}
      {drug === 'opioid' && <Synapse treated={treated} t={t} />}
      {drug === 'adjunct' && <Adjunct treated={treated} t={t} />}
    </Frame>
  );
}

function Kidney({ affected, t }: { affected: boolean; t: number }) {
  const width = affected ? 9 : 24;
  const drops = affected ? 2 : 7;
  return (
    <>
      <path data-afferent={width} d="M10 70 H118" stroke="#dc2626" strokeWidth={width} strokeLinecap="round" />
      <path d="M200 70 H310" stroke="#b91c1c" strokeWidth="14" strokeLinecap="round" />
      <circle cx="160" cy="88" r="46" fill="#7f1d1d" /><path d="M122 70 C150 40 150 140 165 100 C178 60 190 130 198 70" stroke="#f87171" strokeWidth={affected ? 5 : 9} fill="none" />
      <circle cx="160" cy="88" r="56" fill="none" stroke="#fde68a" strokeWidth="3" />
      {Array.from({ length: drops }, (_, i) => <circle key={i} cx={140 + ((i * 23) % 44)} cy={140 + cycle(t, 4, i / drops) * 46} r="4" fill="#38bdf8" />)}
      <circle cx={20 + cycle(t, 3, 0) * 90} cy="70" r={affected ? 3 : 6} fill="#fecaca" />
      <text x="10" y="45" {...TXT}>afferent arteriole</text><text x="232" y="45" {...TXT}>efferent</text>
      <text x="190" y="170" {...TXT}>filtrate {affected ? '↓' : 'normal'}</text><text x="10" y="200" {...TXT}>{affected ? 'no prostaglandin dilatation' : 'prostaglandins hold it open'}</text>
    </>
  );
}

function Stomach({ affected, t }: { affected: boolean; t: number }) {
  return (
    <>
      <text x="10" y="40" {...TXT}>acid in the lumen</text>
      {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={20 + i * 25} cy={50 + cycle(t, 3, i / 7) * (affected ? 62 : 26)} r="3.5" fill="#a3e635" />)}
      <rect x="10" y="84" width="300" height={affected ? 6 : 24} fill="#bae6fd" opacity="0.6" />
      <path d={affected ? 'M10 110 H130 L150 150 L172 110 H310 V165 H10 Z' : 'M10 110 H310 V165 H10 Z'} fill="#be7b72" />
      {affected && <circle data-erosion cx="151" cy="145" r="7" fill="#dc2626" />}
      <path d="M10 180 H310" stroke="#dc2626" strokeWidth={affected ? 5 : 12} />
      <text x="190" y="104" {...TXT}>mucus + bicarbonate</text><text x="10" y="204" {...TXT}>{affected ? 'thin barrier, less blood flow, erosion' : 'barrier intact'}</text>
    </>
  );
}

function Vessels({ affected, t }: { affected: boolean; t: number }) {
  return (
    <>
      <rect x="10" y="60" width="300" height="84" fill="#450a0a" /><path d="M10 60 H310 M10 144 H310" stroke="#fda4af" strokeWidth="9" />
      {Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx={10 + cycle(t, 1.5, i / 6) * (affected ? 150 : 300)} cy={82 + (i % 3) * 18} rx="9" ry="6" fill="#ef4444" />)}
      {affected && <path data-clot d="M165 66 q30 12 24 40 q-20 36 -46 16 q-12 -32 22 -56" fill="#7f1d1d" stroke="#fecaca" />}
      <text x="10" y="40" {...TXT}>prostacyclin (wall) {affected ? '↓' : ''}</text><text x="180" y="40" {...TXT}>thromboxane (platelet)</text>
      <text x="10" y="175" {...TXT}>{affected ? 'balance tips to clot; salt and water retained' : 'opposing signals in balance'}</text>
    </>
  );
}

function Liver({ affected, t }: { affected: boolean; t: number }) {
  return (
    <>
      <rect x="10" y="30" width="92" height="24" rx="5" fill="#334155" /><text x="16" y="46" {...TXT}>acetaminophen</text>
      <path d="M104 42 H190" stroke="#22c55e" strokeWidth={affected ? 5 : 11} /><text x="194" y="46" {...TXT}>{affected ? 'safe routes full' : 'safe conjugates'}</text>
      <path d="M56 56 V96" stroke="#f97316" strokeWidth={affected ? 10 : 2} />
      <rect x="24" y="98" width="64" height="24" rx="5" fill="#9a3412" /><text x="36" y="114" {...TXT}>NAPQI</text>
      <rect x="130" y="98" width="150" height="16" rx="8" fill="#334155" /><rect data-glutathione={affected ? 'low' : 'full'} x="130" y="98" width={affected ? 150 * Math.max(0.06, 0.4 - t * 0.4) : 140} height="16" rx="8" fill="#38bdf8" />
      <text x="132" y="130" {...TXT}>glutathione store</text>
      <rect x="20" y="146" width="280" height="40" rx="14" fill="#7c2d12" />
      {affected && Array.from({ length: 9 }, (_, i) => <circle key={i} cx={40 + i * 30} cy={158 + (i % 2) * 14} r={3 + Math.min(1, t * 1.6) * 7} fill="#111827" />)}
      <text x="20" y="204" {...TXT}>{affected ? 'NAPQI binds liver cells: necrosis' : 'liver cells protected'}</text>
    </>
  );
}

function Breathing({ affected, t }: { affected: boolean; t: number }) {
  const rate = affected ? 2 : 6;
  const amp = affected ? 18 : 40;
  const d = Array.from({ length: 101 }, (_, i) => `${i === 0 ? 'M' : 'L'}${10 + i * 3},${110 - Math.sin((i / 100 - t) * Math.PI * 2 * rate) * amp}`).join(' ');
  return (
    <>
      <path data-breath={rate} d={d} fill="none" stroke="#38bdf8" strokeWidth="3" />
      <text x="10" y="44" {...TXT}>breathing rhythm (concept)</text>
      <text x="10" y="180" {...TXT}>{affected ? 'slower and shallower; CO₂ accumulates' : 'regular rate and depth'}</text>
    </>
  );
}

export function OrganDiagram({ organ, affected, t }: { organ: OrganId; affected: boolean; t: number }) {
  const title = affected ? 'With drug effect' : 'Normal';
  return (
    <Frame title={title} label={`${title}: schematic of ${organ}`}>
      {organ === 'kidney' && <Kidney affected={affected} t={t} />}
      {organ === 'stomach' && <Stomach affected={affected} t={t} />}
      {organ === 'vessels' && <Vessels affected={affected} t={t} />}
      {organ === 'liver' && <Liver affected={affected} t={t} />}
      {organ === 'breathing' && <Breathing affected={affected} t={t} />}
    </Frame>
  );
}

/** Schematic of the ascending and descending path above the cord. */
export function BrainPathway({ phase, t, gain }: { phase: number; t: number; gain: number }) {
  const up = phase >= 4;
  const down = phase >= 5;
  return (
    <svg viewBox="0 0 320 250" role="img" aria-label="Schematic: spinal cord to thalamus and cortex, with descending control from the midbrain and medulla." className="w-full rounded-lg bg-slate-950">
      <path d="M62 96 C40 40 100 12 160 14 C225 10 285 42 262 98 C258 122 215 128 196 120 L182 150 L178 188 L150 188 L142 150 C110 132 72 128 62 96 Z" fill="#1e293b" stroke="#64748b" />
      <rect x="150" y="190" width="28" height="56" fill="#1e293b" stroke="#64748b" />
      <path d="M180 232 L162 214 L160 180 L160 150 L166 104" stroke="#f97316" strokeWidth={up ? 2 + gain * 4 : 2} fill="none" opacity={up ? 1 : 0.35} />
      <path d="M166 104 C180 70 200 44 196 32 M166 104 C140 90 120 80 112 76 M166 104 C160 70 140 56 132 48" stroke="#f97316" strokeWidth={up ? 1 + gain * 3 : 1.5} fill="none" opacity={up ? 1 : 0.35} />
      {up && <circle data-ascending cx={166 + (t % 0.1) * 250} cy={104 - (t % 0.1) * 640} r="4" fill="#fff" />}
      <path d="M150 140 L154 170 L154 214 L170 234" stroke="#22c55e" strokeWidth="4" fill="none" opacity={down ? 1 : 0.25} />
      {down && <circle data-descending cx="154" cy={140 + ((t * 6) % 1) * 74} r="4" fill="#bbf7d0" />}
      <circle cx="166" cy="104" r="11" fill="#7c3aed" />
      <g {...TXT}>
        <text x="182" y="110">thalamus (VPL)</text><text x="186" y="30">somatosensory cortex</text><text x="66" y="66">insula,</text><text x="66" y="80">cingulate</text>
        <text x="40" y="146">PAG (midbrain)</text><text x="30" y="172">rostral medulla</text><text x="184" y="218">spinothalamic</text><text x="184" y="240">dorsal horn</text>
      </g>
    </svg>
  );
}

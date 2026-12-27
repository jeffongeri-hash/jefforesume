import { useEffect, useRef } from 'react';
import routes from '@/data/atlas3d/routes.json';
import branches from '@/data/strokeAtlas/branches.json';
import { SLICES, SLICE_GRID, TISSUE, modelToPixel, pixelToModel, isBrain } from '@/data/strokeAtlas/slices';
import { mcaRanks, stateAt, type PerfusionState } from '@/data/strokeAtlas/maps';
import { mapValues, type Collateral, type TissueState } from '@/data/strokeAtlas/perfusion';
import { TERRITORY_INFO, aspectsRegion, isWatershed, sliceTerritory, type Side } from '@/data/strokeAtlas/territories';

export type Modality = 'ncct' | 'cta' | 'cbf' | 'cbv' | 'mtt' | 'tmax' | 'summary' | 'dwi' | 'adc' | 'flair' | 'territory' | 'aspects';

export const MODALITY_NAMES: Record<Modality, string> = {
  ncct: 'Non-contrast CT', cta: 'CT angiogram (axial MIP)', cbf: 'CTP: CBF', cbv: 'CTP: CBV', mtt: 'CTP: MTT', tmax: 'CTP: Tmax', summary: 'CTP summary: core vs Tmax > 6 s',
  dwi: 'MRI DWI', adc: 'MRI ADC', flair: 'MRI FLAIR', territory: 'Arterial territories', aspects: 'ASPECTS regions',
};

export type SliceProps = {
  modality: Modality; slice: number; side: Side; perfusion: PerfusionState; hours: number; collateral: Collateral;
  haemorrhage?: boolean;
  affected?: Set<string>;
  onRegion?: (id: string) => void;
};

type RGB = [number, number, number];
const clamp = (v: number) => Math.max(0, Math.min(255, v));
const grey = (v: number): RGB => [clamp(v), clamp(v), clamp(v)];
/** Blue → green → red scale. Real software uses its own scales. */
export function rainbow(u: number): RGB {
  const t = Math.max(0, Math.min(1, u));
  return [clamp(255 * (1.5 - Math.abs(4 * t - 3))), clamp(255 * (1.5 - Math.abs(4 * t - 2))), clamp(255 * (1.5 - Math.abs(4 * t - 1)))];
}

const BASE: Record<'ncct' | 'dwi' | 'adc' | 'flair', number[]> = {
  //       air bone csf white gray caud put  pall thal vent ins cereb stem
  ncct: [0, 245, 40, 98, 124, 120, 122, 112, 118, 36, 122, 118, 108],
  dwi: [0, 12, 14, 68, 92, 92, 88, 72, 90, 12, 92, 92, 80],
  adc: [0, 18, 232, 112, 130, 126, 122, 108, 122, 238, 130, 130, 112],
  flair: [0, 30, 18, 90, 122, 120, 112, 96, 118, 14, 122, 118, 100],
};

const HAEMATOMA = { x: 0.024, z: 0.006, rx: 0.012, rz: 0.021 };

/** Synthetic axial teaching image drawn from the reference anatomy. Not a patient scan. */
export default function SliceCanvas({ modality, slice, side, perfusion, hours, collateral, haemorrhage, affected, onRegion }: SliceProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const data = SLICES[slice];
  const { width, height } = SLICE_GRID;

  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    const image = ctx.createImageData(width, height);
    const ranks = mcaRanks(side).get(data.id)!;
    const sign = side === 'l' ? 1 : -1;
    for (let i = 0; i < data.labels.length; i++) {
      const label = data.labels[i];
      const [x, z] = pixelToModel(i % width, Math.floor(i / width));
      const brain = isBrain(label);
      const state: TissueState = brain && !haemorrhage ? stateAt(ranks[i], perfusion) : 'normal';
      const gray = label !== TISSUE.white;
      const noise = (Math.imul(i ^ (i >>> 5), 2654435761) >>> 24) / 40 - 3; // fine grain
      let c: RGB;
      if (modality === 'ncct' || modality === 'cta' || modality === 'aspects' || modality === 'territory' || modality === 'summary') {
        let v = BASE.ncct[label];
        if (state === 'core') {
          const k = Math.min(1, hours / 10); // grey–white loss first, then frank hypodensity
          v = v + ((gray ? 98 : 90) - v) * Math.min(1, hours / 4) - 34 * k;
        }
        if (haemorrhage && brain) {
          const e = Math.hypot((x - sign * HAEMATOMA.x) / HAEMATOMA.rx, (z - HAEMATOMA.z) / HAEMATOMA.rz);
          const near = data.id === 'ganglionic' ? 1 : data.id === 'supraganglionic' ? 0.7 : 0;
          if (e < near) v = 196; else if (e < near * 1.35) v = 74;
        }
        c = grey(label === TISSUE.air ? 0 : v + (label === TISSUE.bone ? 0 : noise));
        if (modality === 'cta') c = grey(c[0] * (label === TISSUE.bone ? 1 : 0.72));
        if (modality === 'summary') {
          if (perfusion.reperfused) { /* flow restored: no Tmax or core overlay */ }
          else if (state === 'core') c = [236, 72, 190];
          else if (state === 'penumbra') c = [52, 211, 120];
        }
        if (modality === 'territory' && brain) {
          const t = sliceTerritory(label, x, data.y, z);
          if (t) {
            const k = isWatershed(x, data.y, z) && label !== TISSUE.thalamus ? 0.15 : 0.55;
            const col = TERRITORY_INFO[t].color;
            c = [c[0] * (1 - k) + col[0] * k, c[1] * (1 - k) + col[1] * k, c[2] * (1 - k) + col[2] * k];
          }
        }
        if (modality === 'aspects') {
          const r = (x > 0 ? 'l' : 'r') === side ? aspectsRegion(data.id, label, x, z) : null;
          if (r) {
            const on = affected?.has(r);
            const hue = rainbow(['C', 'L', 'IC', 'I', 'M1', 'M2', 'M3', 'M4', 'M5', 'M6'].indexOf(r) / 9);
            const k = on ? 0.9 : 0.32;
            const col: RGB = on ? [248, 70, 90] : hue;
            c = [c[0] * (1 - k) + col[0] * k, c[1] * (1 - k) + col[1] * k, c[2] * (1 - k) + col[2] * k];
          }
        }
      } else if (modality === 'dwi' || modality === 'adc' || modality === 'flair') {
        let v = BASE[modality][label];
        if (state === 'core') {
          if (modality === 'dwi') v = 232;
          if (modality === 'adc') v = 58;
          if (modality === 'flair') v += (gray ? 70 : 65) * Math.max(0, Math.min(1, (hours - 4) / 6));
        }
        if (haemorrhage && brain) {
          const e = Math.hypot((x - sign * HAEMATOMA.x) / HAEMATOMA.rx, (z - HAEMATOMA.z) / HAEMATOMA.rz);
          if (e < (data.id === 'ganglionic' ? 1 : data.id === 'supraganglionic' ? 0.7 : 0)) v = e < 0.6 ? 40 : 14;
        }
        c = grey(label === TISSUE.air ? 0 : v + noise);
      } else {
        if (!brain) c = label === TISSUE.bone ? [46, 46, 52] : [0, 0, 0];
        else {
          const m = mapValues(state, gray);
          const u = modality === 'cbf' ? m.cbf / 75 : modality === 'cbv' ? m.cbv / 5.5 : modality === 'mtt' ? m.mtt / 16 : m.tmax / 12;
          c = rainbow(u + noise / 200);
        }
      }
      image.data[i * 4] = c[0]; image.data[i * 4 + 1] = c[1]; image.data[i * 4 + 2] = c[2]; image.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(image, 0, 0);

    if (modality === 'cta') drawVessels(ctx, data.y, side, perfusion.reperfused || !!haemorrhage, collateral);
  }, [modality, data, side, perfusion.core, perfusion.hypoperfused, perfusion.reperfused, perfusion.infarct, hours, collateral, haemorrhage, affected, width, height]);

  const click = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!onRegion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const col = Math.floor(((e.clientX - rect.left) / rect.width) * width), row = Math.floor(((e.clientY - rect.top) / rect.height) * height);
    const [x, z] = pixelToModel(col, row);
    const region = (x > 0 ? 'l' : 'r') === side ? aspectsRegion(data.id, data.labels[row * width + col], x, z) : null;
    if (region) onRegion(region);
  };

  return (
    <figure className="relative overflow-hidden rounded-lg bg-black">
      <canvas ref={ref} width={width} height={height} onClick={click} role="img" aria-label={`Synthetic ${MODALITY_NAMES[modality]}, ${data.name}. Patient right is on the left of the image.`} className={`mx-auto block h-auto w-full max-w-[420px] ${onRegion ? 'cursor-pointer' : ''}`} />
      <span aria-hidden="true" className="absolute left-2 top-1/2 text-sm font-bold text-white">R</span>
      <span aria-hidden="true" className="absolute right-2 top-1/2 text-sm font-bold text-white">L</span>
      <figcaption className="flex flex-wrap justify-between gap-1 bg-slate-950 px-2 py-1 text-[11px] text-slate-200">
        <span className="font-semibold">{MODALITY_NAMES[modality]}</span>
        <span className="text-amber-300">Synthetic teaching image — not a scan</span>
      </figcaption>
    </figure>
  );
}

function drawVessels(ctx: CanvasRenderingContext2D, y: number, side: Side, open: boolean, collateral: Collateral) {
  const vessels = routes.vessels as unknown as Record<string, number[][]>;
  const slab = 0.017;
  const draw = (points: number[][], widthPx: number, alpha: number) => {
    ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
    ctx.lineWidth = widthPx;
    ctx.lineCap = 'round';
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i];
      if (Math.abs((a[1] + b[1]) / 2 - y) > slab) continue;
      ctx.beginPath();
      ctx.moveTo(...modelToPixel(a[0], a[2]));
      ctx.lineTo(...modelToPixel(b[0], b[2]));
      ctx.stroke();
    }
  };
  const dim = { good: 0.6, moderate: 0.36, poor: 0.14 }[collateral];
  for (const id of ['ica.l', 'ica.r', 'aca.l', 'aca.r', 'pca.l', 'pca.r', 'basilar-a', 'mca.l', 'mca.r']) if (vessels[id]) draw(vessels[id], id.startsWith('ica') || id === 'basilar-a' ? 4 : 2.6, !open && id === `mca.${side}` ? 0.95 : 0.95);
  for (const branch of branches) {
    const blocked = !open && branch.side === side && (branch.group === 'mca' || branch.group === 'deep');
    draw(branch.points, 1.6, blocked ? (branch.group === 'deep' ? 0.06 : dim) : 0.85);
  }
  if (!open) {
    // cut-off at the occluded M1: a gap just beyond the stem
    const m1 = vessels[`mca.${side}`];
    if (m1 && Math.abs(m1[m1.length - 1][1] - y) < slab + 0.008) {
      const [cx, cy] = modelToPixel((m1[0][0] + m1[m1.length - 1][0]) / 2 + (side === 'l' ? 0.006 : -0.006), m1[m1.length - 1][2]);
      ctx.fillStyle = '#0b0b0b';
      ctx.fillRect(cx - 6, cy - 6, 12, 12);
      ctx.strokeStyle = '#f87171';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 9, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

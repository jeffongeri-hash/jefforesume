import { useEffect, useRef } from 'react';
import {
  SITE_BY_ID, at, dopplerComponent, flowKind, needleGeometry, noFlow, planePoint, sample, shapeOf, velocity, visibleStructures,
  type SonoState, type Structure,
} from '@/data/vascularAccess/sono';

const noise = (a: number, b: number, c: number) => {
  const h = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453;
  return h - Math.floor(h);
};

type FlowPixel = { index: number; item: Structure; radial: number; gray: number };

/** Simulated B-mode image with optional colour Doppler, computed from the shared site model. Not a patient scan. */
export default function SonoImage({ state, color = false, labels = true, animate = false, className, caption }: {
  state: SonoState; color?: boolean; labels?: boolean; animate?: boolean; className?: string; caption?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const site = SITE_BY_ID.get(state.site)!;

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx) return;
    const W = 320, H = Math.round((W * site.depth) / site.width);
    el.width = 640; el.height = H * 2;
    const buffer = document.createElement('canvas');
    buffer.width = W; buffer.height = H;
    const bctx = buffer.getContext('2d')!;
    const image = bctx.createImageData(W, H);
    const flowPixels: FlowPixel[] = [];
    const needle = needleGeometry(site, state);

    for (let col = 0; col < W; col++) {
      const u = (col / W - 0.5) * site.width;
      let shadow = false, fluid = 0, pleura: number | null = null;
      for (let row = 0; row < H; row++) {
        const d = (row / H) * site.depth;
        const { x, z } = planePoint(state, u, d);
        const hit = sample(site, state, x, z, d, 0, needle);
        // speckle grain scales with the field of view, and is wider across than deep
        const cell = site.width / 110;
        const speckle = noise(Math.round(x / (cell * 1.2)), Math.round(d / (cell * 0.8)), Math.round(z / 0.9));
        const grain = noise(Math.round(x / (cell * 0.55)), Math.round(d / (cell * 0.55)), Math.round(z / 0.2));
        let v: number;
        if (hit.kind === 'lumen') v = hit.echo + grain * 0.04;
        else if (hit.kind === 'needle' || hit.kind === 'catheter') v = hit.echo * (0.9 + grain * 0.15);
        else v = hit.echo * (0.45 + speckle * 0.85 + grain * 0.25);
        v *= 1 - 0.22 * (d / site.depth);
        if (pleura !== null && d > pleura + 0.8) {
          // beyond the pleura: repeating A-lines, not anatomy
          const repeat = (d - pleura) % pleura;
          v = (repeat < 0.7 ? 0.5 / (1 + Math.floor((d - pleura) / pleura)) : 0.06) + speckle * 0.12;
        } else {
          if (hit.kind === 'pleura') pleura = d;
          if (shadow && !(hit.kind === 'bone' && hit.echo > 0.5)) v = 0.03 + speckle * 0.05;
          else if (fluid > 2 && hit.kind !== 'lumen' && hit.kind !== 'wall') v *= 1 + Math.min(0.3, fluid * 0.02);
          if (hit.kind === 'lumen') fluid += site.depth / H;
          if (hit.kind === 'bone' && hit.echo > 0.5) shadow = false;
          if (hit.kind === 'bone' && hit.echo < 0.5) shadow = true;
        }
        const gray = Math.max(0, Math.min(255, Math.round(v * 255)));
        const index = (row * W + col) * 4;
        image.data[index] = gray; image.data[index + 1] = gray; image.data[index + 2] = Math.min(255, gray + 4); image.data[index + 3] = 255;
        if (color && hit.kind === 'lumen' && hit.item && !shadow) flowPixels.push({ index, item: hit.item, radial: hit.radial ?? 0, gray });
      }
    }

    const paintLabels = () => {
      ctx.font = `600 ${Math.round(12 * Math.max(1, el.width / Math.max(1, el.clientWidth) * 0.85))}px system-ui, sans-serif`;
      ctx.textBaseline = 'middle';
      const a = (state.angle * Math.PI) / 180;
      const placed: { x: number; y: number; w: number }[] = [];
      for (const item of visibleStructures(site, state.z)) {
        if (item.type === 'muscle' && item.id !== 'scm') continue;
        let u: number, d: number;
        if (item.type === 'pleura' || item.type === 'fascia') { u = -site.width * 0.36; d = at(item.d, state.z) - 1.4; }
        else {
          const k = shapeOf(site, item, state, state.z);
          if (state.angle === 90) {
            if (Math.abs(state.offset - k.x) > k.rx) continue;
            u = -site.width * 0.22;
          } else u = (k.x - state.offset) / Math.cos(a);
          d = item.type === 'bone' ? k.d - k.rd : k.d;
          if (state.angle !== 90) {
            const z = state.z + u * Math.sin(a) + (state.angle === 0 ? d * Math.tan((state.tilt * Math.PI) / 180) : 0);
            if (item.span && (z < item.span[0] || z > item.span[1])) continue;
          }
        }
        const px = (u / site.width + 0.5) * el.width, py = (d / site.depth) * el.height;
        if (px < 0 || px > el.width || py < 8 || py > el.height - 8) continue;
        const text = item.name.replace(/ \(.*\)$/, '');
        const w = ctx.measureText(text).width + 8;
        const x = Math.max(2, Math.min(el.width - w - 26, px - w / 2));
        let y = py;
        for (let tries = 0; tries < 6 && placed.some((q) => x < q.x + q.w && x + w > q.x && Math.abs(q.y - y) < 15); tries++) y += 15;
        placed.push({ x, y, w });
        ctx.fillStyle = 'rgba(2,6,23,0.72)';
        ctx.fillRect(x, y - 8, w, 16);
        ctx.fillStyle = item.type === 'artery' ? '#fca5a5' : item.type === 'vein' ? '#93c5fd' : item.type === 'nerve' ? '#fde047' : '#e2e8f0';
        ctx.fillText(text, x + 4, y + 1);
      }
      if (needle && state.needle && state.needle.advance > 0) {
        const dNow = needle.tip.d, uNow = state.angle === 90 ? needle.tip.z - state.z : (needle.x - state.offset) / Math.cos(a);
        const seen = state.angle === 90 ? Math.abs(state.offset - needle.x) < 1.6 : Math.abs(needle.pastPlane) <= 1.2 || (state.angle === 45 && Math.abs(needle.pastPlane) < 2.5);
        if (seen && dNow < site.depth) {
          const px = (uNow / site.width + 0.5) * el.width, py = (dNow / site.depth) * el.height;
          ctx.strokeStyle = '#facc15'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(px, py, 9, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = '#facc15'; ctx.fillText('tip', Math.min(el.width - 40, px + 11), py - 9);
        }
      }
    };

    const paintScale = () => {
      const step = site.depth <= 20 ? 5 : 10;
      ctx.fillStyle = '#cbd5e1'; ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1;
      ctx.font = '11px system-ui, sans-serif';
      for (let mm = 0; mm <= site.depth; mm += step) {
        const y = (mm / site.depth) * el.height;
        ctx.beginPath(); ctx.moveTo(el.width - 8, y); ctx.lineTo(el.width, y); ctx.stroke();
        if (mm) ctx.fillText(String(mm / 10), el.width - 24, Math.min(el.height - 6, y));
      }
      // orientation marker: the image-left edge of the probe
      ctx.beginPath(); ctx.arc(10, 10, 5, 0, Math.PI * 2); ctx.fillStyle = '#22d3ee'; ctx.fill();
    };

    const data = image.data;
    const draw = (t: number) => {
      for (const p of flowPixels) {
        const comp = dopplerComponent(site, state, p.item);
        let r = p.gray, g = p.gray, b = p.gray + 4;
        if (Math.abs(comp) > 0.05 && !noFlow(site, state, p.item)) {
          const speed = velocity(flowKind(site, p.item), t);
          const level = Math.min(1, Math.abs(comp) / 0.34) * Math.min(1, speed * 1.5 + 0.12) * (1 - p.radial * p.radial * 0.55);
          if (level > 0.08) {
            if (comp > 0) { r = 90 + 165 * level; g = 20 + 110 * level * level; b = 20; }
            else { r = 20; g = 30 + 130 * level * level; b = 100 + 155 * level; }
          }
        }
        data[p.index] = r; data[p.index + 1] = g; data[p.index + 2] = b;
      }
      bctx.putImageData(image, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(buffer, 0, 0, el.width, el.height);
      if (color) {
        ctx.strokeStyle = 'rgba(250,204,21,0.55)'; ctx.lineWidth = 1;
        ctx.strokeRect(el.width * 0.08, el.height * 0.08, el.width * 0.84, el.height * 0.84);
      }
      paintScale();
      if (labels) paintLabels();
    };

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!animate || !color || still) { draw(0.12); return; }
    let raf = 0, last = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 80) return;
      last = now;
      draw(now / 1000);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [site, state, color, labels, animate]);

  return (
    <figure className={className}>
      <div className="relative overflow-hidden rounded-lg bg-black">
        <canvas ref={canvas} className="block w-full" role="img" aria-label={`Simulated ultrasound, ${site.name}, ${state.angle === 90 ? 'long axis' : state.angle === 0 ? 'short axis' : 'oblique'}. Illustration generated by the app, not a patient scan.`} data-testid="sono-image" />
        <span className="pointer-events-none absolute bottom-1 left-1 rounded bg-slate-950/85 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-300">Simulated · not a patient scan</span>
      </div>
      <figcaption className="mt-1 flex justify-between gap-2 text-[11px] text-muted-foreground">
        <span>← {state.angle === 90 ? site.zLow : site.xLeft}</span>
        {caption && <span className="text-center">{caption}</span>}
        <span>{state.angle === 90 ? site.zHigh : site.xRight} →</span>
      </figcaption>
    </figure>
  );
}

/** Pulsed-wave style trace for the sampled vessel. */
export function SpectralTrace({ kind, squeezeAt, occluded, obstructed, label }: { kind: 'artery' | 'peripheral-vein' | 'central-vein'; squeezeAt: number | null; occluded?: boolean; obstructed?: boolean; label: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx) return;
    el.width = 480; el.height = 110;
    const draw = (t: number) => {
      ctx.fillStyle = '#020617'; ctx.fillRect(0, 0, 480, 110);
      ctx.strokeStyle = '#475569'; ctx.beginPath(); ctx.moveTo(0, 94); ctx.lineTo(480, 94); ctx.stroke();
      const window_ = 6;
      for (let x = 0; x < 480; x += 2) {
        const time = t - window_ + (x / 480) * window_;
        const v = velocity(kind, Math.max(0, time), { squeezeAt, occluded, proximalObstruction: obstructed });
        if (v <= 0) continue;
        const h = v * 80;
        for (let y = 0; y < h; y += 3) {
          ctx.fillStyle = `rgba(226,232,240,${0.25 + 0.6 * (y / Math.max(1, h)) * noise(x, y, Math.round(time * 20))})`;
          ctx.fillRect(x, 94 - y, 2, 2);
        }
      }
      ctx.fillStyle = '#facc15'; ctx.font = '11px system-ui, sans-serif';
      ctx.fillText('baseline', 4, 106);
    };
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clock = () => performance.now() / 1000;
    if (still) { draw(squeezeAt === null ? 6 : squeezeAt + 2); return; }
    let raf = 0;
    const loop = () => { raf = requestAnimationFrame(loop); draw(clock()); };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [kind, squeezeAt, occluded, obstructed]);
  return <canvas ref={canvas} className="block w-full rounded-md" role="img" aria-label={label} data-testid="spectral-trace" />;
}

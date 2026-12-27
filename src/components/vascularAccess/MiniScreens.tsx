import { useEffect, useRef, useState } from 'react';
import type { SalineFlash } from '@/data/vascularAccess/tip';

const rand = (a: number, b: number) => {
  const h = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return h - Math.floor(h);
};

function useCanvas(draw: (ctx: CanvasRenderingContext2D, t: number) => void, width: number, height: number, deps: unknown[], stillAt: number) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx) return;
    el.width = width; el.height = height;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { draw(ctx, stillAt); return; }
    const start = performance.now();
    let raf = 0, last = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 66) return;
      last = now;
      draw(ctx, (now - start) / 1000);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, deps);
  return canvas;
}

/** Simulated subcostal four-chamber view with an agitated-saline flush. */
export function BubbleEcho({ flash }: { flash: SalineFlash }) {
  const [run, setRun] = useState(0);
  const delay = flash === 'prompt' ? 0.7 : flash === 'delayed' ? 3.2 : null;
  const canvas = useCanvas((ctx, t) => {
    ctx.fillStyle = '#020617'; ctx.fillRect(0, 0, 320, 220);
    ctx.save();
    ctx.beginPath(); ctx.moveTo(160, 4); ctx.arc(160, 4, 250, Math.PI * 0.24, Math.PI * 0.76); ctx.closePath(); ctx.clip();
    for (let i = 0; i < 900; i++) { ctx.fillStyle = `rgba(148,163,184,${0.12 + rand(i, 3) * 0.2})`; ctx.fillRect(rand(i, 1) * 320, rand(i, 2) * 220, 2, 2); }
    ctx.fillStyle = 'rgba(100,116,139,0.45)'; ctx.fillRect(0, 0, 320, 52); // liver window
    const beat = 1 + 0.06 * Math.sin(t * 7);
    const chamber = (x: number, y: number, rx: number, ry: number) => { ctx.beginPath(); ctx.ellipse(x, y, rx * beat, ry * beat, -0.35, 0, Math.PI * 2); ctx.fillStyle = '#05070d'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#94a3b8'; ctx.stroke(); };
    chamber(112, 102, 40, 28); chamber(188, 118, 42, 25); chamber(118, 160, 30, 24); chamber(188, 171, 34, 25);
    if (delay !== null && t > delay) {
      const age = t - delay;
      const fade = Math.max(0, 1 - (age - 2.5) / 2);
      for (let i = 0; i < 90; i++) {
        const inRv = age > 0.35 && i % 2 === 0;
        const cx = inRv ? 188 : 112, cy = inRv ? 118 : 102;
        const a = rand(i, 4) * 6.28 + t * (1.5 + rand(i, 5) * 2), r = Math.sqrt(rand(i, 6));
        ctx.fillStyle = `rgba(255,255,255,${0.9 * fade})`;
        ctx.fillRect(cx + Math.cos(a) * r * 33, cy + Math.sin(a) * r * 18, 2.4, 2.4);
      }
    }
    ctx.restore();
    ctx.fillStyle = '#e2e8f0'; ctx.font = '11px system-ui, sans-serif';
    ctx.fillText('RA', 72, 104); ctx.fillText('RV', 234, 116); ctx.fillText('LA', 78, 166); ctx.fillText('LV', 228, 176);
    ctx.fillStyle = '#facc15';
    ctx.fillText(`${Math.min(t, 9.9).toFixed(1)} s after flush`, 8, 214);
    ctx.fillText('Simulated', 260, 214);
  }, 320, 220, [flash, run], delay === null ? 4 : delay + 0.8);
  return (
    <div className="space-y-1">
      <canvas ref={canvas} className="block w-full rounded-md" role="img" data-testid="bubble-echo" aria-label={`Simulated four-chamber view: saline swirl ${flash === 'absent' ? 'does not appear' : flash === 'delayed' ? 'appears late' : 'appears promptly'} in the right atrium`} />
      <button type="button" onClick={() => setRun((r) => r + 1)} className="rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:border-primary">Flush agitated saline again</button>
    </div>
  );
}

/** A collection in the soft tissue or above the diaphragm, drawn as an illustrative grey-scale image. */
export function CollectionScreen({ type }: { type: 'fluid' | 'hematoma' | 'effusion' }) {
  const canvas = useCanvas((ctx) => {
    for (let x = 0; x < 320; x += 2) for (let y = 0; y < 200; y += 2) {
      const n = rand(x, y);
      let v = 25 + n * (y < 30 ? 120 : 80);
      if (y < 8) v = 170 + n * 40;
      if (type === 'fluid') {
        const lobule = Math.sin(x / 13 + Math.sin(y / 9) * 1.6) + Math.sin(y / 11 + Math.sin(x / 15) * 1.8);
        // thin dark clefts that widen toward the leak
        if (y > 30 && y < 125) v = Math.abs(lobule) < 0.05 + 0.2 * Math.max(0, 1 - Math.hypot((x - 170) / 110, (y - 75) / 50)) ? 18 + n * 24 : 55 + n * 75;
        if (y > 148 && y < 188) v = Math.hypot((x - 170) / 46, (y - 168) / 18) < 1 ? 6 + n * 10 : v;
      } else if (type === 'hematoma') {
        const rho = Math.hypot((x - 150) / 92, (y - 80) / 44);
        if (rho < 1) v = 20 + n * 40 + (Math.sin(x / 9) * Math.sin(y / 7) > 0.45 ? 55 : 0);
        else if (rho < 1.07) v = 130 + n * 50;
        if (Math.hypot(x - 225, y - 152) < 27) v = 8 + n * 12;
      } else {
        const diaphragm = 150 - (x - 150) * 0.35 - ((x - 190) * (x - 190)) / 900;
        if (y > 34 && y < diaphragm - 4 && x > 60) v = 6 + n * 12;
        if (x > 70 && x < 150 && y > 45 && y < 100 - (x - 70) * 0.3) v = 70 + n * 80;
        if (Math.abs(y - diaphragm) < 4) v = 220;
        if (y > diaphragm + 4) v = 55 + n * 80;
      }
      ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(x, y, 2, 2);
    }
    ctx.fillStyle = '#facc15'; ctx.font = '11px system-ui, sans-serif';
    ctx.fillText(type === 'fluid' ? 'Fluid between fat lobules · vein below' : type === 'hematoma' ? 'Collection beside the vessel' : 'Effusion above the diaphragm', 6, 195);
    ctx.fillText('Simulated', 262, 195);
  }, 320, 200, [type], 0);
  return <canvas ref={canvas} className="block w-full rounded-md" role="img" data-testid="collection-screen" aria-label={`Simulated ultrasound illustration of ${type === 'fluid' ? 'subcutaneous fluid' : type === 'hematoma' ? 'a haematoma' : 'a pleural effusion'}`} />;
}

/** Pleural line with its M-mode trace: sliding (“seashore”) or not (“barcode”). */
export function LungSliding({ sliding }: { sliding: boolean }) {
  const canvas = useCanvas((ctx, t) => {
    ctx.fillStyle = '#020617'; ctx.fillRect(0, 0, 360, 150);
    const shift = sliding ? Math.sin(t * 1.9) * 9 : 0;
    for (let x = 0; x < 170; x += 3) for (let y = 0; y < 150; y += 3) {
      const below = y > 54;
      const n = rand(Math.floor((x - (below ? shift : 0)) / 3), y);
      let v = below ? n * 70 : 30 + n * 60;
      if (y >= 51 && y <= 56) v = 215 + (below ? 0 : n * 30) * (sliding ? rand(Math.floor((x - shift) / 6), 9) : 0.6);
      if (y > 100 && y < 107) v += 60;
      ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(x, y, 3, 3);
    }
    for (let x = 190; x < 360; x += 2) for (let y = 0; y < 150; y += 2) {
      const column = Math.floor((x - 190) / 2);
      const time = sliding ? Math.floor(t * 22) - (85 - column) : 0;
      let v = y < 52 ? (rand(1, Math.floor(y / 6)) * 150 + 20) : sliding ? rand(time, y) * 150 : rand(1, Math.floor(y / 6)) * 130;
      if (y >= 51 && y <= 56) v = 230;
      ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(x, y, 2, 2);
    }
    ctx.strokeStyle = '#22d3ee'; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(85, 0); ctx.lineTo(85, 150); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#facc15'; ctx.font = '11px system-ui, sans-serif';
    ctx.fillText('2D · pleural line', 4, 12); ctx.fillText(sliding ? 'M-mode · seashore' : 'M-mode · barcode', 194, 12); ctx.fillText('Simulated', 300, 144);
  }, 360, 150, [sliding], 1);
  return <canvas ref={canvas} className="block w-full rounded-md" role="img" data-testid="lung-sliding" aria-label={sliding ? 'Simulated lung ultrasound with sliding and a seashore M-mode pattern' : 'Simulated lung ultrasound without sliding and a barcode M-mode pattern'} />;
}

export function LungPanel() {
  const [sliding, setSliding] = useState(true);
  return (
    <div className="space-y-2">
      <div className="flex gap-1.5">
        <button type="button" aria-pressed={sliding} onClick={() => setSliding(true)} className={`rounded-full border px-3 py-1 text-xs font-medium ${sliding ? 'border-primary bg-primary text-primary-foreground' : 'border-border'}`}>Sliding present</button>
        <button type="button" aria-pressed={!sliding} onClick={() => setSliding(false)} className={`rounded-full border px-3 py-1 text-xs font-medium ${!sliding ? 'border-primary bg-primary text-primary-foreground' : 'border-border'}`}>Sliding absent</button>
      </div>
      <LungSliding sliding={sliding} />
      <p className="text-xs text-muted-foreground">Scan both anterior chests before and after a neck or subclavian procedure. Sliding rules out pneumothorax at that spot. Absent sliding is not specific (apnoea, adhesions, mainstem intubation, prior lung disease): look for a lung point and B-lines, and escalate. An unstable patient is treated without waiting.</p>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { renderSonogram, type SonoFrame } from '@/data/ultrasoundLab/sonogram';
import type { ProbePose } from '@/data/ultrasoundLab/types';
import type { PreparedScene } from '@/data/ultrasoundLab/views';

const H = 340, SCALE = 2;

interface Props {
  scene: PreparedScene;
  pose: ProbePose;
  selected: string | null;
  onSelect: (id: string | null) => void;
  labels: boolean;
  screenLeft: string;
  reducedMotion: boolean;
  /** Reports which structure ids are cut by the scan plane right now. */
  onInPlane: (ids: string[]) => void;
}

/** Live grayscale teaching sonogram: near field up, probe marker at screen left, depth ticks in cm. */
export default function SonogramView({ scene, pose, selected, onSelect, labels, screenLeft, reducedMotion, onInPlane }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null), frameRef = useRef<SonoFrame | null>(null), lastPlane = useRef('');
  const animate = scene.lungSliding === true && !reducedMotion;
  const [size, setSize] = useState(0);
  useEffect(() => { const c = canvas.current; if (!c) return; const ro = new ResizeObserver(() => setSize(c.clientWidth * 10000 + c.clientHeight)); ro.observe(c); return () => ro.disconnect(); }, []);

  useEffect(() => {
    const cvs = canvas.current; if (!cvs) return;
    const ctx = cvs.getContext('2d'); if (!ctx) return;
    const off = document.createElement('canvas');
    let raf = 0, last = 0;
    const paint = (time: number) => {
      const f = renderSonogram(scene, pose, H, time); frameRef.current = f;
      const selIdx = scene.structures.findIndex((s) => s.id === selected);
      off.width = f.w; off.height = f.h;
      const img = new ImageData(f.w, f.h), d = img.data;
      for (let k = 0; k < f.gray.length; k++) {
        const g = f.gray[k], o = k * 4, id = f.ids[k];
        if (id === -2) { d[o + 3] = 0; continue; }
        if (id === selIdx && selIdx >= 0) { d[o] = Math.min(255, 70 + g * 0.95); d[o + 1] = Math.min(255, 42 + g * 0.72); d[o + 2] = g * 0.25; }
        else { d[o] = g * 0.96; d[o + 1] = g; d[o + 2] = g * 1.03; }
        d[o + 3] = 255;
      }
      off.getContext('2d')!.putImageData(img, 0, 0);
      const padR = 64, padT = 40, W = f.w * SCALE + padR + 8, HH = f.h * SCALE + padT + 8;
      if (cvs.width !== W || cvs.height !== HH) { cvs.width = W; cvs.height = HH; }
      const disp = Math.max(0.2, Math.min((cvs.clientWidth || W) / W, (cvs.clientHeight || HH) / HH)), fs = (n: number) => Math.round(n / disp);
      ctx.clearRect(0, 0, W, HH); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(off, 8, padT, f.w * SCALE, f.h * SCALE);
      // depth ticks (cm), near field up
      const step = pose.depth > 10 ? 2 : pose.depth > 5 ? 1 : 0.5, x0 = 8 + f.w * SCALE + 6;
      ctx.font = `600 ${fs(11)}px ui-monospace, Menlo, monospace`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      for (let cm = 0; cm <= pose.depth + 1e-6; cm += step / 2) {
        const y = padT + (cm / pose.depth) * f.h * SCALE, major = Math.abs(cm / step - Math.round(cm / step)) < 1e-6;
        ctx.fillStyle = major ? '#e9e3cf' : '#5d7682'; ctx.fillRect(x0, y - 1, major ? 12 : 6, 2);
        if (major && cm > 0) ctx.fillText(String(cm), x0 + 17, y);
      }
      ctx.fillStyle = '#8aa0aa'; ctx.fillText('cm', x0 + 17, padT - 18);
      // probe marker: same teal dot as the 3D probe, at screen left
      ctx.fillStyle = '#10b3a6'; ctx.beginPath(); ctx.arc(20, 19, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e9e3cf'; ctx.font = `600 ${fs(12)}px Inter, Arial, sans-serif`; ctx.fillText(`Marker · ${screenLeft}`, 38, 20);
      // overlay labels at the centroid of each structure's cross-section
      ctx.textAlign = 'center'; ctx.font = `600 ${fs(11.5)}px Inter, Arial, sans-serif`; const lh = fs(16);
      const placed: [number, number][] = [];
      scene.structures.forEach((s, i) => {
        const sel = i === selIdx;
        if (!(sel || (labels && f.pixels[i] > 45 && s.opacity >= 0.3))) return;
        if (!f.pixels[i]) return;
        const x = 8 + f.anchors[i * 2] * SCALE; let y = padT + f.anchors[i * 2 + 1] * SCALE;
        while (placed.some(([px, py]) => Math.abs(px - x) < lh * 6 && Math.abs(py - y) < lh)) y += lh;
        placed.push([x, y]);
        const tw = ctx.measureText(s.name).width + lh * 0.6, tx = Math.max(tw / 2 + 4, Math.min(W - tw / 2 - 4, x));
        ctx.fillStyle = 'rgba(4,10,16,0.72)'; ctx.fillRect(tx - tw / 2, y - lh / 2, tw, lh);
        ctx.fillStyle = sel ? '#f5b335' : '#efe8d2'; ctx.fillText(s.name, tx, y + 0.5);
      });
      const ids = scene.structures.filter((_, i) => f.pixels[i] > 10).map((s) => s.id), sig = ids.join('|');
      if (sig !== lastPlane.current) { lastPlane.current = sig; onInPlane(ids); }
    };
    const loop = (t: number) => { if (t - last > 70) { last = t; paint(t / 1000); } raf = requestAnimationFrame(loop); };
    if (animate) raf = requestAnimationFrame(loop); else paint(0);
    return () => cancelAnimationFrame(raf);
  }, [scene, pose, selected, labels, screenLeft, animate, onInPlane, size]);

  const pick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const cvs = canvas.current, f = frameRef.current; if (!cvs || !f) return;
    const r = cvs.getBoundingClientRect();
    const x = Math.floor((((e.clientX - r.left) / r.width) * cvs.width - 8) / SCALE), y = Math.floor((((e.clientY - r.top) / r.height) * cvs.height - 40) / SCALE);
    if (x < 0 || y < 0 || x >= f.w || y >= f.h) return;
    const id = f.ids[y * f.w + x];
    onSelect(id >= 0 ? scene.structures[id].id : null);
  };

  return (
    <canvas ref={canvas} onClick={pick} role="img" className="h-full w-full cursor-crosshair object-contain"
      aria-label={`Simulated grayscale sonogram, near field at the top, probe marker at screen left (${screenLeft}). Schematic generated from the 3D model — not patient data.`} />
  );
}

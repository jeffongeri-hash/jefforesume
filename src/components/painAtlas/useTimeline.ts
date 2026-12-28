import { useCallback, useEffect, useState } from 'react';

const REDUCED = '(prefers-reduced-motion: reduce)';

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => !!window.matchMedia?.(REDUCED).matches);
  useEffect(() => {
    const media = window.matchMedia?.(REDUCED);
    if (!media?.addEventListener) return;
    const update = () => setReduced(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return reduced;
}

export const phaseAt = (starts: number[], t: number) => starts.reduce((found, start, i) => (t >= start - 1e-6 ? i : found), 0);

/**
 * Shared playback for the pain atlases. `starts` are phase start points on a 0–1 timeline.
 * Never autoplays; with reduced motion, Play advances one whole phase at a time.
 */
export function useTimeline(seconds: number, starts: number[]) {
  const reduced = usePrefersReducedMotion();
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const key = starts.join(',');

  useEffect(() => {
    if (!playing) return;
    if (reduced) {
      const id = window.setInterval(() => {
        setT((current) => {
          const next = key.split(',').map(Number).find((s) => s > current + 1e-6);
          if (next === undefined) { setPlaying(false); return 1; }
          return next;
        });
      }, 2200 / speed);
      return () => window.clearInterval(id);
    }
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const step = ((now - last) / 1000) * (speed / seconds);
      last = now;
      setT((current) => {
        const next = Math.min(1, current + step);
        if (next >= 1) setPlaying(false);
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed, seconds, reduced, key]);

  const phase = phaseAt(starts, t);
  const go = useCallback((index: number) => {
    setPlaying(false);
    setT(starts[Math.max(0, Math.min(starts.length - 1, index))]);
  }, [starts]);
  const toggle = () => {
    if (!playing && t >= 1) setT(0);
    setPlaying(!playing);
  };
  const restart = () => { setPlaying(false); setT(0); };
  const scrub = (value: number) => { setPlaying(false); setT(value); };

  return { t, phase, playing, speed, setSpeed, toggle, restart, scrub, go, reduced, clock: t * seconds, next: () => go(phase + 1), prev: () => go(phase - 1) };
}

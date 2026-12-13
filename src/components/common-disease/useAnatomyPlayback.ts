import { useEffect, useRef, useState } from 'react';

export function advanceAnatomyTime(time: number, dt: number, speed: number, duration: number) {
  const safeDt = Math.max(0, Math.min(dt, 0.08));
  const next = time + safeDt * speed / duration;
  return next >= 1 ? { time: 0, playing: false } : { time: Math.max(0, next), playing: true };
}

export function useAnatomyPlayback(duration = 1) {
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [reduced, setReduced] = useState(false);
  const timeRef = useRef(0);
  timeRef.current = time;

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => { setReduced(query.matches); if (query.matches) setPlaying(false); };
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!playing || reduced) return;
    let frame = 0;
    let previous = performance.now();
    const run = (now: number) => {
      const dt = (now - previous) / 1000;
      previous = now;
      const next = advanceAnatomyTime(timeRef.current, dt, speed, duration);
      setTime(next.time);
      if (!next.playing) { setPlaying(false); return; }
      frame = requestAnimationFrame(run);
    };
    frame = requestAnimationFrame(run);
    return () => cancelAnimationFrame(frame);
  }, [playing, reduced, speed, duration]);

  const seek = (next: number) => { setPlaying(false); setTime(Math.max(0, Math.min(0.999999, next))); };
  const reset = () => seek(0);
  const toggle = () => { if (time >= 0.999) setTime(0); setPlaying(value => !value); };
  return { time, playing, speed, reduced, setSpeed, setReduced, seek, reset, toggle };
}

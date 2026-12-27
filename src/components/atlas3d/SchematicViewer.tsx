import { useEffect, useRef, useState, type ReactNode } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import type { Vec3 } from '@/lib/atlas3d/geometry';
import ViewerChrome, { type ViewName } from './ViewerChrome';
import type { Label } from './AtlasViewer';

export type SchematicScene<P> = {
  group: THREE.Group;
  labels: (params: P) => Label[];
  /** Called every rendered frame with the scene clock (seconds) and the latest parameters. */
  update?: (time: number, params: P) => void;
  camera: { position: Vec3; target: Vec3 };
};

/** Orbitable code-native teaching scene (schematic cutaways, not scans). */
export default function SchematicViewer<P>({ label, sceneKey, build, params, playing, rate = 1, fallback, heightClass, overlay, onPick }: {
  label: string; sceneKey: string; build: () => SchematicScene<P>; params: P; playing: boolean; rate?: number; fallback: ReactNode; heightClass?: string; overlay?: ReactNode; onPick?: (id: string) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const compass = useRef<SVGSVGElement>(null);
  const latest = useRef({ params, playing, rate, build, onPick });
  latest.current = { params, playing, rate, build, onPick };
  const engine = useRef<{ dirty: boolean; frame: (view?: ViewName) => void } | null>(null);
  const [failed, setFailed] = useState(false);
  const [labels, setLabels] = useState<Label[]>([]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setFailed(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    const canvas = renderer.domElement;
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block';
    canvas.tabIndex = 0;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', `${label}. Drag to rotate, pinch or scroll to zoom.`);
    el.prepend(canvas);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.01, 100);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x3c3438, 0.66));
    const key = new THREE.DirectionalLight(0xffffff, 0.45);
    key.position.set(1, 1.5, 1.2);
    camera.add(key);
    scene.add(camera);
    const controls = new OrbitControls(camera, canvas);
    controls.screenSpacePanning = true;
    const content = latest.current.build();
    scene.add(content.group);

    let clock = 0, raf = 0, previous = performance.now();
    const state = {
      dirty: true,
      frame: (view?: ViewName) => {
        const target = new THREE.Vector3(...content.camera.target);
        const home = new THREE.Vector3(...content.camera.position);
        const distance = home.distanceTo(target) * Math.max(1, 1.25 / Math.max(0.5, camera.aspect));
        const direction = view ? new THREE.Vector3(...({ front: [0, 0, 1], back: [0, 0, -1], left: [1, 0, 0], right: [-1, 0, 0], top: [0, 1, 0.001], bottom: [0, -1, 0.001], oblique: [0.5, 0.4, 0.75] } as Record<ViewName, Vec3>)[view]).normalize() : home.clone().sub(target).normalize();
        controls.target.copy(target);
        camera.position.copy(target).addScaledVector(direction, distance);
        controls.update();
        state.dirty = true;
      },
    };
    engine.current = state;
    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      state.frame();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    resize();
    controls.addEventListener('change', () => { state.dirty = true; });

    const ray = new THREE.Raycaster();
    let down: { x: number; y: number } | null = null;
    const onDown = (e: PointerEvent) => { down = { x: e.clientX, y: e.clientY }; };
    const onUp = (e: PointerEvent) => {
      if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 7 && latest.current.onPick) {
        const rect = canvas.getBoundingClientRect();
        ray.setFromCamera(new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1), camera);
        const hit = ray.intersectObjects(content.group.children, true).find((h) => h.object.userData.pickId);
        if (hit) latest.current.onPick(hit.object.userData.pickId);
      }
      down = null;
    };
    const onKey = (e: KeyboardEvent) => {
      const offset = camera.position.clone().sub(controls.target);
      const s = new THREE.Spherical().setFromVector3(offset);
      if (e.key === 'ArrowLeft') s.theta -= 0.14;
      else if (e.key === 'ArrowRight') s.theta += 0.14;
      else if (e.key === 'ArrowUp') s.phi = Math.max(0.05, s.phi - 0.14);
      else if (e.key === 'ArrowDown') s.phi = Math.min(Math.PI - 0.05, s.phi + 0.14);
      else if (e.key === '+' || e.key === '=') s.radius *= 0.85;
      else if (e.key === '-') s.radius *= 1.18;
      else if (e.key === '0') { state.frame(); e.preventDefault(); return; }
      else return;
      e.preventDefault();
      camera.position.copy(controls.target).add(offset.setFromSpherical(s));
      controls.update();
      state.dirty = true;
    };
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('keydown', onKey);
    const onLost = (e: Event) => { e.preventDefault(); setFailed(true); };
    canvas.addEventListener('webglcontextlost', onLost);

    const projected = new THREE.Vector3();
    let paramsSeen: unknown;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - previous) / 1000);
      previous = now;
      controls.update();
      if (latest.current.playing) { clock += dt * latest.current.rate; state.dirty = true; }
      if (paramsSeen !== latest.current.params) { paramsSeen = latest.current.params; setLabels(content.labels(latest.current.params)); state.dirty = true; }
      if (!state.dirty) return;
      state.dirty = false;
      content.update?.(clock, latest.current.params);
      renderer.render(scene, camera);
      const w = el.clientWidth, h = el.clientHeight;
      // place warnings and key labels first, then drop any label that would cover one already placed
      const placed: { left: number; right: number; y: number }[] = [];
      const rank = (n: HTMLElement) => (n.className.includes('bg-rose') ? 0 : n.className.includes('bg-amber') ? 1 : 2);
      for (const node of (Array.from(layer.current?.children ?? []) as HTMLElement[]).sort((m, n) => rank(m) - rank(n))) {
        projected.set(Number(node.dataset.x), Number(node.dataset.y), Number(node.dataset.z)).project(camera);
        const x = (projected.x + 1) / 2 * w, y = (1 - projected.y) / 2 * h;
        const inside = projected.z < 1 && x > 2 && x < w - 2 && y > 2 && y < h - 2;
        node.style.display = inside ? '' : 'none';
        if (!inside) continue;
        // keep the whole label inside the viewport on narrow screens
        const width = node.offsetWidth, left = Math.max(4, Math.min(x > w * 0.55 ? x - width - 6 : x + 6, w - width - 4));
        if (placed.some((q) => left < q.right && left + width > q.left && Math.abs(q.y - y) < 18)) { node.style.display = 'none'; continue; }
        placed.push({ left, right: left + width, y });
        node.style.transform = `translate(${Math.round(left)}px, ${Math.round(y)}px) translate(0, -50%)`;
      }
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      controls.dispose();
      content.group.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        const material = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(material)) material.forEach((x) => x.dispose()); else material?.dispose();
      });
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('keydown', onKey);
      canvas.removeEventListener('webglcontextlost', onLost);
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
      engine.current = null;
    };
  }, [sceneKey, label]);

  // labels are set from the frame loop; positions update on the next frame
  useEffect(() => { if (engine.current) engine.current.dirty = true; }, [labels]);

  return (
    <ViewerChrome compass={compass} showCompass={false} showControls={!failed} onView={(v) => engine.current?.frame(v)} onReset={() => engine.current?.frame()} heightClass={heightClass} overlay={overlay}>
      {failed ? (
        <div className="absolute inset-0 overflow-auto p-3 text-slate-200" data-testid="atlas-fallback">
          <p className="mb-2 rounded-md border border-amber-400/40 bg-amber-400/10 p-2 text-xs">3D graphics are not available here. Text description shown instead.</p>
          {fallback}
        </div>
      ) : (
        <div ref={host} className="absolute inset-0" data-testid="schematic-viewer">
          <div ref={layer} className="pointer-events-none absolute inset-0 overflow-hidden">
            {labels.map((l) => (
              <span key={l.id} data-x={l.position[0]} data-y={l.position[1]} data-z={l.position[2]} style={{ display: 'none' }}
                className={`absolute left-0 top-0 whitespace-nowrap rounded px-1.5 py-0.5 text-[11px] leading-tight shadow ${l.tone === 'strong' ? 'bg-amber-300 font-semibold text-slate-950' : l.tone === 'warn' ? 'bg-rose-500 font-semibold text-white' : 'bg-slate-950/80 text-slate-100'}`}>
                {l.text}
              </span>
            ))}
          </div>
        </div>
      )}
    </ViewerChrome>
  );
}

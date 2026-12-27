import { useEffect, useRef, useState, type ReactNode } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { loadBody, loadSystem, type AtlasSystem, type BodySurface } from '@/lib/atlas3d/loader';
import { cumulative, pointAt, type Vec3 } from '@/lib/atlas3d/geometry';
import ViewerChrome, { type ViewName } from './ViewerChrome';

export type MeshStyle = { color: string; opacity?: number; glow?: boolean } | null;
export type Tube = { id: string; points: Vec3[]; radius: number; color: string; opacity?: number; dashed?: boolean; pickId?: string; glow?: boolean };
export type Blob = { id: string; center: Vec3; radius: Vec3; color: string; opacity: number; shape?: 'ellipsoid' | 'lung-l' | 'lung-r' | 'kidney-l' | 'kidney-r'; pickId?: string };
export type Marker = { id: string; position: Vec3; radius: number; color: string; pickId?: string; ring?: boolean };
export type Label = { id: string; position: Vec3; text: string; tone?: 'default' | 'strong' | 'warn' };
export type Flow = {
  id: string;
  points: Vec3[];
  color: string | ((u: number) => string);
  /** metres per second; negative runs backwards */
  speed: number;
  spacing?: number;
  size?: number;
  /** back-and-forth motion (venous reflux) */
  oscillate?: boolean;
};
export type Focus = { key: string; box: [Vec3, Vec3]; view: ViewName };

export type AtlasViewerProps = {
  label: string;
  systems: AtlasSystem[];
  /** Appearance of a reference mesh; null hides it. */
  meshStyle: (name: string, system: AtlasSystem) => MeshStyle;
  pickMesh: (name: string) => string | null;
  /** Change this whenever meshStyle would return something different. */
  styleKey: string;
  tubes?: Tube[];
  blobs?: Blob[];
  markers?: Marker[];
  labels?: Label[];
  flows?: Flow[];
  playing?: boolean;
  playbackRate?: number;
  /** When set, particle motion follows this time (seconds) instead of the viewer clock, so scrubbing is deterministic. */
  clock?: number;
  /** A single tracked bolus (guided tours). */
  cursor?: { position: Vec3; color: string } | null;
  body?: {
    key: string; opacity: number;
    color: (code: Uint8Array, offset: number, position: Float32Array, vertex: number) => [number, number, number];
    /** When given, a contour is drawn wherever this value changes across the skin (deficit boundaries). */
    region?: (code: Uint8Array, offset: number, position: Float32Array, vertex: number) => number;
  } | null;
  /** Per-vertex colouring of selected reference meshes (territory and perfusion maps). */
  paint?: { key: string; test: (name: string) => boolean; color: (name: string, x: number, y: number, z: number) => [number, number, number] | null } | null;
  focus: Focus;
  /** When set, the camera is driven by the caller (guided tours). */
  camera?: { position: Vec3; target: Vec3 } | null;
  onPick?: (id: string) => void;
  fallback?: ReactNode;
  overlay?: ReactNode;
  heightClass?: string;
};

type MeshItem = { mesh: THREE.Mesh; name: string; system: AtlasSystem; material: THREE.MeshStandardMaterial; shared: THREE.BufferGeometry; own?: THREE.BufferGeometry };

/** Paints a viewer-private copy of a mesh; the cached reference geometry is never modified. */
function paintItem(item: MeshItem, paint: NonNullable<AtlasViewerProps['paint']> | null | undefined, fallback: string) {
  const wanted = !!paint && paint.test(item.name);
  if (item.material.vertexColors !== wanted) { item.material.vertexColors = wanted; item.material.needsUpdate = true; }
  if (!wanted) { item.mesh.geometry = item.shared; return; }
  if (!item.own) {
    item.own = item.shared.clone();
    item.own.setAttribute('color', new THREE.BufferAttribute(new Float32Array(item.own.attributes.position.count * 3), 3));
  }
  const position = item.own.attributes.position as THREE.BufferAttribute, colors = item.own.attributes.color as THREE.BufferAttribute;
  const base = new THREE.Color(fallback), point = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    point.fromBufferAttribute(position, i).applyMatrix4(item.mesh.matrix);
    const rgb = paint!.color(item.name, point.x, point.y, point.z);
    if (rgb) colors.setXYZ(i, rgb[0] / 255, rgb[1] / 255, rgb[2] / 255);
    else colors.setXYZ(i, base.r, base.g, base.b);
  }
  colors.needsUpdate = true;
  item.material.color.set('#ffffff');
  item.mesh.geometry = item.own;
}

const VIEW_DIRECTION: Record<ViewName, Vec3> = {
  front: [0, 0, 1], back: [0, 0, -1], left: [1, 0, 0], right: [-1, 0, 0], top: [0, 1, 0.001], bottom: [0, -1, 0.001], oblique: [0.55, 0.18, 0.82],
};

const webglAvailable = () => {
  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
};

function blobGeometry(blob: Blob) {
  const geometry = new THREE.SphereGeometry(1, 40, 28);
  const p = geometry.attributes.position as THREE.BufferAttribute;
  const shape = blob.shape ?? 'ellipsoid';
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (shape.startsWith('lung')) {
      const medial = shape === 'lung-l' ? -1 : 1;
      const taper = y > 0 ? 1 - 0.55 * y * y : 1;
      x *= taper; z *= taper;
      if (x * medial > 0.25) x = medial * (0.25 + (x * medial - 0.25) * 0.3); // flat mediastinal surface
      if (y < -0.55) y = -0.55 + (y + 0.55) * 0.25 + 0.28 * (1 - Math.min(1, x * x + z * z)); // diaphragmatic concavity
      if (shape === 'lung-l' && y < -0.05 && x < 0.1 && z > 0) z *= 0.55; // cardiac notch
    } else if (shape.startsWith('kidney')) {
      const hilum = shape === 'kidney-l' ? -1 : 1;
      if (x * hilum > 0) x -= hilum * 0.55 * Math.exp(-y * y * 9) * x * hilum;
    }
    p.setXYZ(i, x * blob.radius[0], y * blob.radius[1], z * blob.radius[2]);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function tubeGeometries(tube: Tube) {
  const points = tube.points.map((p) => new THREE.Vector3(...p));
  const make = (list: THREE.Vector3[]) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(list), Math.max(4, list.length * 2), tube.radius, 8, false);
  if (!tube.dashed) return [make(points)];
  const out: THREE.TubeGeometry[] = [];
  const lengths = cumulative(tube.points);
  const total = lengths[lengths.length - 1];
  const dash = 0.011, gap = 0.005;
  for (let s = 0; s < total; s += dash + gap) {
    const part = [0, 0.33, 0.66, 1].map((f) => new THREE.Vector3(...pointAt(tube.points, lengths, Math.min(total, s + f * dash))));
    if (part[0].distanceTo(part[3]) > 0.001) out.push(make(part));
  }
  return out;
}

export default function AtlasViewer(props: AtlasViewerProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const labelLayer = useRef<HTMLDivElement>(null);
  const compass = useRef<SVGSVGElement>(null);
  const latest = useRef(props);
  latest.current = props;
  const engine = useRef<any>(null);
  const [failed, setFailed] = useState<'none' | 'webgl' | 'context'>('none');
  const [progress, setProgress] = useState<Partial<Record<AtlasSystem, number>>>({});
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [ready, setReady] = useState<string>('');

  useEffect(() => {
    const host = wrap.current;
    if (!host) return;
    if (!webglAvailable()) { setFailed('webgl'); return; }
    const small = window.matchMedia('(max-width: 768px)').matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: !small, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    } catch {
      setFailed('webgl');
      return;
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 2));
    const canvas = renderer.domElement;
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block';
    canvas.tabIndex = 0;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', `${latest.current.label}. Drag to rotate, pinch or scroll to zoom. Arrow keys rotate, plus and minus zoom, zero resets.`);
    host.prepend(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.01, 60);
    scene.add(new THREE.HemisphereLight(0xf4f7ff, 0x40383a, 0.74));
    const key = new THREE.DirectionalLight(0xffffff, 0.55);
    key.position.set(0.8, 1.2, 1);
    camera.add(key);
    const rim = new THREE.DirectionalLight(0xbcd4ff, 0.3);
    rim.position.set(-1.4, 0.4, -0.8);
    camera.add(rim);
    scene.add(camera);
    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = !reduced;
    controls.dampingFactor = 0.14;
    controls.screenSpacePanning = true;
    controls.minDistance = 0.08;
    controls.maxDistance = 8;

    const meshGroup = new THREE.Group(), extraGroup = new THREE.Group(), flowGroup = new THREE.Group(), bodyGroup = new THREE.Group();
    scene.add(meshGroup, extraGroup, flowGroup, bodyGroup);
    const state = {
      renderer, scene, camera, controls, meshGroup, extraGroup, flowGroup, bodyGroup,
      items: [] as MeshItem[], extraPickables: [] as THREE.Object3D[], flows: [] as { flow: Flow; mesh: THREE.InstancedMesh; lengths: number[]; count: number }[],
      dirty: true, clock: 0, loaded: new Set<AtlasSystem>(), body: null as BodySurface | null, bodyMesh: null as THREE.Mesh | null, contour: null as THREE.LineSegments | null, cancelled: false,
    };
    engine.current = state;

    const resize = () => {
      const w = host.clientWidth, h = host.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      state.dirty = true;
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();
    controls.addEventListener('change', () => { state.dirty = true; });

    // ── picking (tap without drag) ──
    const ray = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let down: { x: number; y: number; t: number } | null = null;
    const pickAt = (cx: number, cy: number) => {
      const rect = canvas.getBoundingClientRect();
      pointer.set(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1);
      ray.setFromCamera(pointer, camera);
      const candidates = [...state.extraPickables, ...state.items.filter((i) => i.mesh.visible && i.material.opacity > 0.3).map((i) => i.mesh)];
      for (const hit of ray.intersectObjects(candidates, false)) {
        const id = hit.object.userData.pickId ?? (hit.object.userData.meshName ? latest.current.pickMesh(hit.object.userData.meshName) : null);
        if (id) return id as string;
      }
      return null;
    };
    const onDown = (e: PointerEvent) => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; };
    const onUp = (e: PointerEvent) => {
      if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 7 && performance.now() - down.t < 600) {
        const id = pickAt(e.clientX, e.clientY);
        if (id) latest.current.onPick?.(id);
      }
      down = null;
    };
    const orbit = (dTheta: number, dPhi: number, zoom = 1) => {
      const offset = camera.position.clone().sub(controls.target);
      const s = new THREE.Spherical().setFromVector3(offset);
      s.theta += dTheta;
      s.phi = THREE.MathUtils.clamp(s.phi + dPhi, 0.05, Math.PI - 0.05);
      s.radius = THREE.MathUtils.clamp(s.radius * zoom, controls.minDistance, controls.maxDistance);
      camera.position.copy(controls.target).add(offset.setFromSpherical(s));
      camera.lookAt(controls.target);
      controls.update();
      state.dirty = true;
    };
    const onKey = (e: KeyboardEvent) => {
      const step = 0.14;
      if (e.key === 'ArrowLeft') orbit(-step, 0);
      else if (e.key === 'ArrowRight') orbit(step, 0);
      else if (e.key === 'ArrowUp') orbit(0, -step);
      else if (e.key === 'ArrowDown') orbit(0, step);
      else if (e.key === '+' || e.key === '=') orbit(0, 0, 0.85);
      else if (e.key === '-') orbit(0, 0, 1.18);
      else if (e.key === '0') engine.current?.frame?.();
      else return;
      e.preventDefault();
    };
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('keydown', onKey);
    const onLost = (e: Event) => { e.preventDefault(); setFailed('context'); };
    canvas.addEventListener('webglcontextlost', onLost);

    // ── render loop ──
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    const projected = new THREE.Vector3();
    let raf = 0;
    let previous = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - previous) / 1000);
      previous = now;
      if (!latest.current.camera) controls.update();
      const playing = !!latest.current.playing && state.flows.length > 0;
      if (playing) { state.clock += dt * (latest.current.playbackRate ?? 1); state.dirty = true; }
      if (latest.current.clock !== undefined) state.clock = latest.current.clock;
      if (!state.dirty) return;
      state.dirty = false;
      for (const item of state.flows) {
        const { flow, mesh, lengths, count } = item;
        const total = lengths[lengths.length - 1];
        const spacing = total / count;
        const travel = flow.oscillate ? Math.sin(state.clock * 2.4) * spacing * 1.6 - state.clock * flow.speed * 0.12 : state.clock * flow.speed;
        for (let i = 0; i < count; i++) {
          const s = (((i * spacing + travel) % total) + total) % total;
          dummy.position.set(...pointAt(flow.points, lengths, s));
          dummy.updateMatrix();
          mesh.setMatrixAt(i, dummy.matrix);
          if (typeof flow.color === 'function') mesh.setColorAt(i, color.set(flow.color(s / total)));
        }
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      }
      renderer.render(scene, camera);

      // labels
      const layer = labelLayer.current;
      if (layer) {
        const w = host.clientWidth, h = host.clientHeight;
        const placed: { x: number; y: number }[] = [];
        for (const el of Array.from(layer.children) as HTMLElement[]) {
          projected.set(Number(el.dataset.x), Number(el.dataset.y), Number(el.dataset.z)).project(camera);
          const x = (projected.x + 1) / 2 * w, y = (1 - projected.y) / 2 * h;
          const visible = projected.z < 1 && x > 4 && x < w - 4 && y > 4 && y < h - 4 && !placed.some((q) => Math.abs(q.x - x) < 84 && Math.abs(q.y - y) < 18);
          el.style.display = visible ? '' : 'none';
          if (visible) {
            placed.push({ x, y });
            // labels point away from the midline so a left-sided structure never reads as right-sided
            const flip = x < w * 0.5 ? x > 160 : x > w - 160;
            // keep the whole label inside the viewport on narrow screens
            const width = el.offsetWidth, left = Math.max(4, Math.min(flip ? x - width - 8 : x + 8, w - width - 4));
            el.style.transform = `translate(${Math.round(left)}px, ${Math.round(y)}px) translate(0, -50%)`;
          }
        }
      }
      // orientation compass: screen direction of each patient axis
      const svg = compass.current;
      if (svg) {
        const inverse = camera.quaternion.clone().invert();
        for (const group of Array.from(svg.querySelectorAll('g[data-axis]'))) {
          const [ax, ay, az] = (group.getAttribute('data-axis') as string).split(',').map(Number);
          const v = new THREE.Vector3(ax, ay, az).applyQuaternion(inverse);
          const x = 36 + v.x * 25, y = 36 - v.y * 25;
          group.querySelector('line')!.setAttribute('x2', String(x));
          group.querySelector('line')!.setAttribute('y2', String(y));
          group.querySelector('text')!.setAttribute('x', String(36 + v.x * 31));
          group.querySelector('text')!.setAttribute('y', String(36 - v.y * 31 + 3));
          (group as SVGGElement).style.opacity = v.z < -0.5 ? '0.3' : '1';
        }
      }
    };
    raf = requestAnimationFrame(loop);

    return () => {
      state.cancelled = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      controls.dispose();
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('keydown', onKey);
      canvas.removeEventListener('webglcontextlost', onLost);
      state.items.forEach((i) => { i.material.dispose(); i.own?.dispose(); }); // shared geometry stays cached
      for (const group of [extraGroup, flowGroup, bodyGroup]) group.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); }
      });
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
      engine.current = null;
    };
  }, [attempt]);

  // ── load reference systems on demand ──
  const systemsKey = props.systems.join(',');
  useEffect(() => {
    const state = engine.current;
    if (!state) return;
    setLoadError(false);
    for (const system of latest.current.systems) {
      if (state.loaded.has(system)) continue;
      state.loaded.add(system);
      // downloading is 90%; only a decoded and styled system counts as 100%
      loadSystem(system, (f) => setProgress((p) => (p[system] === 1 ? p : { ...p, [system]: Math.min(f, 1) * 0.9 })))
        .then((meshes) => {
          if (state.cancelled) return;
          for (const source of meshes) {
            const material = new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0, side: THREE.DoubleSide });
            const mesh = new THREE.Mesh(source.geometry, material);
            mesh.matrixAutoUpdate = false;
            mesh.matrix.copy(source.matrix);
            mesh.matrixWorldNeedsUpdate = true;
            mesh.userData.meshName = source.name;
            state.items.push({ mesh, name: source.name, system, material, shared: source.geometry });
            state.meshGroup.add(mesh);
          }
          state.applyStyles();
          setProgress((p) => ({ ...p, [system]: 1 }));
        })
        .catch(() => {
          state.loaded.delete(system);
          if (!state.cancelled) setLoadError(true);
        });
    }
  }, [systemsKey, attempt]);

  // ── mesh styles ──
  useEffect(() => {
    const state = engine.current;
    if (!state) return;
    state.applyStyles = () => {
      const style = latest.current.meshStyle;
      for (const item of state.items as MeshItem[]) {
        const next = latest.current.systems.includes(item.system) ? style(item.name, item.system) : null;
        item.mesh.visible = !!next;
        if (!next) continue;
        const opacity = next.opacity ?? 1;
        item.material.color.set(next.color);
        item.material.emissive.set(next.glow ? next.color : '#000000');
        item.material.emissiveIntensity = next.glow ? 0.55 : 0;
        const transparent = opacity < 0.999;
        if (item.material.transparent !== transparent) item.material.needsUpdate = true;
        item.material.transparent = transparent;
        item.material.opacity = opacity;
        item.material.depthWrite = !transparent;
        paintItem(item, latest.current.paint, next.color);
        item.mesh.renderOrder = transparent ? 2 : 0;
      }
      state.dirty = true;
    };
    state.applyStyles();
  }, [props.styleKey, props.paint?.key, systemsKey, attempt]);

  // ── schematic tubes, organ outlines and markers ──
  useEffect(() => {
    const state = engine.current;
    if (!state) return;
    const group: THREE.Group = state.extraGroup;
    group.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); }
    });
    group.clear();
    state.extraPickables = [];
    const addMesh = (geometry: THREE.BufferGeometry, color: string, opacity: number, pickId?: string, glow?: boolean) => {
      const transparent = opacity < 0.999;
      const material = new THREE.MeshStandardMaterial({ color, roughness: 0.55, transparent, opacity, depthWrite: !transparent, side: THREE.DoubleSide, emissive: glow ? color : '#000000', emissiveIntensity: glow ? 0.55 : 0 });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.renderOrder = transparent ? 3 : 0;
      group.add(mesh);
      if (pickId) { mesh.userData.pickId = pickId; state.extraPickables.push(mesh); }
      return mesh;
    };
    for (const tube of props.tubes ?? []) if (tube.points.length > 1) for (const g of tubeGeometries(tube)) addMesh(g, tube.color, tube.opacity ?? 1, tube.pickId, tube.glow);
    for (const blob of props.blobs ?? []) addMesh(blobGeometry(blob), blob.color, blob.opacity, blob.pickId).position.set(...blob.center);
    for (const marker of props.markers ?? []) {
      const geometry = marker.ring ? new THREE.TorusGeometry(marker.radius, marker.radius * 0.22, 10, 32) : new THREE.SphereGeometry(marker.radius, 18, 14);
      addMesh(geometry, marker.color, 0.95, marker.pickId, true).position.set(...marker.position);
    }
    state.dirty = true;
  }, [props.tubes, props.blobs, props.markers, attempt]);

  // ── flowing particles (blood cells or impulses) ──
  useEffect(() => {
    const state = engine.current;
    if (!state) return;
    for (const f of state.flows) { f.mesh.geometry.dispose(); (f.mesh.material as THREE.Material).dispose(); }
    state.flowGroup.clear();
    state.flows = (props.flows ?? []).filter((f) => f.points.length > 1).map((flow) => {
      const lengths = cumulative(flow.points);
      const count = Math.max(2, Math.min(90, Math.round(lengths[lengths.length - 1] / (flow.spacing ?? 0.035))));
      const size = flow.size ?? 0.0055;
      const geometry = new THREE.SphereGeometry(size, 10, 8);
      const material = new THREE.MeshBasicMaterial({ color: typeof flow.color === 'string' ? flow.color : '#ffffff', depthTest: false, transparent: true, opacity: 0.95 });
      const mesh = new THREE.InstancedMesh(geometry, material, count);
      mesh.frustumCulled = false;
      mesh.renderOrder = 6;
      state.flowGroup.add(mesh);
      return { flow, mesh, lengths, count };
    });
    state.dirty = true;
  }, [props.flows, attempt]);

  useEffect(() => { if (engine.current) engine.current.dirty = true; }, [props.playing, props.labels, props.clock]);

  useEffect(() => {
    const state = engine.current;
    if (!state) return;
    if (!state.cursorMesh) {
      state.cursorMesh = new THREE.Mesh(new THREE.SphereGeometry(0.0062, 20, 16), new THREE.MeshBasicMaterial({ depthTest: false, transparent: true }));
      state.cursorMesh.renderOrder = 8;
      state.bodyGroup.add(state.cursorMesh);
    }
    state.cursorMesh.visible = !!props.cursor;
    if (props.cursor) {
      state.cursorMesh.position.set(...props.cursor.position);
      (state.cursorMesh.material as THREE.MeshBasicMaterial).color.set(props.cursor.color);
    }
    state.dirty = true;
  }, [props.cursor, attempt]);

  // ── translucent body envelope ──
  const bodyKey = props.body ? `${props.body.key}|${props.body.opacity}` : '';
  useEffect(() => {
    const state = engine.current;
    if (!state) return;
    if (!bodyKey) {
      if (state.bodyMesh) state.bodyMesh.visible = false;
      if (state.contour) state.contour.visible = false;
      state.dirty = true;
      return;
    }
    let stale = false;
    loadBody().then((surface) => {
      const spec = latest.current.body;
      if (stale || state.cancelled || !spec) return;
      if (!state.bodyMesh) {
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(surface.positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(surface.positions.length), 3));
        geometry.setIndex(new THREE.BufferAttribute(surface.index, 1));
        geometry.computeVertexNormals();
        state.bodyMesh = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, depthWrite: false, roughness: 0.85, side: THREE.FrontSide }));
        state.bodyMesh.renderOrder = 5;
        state.bodyGroup.add(state.bodyMesh);
      }
      const colors = state.bodyMesh.geometry.attributes.color as THREE.BufferAttribute;
      const c = new THREE.Color();
      for (let i = 0; i < colors.count; i++) {
        const [r, g, b] = spec.color(surface.codes, i * 4, surface.positions, i);
        c.setRGB(r / 255, g / 255, b / 255);
        colors.setXYZ(i, c.r, c.g, c.b);
      }
      colors.needsUpdate = true;
      (state.bodyMesh.material as THREE.MeshStandardMaterial).opacity = spec.opacity;
      if (state.contour) { state.contour.geometry.dispose(); (state.contour.material as THREE.Material).dispose(); state.bodyGroup.remove(state.contour); state.contour = null; }
      if (spec.region) {
        const region = new Int16Array(colors.count);
        for (let i = 0; i < colors.count; i++) region[i] = spec.region(surface.codes, i * 4, surface.positions, i);
        const points: number[] = [], p = surface.positions;
        for (let t = 0; t < surface.index.length; t += 3) {
          const tri = [surface.index[t], surface.index[t + 1], surface.index[t + 2]];
          const mids: number[][] = [];
          for (let e = 0; e < 3; e++) {
            const a = tri[e], b = tri[(e + 1) % 3];
            if (region[a] !== region[b]) mids.push([0, 1, 2].map((k) => (p[a * 3 + k] + p[b * 3 + k]) / 2));
          }
          if (mids.length >= 2) points.push(...mids[0], ...mids[1]);
        }
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(points), 3));
        state.contour = new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85 }));
        state.contour.renderOrder = 7;
        state.bodyGroup.add(state.contour);
      }
      state.bodyMesh.visible = true;
      state.dirty = true;
    }).catch(() => { if (!stale) setLoadError(true); });
    return () => { stale = true; };
  }, [bodyKey, attempt]);

  // ── camera framing ──
  const focusKey = props.focus.key;
  useEffect(() => {
    const state = engine.current;
    if (!state) return;
    state.frame = (view: ViewName = latest.current.focus.view) => {
      const { box } = latest.current.focus;
      const camera: THREE.PerspectiveCamera = state.camera;
      const lo = new THREE.Vector3(...box[0]), hi = new THREE.Vector3(...box[1]);
      const center = lo.clone().add(hi).multiplyScalar(0.5);
      const size = hi.clone().sub(lo);
      const direction = new THREE.Vector3(...VIEW_DIRECTION[view]).normalize();
      const width = view === 'left' || view === 'right' ? size.z : size.x;
      const height = view === 'top' ? size.z : size.y;
      const tan = Math.tan((camera.fov * Math.PI) / 360);
      const distance = Math.max(height / 2 / tan, width / 2 / (tan * camera.aspect)) * 1.08 + size.z / 2;
      state.controls.target.copy(center);
      camera.position.copy(center).addScaledVector(direction, distance);
      camera.lookAt(center);
      state.controls.update();
      state.dirty = true;
    };
    state.frame();
  }, [focusKey, attempt]);

  useEffect(() => {
    const state = engine.current;
    if (!state || !props.camera) return;
    state.camera.position.set(...props.camera.position);
    state.controls.target.set(...props.camera.target);
    state.camera.lookAt(state.controls.target);
    state.dirty = true;
  }, [props.camera, attempt]);

  const loading = props.systems.filter((s) => progress[s] !== 1);
  useEffect(() => { setReady(loading.length ? '' : systemsKey); }, [loading.length, systemsKey]);

  return (
    <ViewerChrome
      compass={compass}
      showCompass={failed === 'none'}
      onView={(view) => engine.current?.frame?.(view)}
      onReset={() => engine.current?.frame?.()}
      heightClass={props.heightClass}
      overlay={props.overlay}
    >
      {failed !== 'none' ? (
        <div className="absolute inset-0 overflow-auto p-3 text-slate-200" data-testid="atlas-fallback">
          <p className="mb-2 rounded-md border border-amber-400/40 bg-amber-400/10 p-2 text-xs">
            {failed === 'webgl' ? '3D graphics (WebGL) are not available on this device.' : 'The 3D view stopped (graphics context lost).'} Showing the 2D diagram; all lists and notes still work.
            {failed === 'context' && <button type="button" className="ml-2 underline" onClick={() => { setFailed('none'); setProgress({}); setAttempt((a) => a + 1); }}>Restart 3D</button>}
          </p>
          {props.fallback}
        </div>
      ) : (
        <div ref={wrap} className="absolute inset-0" data-testid="atlas-viewer" data-ready={ready ? 'true' : 'false'}>
          <div ref={labelLayer} className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            {(props.labels ?? []).map((label) => (
              <span key={label.id} data-x={label.position[0]} data-y={label.position[1]} data-z={label.position[2]} style={{ display: 'none' }}
                className={`absolute left-0 top-0 whitespace-nowrap rounded px-1.5 py-0.5 text-[11px] leading-tight shadow ${label.tone === 'strong' ? 'bg-amber-300 font-semibold text-slate-950' : label.tone === 'warn' ? 'bg-rose-500 font-semibold text-white' : 'bg-slate-950/75 text-slate-100'}`}>
                {label.text}
              </span>
            ))}
          </div>
          {loading.length > 0 && !loadError && (
            <div className="pointer-events-none absolute left-1/2 top-3 -translate-x-1/2 rounded-full bg-slate-950/80 px-3 py-1 text-xs text-slate-200" role="status">
              Loading 3D anatomy… {Math.round((loading.reduce((a, s) => a + (progress[s] ?? 0), 0) / loading.length) * 100)}%
            </div>
          )}
          {loadError && (
            <div className="absolute left-1/2 top-3 -translate-x-1/2 rounded-md bg-rose-950 px-3 py-2 text-xs text-rose-100" role="alert">
              Some anatomy did not load.
              <button type="button" className="ml-2 underline" onClick={() => { setProgress({}); setLoadError(false); setAttempt((a) => a + 1); }}>Try again</button>
            </div>
          )}
        </div>
      )}
    </ViewerChrome>
  );
}

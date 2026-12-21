import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { surfaceNets, type Vec3 } from '@/data/ultrasoundLab/sdf';
import { RAYS, rayPoint } from '@/data/ultrasoundLab/sonogram';
import type { ProbePose } from '@/data/ultrasoundLab/types';
import type { PreparedScene } from '@/data/ultrasoundLab/views';

// Model frame (x left, y anterior/up, z cephalad) is left-handed for three.js: negate z.
const v3 = (p: Vec3) => new THREE.Vector3(p[0], p[1], -p[2]);
const AMBER = 0xf5b335, CYAN = 0x45d9ee, TEAL = 0x10b3a6;

interface Props {
  scene: PreparedScene;
  pose: ProbePose;
  /** Changes when the window changes: the camera is re-framed. */
  viewKey: string;
  selected: string | null;
  onSelect: (id: string | null) => void;
  labels: boolean;
  cutaway: boolean;
  resetToken: number;
  reducedMotion: boolean;
}

interface Rig {
  renderer: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.PerspectiveCamera; controls: OrbitControls;
  anatomy: THREE.Group; probe: THREE.Group; beam: THREE.Group; geo: Map<string, { g: THREE.BufferGeometry; c: THREE.Vector3 }>;
  clip: THREE.Plane; render: () => void; frame: () => void;
}

export default function Lab3DView({ scene, pose, viewKey, selected, onSelect, labels, cutaway, resetToken, reducedMotion }: Props) {
  const host = useRef<HTMLDivElement>(null), labelHost = useRef<HTMLDivElement>(null), rig = useRef<Rig | null>(null);
  const [failed, setFailed] = useState(false);
  const live = useRef({ scene, pose, selected, labels, onSelect, reducedMotion });
  live.current = { scene, pose, selected, labels, onSelect, reducedMotion };

  // ---- one-time renderer set-up and full clean-up ----
  useEffect(() => {
    const el = host.current; if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { setFailed(true); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.localClippingEnabled = true;
    renderer.setClearColor(0x000000, 0);
    const cvs = renderer.domElement;
    cvs.style.cssText = 'width:100%;height:100%;display:block;touch-action:none;outline:none';
    el.appendChild(cvs);
    const s = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, 1, 0.5, 400);
    s.add(new THREE.HemisphereLight(0xdfeaf2, 0x1a2530, 0.95));
    const key = new THREE.DirectionalLight(0xffffff, 0.75); key.position.set(12, 30, 18); s.add(key);
    const fill = new THREE.DirectionalLight(0x9fd6e6, 0.3); fill.position.set(-20, 5, -14); s.add(fill);
    const anatomy = new THREE.Group(), probe = new THREE.Group(), beam = new THREE.Group();
    s.add(anatomy, probe, beam);
    const controls = new OrbitControls(camera, cvs);
    controls.enableDamping = false; controls.enablePan = true; controls.minDistance = 3; controls.maxDistance = 120;
    let raf = 0, animating = false;
    const placeLabels = () => {
      const lh = labelHost.current; if (!lh) return;
      const w = el.clientWidth, h = el.clientHeight, cur = live.current;
      const want = new Map<string, THREE.Object3D>();
      const spots: { n: HTMLElement; x: number; y: number; sel: boolean }[] = [];
      anatomy.children.forEach((m) => { const st = m.userData.st; if (st.id === cur.selected || (cur.labels && (st.opacity >= 0.5 || st.role !== 'landmark'))) want.set(st.id, m); });
      Array.from(lh.children).forEach((c) => { if (!want.has((c as HTMLElement).dataset.id!)) c.remove(); });
      want.forEach((m, id) => {
        let n = lh.querySelector<HTMLElement>(`[data-id="${id}"]`);
        if (!n) { n = document.createElement('span'); n.className = 'uslab-label3d'; n.dataset.id = id; n.textContent = m.userData.st.name; lh.appendChild(n); }
        const p = (m.userData.centroid as THREE.Vector3).clone().add(m.position).project(camera);
        n.dataset.selected = String(id === cur.selected);
        const shown = !(p.z > 1 || Math.abs(p.x) > 1 || Math.abs(p.y) > 1);
        n.style.display = shown ? 'block' : 'none';
        if (shown) spots.push({ n, x: ((p.x + 1) / 2) * w, y: ((1 - p.y) / 2) * h, sel: id === cur.selected });
      });
      // declutter: selected first, then top to bottom; overlapping labels are pushed down
      spots.sort((a, b) => Number(b.sel) - Number(a.sel) || a.y - b.y);
      const done: { x: number; y: number }[] = [];
      for (const sp of spots) {
        while (done.some((d) => Math.abs(d.x - sp.x) < 120 && Math.abs(d.y - sp.y) < 19)) sp.y += 19;
        done.push(sp); sp.n.style.left = `${sp.x}px`; sp.n.style.top = `${sp.y}px`;
      }
    };
    const draw = () => { raf = 0; renderer.render(s, camera); placeLabels(); };
    const render = () => { if (!raf && !animating) raf = requestAnimationFrame(draw); };
    const tick = (t: number) => {
      const cur = live.current, on = cur.scene.lungSliding === true && !cur.reducedMotion;
      anatomy.children.forEach((m) => { if (m.userData.st.id === 'lung') m.position.z = on ? Math.sin(t / 1000 * 2.4) * 0.35 : 0; });
      renderer.render(s, camera); placeLabels();
      if (on) raf = requestAnimationFrame(tick); else { animating = false; raf = 0; }
    };
    const frame = () => { const on = live.current.scene.lungSliding === true && !live.current.reducedMotion; if (on && !animating) { animating = true; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); } else render(); };
    controls.addEventListener('change', render);
    const resize = () => { const w = el.clientWidth || 1, h = el.clientHeight || 1; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); render(); };
    const ro = new ResizeObserver(resize); ro.observe(el); resize();
    // click-to-select (ignores drags)
    let down: [number, number] | null = null;
    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
    const onDown = (e: PointerEvent) => { down = [e.clientX, e.clientY]; };
    const onUp = (e: PointerEvent) => {
      if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return;
      const r = cvs.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const hits = ray.intersectObjects(anatomy.children, false).filter((h) => rigRef.clip.constant === Infinity || !cutRef.on || rigRef.clip.distanceToPoint(h.point) >= 0);
      const hit = hits.find((h) => h.object.userData.st.opacity >= 0.4) ?? hits[0];
      live.current.onSelect(hit ? hit.object.userData.st.id : null);
    };
    cvs.addEventListener('pointerdown', onDown); cvs.addEventListener('pointerup', onUp);
    const lost = (e: Event) => { e.preventDefault(); setFailed(true); }, restored = () => setFailed(false);
    cvs.addEventListener('webglcontextlost', lost); cvs.addEventListener('webglcontextrestored', restored);
    const rigRef: Rig = { renderer, scene: s, camera, controls, anatomy, probe, beam, geo: new Map(), clip: new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), render, frame };
    rig.current = rigRef;
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); controls.dispose();
      cvs.removeEventListener('pointerdown', onDown); cvs.removeEventListener('pointerup', onUp);
      cvs.removeEventListener('webglcontextlost', lost); cvs.removeEventListener('webglcontextrestored', restored);
      rigRef.geo.forEach((v) => v.g.dispose());
      s.traverse((o) => { const m = o as THREE.Mesh; if (m.material) (m.material as THREE.Material).dispose(); if (m.geometry && !m.userData.st) m.geometry.dispose(); });
      renderer.dispose(); cvs.remove(); rig.current = null;
    };
  }, []);
  const cutRef = useRef({ on: cutaway }).current; cutRef.on = cutaway;

  // ---- anatomy meshes from the shared analytic model ----
  useEffect(() => {
    const r = rig.current; if (!r) return;
    const keep = new Set(scene.structures.map((s) => s.key));
    r.geo.forEach((v, k) => { if (!keep.has(k) && r.geo.size > 80) { v.g.dispose(); r.geo.delete(k); } });
    const old = new Map(r.anatomy.children.map((m) => [m.userData.st.id as string, m as THREE.Mesh]));
    for (const st of scene.structures) {
      let entry = r.geo.get(st.key);
      if (!entry) {
        const sm = surfaceNets(st.sdf, st.box, st.cell);
        for (let i = 2; i < sm.positions.length; i += 3) sm.positions[i] = -sm.positions[i];
        for (let i = 0; i < sm.indices.length; i += 3) { const t = sm.indices[i + 1]; sm.indices[i + 1] = sm.indices[i + 2]; sm.indices[i + 2] = t; }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(sm.positions, 3)); g.setIndex(new THREE.BufferAttribute(sm.indices, 1)); g.computeVertexNormals(); g.computeBoundingSphere();
        const c = new THREE.Vector3(); for (let i = 0; i < sm.positions.length; i += 3) c.add(new THREE.Vector3(sm.positions[i], sm.positions[i + 1], sm.positions[i + 2])); c.multiplyScalar(3 / Math.max(3, sm.positions.length));
        entry = { g, c }; r.geo.set(st.key, entry);
      }
      let mesh = old.get(st.id);
      if (mesh) { old.delete(st.id); mesh.geometry = entry.g; }
      else {
        mesh = new THREE.Mesh(entry.g, new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.62, metalness: st.tissue === 'metal' ? 0.6 : 0.02 }));
        r.anatomy.add(mesh);
      }
      mesh.userData.st = st; mesh.userData.centroid = entry.c;
      mesh.renderOrder = st.opacity < 0.5 ? 2 : 1;
    }
    old.forEach((m) => { (m.material as THREE.Material).dispose(); r.anatomy.remove(m); });
    r.frame();
  }, [scene]);

  // ---- materials: selection highlight and cutaway ----
  useEffect(() => {
    const r = rig.current; if (!r) return;
    r.anatomy.children.forEach((o) => {
      const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial, st = o.userData.st, sel = st.id === selected;
      m.color.set(sel ? AMBER : st.color); m.emissive.set(sel ? 0x6b4300 : 0x000000);
      m.opacity = sel ? Math.max(st.opacity, 0.92) : st.opacity; m.transparent = m.opacity < 0.99; m.depthWrite = m.opacity >= 0.8;
      m.clippingPlanes = cutaway && st.role !== 'device' ? [r.clip] : []; m.needsUpdate = true;
    });
    r.render();
  }, [scene, selected, cutaway]);

  // ---- probe, marker dot and translucent beam plane ----
  useEffect(() => {
    const r = rig.current; if (!r) return;
    const dispose = (g: THREE.Group) => { g.traverse((o) => { const m = o as THREE.Mesh; if (m.geometry) m.geometry.dispose(); if (m.material) (m.material as THREE.Material).dispose(); }); g.clear(); };
    dispose(r.probe); dispose(r.beam);
    const lat = v3(pose.lat), up = v3(pose.beam).multiplyScalar(-1), el = v3(pose.elev), o = v3(pose.origin);
    const face = pose.footprint === 'linear' ? pose.width : pose.footprint === 'curvilinear' ? 4.2 : 2;
    const s = face / 4.4, basis = new THREE.Matrix4().makeBasis(lat, up, el.clone().multiplyScalar(-1));
    r.probe.setRotationFromMatrix(basis); r.probe.position.copy(o);
    const body = new THREE.MeshStandardMaterial({ color: 0xdfe8ec, roughness: 0.45 }), grip = new THREE.MeshStandardMaterial({ color: 0x27414d, roughness: 0.6 });
    const head = new THREE.Mesh(new THREE.BoxGeometry(face, 1.5 * s, 1.15 * s), body); head.position.y = 0.75 * s;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.42 * s, 0.6 * s * Math.min(1.6, face / 2.4), 1.2 * s, 20), body); neck.position.y = 2.1 * s; neck.scale.z = 0.8;
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.5 * s, 0.42 * s, 3.2 * s, 20), grip); handle.position.y = 4.3 * s; handle.scale.z = 0.8;
    const marker = new THREE.Mesh(new THREE.SphereGeometry(0.24 * s + 0.08, 16, 12), new THREE.MeshBasicMaterial({ color: TEAL })); marker.position.set(-face / 2 - 0.02, 0.85 * s, 0);
    r.probe.add(head, neck, handle, marker);
    // beam outline follows the true insonated footprint
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < RAYS; i += 6) pts.push(v3(rayPoint(pose, i, 0)));
    pts.push(v3(rayPoint(pose, RAYS - 1, 0)));
    for (let i = RAYS - 1; i >= 0; i -= 6) pts.push(v3(rayPoint(pose, i, pose.depth)));
    pts.push(v3(rayPoint(pose, 0, pose.depth)));
    const c = pts.reduce((a, p) => a.add(p), new THREE.Vector3()).multiplyScalar(1 / pts.length);
    const pos: number[] = []; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; pos.push(c.x, c.y, c.z, p.x, p.y, p.z, q.x, q.y, q.z); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    const plane = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: CYAN, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false })); plane.renderOrder = 3;
    r.beam.add(plane, new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: CYAN })));
    // cutaway removes the half of the model on the camera side of the plane
    const n = el.clone(); if (n.dot(r.camera.position.clone().sub(o)) > 0) n.multiplyScalar(-1);
    r.clip.setFromNormalAndCoplanarPoint(n, o.clone().addScaledVector(n, -0.02));
    r.render();
  }, [pose, cutaway]);

  // ---- camera framing on window change / reset ----
  useEffect(() => {
    const r = rig.current; if (!r) return;
    const { scene: sc, pose: p } = live.current, size = Math.max(...sc.bounds.max.map((m, i) => m - sc.bounds.min[i]));
    const target = v3(sc.focus), el = v3(p.elev), dir = v3(p.beam).multiplyScalar(p.footprint === 'linear' ? -0.3 : -0.75).add(el.multiplyScalar(el.y < -0.2 ? -1 : 1)).add(new THREE.Vector3(0, p.footprint === 'linear' ? 0.25 : 0.45, 0)).normalize();
    r.camera.position.copy(target).addScaledVector(dir, size * (p.footprint === 'linear' ? 1.75 : 2.05)); r.camera.up.set(0, 1, 0);
    r.controls.target.copy(target); r.controls.update(); r.render();
  }, [viewKey, resetToken]);

  useEffect(() => { rig.current?.frame(); }, [labels, selected, reducedMotion]);

  const onKey = (e: React.KeyboardEvent) => {
    const r = rig.current; if (!r) return;
    const off = r.camera.position.clone().sub(r.controls.target), sph = new THREE.Spherical().setFromVector3(off), step = 0.12;
    if (e.key === 'ArrowLeft') sph.theta -= step; else if (e.key === 'ArrowRight') sph.theta += step;
    else if (e.key === 'ArrowUp') sph.phi = Math.max(0.1, sph.phi - step); else if (e.key === 'ArrowDown') sph.phi = Math.min(Math.PI - 0.1, sph.phi + step);
    else if (e.key === '+' || e.key === '=') sph.radius = Math.max(3, sph.radius * 0.9); else if (e.key === '-' || e.key === '_') sph.radius = Math.min(120, sph.radius * 1.1);
    else return;
    e.preventDefault(); r.camera.position.copy(r.controls.target).add(new THREE.Vector3().setFromSpherical(sph)); r.controls.update(); r.render();
  };

  return (
    <div className="relative h-full w-full">
      <div ref={host} tabIndex={0} role="application" onKeyDown={onKey} className="absolute inset-0"
        aria-label="3D anatomy cutaway. Drag to rotate, scroll or pinch to zoom. Arrow keys rotate, plus and minus zoom. Rotating the camera does not change the scan." />
      <div ref={labelHost} className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true" />
      {failed && (
        <div role="status" className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm" style={{ background: 'hsl(var(--us-screen))', color: 'hsl(var(--us-soft))' }}>
          <p className="max-w-xs">The 3D view is unavailable because WebGL could not start or was lost on this device. The simulated sonogram, controls and structure list still work from the same anatomy model.</p>
        </div>
      )}
    </div>
  );
}

// CT viewer engine: volume loading, three reformatted planes, and the 3D model.
import * as THREE from './vendor/three.module.min.js';

const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
// Run-length pairs: label, then run length as a 7-bit varint.
function unpack(s, out) {
  const d = b64(s); let o = 0;
  for (let i = 0; i < d.length;) {
    const v = d[i++]; let n = 0, k = 0, c;
    do { c = d[i++]; n += (c & 127) * 2 ** k; k += 7; } while (c & 128);
    if (v) out.fill(v, o, o + n);
    o += n;
  }
  return out;
}
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Voxels are stored x (patient right to left), y (front to back), z (feet to head).
export class Volume {
  constructor(id, base) { this.id = id; this.base = base; this.ready = new Set(); this.loaded = 0; }

  async open(onProgress) {
    const get = async f => {
      const r = await fetch(`${this.base}${this.id}-${f}`);
      if (!r.ok) throw new Error(`${f} did not load (${r.status})`);
      return r;
    };
    const m = this.meta = await (await get('meta.json')).json();
    [this.nx, this.ny, this.nz] = m.size;
    this.vox = new Uint8Array(this.nx * this.ny * this.nz);
    this.lab = new Uint8Array(this.nx * this.ny * this.nz);
    this.hu = Float32Array.from({ length: 256 }, (_, v) => {
      const p = m.curve;
      for (let i = 1; i < p.length; i++) if (v <= p[i][0]) {
        const [a, A] = p[i - 1], [b, B] = p[i];
        return A + (B - A) * (v - a) / (b - a);
      }
      return p.at(-1)[1];
    });
    const total = m.sheets + 1;
    const step = () => onProgress(++this.loaded / total);
    const labels = get('labels.json').then(r => r.json()).then(j => {
      unpack(j.rle, this.lab); step();
    });
    // Load outward from the opening slice so the first picture appears quickly.
    const first = Math.floor(m.start[2] / m.per);
    const order = [...Array(m.sheets).keys()].sort((a, b) => Math.abs(a - first) - Math.abs(b - first));
    const one = async s => {
      const bmp = await createImageBitmap(await (await get(`ct-${String(s).padStart(2, '0')}.jpg`)).blob());
      const c = document.createElement('canvas'); c.width = bmp.width; c.height = bmp.height;
      const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bmp, 0, 0); bmp.close?.();
      for (let k = 0; k < m.per; k++) {
        const z = s * m.per + k; if (z >= this.nz) break;
        const px = g.getImageData((k % m.cols) * this.nx, Math.floor(k / m.cols) * this.ny, this.nx, this.ny).data;
        const o = z * this.nx * this.ny;
        for (let i = 0, n = this.nx * this.ny; i < n; i++) this.vox[o + i] = px[i * 4];
      }
      this.ready.add(s); step();
    };
    await one(order.shift());
    this.finished = Promise.all([labels, ...[0, 1, 2].map(async () => { while (order.length) await one(order.shift()); })]);
    return this;
  }
  at(x, y, z) { return z * this.nx * this.ny + y * this.nx + x; }
  async mesh() { return this._mesh ??= (await fetch(`${this.base}${this.id}-mesh.json`)).json(); }
  // Second label volumes, such as arterial territories, on the same grid.
  async overlay(name) {
    this._ov ??= (await fetch(`${this.base}${this.id}-overlays.json`)).json(); const j = await this._ov; this.maps ??= {};
    return this.maps[name] ??= unpack(j[name], new Uint8Array(this.lab.length));
  }
}

// Which voxel axes run across and down each plane. Coronal and sagittal draw the head at the top.
export const PLANES = {
  axial: { u: 0, v: 1, w: 2, flip: false, name: 'Axial', ends: ['R', 'L', 'A', 'P'] },
  coronal: { u: 0, v: 2, w: 1, flip: true, name: 'Coronal', ends: ['R', 'L', 'S', 'I'] },
  sagittal: { u: 1, v: 2, w: 0, flip: true, name: 'Sagittal', ends: ['A', 'P', 'S', 'I'] },
};

export class SliceRenderer {
  constructor(vol) { this.vol = vol; this.lut = new Uint8Array(256); this.buf = {}; }
  window(level, width) {
    for (let i = 0; i < 256; i++) this.lut[i] = clamp((this.vol.hu[i] - level + width / 2) / width, 0, 1) * 255;
  }
  buffer(plane) {
    if (this.buf[plane]) return this.buf[plane];
    const P = PLANES[plane], s = this.vol.meta.size, make = () => {
      const c = document.createElement('canvas'); c.width = s[P.u]; c.height = s[P.v];
      const g = c.getContext('2d'); return { c, g, d: g.createImageData(c.width, c.height) };
    };
    return this.buf[plane] = { ct: make(), ov: make() };
  }
  // lit: regions to fill and outline: { lab, id, c, a, side, mid }. side -1 is the patient's right, 1 the left.
  draw(plane, k, colours, alpha, lab = this.vol.lab, lit = []) {
    const { ct, ov } = this.buffer(plane), v = this.vol, P = PLANES[plane], S = [1, v.nx, v.nx * v.ny];
    const w = ct.c.width, h = ct.c.height, a = new Uint32Array(ct.d.data.buffer), b = new Uint32Array(ov.d.data.buffer);
    const du = S[P.u], dv = S[P.v], base = k * S[P.w], L = this.lut;
    for (let r = 0, i = 0; r < h; r++) {
      let o = base + (P.flip ? h - 1 - r : r) * dv;
      for (let q = 0; q < w; q++, i++, o += du) {
        const g = L[v.vox[o]]; a[i] = 0xff000000 | g << 16 | g << 8 | g;
        const l = lab[o]; b[i] = l && alpha[l] ? (alpha[l] << 24 | colours[l]) >>> 0 : 0;
        for (const m of lit) if (m.lab[o] === m.id) {
          if (m.side && ((P.u === 0 ? q : k) < m.mid ? -1 : 1) !== m.side) continue;
          const A = m.lab, n = m.id; b[i] = ((A[o + du] !== n || A[o - du] !== n || A[o + dv] !== n || A[o - dv] !== n ? 255 : m.a) << 24 | m.c) >>> 0;
        }
      }
    }
    ct.g.putImageData(ct.d, 0, 0); ov.g.putImageData(ov.d, 0, 0);
    return { ct: ct.c, ov: ov.c };
  }
  // For every label on a slice: its size in pixels and a point inside it, nearest its centre.
  // With mid set, structures that come in pairs are found once on each side.
  anchors(plane, k, lab = this.vol.lab, mid = 0) {
    this.memos ??= new Map(); const key = plane + k; const memo = this.memos.get(lab); if (memo?.key === key && memo.n === this.vol.loaded) return memo.out;
    const v = this.vol, P = PLANES[plane], S = [1, v.nx, v.nx * v.ny], w = v.meta.size[P.u], h = v.meta.size[P.v], du = S[P.u], dv = S[P.v], base = k * S[P.w];
    const n = new Uint32Array(512), sx = new Float64Array(512), sy = new Float64Array(512), best = new Float64Array(512).fill(1e12), bx = new Uint16Array(512), by = new Uint16Array(512), half = q => mid && P.u === 0 && q >= mid ? 256 : 0;
    for (let r = 0; r < h; r++) for (let q = 0, o = base + r * dv; q < w; q++, o += du) { let l = lab[o]; if (l) { l += half(q); n[l]++; sx[l] += q; sy[l] += r; } }
    for (let r = 0; r < h; r++) for (let q = 0, o = base + r * dv; q < w; q++, o += du) { let l = lab[o]; if (l) { l += half(q); const d = (q - sx[l] / n[l]) ** 2 + (r - sy[l] / n[l]) ** 2; if (d < best[l]) { best[l] = d; bx[l] = q; by[l] = r; } } }
    const out = []; for (let l = 1; l < 512; l++) if (n[l]) { const p = [0, 0, 0]; p[P.u] = bx[l]; p[P.v] = by[l]; p[P.w] = k; out.push({ id: l & 255, n: n[l], p }); }
    this.memos.set(lab, { key, n: this.vol.loaded, out }); return out;
  }
}

export class Model3D {
  constructor(canvas) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.r.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(30, 1, 1, 6000);
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x554450, 1.9));
    this.key = new THREE.DirectionalLight(0xffffff, 1.7); this.scene.add(this.key);
    this.root = new THREE.Group(); this.scene.add(this.root);
    this.parts = new Map(); this.th = .35; this.ph = .1; this.zoom = 1; this.ray = new THREE.Raycaster();
    let last = null, moved = 0; const pts = new Map();
    canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); last = [e.clientX, e.clientY]; moved = 0; });
    canvas.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return;
      if (pts.size === 2) {
        const d = () => { const [a, b] = [...pts.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
        const was = d(); pts.set(e.pointerId, [e.clientX, e.clientY]); this.zoom = clamp(this.zoom * d() / (was || 1), .5, 5); moved = 9;
      } else {
        const dx = e.clientX - last[0], dy = e.clientY - last[1]; moved += Math.abs(dx) + Math.abs(dy); last = [e.clientX, e.clientY];
        this.th -= dx * .008; this.ph = clamp(this.ph + dy * .008, -1.4, 1.4);
      }
      this.render();
    });
    const up = e => {
      if (pts.delete(e.pointerId) && moved < 5 && e.type === 'pointerup') { const id = this.pick(e); if (id) this.onpick?.(id); }
      last = pts.size ? [...pts.values()][0] : null;
    };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('wheel', e => { e.preventDefault(); this.zoom = clamp(this.zoom * Math.exp(-e.deltaY * .0012), .5, 5); this.render(); }, { passive: false });
  }
  load(vol, data, colours) {
    for (const p of this.parts.values()) { p.geometry.dispose(); p.material.dispose(); }
    this.parts.clear(); this.root.clear(); this.vol = vol;
    const mm = this.mm = vol.meta.size.map((n, i) => n * vol.meta.spacing[i]);
    // Patient axes to view axes: right on the viewer's left, head up, front toward the viewer.
    this.place = (x, y, z) => [x - mm[0] / 2, z - mm[2] / 2, mm[1] / 2 - y];
    for (const m of data.parts) {
      const q = new Uint16Array(b64(m.v).buffer), idx = m.wide ? new Uint32Array(b64(m.i).buffer) : new Uint16Array(b64(m.i).buffer);
      const p = new Float32Array(q.length);
      for (let i = 0; i < q.length; i += 3) p.set(this.place(...[0, 1, 2].map(a => m.lo[a] + q[i + a] / 65535 * (m.hi[a] - m.lo[a]))), i);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeVertexNormals();
      const mat = new THREE.MeshStandardMaterial({ color: colours(m.id), roughness: .62, metalness: 0, side: THREE.DoubleSide });
      const o = new THREE.Mesh(g, mat); o.userData.id = m.id; this.parts.set(m.id, o); this.root.add(o);
    }
    const tex = this.tex = new THREE.CanvasTexture(document.createElement('canvas')); tex.colorSpace = THREE.SRGBColorSpace;
    this.sheet = new THREE.Mesh(new THREE.PlaneGeometry(mm[0], mm[1]), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, transparent: true, alphaTest: .02 }));
    this.sheet.rotation.x = Math.PI / 2; this.root.add(this.sheet);
    this.size = Math.hypot(...mm); this.zoom = 1; this.th = .35; this.ph = .1;
  }
  slice(canvas, z) {
    if (!this.sheet) return;
    if (this.tex.image.width !== canvas.width || this.tex.image.height !== canvas.height) { this.tex.dispose(); this.tex.image = document.createElement('canvas'); this.tex.image.width = canvas.width; this.tex.image.height = canvas.height; }
    this.tex.image.getContext('2d').drawImage(canvas, 0, 0); this.tex.needsUpdate = true;
    this.sheet.position.y = this.place(0, 0, z * this.vol.meta.spacing[2])[1];
  }
  style(fn) {
    for (const [id, o] of this.parts) {
      const s = fn(id); o.visible = s.show; o.material.opacity = s.opacity; const t = s.opacity < 1;
      if (o.material.transparent !== t) { o.material.transparent = t; o.material.needsUpdate = true; }
      o.material.depthWrite = !t; o.renderOrder = t ? 2 : 0; o.material.emissive.setHex(s.hot ? 0x3a1a12 : 0);
    }
  }
  pick(e) {
    const b = this.r.domElement.getBoundingClientRect();
    this.ray.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), this.cam);
    const h = this.ray.intersectObjects([...this.parts.values()].filter(o => o.visible));
    return (h.find(q => !q.object.material.transparent) ?? h[0])?.object.userData.id;
  }
  render() {
    const c = this.r.domElement, w = c.clientWidth, h = c.clientHeight; if (!w || !h || !this.mm) return;
    if (this.w !== w || this.h !== h) { this.r.setSize(w, h, false); this.w = w; this.h = h; this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
    const fit = Math.max(this.mm[2], Math.hypot(this.mm[0], this.mm[1]) * .8 / this.cam.aspect) * 1.08;
    const d = fit / 2 / Math.tan(Math.PI / 12) / this.zoom + this.mm[1] / 3;
    this.cam.position.set(Math.sin(this.th) * Math.cos(this.ph) * d, Math.sin(this.ph) * d, Math.cos(this.th) * Math.cos(this.ph) * d);
    this.cam.lookAt(0, 0, 0); this.key.position.copy(this.cam.position).add(new THREE.Vector3(-d * .3, d * .5, 0));
    this.r.render(this.scene, this.cam);
  }
}

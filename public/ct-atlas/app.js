import { ATLASES, SCANS, PARTS, ALIAS, READS, MAPS, WINDOWS, TISSUES, READ_CASES, KINDS } from './content.js';
import { CASES } from './cases.js';
import { gradePanel } from './grade.js';
import { Volume, SliceRenderer, Model3D, PLANES, clamp } from './viewer.js';

const $ = id => document.getElementById(id), el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
const vols = {}, S = { scan: null, big: 'axial', at: [0, 0, 0], win: [50, 400], sel: null, pin: null, read: null, stop: 0, tab: 'slice', zoom: 1, pan: [0, 0], ruler: null, lines: null, lit: null, bone: null, litPin: null, kind: 'all', hover: true, cmp: null, split: .5, case: null };
let vol, ren, ren2, model, model3dFailed = false;

const info = key => (vol ? vol.byKey ??= new Map(Object.values(vol.meta.labels).map(l => [l.key, l])) : new Map()).get(key);
const pinSlug = n => n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const findPin = w => vol.meta.pins.find(p => p.n === (ALIAS[w] ?? w) || pinSlug(p.n) === w);
// "kidney_left" becomes the kidney entry plus a side; vertebrae and ribs keep their number.
function part(key) {
  const own = info(key); if (own?.n) return { t: [own.n, own.g, own.t, '', own.terr], name: own.n, tier: own.tier };
  if (PARTS[key]) return { t: PARTS[key], name: PARTS[key][0] };
  let m;
  if ((m = key.match(/^vertebrae?_(\w+)$/))) return { t: PARTS.vertebra, name: `${m[1]} vertebra` };
  if ((m = key.match(/^rib_(left|right)_(\d+)$/))) return { t: PARTS.rib, name: `${m[1] === 'left' ? 'Left' : 'Right'} rib ${m[2]}` };
  if ((m = key.match(/^(.*)_(left|right)$/))) {
    const base = m[1].replace(/^gluteus_.*/, 'gluteus'), t = PARTS[base]; if (!t) return null;
    const side = m[2][0].toUpperCase() + m[2].slice(1), n = /^gluteus_/.test(m[1]) ? m[1].replace('_', ' ') : t[0];
    return { t, name: base === 'atrial_appendage' ? t[0] : `${side} ${n[0].toLowerCase()}${n.slice(1)}` };
  }
  return null;
}
const rgb = h => { h = h.slice(1); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const HUE = { Teeth: '#ffe9a8', 'Sinuses and airway': '#8fd8ff', 'Joints and nerves': '#ffd166', 'Spine wear': '#ff9f6b', 'Soft tissue': '#9be0b0', 'Frontal lobe': '#7fb2ff', 'Parietal lobe': '#ffc36b', 'Temporal lobe': '#7ddc9a', 'Occipital lobe': '#ff8fa3', 'Limbic lobe': '#c59bff', Insula: '#ffe36b', 'Sulci and fissures': '#5fa8c9', 'Deep gray matter': '#ff9f6b', 'White matter': '#c9d2e0', 'Posterior fossa': '#d99be0', Brainstem: '#f2d06b', 'Skull base': '#e8dcc0', Heart: '#e0605c', Arteries: '#ff6f61', Veins: '#6f9bff', 'Nodes and mediastinum': '#b7e08a', Muscles: '#c4706a', Bone: '#e8dcc0', 'Bone and vessels': '#e8dcc0',  'CSF spaces': '#5db7ff', Brain: '#e9a6b4', 'Bone and air': '#e8dcc0', 'Face and orbit': '#8fd6a8', Vessels: '#ff6f61', 'Heart and vessels': '#ff6f61', 'Lungs and airway': '#8ec9e8', 'Solid organs': '#c9774f', 'Urinary tract': '#f0c14b', Bowel: '#d79bd2', 'Bone and muscle': '#e8dcc0', Finding: '#7dff8a', Spaces: '#9ad7d2', 'Look-alikes': '#ffd27d' };
const OWN = { inferior_vena_cava: '#5b8dff', superior_vena_cava: '#5b8dff', portal_vein_and_splenic_vein: '#8a7bff', pulmonary_vein: '#c678ff', brachiocephalic_vein: '#5b8dff', iliac_vena: '#5b8dff', heart: '#d9534f', spleen: '#a4508b', pancreas: '#f2b36b', gallbladder: '#7ac46b', adrenal_gland: '#ffe08a', stomach: '#e58fb0', duodenum: '#f27f9f', small_bowel: '#e9b0c8', colon: '#a98be0', lung_middle_lobe: '#b8e0c8', lung_lower_lobe: '#6fa8d8', trachea: '#bfe9ff', esophagus: '#d0a27a', iliopsoas: '#b5605a', autochthon: '#a8554f', gluteus: '#a8554f', spinal_cord: '#fff07d', urinary_bladder: '#f7d774', skull: '#e8dcc0', brain: '#e9a6b4', third_ventricle: '#39e0c8', fourth_ventricle: '#9e8bff' };
const shade = (hex, key) => { let h = 0; for (const c of key.replace(/_(left|right)$/, '')) h = (h * 31 + c.charCodeAt(0)) % 97; const f = .62 + h / 97 * .5; return '#' + rgb(hex).map(v => Math.min(255, Math.round(v * f)).toString(16).padStart(2, '0')).join(''); };
const colour = key => { if (/^(cx|sub|wm|v_|cc_)/.test(key)) return shade(HUE[info(key)?.g] ?? '#cccccc', key); const b = key.replace(/_(left|right)(_\d+)?$/, '').replace(/^gluteus_.*/, 'gluteus'); return OWN[key] ?? OWN[b] ?? HUE[part(key)?.t[1]] ?? '#cccccc'; };
const keyOf = id => vol.meta.labels[id]?.key;
const idsOf = key => Object.keys(vol.meta.labels).map(Number).filter(i => { const k = keyOf(i); return k === key || k.replace(/_(left|right)(_\d+)?$/, '') === key || (key === 'vertebra' && /^vertebra/.test(k)); });

// Named parts of bones, on their own label volume.
const HOP = { body: '#6fa8ff', ped: '#ffc93c', lam: '#59e08a', sp: '#ff6b6b', tp: '#c58bff', fac: '#4fe3e3' };
const parts = () => vol.maps?.bones;
const boneCol = b => HOP[b.key.split('_')[0]] ?? shade('#ffdca0', b.key);
const pack3 = hex => { const [r, g, b] = rgb(hex); return b << 16 | g << 8 | r; };
const sideOf = (b, p) => b.s ? (p[0] < vol.meta.mid ? -1 : 1) : 0;
const boneName = (b, side) => side ? `${side < 0 ? 'Right' : 'Left'} ${/^[A-Z]\d/.test(b.n) ? b.n : b.n[0].toLowerCase() + b.n.slice(1)}` : b.n;
const boneLit = (id, side, al) => ({ lab: parts(), id, c: pack3(boneCol(vol.meta.bones[id])), a: al, side, mid: vol.meta.mid, bone: true });
const boneSlug = b => `bone-${pinSlug(b.n)}`;
const boneAt = p => { const B = parts(); const id = B && B[vol.at(...p)]; return id && vol.meta.bones[id] ? id : 0; };
const boneView = () => parts() && !S.map && shown('Bone') && ($('show').value === 'bones' || $('window').value === 'Bone');

// Which family a structure belongs to, for the "Show" menu.
const FAMILY = { bones: 'Bones', vessels: 'Vessels and heart', soft: 'All soft tissue', teeth: 'Teeth', nerves: 'Joints and nerve tunnels', organs: 'Organs and bowel', muscles: 'Muscles', lungs: 'Lungs, sinuses and airway', brain: 'Brain', csf: 'CSF spaces' };
const FAM = { Teeth: 'teeth', 'Sinuses and airway': 'lungs', 'Joints and nerves': 'nerves', 'Spine wear': 'finding', 'Soft tissue': 'other', Arteries: 'vessels', Veins: 'vessels', Vessels: 'vessels', 'Heart and vessels': 'vessels', Heart: 'vessels', Bone: 'bones', 'Bone and air': 'bones', 'Skull base': 'bones', 'Bone and vessels': 'bones', 'Bone and muscle': 'bones', Muscles: 'muscles', 'Lungs and airway': 'lungs', 'CSF spaces': 'csf', 'Solid organs': 'organs', Bowel: 'organs', 'Urinary tract': 'organs', 'Face and orbit': 'organs', Spaces: 'other', 'Nodes and mediastinum': 'other', 'Look-alikes': 'other', Finding: 'finding' };
const family = (group, key = '') => /^(iliopsoas|gluteus|autochthon)/.test(key) ? 'muscles' : key === 'spinal_cord' ? 'other' : /^(internal_carotid|internal_jug)/.test(key) ? 'vessels' : FAM[group] ?? 'brain';
const shown = (group, key) => { const w = $('show').value, f = family(group, key); return w === 'all' || f === 'finding' || f === w || (w === 'soft' && !['bones', 'vessels'].includes(f)); };

function palette() {
  if (S.map) { const c = new Uint32Array(256), a = new Uint8Array(256); MAPS[S.map].forEach(([, hex], i) => { const [r, g, b] = rgb(hex); c[i + 1] = b << 16 | g << 8 | r; a[i + 1] = 95; }); return [c, a]; }
  const c = new Uint32Array(256), a = new Uint8Array(256), mode = $('colour').value;
  for (const i of Object.keys(vol.meta.labels)) {
    const [r, g, b] = rgb(colour(keyOf(i))); c[i] = b << 16 | g << 8 | r;
    a[i] = mode === 'none' ? 0 : S.sel?.includes(+i) ? (part(keyOf(i))?.t[1] === 'Finding' ? 50 : 105) : mode === 'all' && shown(part(keyOf(i))?.t[1], keyOf(i)) ? 62 : 0;
  }
  return [c, a];
}

// Drawing
function fit(plane, w, h) {
  const P = PLANES[plane], sp = vol.meta.spacing, n = vol.meta.size, W = n[P.u] * sp[P.u], H = n[P.v] * sp[P.v];
  const main = plane === S.big, room = main && $('labels').value !== 'off' && w > 600 ? clamp(w * .125, 80, 120) : 0, s = Math.min((w - 2 * room) / W, h / H) * (main ? S.zoom : 1);
  return { s, x: (w - W * s) / 2 + (main ? S.pan[0] : 0), y: (h - H * s) / 2 + (main ? S.pan[1] : 0), W: W * s, H: H * s };
}
const toScreen = (plane, f, p) => { const P = PLANES[plane], sp = vol.meta.spacing, n = vol.meta.size, v = P.flip ? n[P.v] - 1 - p[P.v] : p[P.v]; return [f.x + (p[P.u] + .5) * sp[P.u] * f.s, f.y + (v + .5) * sp[P.v] * f.s]; };
// Exact point under the mouse, between voxels, for measuring.
function toPoint(plane, c, e) {
  const b = c.getBoundingClientRect(), f = fit(plane, b.width, b.height), P = PLANES[plane], sp = vol.meta.spacing, n = vol.meta.size, p = [...S.at], v = clamp((e.clientY - b.top - f.y) / f.s / sp[P.v] - .5, 0, n[P.v] - 1);
  p[P.u] = clamp((e.clientX - b.left - f.x) / f.s / sp[P.u] - .5, 0, n[P.u] - 1); p[P.v] = P.flip ? n[P.v] - 1 - v : v; return p;
}
const rulerMm = () => S.ruler ? Math.hypot(...[0, 1, 2].map(i => (S.ruler.a[i] - S.ruler.b[i]) * vol.meta.spacing[i])) : 0;
function toVoxel(plane, c, e) {
  const b = c.getBoundingClientRect(), f = fit(plane, b.width, b.height), P = PLANES[plane], sp = vol.meta.spacing, n = vol.meta.size, p = [...S.at];
  const u = Math.floor((e.clientX - b.left - f.x) / f.s / sp[P.u]), v = Math.floor((e.clientY - b.top - f.y) / f.s / sp[P.v]);
  if (u < 0 || v < 0 || u >= n[P.u] || v >= n[P.v]) return null;
  p[P.u] = u; p[P.v] = P.flip ? n[P.v] - 1 - v : v; return p;
}
// Where a landmark sits on a given slice, or null if it is not there. Vessels follow a path.
function pinOn(pin, plane, k) {
  const w = PLANES[plane].w, p = pin.p;
  if (w !== 2) { const q = p.find(q => Math.abs(q[w] - k) <= 1); return q && pin.pad < 9 ? q : null; }
  const s = p.length > 1 && p[0][2] > p.at(-1)[2] ? [...p].reverse() : p;
  if (k < s[0][2] - pin.pad || k > s.at(-1)[2] + pin.pad) return null;
  if (k <= s[0][2]) return s[0]; if (k >= s.at(-1)[2]) return s.at(-1);
  const i = s.findIndex(q => q[2] >= k), a = s[i - 1], b = s[i], t = (k - a[2]) / (b[2] - a[2] || 1);
  return a.map((v, j) => Math.round(v + (b[j] - v) * t));
}
const LOW = /^(portal_vein|iliac_a|iliac_v|liver$|brainstem|heart$|pulmonary_vein|costal_cartilages|autochthon|gluteus|rib_|humerus|scapula|clavicula|sternum|spinal_cord|skull)/;
// Everything visible on the main slice, most important first.
function onSlice() {
  const P = PLANES[S.big], k = S.at[P.w], sp = vol.meta.spacing, mm = sp[P.u] * sp[P.v];
  if (S.map) return ren.anchors(S.big, k, vol.maps[S.map]).filter(a => a.n * mm > 40 && MAPS[S.map][a.id - 1]).map(a => ({ name: MAPS[S.map][a.id - 1][0], group: 'Overlay', col: MAPS[S.map][a.id - 1][1], p: a.p, tier: 1, size: a.n * mm }));
  const out = [], seen = new Set();
  const bony = boneView();
  for (const pin of vol.meta.pins) { if (pin.b && !bony && S.pin?.name !== pin.n || !shown(pin.g)) continue; const p = pinOn(pin, S.big, k); if (p) { out.push({ name: pin.n, group: pin.g, col: HUE[pin.g] ?? '#fff', p, tier: pin.tier, size: pin.tier === 1 ? 900 : 260, where: pinSlug(pin.n) }); seen.add(pin.n.toLowerCase()); } }
  for (const a of ren.anchors(S.big, k)) {
    const key = keyOf(a.id), d = key && part(key), area = a.n * mm; if (!d || area < 14 || seen.has(d.name.toLowerCase()) || !shown(d.t[1], key) || bony && family(d.t[1], key) === 'bones') continue;
    out.push({ name: d.name, group: d.t[1], col: colour(key), p: a.p, id: a.id, tier: d.tier ?? (LOW.test(key) || (S.scan === 'body' && key === 'aorta') ? 2 : 1), size: Math.min(area, 1400), where: key });
  }
  if (bony) for (const a of ren.anchors(S.big, k, parts(), vol.meta.mid)) { const b = vol.meta.bones[a.id], area = a.n * mm; if (!b || area < 12) continue; out.push({ name: b.n, group: b.g, col: boneCol(b), p: a.p, bone: a.id, side: sideOf(b, a.p), tier: b.tier, size: Math.min(area, 1400), where: boneSlug(b) }); }
  return out;
}
// Some names need their side: the left and right atrium are different structures, not a pair.
const SIDED = /^(Right|Left) (atri|ventric|main|pulmon|renal|common car|subclav|superior pul|inferior pul|lower|upper|brachio|diaph)/;
const short = n => SIDED.test(n) ? n : n.replace(/^(Left|Right) (.)/, (_, s, c) => c.toUpperCase());
let rects = [];
const hotItem = q => q.bone ? S.bone?.id === q.bone && (!S.bone.side || S.bone.side === q.side) : S.sel?.includes(q.id) || S.pin?.name === q.name;
function labels(g, f, w, h) {
  const mode = $('labels').value; rects = []; if (mode === 'off') return;
  const wide = w > 600, P = PLANES[S.big], size = wide ? 14 : 13, line = size + 2, room = wide ? clamp(w * .19, 110, 175) - 16 : 98;
  g.font = `500 ${size}px "IBM Plex Sans",sans-serif`;
  const mid = S.big === 'sagittal' ? null : vol.meta.size[0] / 2, all = onSlice();
  const cols = [[], []], items = [];
  for (const q of all) {
    const [x, y] = toScreen(S.big, f, q.p); if (x < 0 || y < 0 || x > w || y > h) continue;
    // The columns already give the side, so the words Left and Right are dropped there.
    const text = mid === null ? q.name : short(q.name);
    const words = text.split(' '), rows = ['']; for (const wd of words) { const t = rows.at(-1) ? `${rows.at(-1)} ${wd}` : wd; if (g.measureText(t).width > room && rows.at(-1)) rows.push(wd); else rows[rows.length - 1] = t; }
    items.push({ ...q, x, y, rows, H: rows.length * line + 5, rank: (hotItem(q) ? 1e6 : 0) + (q.tier === 1 ? 1e4 : 0) + q.size });
  }
  // Key labels name each paired structure once, on whichever side has room; detailed labels name both sides.
  const load = [0, 0], done = new Map(); items.sort((a, b) => b.rank - a.rank);
  for (const q of items) {
    const own = q.x < w / 2 ? 0 : 1, name = q.rows.join(' '), once = mode === 'key' || !wide;
    if (done.get(name)?.has(once ? 'x' : own)) continue;
    let side = Math.abs(q.x - w / 2) < f.W * .06 ? (load[0] <= load[1] ? 0 : 1) : own, pick = q;
    if (once) { const twin = items.find(t => t !== q && t.rows.join(' ') === name && (t.x < w / 2 ? 0 : 1) !== own); if (twin && load[1 - own] < load[own] && q.rank < 1e6) { pick = twin; side = 1 - own; } }
    (done.get(name) ?? done.set(name, new Set()).get(name)).add(once ? 'x' : own); load[side] += pick.H; cols[side].push(pick);
  }
  const top0 = wide ? 30 : 26, bottom = h - (wide ? 62 : 58);
  cols.forEach((c, side) => {
    const top = side ? 82 : 42; let used = 0; const cap = wide ? 99 : 7;
    const keep = c.sort((a, b) => b.rank - a.rank).filter((q, i) => i < cap && (used += q.H) <= bottom - top).sort((a, b) => a.y - b.y);
    let y = top; for (const q of keep) { q.t = Math.max(y, q.y - q.H / 2); y = q.t + q.H; }
    let lim = bottom; for (const q of [...keep].reverse()) { if (q.t + q.H > lim) q.t = lim - q.H; lim = q.t; }
    for (const q of keep) {
      const tx = side ? w - 8 : 8, tw = Math.max(...q.rows.map(r => g.measureText(r).width)), ex = side ? tx - tw - 5 : tx + tw + 5, ey = q.t + q.H / 2, hot = hotItem(q);
      g.lineWidth = hot ? 2 : 1; g.strokeStyle = q.col; g.globalAlpha = hot ? 1 : .62; g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex + (side ? -9 : 9), ey); g.lineTo(q.x, q.y); g.stroke(); g.globalAlpha = 1;
      g.fillStyle = q.col; g.beginPath(); g.arc(q.x, q.y, hot ? 4 : 2.6, 0, 7); g.fill();
      g.textAlign = side ? 'right' : 'left'; g.lineWidth = 4; g.strokeStyle = '#000'; q.rows.forEach((r, i) => { const yy = q.t + size + i * line; g.strokeText(r, tx, yy); g.fillStyle = hot ? q.col : '#fff'; g.fillText(r, tx, yy); });
      rects.push({ x: side ? tx - tw - 6 : 0, y: q.t, w: tw + 14, h: q.H, q });
    }
  });
}
const NONE = new Uint8Array(256);
function paint(c, plane, [cols, al]) {
  const d = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight; if (!w || !h) return;
  if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
  const g = c.getContext('2d'); g.lineJoin = 'round'; const f = fit(plane, w, h), P = PLANES[plane], im = ren.draw(plane, S.at[P.w], cols, al, S.map ? vol.maps[S.map] : vol.lab, [S.bone, S.lit].filter(Boolean)), main = plane === S.big;
  g.setTransform(d, 0, 0, d, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(im.ct, f.x, f.y, f.W, f.H);
  const cut = main && S.cmp ? Math.round(w * S.split) : 0;
  if (cut) { const two = ren2.draw(plane, S.at[P.w], cols, NONE).ct; g.save(); g.beginPath(); g.rect(cut, 0, w, h); g.clip(); g.fillStyle = '#000'; g.fillRect(cut, 0, w, h); g.drawImage(two, f.x, f.y, f.W, f.H); g.restore(); }
  g.drawImage(im.ov, f.x, f.y, f.W, f.H);
  if (S.litPin) { const at = pinOn(S.litPin, plane, S.at[P.w]); if (at) { const [px, py] = toScreen(plane, f, at); g.fillStyle = (HUE[S.litPin.g] ?? '#ffffff') + '90'; g.strokeStyle = HUE[S.litPin.g] ?? '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(px, py, Math.max(main ? 9 : 5, 4 * f.s), 0, 7); g.fill(); g.stroke(); } }
  const [x, y] = toScreen(plane, f, S.at); g.lineWidth = 1;
  const pinP = S.pin && (S.pin.src ? pinOn(S.pin.src, plane, S.at[P.w]) : Math.abs(S.pin.at[P.w] - S.at[P.w]) <= 1 ? S.pin.at : null);
  if (pinP) {
    const [px, py] = toScreen(plane, f, pinP), r = main ? 13 : 7;
    g.strokeStyle = '#000'; g.lineWidth = 4; g.beginPath(); g.arc(px, py, r, 0, 7); g.stroke();
    g.strokeStyle = getComputedStyle(document.body).getPropertyValue('--hot') || '#fff'; g.lineWidth = 2; g.stroke();
    if (main && S.pin.name && $('labels').value === 'off') { g.font = '600 16px "IBM Plex Sans",sans-serif'; const tw = g.measureText(S.pin.name).width, left = px + r + 8 + tw > w - 6; g.textAlign = left ? 'right' : 'left'; const tx = left ? px - r - 7 : px + r + 7; g.lineWidth = 4; g.strokeStyle = '#000'; g.strokeText(S.pin.name, tx, py + 5); g.fillStyle = '#fff'; g.fillText(S.pin.name, tx, py + 5); }
  }
  if (!main) { g.strokeStyle = '#ffffff70'; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); return; }
  g.fillStyle = '#fff'; g.font = '600 15px "IBM Plex Sans",sans-serif'; g.textAlign = 'center';
  labels(g, f, w, h); g.fillStyle = '#fff'; g.font = '600 15px "IBM Plex Sans",sans-serif'; g.textAlign = 'center';
  const [L, Rr, T, B] = P.ends; g.lineWidth = 4; g.strokeStyle = '#000'; const lx = Math.max(f.x + 14, 14), rx = Math.min(f.x + f.W - 14, w - 14); for (const [s, x, sy] of [[L, lx, 22], [Rr, rx, 62]]) { g.strokeText(s, x, sy); g.fillText(s, x, sy); } g.fillText(T, w / 2, 20); g.fillText(B, w / 2, h - 10);
  if (cut) {
    g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(cut, 0); g.lineTo(cut, h); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(cut, h * .82, 13, 0, 7); g.fill(); g.fillStyle = '#000'; g.font = '700 15px sans-serif'; g.textAlign = 'center'; g.fillText('↔', cut, h * .82 + 5);
    g.font = '600 15px "IBM Plex Sans",sans-serif'; g.lineWidth = 4; g.strokeStyle = '#000'; for (const [t, al, x] of [[$('window').value, 'right', cut - 10], [S.cmp, 'left', cut + 10]]) { g.textAlign = al; g.strokeText(t, x, 40); g.fillStyle = '#ffe15a'; g.fillText(t, x, 40); }
  }
  if (S.lines && plane === S.lines.plane && S.lines.k === S.at[P.w]) for (const [p, q, t, col] of S.lines.l) {
    const a = toScreen(plane, f, p), b = toScreen(plane, f, q), n = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[1] - a[1]) / n * 7, uy = -(b[0] - a[0]) / n * 7;
    g.lineWidth = 3; g.strokeStyle = col; g.beginPath(); g.moveTo(...a); g.lineTo(...b); for (const e of [a, b]) { g.moveTo(e[0] - ux, e[1] - uy); g.lineTo(e[0] + ux, e[1] + uy); } g.stroke();
    g.font = '700 16px "IBM Plex Sans",sans-serif'; g.textAlign = 'left'; g.lineWidth = 4; g.strokeStyle = '#000'; const x = (a[0] + b[0]) / 2 + 12, y = (a[1] + b[1]) / 2 + 5; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y);
  }
  if (S.ruler?.plane === plane && S.ruler.k === S.at[P.w]) {
    const a = toScreen(plane, f, S.ruler.a), b = toScreen(plane, f, S.ruler.b), mm = rulerMm();
    g.strokeStyle = '#ffe15a'; g.lineWidth = 2; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); g.textAlign = 'left'; g.lineWidth = 4; g.strokeStyle = '#000';
    const t = mm >= 60 ? `${(mm / 10).toFixed(1)} cm` : `${mm.toFixed(1)} mm`; g.font = '700 16px "IBM Plex Sans",sans-serif'; g.strokeText(t, b[0] + 8, b[1] - 6); g.fillStyle = '#ffe15a'; g.fillText(t, b[0] + 8, b[1] - 6);
  }
}
let queued = false;
const draw = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; paintAll(); }); } };
function paintAll() {
  if (!vol || !ren) return; const pal = palette();
  paint($('big'), S.big, pal);
  for (const c of document.querySelectorAll('#thumbs canvas[data-plane]')) paint(c, c.dataset.plane, pal);
  const P = PLANES[S.big], n = vol.meta.size[P.w]; $('slice').max = n - 1; $('slice').value = S.at[P.w];
  $('where').textContent = `${P.name} ${S.at[P.w] + 1} of ${n}\nL ${Math.round(S.win[0])}  W ${Math.round(S.win[1])}`; $('where').style.whiteSpace = 'pre';
  if (S.tab === 'slice') live(); if (S.tab === 'windows') shades();
  if (model?.mm && model.vol === vol) {
    model.slice(ren.draw('axial', S.at[2], pal[0], pal[1]).ct, S.at[2]);
    model.style(id => {
      const g = part(keyOf(id))?.t[1], on = S.sel?.includes(id) || (!S.map && S.lit?.base === id), off = !on && !shown(g, keyOf(id)), deep = ['skull', 'brain'].includes(keyOf(id)), soft = /^(cx|sub8|sub7|brainstem)/.test(keyOf(id));
      if (off) return { show: false, opacity: 1 };
      if (!S.sel?.length) return { show: true, hot: on, opacity: soft || on ? 1 : deep ? ($('show').value === 'bones' ? 1 : .07) : /lung/.test(keyOf(id)) ? .16 : /Bone/.test(g) && $('show').value !== 'bones' ? .4 : 1 };
      return { show: true, opacity: on ? 1 : /Bone/.test(g) || deep ? .1 : .13, hot: on };
    });
    model.render();
  }
}
function describe(p) {
  if (!p) return; const o = vol.at(...p), bn = boneAt(p), hu = Math.round(vol.hu[vol.vox[o]] / 5) * 5, k = keyOf(vol.lab[o]), n = bn ? boneName(vol.meta.bones[bn], sideOf(vol.meta.bones[bn], p)) : k && part(k)?.name;
  const m = vol.meta, clip = m.clip && (hu <= m.clip[0] + 5 ? `${m.clip[0]} HU or less` : hu >= m.clip[1] - 5 ? `${m.clip[1]} HU or more` : null);
  $('name').hidden = !!S.map; $('name').replaceChildren(n ?? '', el('small', { textContent: clip ?? `about ${hu} HU` }));
}

// Moving and selecting
function setWindow(name) { const w = SCANS[S.scan].windows[name]; if (!w) return; if (S.cmp === name) compare(null); S.win = [...w]; $('window').value = name; ren.window(...w); }
function go(at, sel = null, pin = null, bone = null) { S.lines = null; S.bone = bone; S.at = at.map((v, i) => clamp(Math.round(v), 0, vol.meta.size[i] - 1)); S.sel = sel; S.pin = pin; describe(S.at); draw(); }
function step(d) { const w = PLANES[S.big].w; S.at[w] = clamp(S.at[w] + d, 0, vol.meta.size[w] - 1); describe(S.at); draw(); }
function resolve(where) {
  if (where.startsWith('bone-')) { const hit = Object.entries(vol.meta.bones ?? {}).find(([, b]) => boneSlug(b) === where); if (hit) { const [id, b] = hit; return { at: b.at, sel: null, pin: null, bone: +id, name: b.n, t: [b.n, 'Bone', b.t, ''] }; } }
  const pin = findPin(where);
  if (pin) { const at = pin.p[Math.floor((pin.p.length - 1) / 2)]; return { at, sel: null, pin: { at, name: pin.n, src: pin }, name: pin.n, t: [pin.n, pin.g, pin.t, ''] }; }
  const ids = idsOf(where); if (!ids.length) return null;
  const i = ids[Math.floor((ids.length - 1) / 2)], p = part(ids.length > 1 && PARTS[where] ? where : keyOf(i)) ?? part(keyOf(i));
  return { at: vol.meta.labels[i].at, sel: ids, pin: null, name: ids.length > 1 && PARTS[where] ? PARTS[where][0] : p.name, t: p.t };
}
const slug = s => s.replace(/_/g, '-');
function remember(s) { try { history.replaceState(null, '', `#${S.scan}-${slug(s)}`); } catch { /* embedded pages may refuse */ } }
function show(where) {
  const r = resolve(where); if (!r) return; closeCase(); S.read = null; go(r.at, r.sel, r.pin, r.bone && parts() ? boneLit(r.bone, 0, 105) : null); remember(where);
  if (S.big !== 'axial') setBig('axial');
  card(r.name, r.t); browse();
}
function pick(p) {
  const id = vol.lab[vol.at(...p)], key = keyOf(id);
  const k = S.at[PLANES[S.big].w], near = vol.meta.pins.filter(q => !q.b || boneView()).map(q => [q, pinOn(q, S.big, k)]).filter(q => q[1]).map(([q, at]) => [q, at, Math.hypot(...at.map((v, i) => (v - p[i]) * vol.meta.spacing[i]))]).sort((a, b) => a[2] - b[2])[0];
  if (near && near[2] < 5) { const q = near[0]; go(p, null, { at: near[1], name: q.n, src: q }); if (!S.read) card(q.n, [q.n, q.g, q.t, '']); return; }
  const bn = boneAt(p); if (bn) { const b = vol.meta.bones[bn], s = sideOf(b, p); go(p, null, null, boneLit(bn, s, 105)); if (!S.read) card(boneName(b, s), [b.n, 'Bone', b.t, '']); return; }
  const t = key && part(key); go(p, t ? [id] : null, t ? null : { at: p, name: '' }); if (t && !S.read) card(t.name, t.t);
}
function card(name, t) {
  $('card').replaceChildren(el('p', { className: 'of', textContent: t[1] }), el('h2', { textContent: name }), ...(t[3] ? [el('h3', { textContent: 'Find it' }), el('p', { textContent: t[2] }), el('h3', { textContent: 'Check' }), el('p', { textContent: t[3] })] : t[2] ? [el('p', { textContent: t[2] })] : []),
    ...(t[4] ? [el('h3', { textContent: 'Blood supply' }), el('p', { textContent: t[4].replace('AChA', 'anterior choroidal').replace(/\//g, ' and ') })] : []));
}
// Enlarge the main picture round the current point.
function closeUp(z = 1) {
  if (z === 1 && S.zoom === 1) return; S.zoom = z; S.pan = [0, 0]; if (z === 1) return draw();
  const c = $('big'), w = c.clientWidth, h = c.clientHeight, [x, y] = toScreen(S.big, fit(S.big, w, h), S.at); S.pan = [w / 2 - x, h / 2 - y]; draw();
}
function startRead(r, i = 0) {
  closeCase();
  const stops = r.stops.filter(s => resolve(s[0])); S.read = r; S.stop = clamp(i, 0, stops.length - 1);
  const [where, head, look, bad, win, map = 'pick', lines, cmp] = stops[S.stop], at = resolve(where); setWindow(win); paintMode(map);
  const M = Array.isArray(lines) ? { l: lines } : lines, face = M?.plane ?? 'axial';
  if (S.big !== face) setBig(face); go(M?.at ?? at.at, at.sel, at.pin, at.bone && parts() ? boneLit(at.bone, 0, 105) : null); closeUp(M?.zoom); if (M?.l) S.lines = { plane: face, k: S.at[PLANES[face].w], l: M.l }; compare(cmp ?? null); remember(r.id);
  const last = S.stop === stops.length - 1, real = last && CASES.find(c => c.id === READ_CASES[r.id]);
  const refs = last && r.refs.length ? [el('h3', { textContent: 'Read more' }), ...r.refs.map(([n, u]) => el('p', {}, el('a', { href: u, target: '_blank', rel: 'noopener', textContent: n })))] : [];
  $('card').replaceChildren(el('p', { className: 'of', textContent: `${r.name}, stop ${S.stop + 1} of ${stops.length}` }), el('h2', { textContent: head }), el('p', { textContent: look }),
    el('h3', { textContent: r.label ?? (r.seen || r.id === 'liver-mass' || r.id === 'look-alikes' ? 'What you see' : 'If it is positive') }), el('p', { textContent: bad }), ...refs,
    el('div', { className: 'row' }, el('button', { textContent: 'Back', disabled: !S.stop, hidden: !S.stop, onclick: () => startRead(r, S.stop - 1) }),
      ...(real ? [el('button', { textContent: 'See a real case', onclick: () => openCase(real) })] : []),
      el('button', { className: 'go', textContent: last ? 'Finish' : 'Next stop', onclick: () => last ? show(SCANS[S.scan].first) : startRead(r, S.stop + 1) })));
  $('card').scrollTop = 0; browse();
}

// Live list of what the current slice shows
let liveKey = '';
function live() {
  const items = onSlice(), key = S.scan + S.big + S.at + S.map + $('show').value + $('window').value + (S.bone?.id ?? '') + items.length + (S.sel ?? '') + (S.pin?.name ?? ''); if (key === liveKey && $('list').dataset.kind === 'slice') return; liveKey = key;
  const by = new Map(); for (const q of items) { const n = short(q.name); const g = by.get(q.group) ?? by.set(q.group, new Map()).get(q.group); if (!g.has(n) || hotItem(q)) g.set(n, q); }
  const order = Object.keys(HUE), L = $('list'); L.dataset.kind = 'slice';
  L.replaceChildren(...[...by].sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0])).map(([g, m]) => el('section', { className: 'grp' }, el('h3', { textContent: g }), ...[...m].sort((a, b) => a[0].localeCompare(b[0])).map(([n, q]) => {
    const b = el('button', { className: 'it', onclick: () => tapLabel(q), onmouseenter: () => S.hover && lightItem(q, 0), onmouseleave: () => light(null) }, el('i'), el('span', { textContent: n })); b.firstChild.style.background = q.col; if (hotItem(q)) b.setAttribute('aria-pressed', 'true'); return b;
  }))));
  if (!items.length) L.replaceChildren(el('p', { textContent: 'Nothing named here with this choice. Scroll on, or set Show to everything.' }));
}
// Select a named structure without leaving the current slice.
function tapLabel(q) {
  if (q.group === 'Overlay') return; S.read = null;
  S.bone = null; S.lines = null;
  if (q.bone) { const b = vol.meta.bones[q.bone]; S.sel = S.pin = null; S.bone = boneLit(q.bone, q.side, 105); card(boneName(b, q.side), [b.n, 'Bone', b.t, '']); }
  else if (q.id) { S.sel = [q.id]; S.pin = null; const d = part(keyOf(q.id)); card(d.name, d.t); } else { const p = findPin(q.where); S.sel = null; S.pin = { at: q.p, name: p.n, src: p }; card(p.n, [p.n, p.g, p.t, '']); }
  remember(q.where); draw();
}
async function paintMode(m) {
  const map = MAPS[m] && vol.meta.overlays ? m : null; $('colour').value = map ?? (['pick', 'all', 'none'].includes(m) ? m : 'pick');
  if (map) { const v = vol; await v.overlay(map); if (v !== vol) return; } S.map = map; $('key').hidden = !map; $('name').hidden = !!map;
  if (map) $('key').replaceChildren(...MAPS[map].slice(0, map === 'aspects' ? 10 : 99).map(([n, c]) => { const s = el('span', {}, el('i'), n); s.firstChild.style.background = c; return s; })); draw();
}

// The region under the mouse. This is separate from the labels and from what is selected.
function light(lit, pin = null) {
  if (!lit && !pin) $('tip').hidden = true;
  const key = m => m ? `${m.bone ?? ''}${m.id}${m.side ?? ''}` : ''; if (key(lit) === key(S.lit) && pin === S.litPin) return; S.lit = lit; S.litPin = pin; draw();
}
const regionLit = id => { const lab = S.map ? vol.maps[S.map] : vol.lab; return { lab, id, c: pack3(S.map ? MAPS[S.map][id - 1]?.[1] ?? '#ffffff' : colour(keyOf(id))), a: 135, base: S.map ? 0 : id }; };
const lightItem = (q, side = q.side) => light(q.bone ? boneLit(q.bone, side, 135) : q.id ? regionLit(q.id) : null, q.id || q.bone ? null : findPin(q.where));
function hover(c, e) {
  const p = toVoxel(S.big, c, e), b = c.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top; describe(p);
  c.style.cursor = S.cmp && Math.abs(x - b.width * S.split) < 18 ? 'ew-resize' : '';
  if (!S.hover) return;
  const on = rects.find(r => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h)?.q;
  if (on && !S.map) { $('tip').hidden = true; return lightItem(on); }
  if (!p) return light(null);
  let id = (S.map ? vol.maps[S.map] : vol.lab)[vol.at(...p)]; const bn = !S.map && shown('Bone') ? boneAt(p) : 0, bs = bn ? sideOf(vol.meta.bones[bn], p) : 0, k = S.at[PLANES[S.big].w], sp = vol.meta.spacing; let pin = null, far = 4;
  if (!S.map && id && !shown(part(keyOf(id))?.t[1], keyOf(id))) id = 0;
  if (!S.map) for (const q of vol.meta.pins) { if (q.b && !boneView() || !shown(q.g)) continue; const at = pinOn(q, S.big, k); if (!at) continue; const d = Math.hypot(...at.map((v, i) => (v - p[i]) * sp[i])); if (d < far) { far = d; pin = q; } }
  light(bn ? { ...boneLit(bn, bs, 135), base: id } : id ? regionLit(id) : null, pin);
  const region = bn ? boneName(vol.meta.bones[bn], bs) : id && (S.map ? MAPS[S.map][id - 1]?.[0] : part(keyOf(id))?.name), name = pin?.n ?? region, t = $('tip'); t.hidden = !name; if (!name) return;
  t.replaceChildren(el('i'), el('b', { textContent: name }), ...(pin && region && region !== pin.n ? [el('span', { textContent: region })] : [])); t.firstChild.style.background = pin ? HUE[pin.g] ?? '#fff' : bn ? boneCol(vol.meta.bones[bn]) : S.map ? MAPS[S.map][id - 1][1] : colour(keyOf(id));
  const w = t.offsetWidth, h = t.offsetHeight; t.style.left = `${x + 18 + w > b.width ? x - w - 14 : x + 18}px`; t.style.top = `${clamp(y + 16, 4, b.height - h - 4)}px`;
}

// Two windows side by side
function compare(name) {
  S.cmp = name && name !== $('window').value ? name : null; $('cmp').value = S.cmp ?? ''; if (S.cmp) { ren2.window(...SCANS[S.scan].windows[S.cmp]); S.split = .5; } if (ren) draw();
}

// Windows tab: what each tissue looks like now, then when to use each preset
const gray = hu => Math.round(clamp((hu - S.win[0] + S.win[1] / 2) / S.win[1], 0, 1) * 255);
function shades() {
  const L = $('list'); if (L.dataset.kind !== 'windows') return; const [l, w] = S.win;
  for (const c of L.querySelectorAll('.sw')) { const v = gray(+c.dataset.hu); c.style.background = `rgb(${v},${v},${v})`; c.nextSibling.nextSibling.textContent = v === 0 ? 'black' : v === 255 ? 'white' : 'gray'; }
  L.querySelector('#lv').value = l; L.querySelector('#wd').value = w; L.querySelector('#ends').textContent = `Black below ${Math.round(l - w / 2)} HU. White above ${Math.round(l + w / 2)} HU.`;
  L.querySelector('#lvn').textContent = Math.round(l); L.querySelector('#wdn').textContent = Math.round(w); for (const d of L.querySelectorAll('.win')) d.dataset.on = d.dataset.name === $('window').value;
}
function windowsTab() {
  const slide = (id, name, help, min, max, i) => { const r = el('input', { type: 'range', id, min, max, step: 1, ariaLabel: name, oninput: e => { S.win[i] = +e.target.value; $('window').value = 'custom'; ren.window(...S.win); draw(); } }); return el('div', { className: 'slide' }, el('p', {}, el('b', { textContent: `${name} ` }), el('output', { id: `${id}n` })), r, el('small', { textContent: help })); };
  const top = el('section', { className: 'learn' }, el('h3', { textContent: 'How a window works' }), el('p', { textContent: 'CT measures density in Hounsfield units (HU). Your eye cannot tell thousands of grays apart, so you choose a slice of the scale to see.' }),
    slide('lv', 'Level', 'The middle gray. Set it near the tissue you care about.', -800, 1000, 0), slide('wd', 'Width', 'The range of grays. Narrow shows small differences, wide shows more kinds of tissue.', 10, 3000, 1), el('p', { id: 'ends' }));
  const table = el('section', { className: 'tissues' }, el('h3', { textContent: 'What you would see now' }), ...TISSUES.map(([n, hu]) => { const s = el('span', { className: 'sw' }); s.dataset.hu = hu; return el('p', {}, s, el('b', { textContent: n }), el('i'), el('small', { textContent: `${hu} HU` })); }), el('p', { className: 'why', textContent: 'If two tissues have the same shade, you cannot tell them apart in this window.' }));
  const line = (h, t) => el('p', {}, el('b', { textContent: `${h} ` }), t);
  const set = WINDOWS[S.scan].map(w => {
    const v = SCANS[S.scan].windows[w.name], d = el('section', { className: 'win' }, el('h3', { textContent: w.name }), el('p', { className: 'of', textContent: v ? `Level ${v[0]}, width ${v[1]}` : w.set }), line('Use it for', w.use), line('Look for', w.look), line('It hides', w.hides)); d.dataset.name = w.name;
    if (v) d.append(el('div', { className: 'row' }, el('button', { className: 'go', textContent: 'Show me', onclick: () => { closeCase(); const r = resolve(w.at); if (S.big !== 'axial') setBig('axial'); compare(null); setWindow(w.name); go(r.at, r.sel, r.pin, r.bone && parts() ? boneLit(r.bone, 0, 105) : null); card(r.name, r.t); $('stage').scrollIntoView({ block: 'nearest' }); } }), ...(w.vs ? [el('button', { textContent: `Compare with ${w.vs}`, onclick: () => { closeCase(); const r = resolve(w.at); if (S.big !== 'axial') setBig('axial'); setWindow(w.name); go(r.at, r.sel, r.pin, r.bone && parts() ? boneLit(r.bone, 0, 105) : null); card(r.name, r.t); compare(w.vs); $('stage').scrollIntoView({ block: 'nearest' }); } })] : [])));
    return d;
  });
  $('list').replaceChildren(top, table, el('h3', { className: 'big', textContent: 'Which window, and when' }), ...set); shades();
}

// Real emergency cases
const MARK = ['#ffd640', '#50c8ff', '#7ddc9a', '#ff78aa'], NS = 'http://www.w3.org/2000/svg';
const caseScan = () => S.scan === 'pe' ? 'body' : S.scan;
const casesHere = () => CASES.filter(c => c.scan === caseScan() && (S.kind === 'all' || c.kind === S.kind));
function caseList() {
  const all = CASES.filter(c => c.scan === caseScan()), kinds = KINDS.filter(([k]) => k === 'all' || all.some(c => c.kind === k)); if (!kinds.some(([k]) => k === S.kind)) S.kind = 'all';
  const chips = el('div', { className: 'chips' }, ...kinds.map(([k, n]) => { const b = el('button', { textContent: `${n} ${k === 'all' ? all.length : all.filter(c => c.kind === k).length}`, onclick: () => { S.kind = k; browse(); } }); b.setAttribute('aria-pressed', S.kind === k); return b; }));
  const by = new Map(); for (const c of casesHere()) (by.get(c.group) ?? by.set(c.group, []).get(c.group)).push(c);
  return [chips, ...[...by].map(([g, cs]) => el('section', { className: 'grp' }, el('h3', { textContent: g }), ...cs.map(c => { const b = el('button', { className: 'case', onclick: () => openCase(c) }, el('img', { src: `./cases/${c.id}.jpg`, alt: '', loading: 'lazy' }), el('span', { textContent: c.title })); if (S.case === c) b.setAttribute('aria-pressed', 'true'); return b; })))];
}
function stepCase(d) { const l = casesHere(); openCase(l[(l.indexOf(S.case) + d + l.length) % l.length]); }
function closeCase() { if (!S.case) return; S.case = null; $('app').classList.remove('casing'); $('case').hidden = $('casetools').hidden = true; $('tools').hidden = false; draw(); }
const view = { z: 1, x: 0, y: 0 };
const place = () => { $('film').style.transform = `translate(${view.x}px,${view.y}px) scale(${view.z})`; };
function sizeCase() { const c = S.case; if (!c) return; const b = $('case').getBoundingClientRect(), s = Math.min((b.width - 12) / c.w, (b.height - 12) / c.h); $('film').style.width = `${c.w * s}px`; $('film').style.height = `${c.h * s}px`; }
function focusMark(i) { for (const n of $('marks').children) { n.classList.toggle('dim', i !== null && +n.dataset.i !== i); n.classList.toggle('lit', +n.dataset.i === i); }; }
function openCase(c) {
  if (document.querySelector('#stage [data-model]')) grow();
  S.case = c; S.read = null; if (S.kind !== 'all' && c.kind !== S.kind) S.kind = 'all'; light(null); $('app').classList.add('casing'); $('case').hidden = $('casetools').hidden = false; $('tools').hidden = true; Object.assign(view, { z: 1, x: 0, y: 0 }); place();
  $('shot').src = `./cases/${c.id}.jpg`; $('shot').alt = `CT showing ${c.title.toLowerCase()}`; $('bri').value = $('con').value = 100; $('shot').style.filter = ''; requestAnimationFrame(sizeCase);
  const svg = $('marks'); svg.setAttribute('viewBox', `0 0 ${c.w} ${c.h}`); svg.replaceChildren(); const X = x => x * c.w, Y = y => y * c.h;
  // Lines become hollow tubes so the finding stays visible inside them.
  const tube = q => { const p = q.map(([x, y]) => [X(x), Y(y)]), r = Math.max(c.w, c.h) * .013, off = k => p.map((a, j) => { const u = p[Math.max(0, j - 1)], v = p[Math.min(p.length - 1, j + 1)], d = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1; return [a[0] - (v[1] - u[1]) / d * r * k, a[1] + (v[0] - u[0]) / d * r * k]; }); return [...off(1), ...off(-1).reverse()].map(a => a.join(',')).join(' '); };
  c.marks.forEach((m, i) => { for (const s of m.s) {
    const kind = s[0], n = document.createElementNS(NS, kind === 'e' ? 'ellipse' : 'polygon'); n.dataset.i = i; n.style.setProperty('--m', MARK[i]); n.setAttribute('class', kind);
    if (kind === 'e') { n.setAttribute('cx', X(s[1])); n.setAttribute('cy', Y(s[2])); n.setAttribute('rx', X(s[3])); n.setAttribute('ry', Y(s[4])); n.setAttribute('transform', `rotate(${s[5]} ${X(s[1])} ${Y(s[2])})`); } else n.setAttribute('points', kind === 'l' ? tube(s.slice(1)) : s.slice(1).map(([x, y]) => `${X(x)},${Y(y)}`).join(' '));
    n.append(Object.assign(document.createElementNS(NS, 'title'), { textContent: m.n })); n.onmouseenter = () => focusMark(i); n.onmouseleave = () => focusMark(null); svg.append(n);
  } });
  marks(true); remember(`case-${c.id}`); if (S.tab !== 'cases') S.tab = 'cases';
  const h = t => el('h3', { textContent: t }), k = c.credit;
  $('card').replaceChildren(el('p', { className: 'of', textContent: `${c.group}. Best seen on: ${c.window.toLowerCase().replace(/\b(pe|cta)\b/g, s => s.toUpperCase())}` }), el('h2', { textContent: c.title }),
    ...c.marks.map((m, i) => { const b = el('div', { className: 'mk', onmouseenter: () => focusMark(i), onmouseleave: () => focusMark(null) }, el('i'), el('p', {}, el('b', { textContent: `${m.n}. ` }), m.t)); b.firstChild.style.background = MARK[i]; return b; }),
    h('How to spot it next time'), el('ol', {}, ...c.spot.map(t => el('li', { textContent: t }))), h('Do not be fooled'), el('p', { textContent: c.trap }), h('What next'), el('p', { textContent: c.next }),
    el('div', { className: 'row' }, ...(c.normal ? [el('button', { className: 'go', textContent: 'See it normal', onclick: () => seeNormal(c.normal) })] : []), el('button', { textContent: 'Next case', onclick: () => stepCase(1) })),
    el('p', { className: 'credit' }, `${k.by} ${k.title}. ${k.journal} ${k.year}. ${k.lic}. Cropped, colored marks added. `, el('a', { href: `https://pmc.ncbi.nlm.nih.gov/articles/${k.pmc}/`, target: '_blank', rel: 'noopener', textContent: 'Article' })));
  $('card').scrollTop = 0; browse();
}
function marks(on) { $('marks').style.display = on ? '' : 'none'; $('mk').textContent = on ? 'Hide highlights' : 'Show highlights'; $('mk').dataset.on = on; }
async function seeNormal([scan, where, win]) {
  if (scan !== S.scan) await open(scan, slug(where)); else show(where);
  setWindow(win); S.tab = 'slice'; browse(); draw();
}
{
  const c = $('case'), pts = new Map();
  $('mk').onclick = () => marks($('mk').dataset.on !== 'true'); $('prev').onclick = () => stepCase(-1); $('next').onclick = () => stepCase(1); $('leave').onclick = () => show(SCANS[S.scan].first);
  $('bri').oninput = $('con').oninput = () => { $('shot').style.filter = `brightness(${$('bri').value}%) contrast(${$('con').value}%)`; };
  const zoom = f => { view.z = clamp(view.z * f, 1, 6); if (view.z === 1) view.x = view.y = 0; place(); };
  c.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * .002)); }, { passive: false });
  c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); });
  c.addEventListener('pointermove', e => { const was = pts.get(e.pointerId); if (!was) return; const gap = () => { const [a, b] = [...pts.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); }, g = pts.size === 2 ? gap() : 0; pts.set(e.pointerId, [e.clientX, e.clientY]); if (g) return zoom(gap() / g); if (view.z > 1) { view.x += e.clientX - was[0]; view.y += e.clientY - was[1]; place(); } });
  for (const t of ['pointerup', 'pointercancel']) c.addEventListener(t, e => pts.delete(e.pointerId)); new ResizeObserver(sizeCase).observe(c);
}

// Side list
function browse() {
  for (const b of $('tabs').children) b.setAttribute('aria-pressed', b.dataset.tab === S.tab);
  const L = $('list'); L.dataset.kind = S.tab;
  if (S.tab === 'slice') { liveKey = ''; return live(); }
  if (S.tab === 'cases') return L.replaceChildren(...caseList());
  if (S.tab === 'windows') return windowsTab();
  if (S.tab === 'reads') return L.replaceChildren(...READS[S.scan].map(r => { const b = el('button', { className: 'read', onclick: () => startRead(r) }, el('b', { textContent: r.name }), el('span', { textContent: r.sub })); if (S.read === r) b.setAttribute('aria-pressed', 'true'); return b; }));
  if (S.tab === 'grade') return L.replaceChildren(gradePanel(el, rulerMm, () => { $('tool').value = 'measure'; closeCase(); if (S.big !== 'sagittal') setBig('sagittal'); draw(); }));
  if (S.tab === 'about') return L.replaceChildren(about());
  if (L.querySelector('#find') && L.dataset.scan === S.scan) return mark();
  L.dataset.scan = S.scan;
  const items = structures(), groups = Map.groupBy ? Map.groupBy(items, i => i.group) : items.reduce((m, i) => m.set(i.group, [...(m.get(i.group) ?? []), i]), new Map());
  const box = el('div'), input = el('input', { id: 'find', type: 'search', placeholder: 'Search structures', ariaLabel: 'Search structures' });
  const row = i => { const b = el('button', { className: 'it', onclick: () => show(i.where) }, el('i'), el('span', { textContent: i.name })); b.dataset.where = i.where; b.firstChild.style.background = i.col; return b; };
  const fill = () => {
    const q = input.value.trim().toLowerCase();
    if (q) { const hit = items.filter(i => `${i.name} ${i.group}`.toLowerCase().includes(q)); box.replaceChildren(...(hit.length ? hit.map(row) : [el('p', { textContent: 'Nothing by that name in this scan. Try another scan or a shorter word.' })])); }
    else box.replaceChildren(...[...groups].map(([g, its], n) => { const d = el('details', { open: false }, el('summary', { textContent: `${g} (${its.length})` }), ...its.map(row)); return d; }));
    mark();
  };
  input.oninput = fill; fill(); L.replaceChildren(input, box);
}
function mark() { if (S.tab === 'slice') return; for (const b of document.querySelectorAll('.it')) { const on = b.dataset.where && ((S.pin && findPin(b.dataset.where)?.n === S.pin.name) || (S.sel && String(idsOf(b.dataset.where)) === String(S.sel))); b.toggleAttribute('aria-pressed', false); if (on) b.setAttribute('aria-pressed', 'true'); } }
function structures() {
  const out = vol.meta.pins.map(p => ({ where: pinSlug(p.n), name: p.n, group: p.g, col: HUE[p.g] ?? '#fff' }));
  for (const b of Object.values(vol.meta.bones ?? {})) out.push({ where: boneSlug(b), name: b.n, group: 'Bone', col: boneCol(b) });
  const seen = new Set();
  for (const i of Object.keys(vol.meta.labels)) { const key = keyOf(i), where = /^rib_/.test(key) ? 'rib' : key; if (seen.has(where)) continue; seen.add(where); const p = where === 'rib' ? { name: 'Ribs', t: PARTS.rib } : part(key); if (p) out.push({ where, name: p.name, group: p.t[1], col: colour(key) }); }
  const order = Object.keys(HUE); return out.sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group) || a.name.localeCompare(b.name, undefined, { numeric: true }));
}
// Every picture credit in one place. One line per article; licence shown for each.
function credits() {
  const out = (u, t) => el('a', { href: u, target: '_blank', rel: 'noopener', textContent: t }), art = new Map();
  for (const c of CASES) { const k = c.credit; (art.get(k.pmc) ?? art.set(k.pmc, { k, t: [] }).get(k.pmc)).t.push(c.title); }
  const row = ({ k, t }) => el('p', {}, el('b', { textContent: t.join('; ') }), ` ${k.by} ${k.title}. ${k.journal} ${k.year}. ${k.lic}. `, out(`https://pmc.ncbi.nlm.nih.gov/articles/${k.pmc}/`, 'Article')), all = [...art.values()];
  const fold = (name, rows) => el('details', {}, el('summary', { textContent: name }), ...rows);
  return el('div', { className: 'credits' }, el('h3', { textContent: 'Full credits' }),
    el('p', {}, 'Every picture was cropped and had colored marks added. ', out('https://creativecommons.org/share-your-work/cclicenses/', 'What the licenses mean')),
    fold(`Full scans (${Object.keys(SCANS).length})`, Object.values(SCANS).map(x => el('p', {}, el('b', { textContent: x.name }), ` ${x.credit} `, out(x.link, 'Source')))),
    fold('Case pictures, CC BY', all.filter(x => x.k.lic === 'CC BY').map(row)),
    fold('Case pictures, CC BY-NC (non-commercial use only)', all.filter(x => x.k.lic !== 'CC BY').map(row)),
    fold('Tools', [el('p', {}, 'TotalSegmentator, Apache 2.0. ', out('https://doi.org/10.1148/ryai.230024', 'Paper')), el('p', {}, 'ROCOv2 image collection, Rückert et al. ', out('https://doi.org/10.1038/s41597-024-03496-6', 'Paper')), el('p', {}, 'three.js, MIT license. ', out('https://threejs.org/', 'Site'))]));
}
function about() {
  const c = SCANS[S.scan], d = el('div', { id: 'about' });
  d.append(el('p', { textContent: c.note }), el('p', {}, c.credit + ' ', el('a', { href: c.link, target: '_blank', rel: 'noopener', textContent: 'Source' })),
    el('p', { textContent: 'Colored structures were outlined automatically with TotalSegmentator (Wasserthal et al., 2023) and can be wrong at the edges. Landmarks and vessel paths were placed by eye. Displayed HU values are approximate because the images are compressed.' }),
    el('p', { textContent: 'Bone parts, such as lamina, pedicle and the skull bones, were divided by measured distances from the spinal canal and joints, not traced. Borders between parts are approximate, and skull sutures more so.' }),
    ...(c.maps ? [el('p', { textContent: 'Gyri, sulci, deep nuclei and arterial territories come from the Destrieux brain atlas (Destrieux et al., NeuroImage 2010) stretched to fit this head. They are close estimates, not tracings: expect a few millimetres of error, and more at the cortex. Territories vary between people. Ventricles, skull, eyes and jaw muscles were outlined on the scan itself.' })] : []),
    el('p', { textContent: `The ${CASES.length} cases are figures from open-access medical articles, found through the ROCOv2 collection (Rückert et al.). Each one carries its own credit. Colored outlines were drawn by eye from the published captions.` }),
    credits(),
    el('p', { textContent: 'For teaching. Not for diagnosis, and not a substitute for a formal radiology report or local protocol.' }));
  return d;
}

// Panes
function setBig(p) { S.big = p; S.zoom = 1; S.pan = [0, 0]; panes(); draw(); }
function panes() {
  const box = $('thumbs'); let m = box.querySelector('[data-model]');
  if (!m) { m = el('div', { className: 'pane' }); m.dataset.model = 1; }
  for (const c of box.querySelectorAll('.pane:not([data-model])')) c.remove();
  for (const p of Object.keys(PLANES).filter(p => p !== S.big)) {
    const c = el('canvas'); c.dataset.plane = p; c.setAttribute('aria-hidden', 'true');
    const jump = e => { const v = toVoxel(p, c, e); if (v) { S.at = v; describe(v); draw(); } };
    c.onpointerdown = e => { c.setPointerCapture(e.pointerId); jump(e); }; c.onpointermove = e => { if (e.buttons) jump(e); };
    c.addEventListener('wheel', e => { e.preventDefault(); const w = PLANES[p].w; S.at[w] = clamp(S.at[w] + Math.sign(e.deltaY), 0, vol.meta.size[w] - 1); draw(); }, { passive: false });
    box.insertBefore(el('div', { className: 'pane' }, c, el('button', { textContent: PLANES[p].name, title: `Enlarge ${PLANES[p].name.toLowerCase()} view`, onclick: () => setBig(p) })), m.isConnected ? m : null);
  }
  if (!m.isConnected) box.append(m);
}
async function openModel() {
  const m = $('thumbs').querySelector('[data-model]'), v = vol;
  try {
    if (!model && !model3dFailed) { const c = el('canvas'); c.setAttribute('aria-label', '3D model. Drag to turn.'); m.append(c, el('button', { textContent: '3D', title: 'Enlarge the 3D model', onclick: grow })); model = new Model3D(c); model.onpick = id => { const r = part(keyOf(id)); if (r) { S.read = null; go(vol.meta.labels[id].at, [id]); card(r.name, r.t); mark(); } }; }
    const d = await v.mesh(); if (v !== vol || !model) return; model.load(v, d, id => colour(keyOf(id))); draw();
  } catch (e) { model3dFailed = true; console.error(e); m.replaceChildren(el('p', { textContent: 'The 3D model needs WebGL, which this browser has turned off.', style: 'padding:14px;font-size:14px;color:#ccc' })); }
}
function grow() {
  const m = $('thumbs').querySelector('[data-model]'), st = $('stage'), big = m ? (st.append(m), true) : (() => { const q = st.querySelector('[data-model]'); $('thumbs').append(q); return false; })();
  const q = document.querySelector('[data-model]'); q.style.cssText = big ? 'position:absolute;inset:0;z-index:2;background:#000' : ''; q.querySelector('button').textContent = big ? 'Back to CT' : '3D'; draw();
}

// Only offer families that this scan contains.
function showMenu() {
  const have = new Set([...Object.values(vol.meta.labels).map(l => family(part(l.key)?.t[1], l.key)), ...vol.meta.pins.map(p => family(p.g))]);
  $('show').replaceChildren(el('option', { value: 'all', textContent: 'everything' }), ...Object.entries(FAMILY).filter(([k]) => k === 'soft' || have.has(k)).map(([k, n]) => el('option', { value: k, textContent: n.toLowerCase().replace('csf', 'CSF') }))); $('show').value = 'all'; S.was = null;
}

// Opening a scan
async function open(id, where) {
  if (document.querySelector('#stage [data-model]')) grow(); closeCase();
  S.scan = id; S.read = null; S.sel = S.pin = S.ruler = S.map = S.bone = S.lit = S.lines = null; $('key').hidden = true; $('colour').value = 'pick'; S.zoom = 1; S.pan = [0, 0]; vol = null;
  document.querySelector('[data-tab=grade]').hidden = id !== 'spine'; if (S.tab === 'grade' && id !== 'spine') S.tab = 'slice';
  document.documentElement.dataset.atlas = ATLASES.abdomen.scans.includes(id) ? 'abdomen' : 'ct';
  const atlas = Object.entries(ATLASES).find(([, a]) => a.scans.includes(id)); $('title').textContent = atlas[1].title; tabs(atlas[0]);
  $('window').replaceChildren(...[...Object.keys(SCANS[id].windows).map(w => el('option', { value: w, textContent: w })), el('option', { value: 'custom', textContent: 'custom', hidden: true })]);
  $('cmp').replaceChildren(el('option', { value: '', textContent: 'off' }), ...Object.keys(SCANS[id].windows).map(w => el('option', { value: w, textContent: w })));
  for (const o of $('colour').options) if (MAPS[o.value]) o.hidden = o.disabled = !SCANS[id].maps;
  const bar = v => { $('bar').style.width = $('more').style.width = `${v * 100}%`; $('more').hidden = v >= 1; };
  $('load').hidden = false; $('load').querySelector('i').hidden = false; $('loadmsg').textContent = `Opening ${SCANS[id].long.toLowerCase()} (${SCANS[id].size})`; bar(.02); $('card').replaceChildren(); $('list').replaceChildren();
  try {
    const v = vols[id] ??= new Volume(id, './data/');
    if (!v.meta) v.opening = v.open(f => { if (S.scan === id) { bar(f); if (vol) { describe(S.at); draw(); } } }); await v.opening;
    if (S.scan !== id) return; vol = v; ren = new SliceRenderer(v); ren2 = new SliceRenderer(v); compare(null); setWindow(Object.keys(SCANS[id].windows)[0]); S.big = 'axial'; panes(); $('load').hidden = true; showMenu();
    if (v.meta.bones) { const b = v.overlay('bones').then(() => { if (vol === v) { liveKey = ''; draw(); } }).catch(console.error); if (where?.startsWith('bone-') || where === 'vertebra-parts') await b; if (vol !== v) return; }
    const want = where && (READS[id].find(r => r.id === where) ?? [...v.meta.pins.map(p => pinSlug(p.n)), ...Object.keys(ALIAS), ...Object.values(v.meta.labels).map(l => l.key), ...Object.keys(PARTS), ...Object.values(v.meta.bones ?? {}).map(boneSlug)].find(k => slug(k) === where));
    const real = where?.startsWith('case-') && CASES.find(c => `case-${c.id}` === where);
    if (real) { show(SCANS[id].first); openCase(real); } else if (want?.stops) startRead(want); else { show(want && resolve(want) ? want : SCANS[id].first); }
    openModel(); v.finished.then(() => { if (vol === v) { bar(1); draw(); } }).catch(fail);
  } catch (e) { fail(e); }
}
function fail(e) { console.error(e); $('load').hidden = false; $('load').querySelector('i').hidden = true; $('loadmsg').textContent = 'The scan did not finish loading. Check your connection and reload the page.'; }
function tabs(a) {
  const embed = new URLSearchParams(location.search).get('atlas');
  $('atlases').hidden = !!ATLASES[embed]; $('scans').hidden = ATLASES[a].scans.length < 2;
  $('atlases').replaceChildren(...Object.entries({ ct: 'Head to trunk', abdomen: 'Abdomen and spine' }).map(([k, n]) => { const b = el('button', { textContent: n, onclick: () => k !== a && open(ATLASES[k].scans[0]) }); b.setAttribute('aria-pressed', k === a); return b; }));
  $('scans').replaceChildren(...ATLASES[a].scans.map(k => { const b = el('button', { textContent: SCANS[k].name, onclick: () => k !== S.scan && open(k) }); b.setAttribute('aria-pressed', k === S.scan); return b; }));
}

// Main image controls
{
  const c = $('big'); let from = null, moved = 0, acc = 0; const pts = new Map();
  c.addEventListener('pointerdown', e => { if (!vol) return; c.setPointerCapture(e.pointerId); pts.set(e.pointerId, e); if (S.cmp && Math.abs(e.clientX - c.getBoundingClientRect().left - c.clientWidth * S.split) < 18) S.pull = true; from = { x: e.clientX, y: e.clientY }; moved = 0; acc = 0; if ($('tool').value === 'measure' && pts.size === 1) { const p = toVoxel(S.big, c, e) && toPoint(S.big, c, e); S.ruler = p && { plane: S.big, k: S.at[PLANES[S.big].w], a: p, b: p }; } });
  c.addEventListener('pointermove', e => {
    if (!vol) return; if (!pts.has(e.pointerId)) { if (e.pointerType === 'mouse') hover(c, e); return; }
    if (S.pull) { S.split = clamp((e.clientX - c.getBoundingClientRect().left) / c.clientWidth, .06, .94); moved = 99; return draw(); }
    if (pts.size === 2) { const q = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); }, was = q(); pts.set(e.pointerId, e); S.zoom = clamp(S.zoom * q() / (was || 1), 1, 8); if (S.zoom === 1) S.pan = [0, 0]; moved = 99; return draw(); }
    pts.set(e.pointerId, e); const dx = e.clientX - from.x, dy = e.clientY - from.y; moved += Math.abs(dx) + Math.abs(dy); from = { x: e.clientX, y: e.clientY };
    const t = $('tool').value;
    if (t === 'scroll') { acc += dy; const px = Math.max(2, c.clientHeight / vol.meta.size[PLANES[S.big].w] * 1.2), n = Math.trunc(acc / px); if (n) { acc -= n * px; step(S.big === 'axial' ? -n : n); } }
    else if (t === 'window') { S.win = [clamp(S.win[0] - dy * 1.5, -1000, 2000), clamp(S.win[1] + dx * 2, 10, 4000)]; $('window').value = 'custom'; ren.window(...S.win); draw(); }
    else if (t === 'pan') { S.pan = [S.pan[0] + dx, S.pan[1] + dy]; draw(); }
    else if (S.ruler) { S.ruler.b = toPoint(S.big, c, e); draw(); }
  });
  c.addEventListener('pointerleave', () => light(null));
  const up = e => { S.pull = false; if (!pts.delete(e.pointerId) || !vol) return; if (moved < 6 && e.type === 'pointerup' && $('tool').value !== 'measure') { const b = c.getBoundingClientRect(), hit = rects.find(r => e.clientX - b.left >= r.x && e.clientX - b.left <= r.x + r.w && e.clientY - b.top >= r.y && e.clientY - b.top <= r.y + r.h); if (hit) return tapLabel(hit.q); const p = toVoxel(S.big, c, e); if (p) { pick(p); mark(); } } };
  c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  let wheel = 0;
  c.addEventListener('wheel', e => { e.preventDefault(); if (!vol) return; if (e.ctrlKey || e.metaKey) { S.zoom = clamp(S.zoom * Math.exp(-e.deltaY * .004), 1, 8); if (S.zoom === 1) S.pan = [0, 0]; return draw(); } wheel += e.deltaMode ? e.deltaY * 30 : e.deltaY; const n = Math.trunc(wheel / 30); if (n) { wheel -= n * 30; step((S.big === 'axial' ? -1 : 1) * clamp(n, -4, 4)); } }, { passive: false });
  addEventListener('keydown', e => {
    if (S.case) { if (!/INPUT|SELECT/.test(e.target.tagName)) { if (e.key === 'ArrowRight') stepCase(1); if (e.key === 'ArrowLeft') stepCase(-1); if (e.key === 'Escape') show(SCANS[S.scan].first); } return; }
    if (!vol || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && e.target.id !== 'slice') return; const up = { ArrowUp: 1, ArrowDown: -1, PageUp: 8, PageDown: -8 }[e.key];
    if (up && e.target.closest?.('#list,#card') == null) { e.preventDefault(); step(S.big === 'axial' ? up : -up); }
    const n = +e.key, w = Object.keys(SCANS[S.scan].windows)[n - 1]; if (w && !e.ctrlKey && !e.metaKey) { setWindow(w); draw(); }
  });
  $('slice').oninput = e => { if (vol) { S.at[PLANES[S.big].w] = +e.target.value; describe(S.at); draw(); } };
  $('window').onchange = e => { setWindow(e.target.value); draw(); }; $('colour').onchange = e => paintMode(e.target.value); $('labels').onchange = draw; $('cmp').onchange = e => compare(e.target.value || null);
  $('hover').onclick = () => { S.hover = !S.hover; $('hover').setAttribute('aria-pressed', S.hover); light(null); };
  $('show').onchange = e => { const w = SCANS[S.scan].windows; if (e.target.value === 'bones' && w.Bone && $('window').value !== 'Bone') { S.was = $('window').value; setWindow('Bone'); } else if (e.target.value !== 'bones' && S.was && $('window').value === 'Bone') { setWindow(S.was in w ? S.was : Object.keys(w)[0]); S.was = null; } liveKey = ''; draw(); };
  $('reset').onclick = () => { S.zoom = 1; S.pan = [0, 0]; S.ruler = null; compare(null); setWindow(Object.keys(SCANS[S.scan].windows)[0]); $('tool').value = 'scroll'; if (S.big !== 'axial') setBig('axial'); draw(); };
  $('tabs').onclick = e => { const t = e.target.dataset.tab; if (t && vol) { S.tab = t; if (t === 'slice' && S.case) show(SCANS[S.scan].first); if (t === 'parts') delete $('list').dataset.scan; browse(); } };
  const size = new ResizeObserver(draw); size.observe($('stage')); size.observe($('thumbs'));
}
function route() {
  const h = location.hash.slice(1), id = Object.keys(SCANS).find(k => h === k || h.startsWith(k + '-')), q = ATLASES[new URLSearchParams(location.search).get('atlas')];
  // #abdomen-sweep and #head-sweep are reads whose own names begin with the scan's name.
  open(id ?? q?.scans[0] ?? 'head', id && h.length > id.length ? h.slice(id.length + 1) : null);
}
addEventListener('hashchange', route); route();

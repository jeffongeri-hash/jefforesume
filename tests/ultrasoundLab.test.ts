import { expect, test } from 'bun:test';
import { readFileSync } from 'fs';
import { surfaceNets } from '../src/data/ultrasoundLab/sdf';
import { advanceNeedle, needleStatus, needleTip, sweepToTip, withdrawNeedle } from '../src/data/ultrasoundLab/needle';
import { planeCoords, renderSonogram, structureAt } from '../src/data/ultrasoundLab/sonogram';
import type { LabState, ViewId } from '../src/data/ultrasoundLab/types';
import { NEEDLE_PLANS, NEEDLE_START } from '../src/data/ultrasoundLab/vascularScenes';
import { DISCLAIMER, LAB_PATH, MODULES, REFERENCES, VIEWS, buildScene, defaultState, getView, isViewId, prepareScene, probePose, screenLeftOf, viewLink, viewsOf } from '../src/data/ultrasoundLab/views';

const H = 200;
const run = (s: LabState) => { const scene = prepareScene(buildScene(s)); return { scene, pose: probePose(s), frame: renderSonogram(prepareScene(buildScene(s)), probePose(s), H) }; };
const px = (s: LabState, id: string) => { const { scene, frame } = run(s); const i = scene.structures.findIndex((x) => x.id === id); return i < 0 ? 0 : frame.pixels[i]; };
const st = (view: ViewId, patch: Partial<LabState> = {}): LabState => ({ ...defaultState(view), ...patch });

test('route, deep links and module inventory', () => {
  expect(LAB_PATH).toBe('/ultrasound-lab');
  expect(viewLink('ruq')).toBe('/ultrasound-lab?view=ruq');
  expect(viewsOf('fast').map((v) => v.id)).toEqual(['ruq', 'luq', 'pelvis-sag', 'pelvis-trans', 'subxiphoid', 'pleural-right', 'pleural-left', 'lung-right', 'lung-left']);
  expect(viewsOf('piv').map((v) => v.id)).toEqual(['piv']);
  expect(viewsOf('central').map((v) => v.id)).toEqual(['ij', 'subclavian', 'femoral']);
  expect(isViewId('nope')).toBe(false);
  expect(getView('nope').id).toBe('ruq');
  expect(MODULES.map((m) => m.label)).toEqual(['FAST / eFAST', 'Peripheral IV', 'Central line']);
});

test('every window has complete teaching content, references and the simulation disclaimer', () => {
  for (const v of VIEWS) for (const list of [v.acquisition, v.find, v.pitfalls]) { expect(list.length).toBeGreaterThanOrEqual(3); for (const t of list) expect(t.length).toBeGreaterThan(15); }
  expect(REFERENCES.map((r) => r.url)).toEqual(['https://www.acep.org/sonoguide/basic/fast', 'https://www.acep.org/sonoguide/procedures/vascular-access', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5572160/']);
  expect(DISCLAIMER).toMatch(/not patient data/); expect(DISCLAIMER).toMatch(/not procedural certification/); expect(DISCLAIMER).toMatch(/supervised education only/);
  expect(MODULES[0].limits.join(' ')).toMatch(/negative FAST does not exclude/i);
  expect(MODULES[2].limits.join(' ')).toMatch(/No fixed depths/);
  expect(getView('subxiphoid').pitfalls.join(' ')).toMatch(/effusion is not tamponade/i);
  expect(getView('lung-right').pitfalls.join(' ')).toMatch(/nonspecific/);
  expect(getView('piv').pitfalls.join(' ')).toMatch(/Compression alone is insufficient/);
  for (const id of ['ij', 'subclavian', 'femoral'] as const) expect(getView(id).acquisition.join(' ')).toMatch(/two planes before dilating/);
});

test('ED screen convention: cephalad at screen left for flank, longitudinal and lung; patient right for transverse and subxiphoid', () => {
  for (const id of ['ruq', 'luq', 'pelvis-sag', 'pleural-right', 'pleural-left', 'lung-right', 'lung-left'] as const) {
    expect(getView(id).screenLeft).toBe('Cephalad');
    expect(probePose(st(id)).lat[2]).toBeLessThan(-0.9);            // screen right = caudal
  }
  for (const id of ['pelvis-trans', 'subxiphoid'] as const) {
    expect(getView(id).screenLeft).toBe('Patient right');
    expect(probePose(st(id)).lat[0]).toBeGreaterThan(0.9);           // screen right = patient left
  }
  const sx = probePose(st('subxiphoid'));
  expect(sx.beam[0]).toBeGreaterThan(0); expect(sx.beam[2]).toBeGreaterThan(0.5);   // aimed toward the left shoulder
  expect(screenLeftOf(st('piv', { axis: 'b' }))).toBe('Needle entry side');
});

test('probe pose is orthonormal for every window, axis, sweep and tilt', () => {
  for (const v of VIEWS) for (const axis of ['a', 'b'] as const) for (const sweep of [-1, 0, 1]) for (const tilt of [-1, 0.5]) {
    const p = probePose(st(v.id, { axis, sweep, tilt }));
    const d = (a: readonly number[], b: readonly number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    expect(Math.abs(d(p.beam, p.lat))).toBeLessThan(1e-9); expect(Math.abs(d(p.beam, p.elev))).toBeLessThan(1e-9);
    expect(d(p.beam, p.beam)).toBeCloseTo(1, 9); expect(d(p.lat, p.lat)).toBeCloseTo(1, 9);
  }
});

test('the scan is a function of anatomy and probe only (no camera input) and is deterministic', () => {
  expect(renderSonogram.length).toBeLessThanOrEqual(4);
  const a = run(st('ruq')).frame, b = run(st('ruq')).frame;
  expect(Array.from(a.gray)).toEqual(Array.from(b.gray));
  const moved = run(st('ruq', { sweep: 0.6 })).frame;
  expect(Array.from(moved.gray)).not.toEqual(Array.from(a.gray));
});

test('image pixels and 3D mesh come from the same model: labelled pixels lie inside the structure, mesh vertices lie on its surface', () => {
  for (const id of ['ruq', 'subxiphoid', 'femoral'] as const) {
    const { scene, pose } = run(st(id));
    for (const [u, d] of [[0, pose.depth * 0.3], [0.5, pose.depth * 0.5], [-0.8, pose.depth * 0.6]]) {
      const p = [0, 1, 2].map((k) => pose.origin[k] + pose.lat[k] * u + pose.beam[k] * d) as [number, number, number];
      const i = structureAt(scene, p);
      if (i >= 0) expect(scene.structures[i].sdf(p)).toBeLessThan(0);
      expect(Math.abs(planeCoords(pose, p).e)).toBeLessThan(1e-9);
    }
    for (const s of scene.structures.slice(0, 4)) {
      const m = surfaceNets(s.sdf, s.box, s.cell);
      expect(m.indices.length).toBeGreaterThan(30);
      for (let k = 0; k < m.positions.length; k += 97 * 3) expect(Math.abs(s.sdf([m.positions[k], m.positions[k + 1], m.positions[k + 2]]))).toBeLessThan(m.cell * 1.2);
    }
  }
});

test('FAST normal versus finding changes both the anatomy model and the scan', () => {
  const cases: [ViewId, string][] = [['ruq', 'free-fluid'], ['luq', 'free-fluid'], ['pelvis-sag', 'free-fluid'], ['pelvis-trans', 'free-fluid'], ['subxiphoid', 'effusion'], ['pleural-right', 'pleural-fluid'], ['pleural-left', 'pleural-fluid'], ['lung-right', 'pleural-air'], ['lung-left', 'pleural-air']];
  for (const [view, id] of cases) {
    expect(buildScene(st(view)).structures.some((s) => s.id === id)).toBe(false);
    expect(buildScene(st(view, { finding: true })).structures.some((s) => s.id === id)).toBe(true);
    expect(px(st(view), id)).toBe(0);
    expect(px(st(view, { finding: true }), id)).toBeGreaterThan(20);
  }
  expect(buildScene(st('lung-right')).lungSliding).toBe(true);
  expect(buildScene(st('lung-right', { finding: true })).lungSliding).toBe(false);
});

test('structures genuinely enter and leave the plane as the probe moves', () => {
  expect(px(st('ruq'), 'kidney')).toBeGreaterThan(200);
  expect(px(st('ruq', { tilt: -1 }), 'kidney')).toBeLessThan(px(st('ruq'), 'kidney') / 2);   // fanned anterior, off the kidney
  expect(px(st('ruq', { tilt: -0.25 }), 'ivc')).toBeGreaterThan(px(st('ruq'), 'ivc'));
  expect(probePose(st('ruq', { tilt: -1 })).beam[1]).toBeGreaterThan(probePose(st('ruq')).beam[1]);   // 'Anterior' end of the slider is anterior
  const centre = (sweep: number) => { const { scene, frame } = run(st('lung-right', { sweep })); const col = Math.floor(frame.w / 2), ids = new Set<string>(); for (let y = 0; y < frame.h; y++) { const i = frame.ids[y * frame.w + col]; if (i >= 0) ids.add(scene.structures[i].id); } return ids; };
  expect(centre(0).has('pleura')).toBe(true); expect(centre(0).has('ribs')).toBe(false);
  expect(centre(0.773).has('ribs')).toBe(true); expect(centre(0.773).has('pleura')).toBe(false);   // rib shadow replaces the pleural line
  expect(px(st('femoral', { stage: 'anatomy', sweep: -0.9 }), 'profunda')).toBeGreaterThan(0);                     // distal: two arteries
  expect(px(st('femoral', { stage: 'anatomy', sweep: 0.5 }), 'profunda')).toBe(0);
  expect(px(st('pelvis-sag'), 'pubis')).toBeGreaterThan(0);
});

test('pleural fluid transmits sound so the spine appears above the diaphragm (spine sign emerges from the model)', () => {
  const normal = px(st('pleural-right', { sweep: 0.6 }), 'spine'), fluid = px(st('pleural-right', { sweep: 0.6, finding: true }), 'spine');
  expect(fluid).toBeGreaterThan(normal);
});

test('compression flattens the vein far more than the artery, in the model and on the scan', () => {
  for (const view of ['piv', 'ij', 'femoral'] as const) {
    const open = px(st(view, { stage: 'anatomy' }), 'target-vein'), shut = px(st(view, { stage: 'anatomy', compression: 1 }), 'target-vein');
    const artOpen = px(st(view, { stage: 'anatomy' }), 'artery'), artShut = px(st(view, { stage: 'anatomy', compression: 1 }), 'artery');
    expect(shut).toBeLessThan(open * 0.3);
    expect(artShut).toBeGreaterThan(artOpen * 0.7);
  }
});

test('IJ overlap control moves the carotid beneath the vein', () => {
  const x = (overlap: number) => { const { scene, frame } = run(st('ij', { overlap })); const v = scene.structures.findIndex((s) => s.id === 'target-vein'), a = scene.structures.findIndex((s) => s.id === 'artery'); return Math.abs(frame.anchors[v * 2] - frame.anchors[a * 2]); };
  expect(x(1)).toBeLessThan(x(0) * 0.4);
});

test('needle: shaft dot versus tip, advance locked without a visualised tip, posterior wall hazard', () => {
  const view = 'piv' as const, plan = NEEDLE_PLANS[view];
  let s = st(view, { stage: 'needle', needle: NEEDLE_START });
  let r = run(s), status = needleStatus(r.scene, r.pose, view, s.needle);
  expect(status.seen).toBe('none');                                  // probe sits ahead of the needle
  expect(status.canAdvance).toBe(false);
  expect(advanceNeedle(status, view, s.needle)).toBe(s.needle);      // refused
  const v = getView(view);
  const follow = () => { const p = probePose(s); const sw = sweepToTip(p, v.sweep.dir, v.sweep.range, s.sweep, needleTip(plan, s.needle)); expect(sw).not.toBeNull(); s = { ...s, sweep: sw! }; r = run(s); status = needleStatus(r.scene, r.pose, view, s.needle); };
  follow();
  expect(status.seen).toBe('tip'); expect(status.canAdvance).toBe(true);
  expect(px(s, 'needle')).toBeGreaterThan(0);
  // advance one step without moving the probe: the dot on screen is now shaft
  s = { ...s, needle: advanceNeedle(status, view, s.needle) }; r = run(s); status = needleStatus(r.scene, r.pose, view, s.needle);
  expect(s.needle).toBeCloseTo(NEEDLE_START + 0.2, 5);
  expect(status.seen).toBe('shaft'); expect(status.canAdvance).toBe(false); expect(status.beyondPlane).toBeGreaterThan(0.1);
  expect(px(s, 'needle')).toBeGreaterThan(0);                        // still a dot on screen — indistinguishable from a tip
  // walk the tip into the lumen
  let guard = 0;
  while (!status.tipInVein && guard++ < 40) { follow(); if (status.tipInVein) break; s = { ...s, needle: advanceNeedle(status, view, s.needle) }; }
  follow();
  expect(status.tipInVein).toBe(true); expect(status.posteriorWall).toBe(false);
  // keep going: through the back wall
  guard = 0;
  while (!status.posteriorWall && guard++ < 20) { s = { ...s, needle: advanceNeedle(status, view, s.needle) }; follow(); }
  expect(status.posteriorWall).toBe(true); expect(status.canAdvance).toBe(false);
  expect(status.headline).toMatch(/Posterior wall/);
  expect(withdrawNeedle(NEEDLE_START)).toBe(NEEDLE_START);
});

test('long axis: the whole needle is in plane on the needle line and lost when the probe slides off-plane', () => {
  for (const view of ['piv', 'ij', 'subclavian', 'femoral'] as const) {
    const on = st(view, { stage: 'needle', axis: 'b', needle: NEEDLE_PLANS[view].lumen });
    const r = run(on);
    expect(needleStatus(r.scene, r.pose, view, on.needle).seen).toBe('tip');
    expect(px(on, 'needle')).toBeGreaterThan(30);
    const offS = { ...on, sweep: 0.4 }, o = run(offS);
    expect(needleStatus(o.scene, o.pose, view, offS.needle).seen).toBe('none');
    expect(px(offS, 'needle')).toBe(0);
  }
});

test('central line stages: needle, guidewire in the target vein, catheter', () => {
  for (const view of ['ij', 'subclavian', 'femoral'] as const) {
    expect(getView(view).stages).toEqual(['anatomy', 'needle', 'wire', 'catheter']);
    const ids = (stage: LabState['stage']) => buildScene(st(view, { stage })).structures.filter((s) => s.role === 'device').map((s) => s.id);
    expect(ids('anatomy')).toEqual([]); expect(ids('needle')).toEqual(['needle']); expect(ids('wire')).toEqual(['needle', 'guidewire']); expect(ids('catheter')).toEqual(['catheter']);
    const vein = buildScene(st(view)).structures.find((s) => s.id === 'target-vein')!;
    for (const p of NEEDLE_PLANS[view].wirePath) expect(vein.sdf(p)).toBeLessThan(0);          // wire path stays inside the vein
    expect(buildScene(st(view, { stage: 'wire' })).structures.find((s) => s.id === 'guidewire')!.note).toMatch(/does not show where the tip/);
    expect(px(st(view, { stage: 'wire', axis: 'b' }), 'guidewire')).toBeGreaterThan(0);
  }
  const names = (v: ViewId) => buildScene(st(v)).structures.map((s) => s.id);
  expect(names('ij')).toEqual(expect.arrayContaining(['target-vein', 'artery', 'scm', 'pleura', 'nerve']));
  expect(names('subclavian')).toEqual(expect.arrayContaining(['target-vein', 'artery', 'clavicle', 'first-rib', 'pleura', 'nerve']));
  expect(names('femoral')).toEqual(expect.arrayContaining(['target-vein', 'artery', 'nerve', 'ligament']));
  expect(names('piv')).toEqual(expect.arrayContaining(['target-vein', 'artery', 'nerve', 'fascia', 'fat', 'skin']));
});

test('site wiring: lazy route, Procedures entry, POCUS atlas links (embed targets _top), sitemap source', () => {
  const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
  expect(read('src/App.tsx')).toMatch(/const UltrasoundLab = lazy\(\(\) => import\("\.\/pages\/UltrasoundLab"\)\)/);
  expect(read('src/App.tsx')).toContain('<Route path="/ultrasound-lab" element={<UltrasoundLab />} />');
  const posts = read('src/pages/AllPosts.tsx');
  expect(posts).toContain('href: "/ultrasound-lab"'); expect(posts).toContain('"ultrasound-lab": "Procedures"'); expect(posts).toContain('"pocus-atlas": "Procedures"');
  expect(read('src/pages/BlogDetail.tsx')).toContain('<a href="/ultrasound-lab">');
  expect(read('public/embeds/pocus-atlas.html')).toContain('<a href="/ultrasound-lab" target="_top"');
  expect(read('scripts/generate-sitemap.ts')).toContain('"/ultrasound-lab"');
  expect(read('src/pages/UltrasoundLab.tsx')).toContain('POCUS_ATLAS_PATH');
});

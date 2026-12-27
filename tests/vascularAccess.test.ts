import { describe, expect, it } from 'bun:test';
import { readFileSync } from 'fs';
import { DEVICES, DEVICE_BY_ID } from '../src/data/vascularAccess/devices';
import { AXILLARY_FOLD_Y, CAJ, ROUTES } from '../src/data/vascularAccess/routes';
import { TIP_SCENARIOS } from '../src/data/vascularAccess/tip';
import { CARE_FOR_DEVICE, CARE_PLANS } from '../src/data/vascularAccess/care';
import { COMPLICATIONS, QUIZ } from '../src/data/vascularAccess/complications';
import { ACR_VARIANTS, SCENARIOS, catheterVeinRatio, relativeFlow } from '../src/data/vascularAccess/selection';
import {
  SITES, SITE_BY_ID, dopplerComponent, initialState, needleGeometry, needleSighting, noFlow, shapeOf, structure, velocity,
  type SonoState,
} from '../src/data/vascularAccess/sono';
import { ALL_SOURCES, ASRA_ARTICLE, SOURCES } from '../src/data/vascularAccess/sources';

const gap = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

describe('device routes', () => {
  it('builds a continuous route for every device and variant', () => {
    for (const device of DEVICES) {
      for (const key of [device.route, ...(device.variants?.map((v) => v.route) ?? [])]) {
        const r = ROUTES[key]();
        expect(r.inside.length).toBeGreaterThan(1);
        expect(gap(r.outside[r.outside.length - 1], r.inside[0])).toBeLessThan(key === 'io' ? 0.05 : 0.004);
        if (key !== 'io') for (let i = 1; i < r.inside.length; i++) expect(gap(r.inside[i], r.inside[i - 1])).toBeLessThan(0.05);
      }
    }
  });

  it('keeps peripheral tips out of the chest and central tips at the right level', () => {
    for (const id of ['piv', 'extended', 'midline']) {
      expect(DEVICE_BY_ID.get(id)!.central).toBe(false);
      const tip = ROUTES[DEVICE_BY_ID.get(id)!.route]().tip;
      expect(tip[1]).toBeLessThan(AXILLARY_FOLD_Y);
      expect(tip[0]).toBeLessThan(-0.12); // still out in the right arm
    }
    for (const key of ['picc', 'cvc-ij', 'cvc-sc', 'tunneled', 'port', 'armport']) expect(gap(ROUTES[key]().tip, CAJ)).toBeLessThan(0.02);
    expect(ROUTES['cvc-fem']().tip[1]).toBeGreaterThan(1.03); // inferior vena cava
    expect(ROUTES['hd-tunneled']().tip[1]).toBeLessThan(CAJ[1]); // mid right atrium, below the junction
    expect(DEVICE_BY_ID.get('art-radial')!.central).toBe('none');
    expect(DEVICE_BY_ID.get('io')!.central).toBe('none');
  });

  it('draws a cuff only for tunnelled devices and a reservoir only for ports', () => {
    for (const device of DEVICES) {
      const r = ROUTES[device.route]();
      expect(!!r.cuff).toBe(['tunneled', 'hd-tunneled'].includes(device.id));
      expect(!!r.reservoir).toBe(['port', 'armport'].includes(device.id));
    }
  });

  it('ends each malposition somewhere other than the target', () => {
    const end = (id: string) => { const p = TIP_SCENARIOS.find((s) => s.id === id)!.path(); return p[p.length - 1]; };
    expect(gap(end('correct'), CAJ)).toBeLessThan(0.02);
    for (const s of TIP_SCENARIOS.filter((x) => x.id !== 'correct' && x.id !== 'retained-wire')) expect(gap(s.path()[s.path().length - 1], CAJ)).toBeGreaterThan(0.012);
    expect(end('ij')[1]).toBeGreaterThan(1.46);
    expect(end('contralateral')[0]).toBeGreaterThan(0.03);
    expect(end('deep')[1]).toBeLessThan(CAJ[1]);
    expect(TIP_SCENARIOS.filter((s) => s.wireInNeck).map((s) => s.id)).toEqual(['ij']);
  });
});

describe('selection rules', () => {
  it('follows Poiseuille and the catheter-to-vein diameter rule', () => {
    expect(relativeFlow(0.95, 32)).toBeCloseTo(1);
    expect(relativeFlow(1.9, 32)).toBeCloseTo(16);
    expect(relativeFlow(0.95, 64)).toBeCloseTo(0.5);
    expect(catheterVeinRatio(3, 3)).toBeCloseTo(1 / 3);
    expect(catheterVeinRatio(5, 3)).toBeGreaterThan(0.45);
  });

  it('keeps PICCs out of kidney-disease and dialysis choices', () => {
    for (const id of [2, 3, 7]) expect(ACR_VARIANTS.find((v) => v.id === id)!.ratings.find(([n]) => n === 'PICC')![1]).toBe('N');
    for (const s of SCENARIOS.filter((x) => ['ckd', 'rrt'].includes(x.id))) expect(['picc', 'midline', 'armport']).not.toContain(s.leading.device);
    expect(SCENARIOS.find((s) => s.id === 'shock')!.leading.device).toBe('piv');
  });
});

describe('ultrasound model', () => {
  const thickness = (state: SonoState) => { const site = SITE_BY_ID.get(state.site)!; return shapeOf(site, structure(site, site.target), state, state.z); };

  it('flattens a patent vein, not an artery or a thrombosed vein', () => {
    const open = initialState('arm');
    const pressed = { ...open, pressure: 1 };
    expect(thickness(pressed).rd / thickness(open).rd).toBeLessThan(0.1);
    expect(thickness({ ...pressed, scenario: 'dvt' }).rd / thickness({ ...open, scenario: 'dvt' }).rd).toBeGreaterThan(0.85);
    const site = SITE_BY_ID.get('arm')!;
    const artery = structure(site, 'brachial-a');
    expect(shapeOf(site, artery, pressed, open.z).rd / shapeOf(site, artery, open, open.z).rd).toBeGreaterThan(0.8);
  });

  it('cannot compress a vein hidden under the clavicle', () => {
    const hidden = { ...initialState('infraclav'), z: 56, pressure: 1 };
    expect(thickness(hidden).rd / thickness({ ...hidden, pressure: 0 }).rd).toBeCloseTo(1);
  });

  it('shows no colour at a right angle, and reverses it with the tilt', () => {
    const site = SITE_BY_ID.get('neck')!;
    const state = initialState('neck');
    const vein = structure(site, 'ijv'), artery = structure(site, 'carotid');
    expect(dopplerComponent(site, state, vein)).toBeCloseTo(0);
    const up = { ...state, tilt: 15 };
    expect(Math.sign(dopplerComponent(site, up, vein))).toBe(-Math.sign(dopplerComponent(site, up, artery)));
    expect(Math.sign(dopplerComponent(site, up, vein))).toBe(-Math.sign(dopplerComponent(site, { ...state, tilt: -15 }, vein)));
    expect(noFlow(site, { ...up, scenario: 'dvt' }, vein)).toBe(true);
  });

  it('gives flat, augmentable or absent spectral flow', () => {
    expect(velocity('peripheral-vein', 1, { occluded: true })).toBe(0);
    expect(velocity('peripheral-vein', 1, { proximalObstruction: true })).toBe(velocity('peripheral-vein', 3, { proximalObstruction: true }));
    expect(velocity('peripheral-vein', 1.7, { squeezeAt: 1 })).toBeGreaterThan(velocity('peripheral-vein', 1.7) + 0.4);
  });

  it('takes the needle through superficial, lumen and posterior wall, and hides the tip honestly', () => {
    for (const site of SITES) {
      const state = (advance: number): SonoState => ({ ...initialState(site.id), needle: { advance } });
      expect(needleGeometry(site, state(0.3))!.status).toBe('short');
      expect(needleGeometry(site, state(1))!.status).toBe('lumen');
      expect(needleSighting(site, state(1))).toBe('tip');
    }
    const arm = SITE_BY_ID.get('arm')!;
    const at = (advance: number, extra: Partial<SonoState> = {}): SonoState => ({ ...initialState('arm'), needle: { advance }, ...extra });
    expect(needleGeometry(arm, at(1.4))!.status).toBe('through');
    expect(needleSighting(arm, at(0.5))).toBe('none'); // not yet at the slice
    expect(needleSighting(arm, at(1.3))).toBe('shaft'); // dot on screen, true tip further on
    expect(needleSighting(arm, at(1, { angle: 90 }))).toBe('tip');
    expect(needleSighting(arm, at(1, { angle: 90, offset: initialState('arm').offset + 4 }))).toBe('off-axis');
  });
});

describe('content and navigation', () => {
  it('gives every device a care plan and sourced content', () => {
    for (const d of DEVICES) {
      expect(CARE_PLANS.some((p) => p.id === CARE_FOR_DEVICE[d.id])).toBe(true);
      expect(d.sources.length).toBeGreaterThan(0);
    }
    for (const c of COMPLICATIONS) for (const s of c.sources) expect(SOURCES[s]).toBeDefined();
    for (const q of QUIZ) expect(q.options[q.answer]).toBeDefined();
    expect(ALL_SOURCES.some((s) => s.url === ASRA_ARTICLE.url)).toBe(true);
  });

  it('registers the route and links to it from the menu, circulation atlas and both ultrasound pages', () => {
    const read = (p: string) => readFileSync(p, 'utf8');
    expect(read('src/App.tsx')).toContain('path="/vascular-access-atlas"');
    expect(read('src/components/Header.tsx')).toContain("href: '/vascular-access-atlas'");
    expect(read('src/pages/VascularAtlas.tsx')).toContain("to: '/vascular-access-atlas'");
    expect(read('public/embeds/pocus-atlas.html')).toContain('href="/vascular-access-atlas?view=ultrasound" target="_top"');
    expect(read('public/embeds/sonolab/index.html')).toContain('id="accessAtlas" target="_top"');
    expect(read('public/sitemap.xml')).toContain('https://jeffongeri.com/vascular-access-atlas<');
  });
});

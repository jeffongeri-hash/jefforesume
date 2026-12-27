import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import routes from '@/data/atlas3d/routes.json';
import { VESSELS, VESSEL_BY_ID, flowPath, tractOf as vesselTract } from '@/data/vascularAtlas/vessels';
import { STRUCTURES, tractOf, traceTo } from '@/data/nerveAtlas/structures';
import { buildTour, timeline, cameraAt, BLOOD_COLOR, bloodColorAt } from '@/data/vascularAtlas/tours';
import { allTourRoutes, type Destination } from '@/data/vascularAtlas/tourLegs';
import { poiseuille } from '@/data/vascularAtlas/physiology';
import { sensations } from '@/data/nerveAtlas/lidocaine';
import { dermatomeAt, territoryAt, SEG, type SurfacePoint } from '@/data/nerveAtlas/skin';
import { PATHWAYS } from '@/data/nerveAtlas/pathways';
import { CRANIAL_NERVES } from '@/data/nerveAtlas/cranial';
import { dist } from '@/lib/atlas3d/geometry';
import { EMERGENCY_RESOURCES, LONGITUDINAL_RESOURCES } from '@/data/clinicalResources';

const glbNames = (system: string) => {
  // the lighter copies the atlases load
  const file = readFileSync(`public/anatomy-models/atlas-lite/${system}.glb`);
  const json = JSON.parse(file.subarray(20, 20 + file.readUInt32LE(12)).toString('utf8'));
  return json.nodes.filter((n: { mesh?: number }) => n.mesh !== undefined).map((n: { name: string }) => n.name) as string[];
};
const DESTINATIONS: Destination[] = ['brain', 'arm', 'leg', 'kidney', 'gut'];

describe('reference mesh registries', () => {
  it('every vessel and nerve mesh exists in the self-hosted model', () => {
    const vessels = new Set(glbNames('cardiovascular')), nerves = new Set(glbNames('nervous'));
    expect(VESSELS.flatMap((v) => v.meshes).filter((m) => !vessels.has(m))).toEqual([]);
    expect(STRUCTURES.flatMap((s) => s.meshes).filter((m) => !nerves.has(m))).toEqual([]);
  });

  it('never mixes patient sides inside one structure or tract', () => {
    for (const s of STRUCTURES) for (const m of s.meshes) if (/\.[lr]$/.test(m) && s.side !== 'mid') expect(m.slice(-1)).toBe(s.side);
    expect([...tractOf('median.l')].every((id) => id.endsWith('.l'))).toBe(true);
  });

  it('covers all twelve cranial nerves with existing structures', () => {
    expect(CRANIAL_NERVES.map((n) => n.numeral)).toEqual(['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']);
    const ids = new Set(STRUCTURES.map((s) => s.id));
    expect(CRANIAL_NERVES.flatMap((n) => n.structures).every((id) => ids.has(id))).toBe(true);
  });
});

describe('plexus and pathway anatomy', () => {
  it('traces the median nerve from roots through trunk, division and cord', () => {
    expect(traceTo('median.l')).toEqual(['bp-roots.l', 'trunk-upper.l', 'antdiv-upper.l', 'cord-lateral.l', 'median.l']);
    expect(tractOf('cord-posterior.l').has('radial.l')).toBe(true);
    expect(tractOf('cord-posterior.l').has('axillary.l')).toBe(true);
    expect(tractOf('sciatic.l').has('deep-fibular.l')).toBe(true);
  });

  it('crosses spinothalamic fibres in the cord and dorsal-column fibres in the medulla', () => {
    const crossingHeight = (id: string) => {
      const path = PATHWAYS.find((p) => p.id === id)!.segments[1].points;
      return path.find((p) => p[0] < 0)![1];
    };
    expect(crossingHeight('spinothalamic')).toBeLessThan(1.5);
    expect(crossingHeight('dcml')).toBeGreaterThan(1.54);
  });
});

describe('circulation rules', () => {
  it('follows the arch and aortic branching pattern', () => {
    expect(VESSEL_BY_ID.get('cca.r')!.toward).toBe('brachiocephalic-trunk');
    expect(VESSEL_BY_ID.get('subclavian-a.r')!.toward).toBe('brachiocephalic-trunk');
    expect(VESSEL_BY_ID.get('cca.l')!.toward).toBe('arch');
    expect(VESSEL_BY_ID.get('subclavian-a.l')!.toward).toBe('arch');
    for (const id of ['left-gastric-a', 'splenic-a', 'common-hepatic-a']) expect(VESSEL_BY_ID.get(id)!.toward).toBe('celiac');
  });

  it('drains each venous bed in the right direction', () => {
    expect(VESSEL_BY_ID.get('gonadal-v.l')!.toward).toBe('renal-v.l');
    expect(VESSEL_BY_ID.get('gonadal-v.r')!.toward).toBe('ivc');
    expect(flowPath('smv')).toEqual(['smv', 'portal-v', 'hepatic-v', 'ivc-thoracic', 'ra']);
    expect(flowPath('great-saphenous-v.l')).toEqual(['great-saphenous-v.l', 'femoral-v.l', 'external-iliac-v.l', 'common-iliac-v.l', 'ivc', 'ivc-thoracic', 'ra']);
    expect(flowPath('small-saphenous-v.l')[1]).toBe('popliteal-v.l');
    expect(flowPath('posterior-tibial-a.l')[0]).toBe('lv');
    expect(vesselTract('popliteal-a.l').has('dorsalis-pedis.l')).toBe(true);
  });

  it('has a traced centreline for every tubular vessel', () => {
    const traced = routes.vessels as Record<string, number[][]>;
    expect(VESSELS.filter((v) => v.kind !== 'chamber' && !v.id.endsWith('-valve') && !(traced[v.id]?.length > 1)).map((v) => v.id)).toEqual([]);
    expect(Object.keys(routes.tours).sort()).toEqual(Object.keys(allTourRoutes()).sort());
  });

  it('runs every tour as one connected route from the correct chamber', () => {
    for (const dest of DESTINATIONS) for (const drain of ['deep', 'superficial'] as const) for (const kind of ['artery', 'vein', 'loop'] as const) {
      const steps = buildTour(kind, dest, drain);
      for (let i = 1; i < steps.length; i++) expect(dist(steps[i - 1].points[steps[i - 1].points.length - 1], steps[i].points[0]), `${kind} ${dest} ${steps[i].id}`).toBeLessThan(0.005);
      expect(steps[0].id).toBe(kind === 'vein' ? `cap-${dest}` : 'lv');
      if (kind === 'vein') expect(steps.map((s) => s.id)).toContain('lung-capillaries');
      if (kind === 'vein') expect(steps[steps.length - 1].id).toBe('la');
      if (kind === 'loop') expect(steps[steps.length - 1].id).toBe('mitral');
    }
  });

  it('traces neighbouring tour vessels close enough that no join jumps across the body', () => {
    // Raw traced legs, before buildTour bridges the small joints.
    for (const [tour, legs] of Object.entries(routes.tours as Record<string, { id: string; points: number[][] }[]>)) {
      for (let i = 1; i < legs.length; i++) {
        const a = legs[i - 1].points, b = legs[i].points;
        if (a.length && b.length) expect(dist(a[a.length - 1] as [number, number, number], b[0] as [number, number, number]), `${tour} ${legs[i].id}`).toBeLessThan(0.065);
      }
    }
  });

  it('keeps the guided camera continuous (no teleporting)', () => {
    const t = timeline(buildTour('loop', 'leg', 'deep'));
    let previous = cameraAt(t, 0).target;
    for (let i = 1; i <= 2000; i++) {
      const next = cameraAt(t, i / 2000).target;
      expect(dist(previous, next)).toBeLessThan(0.03);
      previous = next;
    }
  });

  it('colours the pulmonary circuit as the exception', () => {
    const steps = buildTour('vein', 'leg', 'deep');
    const colour = (id: string) => bloodColorAt(steps.find((s) => s.id === id)!, 0.5);
    expect(colour('pulmonary-trunk')).toBe(BLOOD_COLOR.deoxygenated);
    expect(colour('pv-li')).toBe(BLOOD_COLOR.oxygenated);
  });

  it('scales resistance with the inverse fourth power of radius', () => {
    expect(poiseuille(0.5).resistance).toBeCloseTo(16);
    expect(poiseuille(2).flow).toBeCloseTo(16);
  });
});

describe('local anaesthetic teaching rule', () => {
  const state = (level: 'low' | 'moderate' | 'high') => Object.fromEntries(sensations(level).map((s) => [s.name, s.state]));
  it('does not spare temperature when pain is blocked, while touch or movement can persist', () => {
    expect(state('moderate').Temperature).toBe('Lost');
    expect(state('moderate')['Sharp pain']).toBe('Lost');
    expect(state('moderate')['Touch / pressure']).not.toBe('Lost');
    expect(state('moderate').Movement).toBe('Preserved');
    expect(state('high').Movement).toBe('Lost');
  });
});

describe('surface maps', () => {
  const at = (p: Partial<SurfacePoint>): SurfacePoint => ({ segment: SEG.hand, left: true, t: 0.8, angle: 0, digit: 0, y: 1, absX: 0.2, ...p });
  it('places key dermatomes', () => {
    expect(dermatomeAt(at({ digit: 1 }))).toBe('C6');
    expect(dermatomeAt(at({ digit: 3 }))).toBe('C7');
    expect(dermatomeAt(at({ digit: 5 }))).toBe('C8');
    expect(dermatomeAt(at({ segment: SEG.trunk, y: 1.32, absX: 0.08 }))).toBe('T4');
    expect(dermatomeAt(at({ segment: SEG.trunk, y: 1.03, absX: 0.02 }))).toBe('T10');
    expect(dermatomeAt(at({ segment: SEG.leg, t: 0.8, angle: 280 }))).toBe('L4');
    expect(dermatomeAt(at({ segment: SEG.foot, t: 0.8, angle: 10, digit: 1 }))).toBe('L5');
  });
  it('keeps named nerve territories distinct from dermatomes', () => {
    expect(territoryAt(at({ digit: 2 }))).toBe('Median');
    expect(territoryAt(at({ digit: 5 }))).toBe('Ulnar');
    expect(territoryAt(at({ digit: 1, angle: 180, t: 0.4 }))).toBe('Radial');
  });
});

describe('navigation', () => {
  const app = readFileSync('src/App.tsx', 'utf8'), header = readFileSync('src/components/Header.tsx', 'utf8');
  it('links both atlases from the menu, atlas cards and sitemap', () => {
    for (const path of ['/nerve-atlas', '/vascular-atlas']) {
      expect(app).toContain(`path="${path}"`);
      expect(header).toContain(`href: '${path}'`);
      expect([...LONGITUDINAL_RESOURCES, ...EMERGENCY_RESOURCES].some((r) => r.path === path)).toBe(true);
      expect(readFileSync('public/sitemap.xml', 'utf8')).toContain(`https://jeffongeri.com${path}<`);
    }
  });
});

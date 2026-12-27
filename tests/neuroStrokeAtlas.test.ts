import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { cmap, emg, study } from '@/data/nerveAtlas/conduction';
import { COMPARISONS, DDX, LOCATIONS, PATTERNS, PATTERN_BY_ID, TIME_COURSES } from '@/data/nerveAtlas/neuropathy';
import { STRUCTURE_BY_ID } from '@/data/nerveAtlas/structures';
import { SEG, type SurfacePoint } from '@/data/nerveAtlas/skin';
import { MCA_VOLUME, mismatch, mttSeconds, simulate } from '@/data/strokeAtlas/perfusion';
import { mcaRanks, stateAt } from '@/data/strokeAtlas/maps';
import { SLICES, TISSUE, modelToPixel } from '@/data/strokeAtlas/slices';
import { aspectsScore } from '@/data/strokeAtlas/territories';
import { OCCLUSIONS, OCCLUSION_BY_ID, nihssItems } from '@/data/strokeAtlas/syndromes';
import { clotState } from '@/data/strokeAtlas/clot';
import { createElement, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import WindowTimeline from '@/components/strokeAtlas/WindowTimeline';
import { DrugCards, IndicationCompare } from '@/components/strokeAtlas/DrugReference';
import { DRUGS, TNK_BANDS } from '@/data/strokeAtlas/drugs';
import { OUTCOMES, STAGES, WINDOWS, curvesAt, frameAt, hoursFromProgress, progressFromHours } from '@/data/strokeAtlas/window';

const glbNames = (system: string) => {
  const file = readFileSync(`public/anatomy-models/atlas-lite/${system}.glb`);
  const json = JSON.parse(file.subarray(20, 20 + file.readUInt32LE(12)).toString('utf8'));
  return new Set<string>(json.nodes.filter((n: { mesh?: number }) => n.mesh !== undefined).map((n: { name: string }) => n.name));
};
const point = (p: Partial<SurfacePoint>): SurfacePoint => ({ segment: SEG.hand, left: true, t: 0.8, angle: 0, digit: 0, y: 1, absX: 0.2, ...p });

describe('neuropathy localisation', () => {
  it('only highlights nerves and muscles that exist in the reference model', () => {
    const muscles = glbNames('muscular');
    expect(PATTERNS.flatMap((p) => p.muscles.map((m) => `${m.muscle}.${m.side}`)).filter((m) => !muscles.has(m))).toEqual([]);
    expect(PATTERNS.flatMap((p) => p.structures).filter((s) => !STRUCTURE_BY_ID.has(s))).toEqual([]);
    for (const c of COMPARISONS) expect(PATTERN_BY_ID.has(c.a) && PATTERN_BY_ID.has(c.b)).toBe(true);
  });

  it('spares the thenar palm in carpal tunnel and the medial forearm in cubital tunnel', () => {
    expect(PATTERN_BY_ID.get('median')!.skin(point({ digit: 2 }))).toBe(true);
    expect(PATTERN_BY_ID.get('median')!.skin(point({ digit: 0 }))).toBe(false);
    const medialForearm = point({ segment: SEG.forearm, angle: 270, t: 0.7 });
    expect(PATTERN_BY_ID.get('ulnar')!.skin(medialForearm)).toBe(false);
    expect(PATTERN_BY_ID.get('c8t1')!.skin(medialForearm)).toBe(true);
  });

  it('uses inversion to separate L5 from a fibular palsy', () => {
    const inverts = (id: string) => PATTERN_BY_ID.get(id)!.muscles.some((m) => m.muscle === 'Tibialis posterior muscle');
    expect(inverts('l5')).toBe(true);
    expect(inverts('fibular')).toBe(false);
  });

  it('covers every location against every time course', () => {
    for (const l of LOCATIONS) for (const t of TIME_COURSES) expect(DDX[l][t.id].length).toBeGreaterThan(5);
  });
});

describe('nerve conduction teaching model', () => {
  const healthy = study('healthy', 1, 0);
  it('blocks across a compression while the nerve below still conducts, even late', () => {
    const s = study('neurapraxia', 2, 42);
    expect(s.distal.amplitude).toBeCloseTo(healthy.distal.amplitude, 5);
    expect(s.proximal.amplitude).toBeLessThan(s.distal.amplitude * 0.6);
  });
  it('slows demyelinated fibres', () => {
    expect(study('diffuse', 2, 90).velocity!).toBeLessThan(healthy.velocity! * 0.65);
    expect(study('segmental', 2, 21).flags).toContain('Temporal dispersion');
  });
  it('keeps the distal stump excitable early after an axon is cut, then loses it', () => {
    expect(cmap('axonotmesis', 2, 1, 'distal')).toEqual(cmap('healthy', 1, 0, 'distal'));
    expect(study('axonotmesis', 2, 21).distal.amplitude).toBeLessThan(healthy.distal.amplitude * 0.75);
  });
  it('shows fibrillations only after about three weeks of axon loss', () => {
    expect(emg('axonotmesis', 2, 10).spontaneous).toBe(false);
    expect(emg('axonotmesis', 2, 21).spontaneous).toBe(true);
    expect(emg('neurapraxia', 3, 42).spontaneous).toBe(false);
  });
});

describe('perfusion numbers and maps', () => {
  it('computes the worked example and handles a zero core', () => {
    expect(mismatch(15, 65).volume).toBe(50);
    expect(mismatch(15, 65).ratio!).toBeCloseTo(4.33, 2);
    expect(mismatch(0, 40)).toEqual({ volume: 40, ratio: null });
    expect(mttSeconds(4, 60)).toBe(4);
  });
  it('grows the core faster with poor collaterals and freezes it at reperfusion', () => {
    expect(simulate('poor', 3, null).core).toBeGreaterThan(simulate('good', 3, null).core);
    expect(simulate('moderate', 9, null).core).toBeGreaterThan(simulate('moderate', 2, null).core);
    const after = simulate('moderate', 12, 2);
    expect(after.infarct).toBe(simulate('moderate', 2, null).core);
    expect(after.hypoperfused).toBe(0);
    expect(after.ctpCore).toBe(0);
  });
  it('paints maps whose areas agree with the volumes shown', () => {
    const state = { core: 70, hypoperfused: 140, infarct: 70, reperfused: false };
    let total = 0, core = 0, hypo = 0;
    for (const ranks of mcaRanks('l').values()) for (const r of ranks) {
      if (r < 0) continue;
      total++;
      const s = stateAt(r, state);
      if (s === 'core') core++;
      if (s === 'core' || s === 'penumbra') hypo++;
    }
    expect((core / total) * MCA_VOLUME).toBeCloseTo(70, 0);
    expect((hypo / total) * MCA_VOLUME).toBeCloseTo(140, 0);
  });
  it('draws the patient’s right on the left of the image and only the affected side', () => {
    expect(modelToPixel(-0.03, 0)[0]).toBeLessThan(modelToPixel(0.03, 0)[0]);
    const ranks = mcaRanks('l').get('ganglionic')!;
    const width = 240;
    expect(ranks.every((r, i) => r < 0 || i % width >= width / 2)).toBe(true);
    expect(SLICES[1].labels.includes(TISSUE.thalamus)).toBe(true);
  });
});

describe('stroke syndromes and treatment logic', () => {
  it('scores ASPECTS from ten', () => {
    expect(aspectsScore([])).toBe(10);
    expect(aspectsScore(['M1', 'M1', 'I', 'PCA'])).toBe(8);
  });
  it('puts language on the dominant side and neglect on the other', () => {
    const left = OCCLUSION_BY_ID.get('m1')!.deficits('l'), right = OCCLUSION_BY_ID.get('m1')!.deficits('r');
    expect([left.body, left.speech, left.neglect]).toEqual(['r', 'global aphasia', false]);
    expect([right.body, right.neglect, right.speech.includes('aphasia')]).toEqual(['l', true, false]);
    expect(OCCLUSION_BY_ID.get('aca')!.deficits('l').leg).toBeGreaterThan(OCCLUSION_BY_ID.get('aca')!.deficits('l').arm);
  });
  it('gives lacunes no cortical signs and keeps posterior strokes visible despite few NIHSS items', () => {
    for (const o of OCCLUSIONS.filter((x) => x.group === 'Small vessel (lacunar)')) for (const side of ['l', 'r'] as const) {
      const d = o.deficits(side);
      expect([d.gaze, d.neglect, d.field, d.speech.includes('aphasia')]).toEqual([false, false, 'none', false]);
    }
    expect(nihssItems(OCCLUSION_BY_ID.get('pca')!.deficits('l'))).toEqual(['3 Visual fields']);
    expect(OCCLUSION_BY_ID.get('pica')!.deficits('l').crossed).toContain('left');
  });
  it('only lets a thrombolytic or thrombectomy remove an existing clot', () => {
    for (const t of ['none', 'anticoagulant', 'antiplatelet'] as const) expect(clotState(t, 1).clot).toBe(1);
    expect(clotState('lytic', 1).clot).toBe(0);
    expect(clotState('thrombectomy', 1).flow).toBe(1);
    expect(clotState('anticoagulant', 1).growth).toBe(0);
  });
});

const html = (element: ReactElement) => renderToStaticMarkup(createElement(MemoryRouter, null, element));
const drug = (id: string) => DRUGS.find((d) => d.id === id)!;

describe('why the window: time and tissue', () => {
  it('infarcts a fast progressor sooner and leaves less infarct with earlier reperfusion', () => {
    for (const h of [0.5, 2, 6, 24]) expect(frameAt('fast', 'none', h).infarct).toBeGreaterThan(frameAt('slow', 'none', h).infarct);
    for (const p of ['fast', 'slow'] as const) {
      const [early, late, none] = (['early', 'late', 'none'] as const).map((o) => frameAt(p, o, 24).infarct);
      expect(early).toBeLessThan(late);
      expect(late).toBeLessThanOrEqual(none);
    }
  });
  it('separates recanalisation from reperfusion', () => {
    const noReflow = frameAt('fast', 'noReflow', 24), reflow = frameAt('fast', 'early', 24);
    expect([noReflow.open, noReflow.reperfused]).toEqual([true, false]);
    expect(noReflow.infarct).toBeGreaterThan(reflow.infarct);
    expect(noReflow.infarct).toBeLessThan(frameAt('fast', 'none', 24).infarct);
  });
  it('has salvageable tissue from the start and no point where a slow progressor has none', () => {
    for (const h of [0, 4.5, 9, 24]) expect(frameAt('slow', 'none', h).salvageable).toBeGreaterThan(0);
    expect(curvesAt('fast', 'none', 12).bleeding).toBeGreaterThan(curvesAt('fast', 'none', 1).bleeding);
    expect(OUTCOMES.none.openAt).toBeNull();
    for (const h of [0, 1.5, 4.5, 9, 24]) expect(hoursFromProgress(progressFromHours(h))).toBe(h);
    expect(STAGES.map((s) => s.fate)).toContain('Potentially reversible');
    expect(STAGES.find((s) => s.id === 'death')!.fate).toBe('Permanent tissue loss');
  });
  it('shows the label window, the guideline window and the imaging-selected pathways on the timeline', () => {
    const page = html(createElement(WindowTimeline));
    for (const text of ['within 3 h of symptom onset', 'within 4.5 h of onset or last known well', '4.5–9 h from last known well', 'COR 2b', 'not a cliff', 'Nothing here is automatic eligibility']) expect(page).toContain(text);
    expect(WINDOWS.find((w) => w.id === 'lvo24')!.cor).toBe('COR 2b');
  });
});

describe('why the window: medicines', () => {
  it('keeps each drug on its own routes', () => {
    expect(drug('tnk').routes).toEqual(['IV bolus']);
    expect(drug('alteplase').routes).toEqual(['IV bolus', 'IV infusion']);
    expect(drug('cathflo').routes).toEqual(['Catheter instillation']);
    expect(drug('ufh').routes).toContain('SQ');
    expect(drug('enoxaparin').routes).toContain('SQ');
    expect(drug('atorvastatin').routes).toEqual(['PO']);
    for (const d of DRUGS) for (const u of d.uses) for (const r of u.route) expect(d.routes).toContain(r);
  });
  it('separates the stroke bands from the STEMI bands', () => {
    expect(TNK_BANDS.map((b) => b.stroke)).toEqual(['15 mg', '17.5 mg', '20 mg', '22.5 mg', '25 mg']);
    expect(TNK_BANDS.map((b) => b.stemi)).toEqual(['30 mg', '35 mg', '40 mg', '45 mg', '50 mg']);
  });
  it('words the label (3 h) apart from the guideline (4.5 h) and shows contraindications', () => {
    for (const id of ['tnk', 'alteplase']) {
      const [label, guideline] = drug(id).uses;
      expect([label.basis, label.dose.includes('Within 3 h')]).toEqual(['FDA label', true]);
      expect([guideline.basis, guideline.dose.includes('up to 4.5 h')]).toEqual(['Guideline', true]);
    }
    const page = html(createElement(DrugCards));
    for (const text of ['Contraindications and cautions', 'within 2 months', 'Never SQ, IM, PO', 'not all given together', 'US label versus guideline', 'No US label indication for pulmonary embolism']) expect(page).toContain(text);
  });
  it('compares stroke, heart attack, PE and VTE without a calculator', () => {
    const page = html(createElement(IndicationCompare));
    for (const text of ['Acute ischaemic stroke', 'STEMI', 'High-risk pulmonary embolism', 'VTE treatment or prevention', '100 mg over 2 h', 'enoxaparin 40 mg daily']) expect(page).toContain(text);
    expect(page).not.toContain('<input');
  });
});

describe('navigation', () => {
  const app = readFileSync('src/App.tsx', 'utf8'), header = readFileSync('src/components/Header.tsx', 'utf8');
  it('links the stroke atlas and neuropathy lab from the menu and sitemap', () => {
    expect(app).toContain('path="/stroke-atlas"');
    expect(header).toContain("href: '/stroke-atlas'");
    expect(header).toContain("href: '/nerve-atlas?view=neuropathy'");
    expect(readFileSync('public/sitemap.xml', 'utf8')).toContain('https://jeffongeri.com/stroke-atlas<');
  });
});

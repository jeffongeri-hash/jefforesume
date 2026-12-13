import { describe, expect, test } from 'bun:test';
import { cardiacCycleState, heartMetrics, heartPhaseAt, HEART_PHASES, HF_CLASSIFICATIONS, HF_CLINICAL_NOTES, HF_MEDICATIONS, HF_PHENOTYPES, valveStateAt } from '../src/data/commonDisease/heartFailure';
import { ORGAN_LESSONS, organPhaseIndex } from '../src/data/commonDisease/organLessons';
import { RESPIRATORY_MEDS } from '../src/data/commonDisease/respiratoryMedications';
import { advanceAnatomyTime } from '../src/components/common-disease/useAnatomyPlayback';

describe('safe animation playback', () => {
  test('a negative first-frame delta never produces negative time', () => {
    expect(advanceAnatomyTime(0,-0.005,1,4)).toEqual({time:0,playing:true});
  });
  test('large frame gaps are capped and completion stops rather than autoplaying another cycle', () => {
    expect(advanceAnatomyTime(0.5,2,1,4).time).toBeCloseTo(0.52,3);
    expect(advanceAnatomyTime(0.999,0.02,1,4)).toEqual({time:0,playing:false});
  });
});

describe('heart failure arithmetic and phenotype examples', () => {
  test('normal example computes SV, EF and CO exactly', () => {
    const m = heartMetrics('normal');
    expect(m.sv).toBe(70); expect(m.ef).toBeCloseTo(58.3333, 3); expect(m.co).toBeCloseTo(5.04, 3);
  });
  test('HFrEF example is dilated with EF <=40', () => {
    const m = heartMetrics('hfref');
    expect(m.sv).toBe(45); expect(m.ef).toBe(25); expect(m.co).toBeCloseTo(3.96, 3); expect(HF_PHENOTYPES.hfref.remodeling).toBe('dilated');
  });
  test('HFpEF example has preserved EF and concentric remodeling without implying normal SV', () => {
    const m = heartMetrics('hfpef');
    expect(m.sv).toBe(54); expect(m.ef).toBe(60); expect(m.sv).toBeLessThan(heartMetrics('normal').sv); expect(HF_PHENOTYPES.hfpef.remodeling).toBe('concentric');
  });
  test('heart-rate control changes only illustrative CO arithmetic', () => {
    expect(heartMetrics('normal', 100).co).toBeCloseTo(7, 3); expect(heartMetrics('normal', 100).sv).toBe(70);
  });
});

describe('cardiac cycle valve events and PV-loop physiology', () => {
  test('five phases appear in the requested order', () => {
    expect(HEART_PHASES.map(p => p.id)).toEqual(['filling','atrial','contraction','ejection','relaxation']);
    expect([0.1,0.5,0.64,0.75,0.9].map(heartPhaseAt)).toEqual([0,1,2,3,4]);
  });
  test('AV valves open only during filling and atrial systole', () => {
    expect(valveStateAt(0.1)).toEqual({ av: true, semilunar: false }); expect(valveStateAt(0.5)).toEqual({ av: true, semilunar: false });
    expect(valveStateAt(0.64)).toEqual({ av: false, semilunar: false }); expect(valveStateAt(0.75)).toEqual({ av: false, semilunar: true }); expect(valveStateAt(0.9)).toEqual({ av: false, semilunar: false });
  });
  test('isovolumetric phases keep LV volume constant', () => {
    const p = HF_PHENOTYPES.normal;
    expect(cardiacCycleState('normal',0.62).volume).toBe(p.edv); expect(cardiacCycleState('normal',0.67).volume).toBe(p.edv);
    expect(cardiacCycleState('normal',0.89).volume).toBe(p.esv); expect(cardiacCycleState('normal',0.97).volume).toBe(p.esv);
  });
  test('filling raises volume and ejection lowers it', () => {
    expect(cardiacCycleState('normal',0.4).volume).toBeGreaterThan(cardiacCycleState('normal',0.02).volume);
    expect(cardiacCycleState('normal',0.84).volume).toBeLessThan(cardiacCycleState('normal',0.7).volume);
  });
  test('HFpEF filling curve produces higher pressure than normal at the same normalized filling fraction', () => {
    const normal = cardiacCycleState('normal',0.3); const hfpef = cardiacCycleState('hfpef',0.3);
    expect(hfpef.pressure / HF_PHENOTYPES.hfpef.edv).toBeGreaterThan(normal.pressure / HF_PHENOTYPES.normal.edv);
  });
});

describe('guideline labels and clinical safety content', () => {
  test('US 2022 thresholds exactly match requested definitions', () => {
    const rows = HF_CLASSIFICATIONS[0].rows;
    expect(rows).toContainEqual(['HFrEF','LVEF ≤40%']); expect(rows).toContainEqual(['HFmrEF','LVEF 41–49%']); expect(rows).toContainEqual(['HFpEF','LVEF ≥50%']); expect(rows).toContainEqual(['HFimpEF','Previous LVEF ≤40%, follow-up LVEF >40%']);
  });
  test('differing ESC 2026 taxonomy is separately labeled', () => {
    expect(HF_CLASSIFICATIONS[1].system).toContain('ESC 2026'); expect(HF_CLASSIFICATIONS[1].rows).toContainEqual(['HFrEF','LVEF <50%']); expect(HF_CLASSIFICATIONS[1].rows).toContainEqual(['HFpEF','LVEF ≥50%']);
  });
  test('HFpEF requires objective filling-pressure evidence and diastolic dysfunction is not equated with HFpEF', () => {
    expect(HF_CLINICAL_NOTES[0].text).toContain('objective evidence of elevated filling pressure'); expect(HF_CLINICAL_NOTES[1].text).toContain('can coexist with HFrEF');
  });
  test('beta blockers name the three evidence-based HFrEF agents and unstable cautions', () => {
    const beta = HF_MEDICATIONS.find(m => m.id === 'beta')!;
    expect(beta.phenotype).toContain('Metoprolol succinate, carvedilol or bisoprolol'); expect(beta.acute).toContain('Do not initiate or up-titrate in shock or unstable decompensation'); expect(beta.phenotype).toContain('chronotropic incompetence');
  });
  test('ARNI transition includes 36-hour ACE inhibitor washout', () => {
    expect(HF_MEDICATIONS.find(m => m.id === 'raas')!.monitoring).toContain('36-hour washout');
  });
});

describe('requested anatomy-first lesson coverage', () => {
  test('all six new organ lessons have four phases, targets, limits and authoritative sources', () => {
    expect(Object.keys(ORGAN_LESSONS).sort()).toEqual(['bph','ckd','diabetes','dyslipidemia','hypertension','pop']);
    for (const lesson of Object.values(ORGAN_LESSONS)) { expect(lesson.phases).toHaveLength(4); expect(lesson.medications.length).toBeGreaterThanOrEqual(3); expect(lesson.limits.length).toBeGreaterThanOrEqual(3); expect(lesson.sources.every(s => s.url.startsWith('https://'))).toBe(true); }
  });
  test('diabetes distinguishes absolute T1 deficiency from T2 resistance and includes GLUT4/liver', () => {
    const dm = ORGAN_LESSONS.diabetes; expect(dm.variants.map(v=>v.id)).toEqual(['type2','type1']); expect(Object.keys(dm.structures)).toEqual(['pancreas','insulin','glut4','liver','kidney']); expect(dm.variants[1].hint).toContain('absolute insulin deficiency');
  });
  test('SGLT2 and ezetimibe highlight kidney and intestine rather than incorrect organs', () => {
    expect(ORGAN_LESSONS.diabetes.medications.find(m=>m.id==='sglt2')!.structure).toBe('kidney');
    expect(ORGAN_LESSONS.dyslipidemia.medications.find(m=>m.id==='ezetimibe')!.structure).toBe('intestine');
  });
  test('prolapse keeps three compartments and correct sagittal structures', () => {
    const pop = ORGAN_LESSONS.pop; expect(pop.variants.map(v=>v.id)).toEqual(['anterior','apical','posterior']); expect(Object.keys(pop.structures)).toEqual(['bladder','uterus','rectum','pelvicFloor']);
  });
  test('respiratory medicine targets map to real structures in the reused scene', () => {
    expect(RESPIRATORY_MEDS.asthma.some(m=>m.structure==='muscle')).toBe(true); expect(RESPIRATORY_MEDS.copd.some(m=>m.structure==='alveoli')).toBe(true);
  });
  test('phase helper clamps to the four static teaching sections', () => {
    expect([0,0.25,0.5,0.75,0.999].map(organPhaseIndex)).toEqual([0,1,2,3,3]);
  });
});

import { describe, expect, test } from 'bun:test';
import {
  ADVANCED_LESSONS, ADVANCED_LESSON_IDS, advancedPhaseIndex, advancedState,
  atrialFibrillationState, aorticValveState, bppvCanalState, defaultInterventionFor,
} from '../src/data/commonDisease/advancedLessons';
import { ANATOMY_LESSON_COUNT, BASE_ANATOMY_LESSON_IDS, BEHAVIORAL_HEALTH_LESSON_IDS, COMMON_DISEASE_LESSON_IDS } from '../src/data/commonDisease/atlasCoverage';

const expected43 = [
  'hfref-systolic-heart-failure','hfpef-diastolic-heart-failure','hfmref-and-hfimpef','right-sided-heart-failure','fluid-retention-peripheral-edema','hypertension','hyperlipidemia-dyslipidemia','stable-coronary-artery-disease','atrial-fibrillation','aortic-stenosis',
  'asthma','copd-chronic-bronchitis','emphysema','obstructive-sleep-apnea','community-acquired-pneumonia',
  'type-1-diabetes','type-2-diabetes','prediabetes','obesity-metabolic-dysfunction','hypothyroidism','hyperthyroidism',
  'chronic-kidney-disease','urinary-retention','benign-prostatic-hyperplasia','pelvic-organ-prolapse','urinary-incontinence','uncomplicated-cystitis',
  'gerd','peptic-ulcer-disease','gallstones-biliary-colic','masld-and-cirrhosis','constipation','inflammatory-bowel-disease',
  'migraine','epilepsy','benign-paroxysmal-positional-vertigo',
  'osteoarthritis','rheumatoid-arthritis','gout','iron-deficiency-anemia','vitamin-b12-deficiency',
  'major-depressive-disorder','generalized-anxiety-disorder',
];

describe('complete existing-route coverage', () => {
  test('all 43 actual lesson IDs have a named replacement and no generic fallback remains', () => {
    expect(COMMON_DISEASE_LESSON_IDS).toHaveLength(43);
    expect(new Set(COMMON_DISEASE_LESSON_IDS).size).toBe(43);
    expect([...COMMON_DISEASE_LESSON_IDS].sort()).toEqual([...expected43].sort());
  });
  test('41 medical routes are anatomy-led and two behavioral routes use formulation-based teaching', () => {
    expect(ANATOMY_LESSON_COUNT).toBe(41);
    expect(BASE_ANATOMY_LESSON_IDS).toHaveLength(14);
    expect(ADVANCED_LESSON_IDS).toHaveLength(27);
    expect(BEHAVIORAL_HEALTH_LESSON_IDS).toEqual(['major-depressive-disorder','generalized-anxiety-disorder']);
  });
  test('every advanced lesson has four phases, anatomy, three targets, sources, red flags and limits', () => {
    for (const id of ADVANCED_LESSON_IDS) {
      const lesson = ADVANCED_LESSONS[id];
      expect(lesson.phases).toHaveLength(4);
      expect(Object.keys(lesson.structures).length).toBeGreaterThanOrEqual(4);
      expect(lesson.medications.length).toBeGreaterThanOrEqual(3);
      expect(lesson.sources.length).toBeGreaterThanOrEqual(2);
      expect(lesson.limits.length).toBeGreaterThanOrEqual(3);
      expect(lesson.redFlags.length).toBeGreaterThan(40);
      expect(lesson.variants.length).toBeGreaterThanOrEqual(2);
      expect(lesson.sources.every(source => source.url.startsWith('https://'))).toBe(true);
    }
  });
  test('every intervention target resolves to a real selectable structure', () => {
    for (const id of ADVANCED_LESSON_IDS) {
      const lesson = ADVANCED_LESSONS[id];
      for (const med of lesson.medications) expect(lesson.structures[med.structure], `${id}/${med.id}`).toBeDefined();
      for (const variant of lesson.variants) expect(lesson.medications.some(med => med.id === defaultInterventionFor(id, variant.id)), `${id}/${variant.id}`).toBe(true);
    }
  });
});

describe('cardiovascular state and clinical distinctions', () => {
  test('AF rate control lowers AV transmission without restoring atrial coordination or eliminating LAA stasis', () => {
    const uncontrolled = atrialFibrillationState(0.8, false, false);
    const controlled = atrialFibrillationState(0.8, false, true);
    expect(controlled.avTransmission).toBeLessThan(uncontrolled.avTransmission);
    expect(controlled.atrialCoordination).toBe(uncontrolled.atrialCoordination);
    expect(controlled.atrialCoordination).toBe(0);
    expect(controlled.laaStasis).toBeGreaterThan(0);
    expect(ADVANCED_LESSONS['atrial-fibrillation'].medications.find(m => m.id === 'anticoag')!.mechanism).toContain('not by the perceived regularity');
  });
  test('normal AF reference preserves coordinated atria and no LAA stasis', () => {
    expect(atrialFibrillationState(0.8, true)).toMatchObject({ atrialCoordination: 1, avTransmission: 1, laaStasis: 0 });
  });
  test('aortic stenosis restricts opening and creates progressive LV hypertrophy', () => {
    const normal = aorticValveState(0.8, true);
    const disease = aorticValveState(0.8, false);
    expect(normal.opening).toBe(1); expect(normal.hypertrophy).toBe(0);
    expect(disease.opening).toBeLessThan(0.3); expect(disease.hypertrophy).toBeGreaterThan(0);
  });
  test('bicuspid comparison has two cusps rather than relabeling three calcified cusps', () => {
    expect(aorticValveState(0.5, false, false).cuspCount).toBe(3);
    expect(aorticValveState(0.5, false, true).cuspCount).toBe(2);
  });
  test('right HF includes RV afterload, systemic veins and renal retention as separate structures', () => {
    expect(Object.keys(ADVANCED_LESSONS['right-sided-heart-failure'].structures)).toEqual(['rv','pulmonary','veins','kidney']);
  });
  test('edema has hydrostatic, oncotic and lymphatic variants and does not mandate diuresis', () => {
    expect(ADVANCED_LESSONS['fluid-retention-peripheral-edema'].variants.map(v => v.id)).toEqual(['hydrostatic','oncotic','lymphatic']);
    expect(ADVANCED_LESSONS['fluid-retention-peripheral-edema'].medications[0].caution).toContain('Not every swollen leg is fluid overload');
  });
});

describe('GI mechanism branches stay anatomically distinct', () => {
  test('PUD separates ulcer, bleeding and full-thickness perforation', () => {
    expect(ADVANCED_LESSONS['peptic-ulcer-disease'].variants.map(v => v.id)).toEqual(['ulcer','duodenal','bleeding','perforation']);
    expect(ADVANCED_LESSONS['peptic-ulcer-disease'].limits[1]).toContain('not sequential certainties');
  });
  test('gallstone variants distinguish cystic, CBD and ampullary obstruction', () => {
    expect(ADVANCED_LESSONS['gallstones-biliary-colic'].variants.map(v => v.id)).toEqual(['cystic','cholecystitis','cbd','ampulla']);
    expect(Object.keys(ADVANCED_LESSONS['gallstones-biliary-colic'].structures)).toEqual(['gallbladder','liver','cbd','pancreas']);
  });
  test('IBD contrasts continuous mucosal UC with skip transmural Crohn and fistulizing complications', () => {
    const ibd = ADVANCED_LESSONS['inflammatory-bowel-disease'];
    expect(ibd.variants.map(v => v.id)).toEqual(['uc','crohn']);
    expect(ibd.structures.distribution.explanation).toContain('continuously from rectum');
    expect(ibd.structures.wall.explanation).toContain('strictures and penetrating complications');
  });
  test('constipation separates slow transit from outlet dyssynergia and biofeedback', () => {
    expect(ADVANCED_LESSONS.constipation.variants.map(v => v.id)).toEqual(['transit','outlet']);
    expect(ADVANCED_LESSONS.constipation.medications.find(m => m.id === 'biofeedback')!.structure).toBe('pelvicFloor');
  });
});

describe('endocrine, neurologic, joint, blood and GU safety rules', () => {
  test('hyperthyroidism separates Graves synthesis, thyroiditis release and nodular autonomy', () => {
    const lesson = ADVANCED_LESSONS.hyperthyroidism;
    expect(lesson.variants.map(v => v.id)).toEqual(['graves','thyroiditis','nodular','subclinical']);
    expect(lesson.medications.find(m => m.id === 'thionamide')!.caution).toContain('not useful for hormone already released');
  });
  test('central hypothyroidism warns that TSH alone can mislead', () => {
    const lesson = ADVANCED_LESSONS.hypothyroidism;
    expect(lesson.variants.map(v => v.id)).toEqual(['primary','central','subclinical']);
    expect(lesson.variants[1].hint).toContain('TSH alone can mislead');
  });
  test('Epley is appropriate only for posterior-canal BPPV in this lesson', () => {
    expect(bppvCanalState('posterior',0.8).epleyAppropriate).toBe(true);
    expect(bppvCanalState('horizontal',0.8).epleyAppropriate).toBe(false);
    expect(bppvCanalState('central',0.8)).toMatchObject({ canal: 'none', otoconiaInCanal: 0, epleyAppropriate: false });
    expect(defaultInterventionFor('benign-paroxysmal-positional-vertigo','posterior')).toBe('epley');
    expect(defaultInterventionFor('benign-paroxysmal-positional-vertigo','horizontal')).toBe('roll');
    expect(defaultInterventionFor('benign-paroxysmal-positional-vertigo','central')).toBe('central');
  });
  test('variant changes never leave a contradictory intervention highlighted', () => {
    expect(defaultInterventionFor('gallstones-biliary-colic','cbd')).toBe('ercp');
    expect(defaultInterventionFor('peptic-ulcer-disease','perforation')).toBe('perforation');
    expect(defaultInterventionFor('inflammatory-bowel-disease','crohn')).toBe('advanced');
    expect(defaultInterventionFor('urinary-incontinence','overflow')).toBe('retention');
    expect(defaultInterventionFor('hyperthyroidism','thyroiditis')).toBe('beta');
  });
  test('migraine aura is optional and epilepsy distinguishes focal from generalized onset', () => {
    expect(ADVANCED_LESSONS.migraine.variants.map(v => v.id)).toEqual(['without-aura','with-aura']);
    expect(ADVANCED_LESSONS.epilepsy.variants.map(v => v.id)).toEqual(['focal','generalized','spread']);
    expect(ADVANCED_LESSONS.epilepsy.medications.map(m => m.id)).toContain('rescue');
  });
  test('gout explicitly warns that crystals do not exclude infection', () => {
    expect(ADVANCED_LESSONS.gout.medications.find(m => m.id === 'aspirate')!.caution).toContain('Crystals do not exclude infection');
    expect(ADVANCED_LESSONS['rheumatoid-arthritis'].structures.pannus).toBeDefined();
    expect(ADVANCED_LESSONS.osteoarthritis.structures.osteophyte).toBeDefined();
  });
  test('B12 lesson keeps ileal absorption, marrow and myelin distinct and warns against folate-only treatment', () => {
    expect(Object.keys(ADVANCED_LESSONS['vitamin-b12-deficiency'].structures)).toEqual(['stomach','ileum','marrow','myelin']);
    expect(ADVANCED_LESSONS['vitamin-b12-deficiency'].limits[1]).toContain('without macrocytosis');
    expect(ADVANCED_LESSONS['vitamin-b12-deficiency'].phases[3].text).toContain('avoid folate-only therapy');
  });
  test('iron deficiency includes early normocytic limitation and source evaluation', () => {
    expect(ADVANCED_LESSONS['iron-deficiency-anemia'].limits[2]).toContain('early deficiency may not change MCV');
    expect(ADVANCED_LESSONS['iron-deficiency-anemia'].medications.map(m => m.id)).toContain('source');
  });
  test('urinary incontinence and cystitis variants preserve subtype and complicated contexts', () => {
    expect(ADVANCED_LESSONS['urinary-incontinence'].variants.map(v => v.id)).toEqual(['stress','urge','overflow']);
    expect(ADVANCED_LESSONS['uncomplicated-cystitis'].variants.map(v => v.id)).toEqual(['cystitis','ascending']);
    expect(ADVANCED_LESSONS['uncomplicated-cystitis'].limits[2]).toContain('not an inevitable consequence');
  });
});

describe('shared animation state and emergency cross-links', () => {
  test('phase helper clamps four static phases and normal reference has no pathology or intervention', () => {
    expect([0,0.25,0.5,0.75,0.999].map(advancedPhaseIndex)).toEqual([0,1,2,3,3]);
    expect(advancedState(0.9,true)).toEqual({ phase: 3, onset: 0, progression: 0, intervention: 0 });
  });
  test('disease state progresses without exceeding one', () => {
    const state = advancedState(0.999);
    expect(state).toMatchObject({ phase: 3, onset: 1, progression: 1 });
    expect(state.intervention).toBeGreaterThan(0.97); expect(state.intervention).toBeLessThanOrEqual(1);
  });
  test('emergency links reuse existing lessons rather than duplicating them', () => {
    expect(ADVANCED_LESSONS['peptic-ulcer-disease'].related?.to).toBe('/pathophysiology-atlas/bowel-perforation');
    expect(ADVANCED_LESSONS['stable-coronary-artery-disease'].related?.to).toBe('/pathophysiology-atlas/lad-infarction');
    expect(ADVANCED_LESSONS.epilepsy.related?.to).toBe('/pathophysiology-atlas/status-epilepticus');
  });
});

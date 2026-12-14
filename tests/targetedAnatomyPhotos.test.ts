import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import HeartCutaway from '@/components/common-disease/HeartCutaway';
import AirwayScene from '@/components/common-disease/AirwayAlveolarAnatomyScene';
import ThyroidAxisScene from '@/components/common-disease/ThyroidAxisScene';
import ChronicKidneyScene from '@/components/common-disease/ChronicKidneyScene';
import GerdScene from '@/components/common-disease/GerdScene';
import PepticUlcerScene from '@/components/common-disease/PepticUlcerScene';
import IbdScene from '@/components/common-disease/IbdScene';
import LiverScene from '@/components/common-disease/LiverScene';
import BiliaryScene from '@/components/common-disease/BiliaryScene';
import EpilepsyScene from '@/components/common-disease/EpilepsyScene';
import BppvScene from '@/components/common-disease/BppvScene';
import JointDiseaseScenes from '@/components/common-disease/JointDiseaseScenes';
import { RV_VARIANTS, rvMetrics } from '@/data/commonDisease/rightHeart';
import { DERMATOLOGY_CLINICAL_PHOTOS } from '@/data/dermatologyClinicalPhotos';
import { LESSONS } from '@/data/dermatologyAtlas';
import type { AdvancedLessonId } from '@/data/commonDisease/advancedLessons';

const props = (lessonId: AdvancedLessonId, variant: string, normal = false) => ({ lessonId, variant, normal, time: 0.82, showLabels: true, selected: null, onSelect: () => {}, target: undefined });
const markup = (component: any, properties: any) => renderToStaticMarkup(createElement(component, properties));

describe('targeted anatomy revisions', () => {
  it('gives right-heart pressure, volume and infarct phenotypes distinct RV loops and remodeling', () => {
    expect(Object.keys(RV_VARIANTS)).toEqual(['reference', 'pressure', 'volume', 'infarct', 'left']);
    expect(rvMetrics('pressure').edv).not.toBe(rvMetrics('volume').edv);
    expect(RV_VARIANTS.pressure.peak).toBeGreaterThan(RV_VARIANTS.volume.peak);
    expect(rvMetrics('infarct').ef).toBeLessThan(rvMetrics('reference').ef);
    expect(markup(HeartCutaway, { phenotype: 'normal', time: 0.6, showLabels: true, rightVariant: 'pressure' })).toContain('Pressure-load septal shift');
    expect(markup(HeartCutaway, { phenotype: 'normal', time: 0.6, showLabels: true, rightVariant: 'infarct' })).toContain('Infarcted free wall');
  });

  it('renders condition-specific anatomy rather than a shared flowchart for all 15 requested lessons', () => {
    const cases: [string, any, any][] = [
      ['OSA', AirwayScene, props('obstructive-sleep-apnea', 'collapse')], ['CAP', AirwayScene, props('community-acquired-pneumonia', 'bacterial')],
      ['hypothyroid', ThyroidAxisScene, props('hypothyroidism', 'primary')], ['hyperthyroid', ThyroidAxisScene, props('hyperthyroidism', 'graves')],
      ['CKD', ChronicKidneyScene, props('chronic-kidney-disease', 'diabetic')], ['GERD', GerdScene, props('gerd', 'barrett')],
      ['PUD', PepticUlcerScene, props('peptic-ulcer-disease', 'duodenal')], ['IBD', IbdScene, props('inflammatory-bowel-disease', 'crohn')],
      ['MASLD', LiverScene, props('masld-and-cirrhosis', 'decompensated')], ['biliary', BiliaryScene, props('gallstones-biliary-colic', 'cholecystitis')],
      ['epilepsy', EpilepsyScene, props('epilepsy', 'spread')], ['BPPV', BppvScene, props('benign-paroxysmal-positional-vertigo', 'posterior')],
      ['OA', JointDiseaseScenes, props('osteoarthritis', 'severe')], ['RA', JointDiseaseScenes, props('rheumatoid-arthritis', 'deforming')],
    ];
    for (const [name, component, properties] of cases) {
      const disease = markup(component, properties), normal = markup(component, { ...properties, normal: true });
      expect(disease, name).toContain('<svg'); expect(disease, name).not.toEqual(normal);
      expect(disease.length, name).toBeGreaterThan(5000);
    }
    expect(cases).toHaveLength(14); // Thyroid is two requested lessons; RV is covered separately above.
  });

  it('keeps obstructive and central apnea physiologically distinct', () => {
    const obstructive = markup(AirwayScene, props('obstructive-sleep-apnea', 'collapse'));
    const central = markup(AirwayScene, props('obstructive-sleep-apnea', 'central'));
    expect(obstructive).toContain('persistent effort'); expect(central).toContain('data-central="true"');
    expect(central).toContain('data-effort="0"');
  });

  it('locates thyroid synthesis, release and feedback mechanisms separately', () => {
    const thyroiditis = markup(ThyroidAxisScene, props('hyperthyroidism', 'thyroiditis'));
    expect(thyroiditis).toContain('data-synthesis="0.2"'); expect(thyroiditis).toContain('stored-hormone release');
    expect(thyroiditis).toContain('Hypothalamus'); expect(thyroiditis).toContain('anterior pituitary');
  });

  it('separates UC mucosal continuity from Crohn transmural skip patterns', () => {
    const uc = markup(IbdScene, props('inflammatory-bowel-disease', 'uc'));
    const crohn = markup(IbdScene, props('inflammatory-bowel-disease', 'crohn'));
    expect(uc).toContain('data-transmural="false"'); expect(crohn).toContain('data-transmural="true"');
    expect(crohn).toContain('granuloma'); expect(crohn).toContain('often absent');
  });

  it('does not apply posterior-canal Epley treatment to horizontal or central variants', () => {
    expect(markup(BppvScene, props('benign-paroxysmal-positional-vertigo', 'posterior'))).toContain('data-epley-appropriate="true"');
    expect(markup(BppvScene, props('benign-paroxysmal-positional-vertigo', 'horizontal'))).toContain('data-epley-appropriate="false"');
    expect(markup(BppvScene, props('benign-paroxysmal-positional-vertigo', 'central'))).toContain('Central red-flag comparison');
  });
});

describe('verified dermatology clinical photography', () => {
  it('embeds exactly two unique self-hosted photos for every actual dermatology condition', () => {
    const ids = LESSONS.conditions.map(c => c.id);
    expect(ids).toHaveLength(14);
    const all = ids.flatMap(id => DERMATOLOGY_CLINICAL_PHOTOS[id] ?? []);
    expect(all).toHaveLength(28);
    for (const id of ids) expect(DERMATOLOGY_CLINICAL_PHOTOS[id], id).toHaveLength(2);
    expect(new Set(all.map(p => p.src)).size).toBe(28);
    expect(new Set(all.map(p => p.versionUrl)).size).toBe(28);
    for (const photo of all) {
      expect(photo.src).toMatch(/^\/__l5e\/assets-v1\//);
      expect(photo.sourceUrl).toContain('commons.wikimedia.org/wiki/File:');
      expect(photo.versionUrl).toMatch(/oldid=\d+$/);
      expect(photo.creator.length).toBeGreaterThan(0); expect(photo.modifications).toContain('no clinical content edited');
    }
  });

  it('uses only explicitly compatible public-domain or Creative Commons source licenses', () => {
    const allowed = /^(CC0|Public domain|CC BY(?:-SA)? \d\.\d(?: de)?)$/;
    for (const photos of Object.values(DERMATOLOGY_CLINICAL_PHOTOS)) for (const photo of photos) expect(photo.license).toMatch(allowed);
  });
});

import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import CongenitalAnatomyScene from '@/components/congenital/CongenitalAnatomyScene';
import GeneticDisorderScene from '@/components/genetics/GeneticDisorderScene';
import SharedHeartCutaway from '@/components/anatomy/SharedHeartCutaway';
import { CONGENITAL_ANOMALIES, CONGENITAL_BY_ID, CONGENITAL_HEART_IDS } from '@/data/congenital';
import { CONGENITAL_ANATOMY_LANDMARKS, CONGENITAL_HEART_GEOMETRY } from '@/data/congenital/anatomyGeometry';
import { GENETIC_DISORDERS, GENETIC_DISORDER_BY_ID } from '@/data/genetics';
import { GENETIC_CARDIAC_ART, METABOLIC_ANATOMY } from '@/data/genetics/metabolicAnatomy';
import { CROSS_ATLAS_ASSOCIATIONS, crossAtlasLinks } from '@/data/crossAtlas';

const render = (component: any, props: any) => renderToStaticMarkup(createElement(component, props));
const congenitalProps = (id: string, normal = false, time = .55) => ({ anomaly: CONGENITAL_BY_ID[id], normal, time, staticMode: false, showLabels: true, selected: null, onSelect: () => {} });
const geneticProps = (id: string, normal = false, time = .55) => ({ disorder: GENETIC_DISORDER_BY_ID[id], normal, time, staticMode: false, showLabels: true, selected: null, onSelect: () => {} });

describe('45 lesion-specific congenital anatomy reconstructions', () => {
  it('maps every actual congenital ID to orientation, landmarks and a magnified critical region', () => {
    expect(CONGENITAL_ANOMALIES).toHaveLength(45);
    expect(Object.keys(CONGENITAL_ANATOMY_LANDMARKS).sort()).toEqual(CONGENITAL_ANOMALIES.map(a => a.id).sort());
    for (const anomaly of CONGENITAL_ANOMALIES) {
      const anatomy = CONGENITAL_ANATOMY_LANDMARKS[anomaly.id];
      expect(anatomy.plane.length, anomaly.id).toBeGreaterThan(5);
      expect(anatomy.landmarks.length, anomaly.id).toBeGreaterThanOrEqual(3);
      expect(anatomy.magnified.length, anomaly.id).toBeGreaterThan(5);
    }
  });

  it('uses all 14 distinct cardiac lesion geometries from the ECG-derived four-chamber base', () => {
    expect(CONGENITAL_HEART_IDS).toHaveLength(14);
    expect(Object.keys(CONGENITAL_HEART_GEOMETRY).sort()).toEqual([...CONGENITAL_HEART_IDS].sort());
    expect(new Set(Object.values(CONGENITAL_HEART_GEOMETRY)).size).toBe(14);
  });

  it.each(CONGENITAL_ANOMALIES.map(a => a.id))('%s renders labeled normal/abnormal anatomy with real structural differences', id => {
    const normal = render(CongenitalAnatomyScene, congenitalProps(id, true));
    const abnormal = render(CongenitalAnatomyScene, congenitalProps(id));
    expect(normal.length, id).toBeGreaterThan(2500);
    expect(abnormal.length, id).toBeGreaterThan(2500);
    expect(abnormal, id).not.toEqual(normal);
    expect(abnormal, id).toContain('data-state-key');
    expect(abnormal, id).toContain('data-causal-phase');
    if (CONGENITAL_HEART_IDS.includes(id)) expect(abnormal, id).toContain(`data-cardiac-lesion="${CONGENITAL_HEART_GEOMETRY[id]}"`);
    else expect(abnormal, id).toContain(`data-geometry="${id}"`);
  });

  it('changes fetal/postnatal connections and ductal insertion rather than copying a fixed shunt', () => {
    const fetal = render(SharedHeartCutaway, { lesion: 'pda', time: .05, showLabels: true });
    const postnatal = render(SharedHeartCutaway, { lesion: 'pda', time: .55, showLabels: true });
    expect(fetal).toContain('Fetal connections');
    expect(postnatal).toContain('Postnatal anatomy');
    expect(postnatal).toContain('PDA: isthmus → LPA connection');
    expect(postnatal).toContain('Direction and magnitude depend on phase, pressure and resistance');
  });
});

describe('genetic cardiac and metabolic anatomy reconstruction', () => {
  it('covers 15 cardiac-relevant genetic records with explicit phenotype limitations', () => {
    expect(Object.keys(GENETIC_CARDIAC_ART)).toHaveLength(15);
    for (const [id, art] of Object.entries(GENETIC_CARDIAC_ART)) {
      expect(GENETIC_DISORDER_BY_ID[id], id).toBeDefined();
      expect(art.note.length, id).toBeGreaterThan(30);
    }
    expect(GENETIC_CARDIAC_ART['congenital-long-qt-syndrome'].lesion).toBe('electrical');
    expect(GENETIC_CARDIAC_ART['brugada-syndrome'].lesion).toBe('electrical');
    expect(GENETIC_CARDIAC_ART['vascular-ehlers-danlos-syndrome'].lesion).toBe('arterial-wall');
  });

  it.each(Object.keys(GENETIC_CARDIAC_ART).filter(id => id !== 'pompe-disease'))('%s renders the shared four-chamber cutaway with a distinct normal reference', id => {
    const normal = render(GeneticDisorderScene, geneticProps(id, true));
    const abnormal = render(GeneticDisorderScene, geneticProps(id));
    expect(abnormal, id).toContain(`data-genetic-cardiac-lesion="${GENETIC_CARDIAC_ART[id].lesion}"`);
    expect(abnormal, id).toContain('PATIENT RIGHT = VIEWER LEFT');
    expect(abnormal, id).not.toEqual(normal);
  });

  it('covers all 15 metabolic-system records plus Tay–Sachs and CAH', () => {
    const actual = GENETIC_DISORDERS.filter(d => d.system === 'Metabolic').map(d => d.id);
    expect(actual).toHaveLength(15);
    expect(Object.keys(METABOLIC_ANATOMY).sort()).toEqual([...actual, 'tay-sachs-disease', '21-hydroxylase-deficient-cah'].sort());
    for (const config of Object.values(METABOLIC_ANATOMY)) {
      expect(config.sourceUrl).toMatch(/^https:\/\/www\.ncbi\.nlm\.nih\.gov\/books\/NBK\d+\/$/);
      expect(config.orientation).toBeTruthy(); expect(config.therapy).toBeTruthy(); expect(config.limit).toBeTruthy();
    }
  });

  it('keeps Pompe and Gaucher in different cells, reactions and tissues', () => {
    const pompe = METABOLIC_ANATOMY['pompe-disease'], gaucher = METABOLIC_ANATOMY['gaucher-disease'];
    expect(pompe.enzyme).toContain('acid α-glucosidase'); expect(pompe.substrate).toBe('Lysosomal glycogen'); expect(pompe.organ).toBe('myofiber');
    expect(gaucher.enzyme).toContain('β-glucocerebrosidase'); expect(gaucher.product).toBe('Ceramide + glucose'); expect(gaucher.organ).toBe('macrophage');
    expect(gaucher.limit).toContain('blood–brain barrier'); expect(pompe.limit).toContain('not cytosolic glycogenolysis');
  });

  it('separates mitochondrial, cytosolic, lysosomal, Golgi, adrenal and hepcidin mechanisms', () => {
    expect(METABOLIC_ANATOMY['otc-deficiency'].organelle).toBe('mitochondrion');
    expect(METABOLIC_ANATOMY.phenylketonuria.organelle).toBe('cytosol');
    expect(METABOLIC_ANATOMY['wilson-disease'].organelle).toBe('golgi');
    expect(METABOLIC_ANATOMY['hereditary-hemochromatosis'].organelle).toBe('hepcidin');
    expect(METABOLIC_ANATOMY['21-hydroxylase-deficient-cah'].organelle).toBe('adrenal');
    expect(METABOLIC_ANATOMY['propionic-acidemia'].enzyme).toContain('biotin');
    expect(METABOLIC_ANATOMY['methylmalonic-acidemia'].enzyme).toContain('adenosylcobalamin');
  });

  it.each(Object.keys(METABOLIC_ANATOMY))('%s renders the exact organelle, reaction, organ inset and direct source', id => {
    const markup = render(GeneticDisorderScene, geneticProps(id));
    const config = METABOLIC_ANATOMY[id];
    expect(markup, id).toContain(`data-metabolic-organelle="${config.organelle}"`);
    expect(markup, id).toContain(config.enzyme); expect(markup, id).toContain(config.sourceName);
    expect(markup, id).toContain('WHAT AM I LOOKING AT?');
    expect(markup, id).not.toEqual(render(GeneticDisorderScene, geneticProps(id, true)));
  });
});

describe('reciprocal cross-atlas associations', () => {
  it('resolves every association in both directions with a professional source', () => {
    for (const association of CROSS_ATLAS_ASSOCIATIONS) {
      expect(crossAtlasLinks(association.a.kind, association.a.id).some(x => x.association.id === association.id && x.target.id === association.b.id), association.id).toBe(true);
      expect(crossAtlasLinks(association.b.kind, association.b.id).some(x => x.association.id === association.id && x.target.id === association.a.id), association.id).toBe(true);
      expect(association.source.url, association.id).toMatch(/^https:\/\//);
      expect(association.rationale.length, association.id).toBeGreaterThan(40);
    }
  });

  it('uses only real genetic/congenital IDs and registered emergency routes', () => {
    const app = readFileSync('src/App.tsx', 'utf8');
    for (const { a, b } of CROSS_ATLAS_ASSOCIATIONS) for (const ref of [a, b]) {
      if (!ref.route) continue;
      if (ref.kind === 'genetic') expect(GENETIC_DISORDER_BY_ID[ref.id], ref.id).toBeDefined();
      if (ref.kind === 'congenital') expect(CONGENITAL_BY_ID[ref.id], ref.id).toBeDefined();
      if (ref.kind === 'emergency') expect(app, ref.id).toContain(`path="${ref.route.split('?')[0]}"`);
    }
  });

  it('includes the requested Down/AVSD, Turner/coarctation and 22q/conotruncal crossovers without inventing absent routes', () => {
    expect(crossAtlasLinks('genetic', 'down-syndrome').some(x => x.target.id === 'atrioventricular-septal-defect')).toBe(true);
    expect(crossAtlasLinks('congenital', 'atrioventricular-septal-defect').some(x => x.target.id === 'down-syndrome')).toBe(true);
    expect(crossAtlasLinks('genetic', 'turner-syndrome').some(x => x.target.id === 'coarctation-of-aorta')).toBe(true);
    expect(crossAtlasLinks('genetic', '22q112-deletion-syndrome').map(x => x.target.id)).toEqual(expect.arrayContaining(['tetralogy-of-fallot','interrupted-aortic-arch','truncus-arteriosus']));
    expect(CROSS_ATLAS_ASSOCIATIONS.find(x => x.id === 'williams-supravalvar-as')?.b.route).toBeUndefined();
    expect(CROSS_ATLAS_ASSOCIATIONS.find(x => x.id === 'noonan-pulmonary-stenosis')?.b.route).toBeUndefined();
  });
});

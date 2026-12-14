import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { CONDITIONS } from '../src/data/dermatologyAtlas';
import { DERMATOLOGY_PATHWAYS, type DiseasePathway } from '../src/data/dermatologyPathways';

const expectedIds = ['psoriasis', 'atopic', 'vitiligo', 'irritant', 'allergic', 'phytophoto', 'lipoma', 'acne', 'rosacea', 'seborrheic', 'tinea', 'urticaria', 'lichen-planus', 'exanthem'];
const node = (pathway: DiseasePathway, id: string) => pathway.nodes.find(item => item.id === id)!;
const edge = (pathway: DiseasePathway, from: string, to: string) => pathway.edges.find(item => item.from === from && item.to === to);
const medication = (pathway: DiseasePathway, id: string) => pathway.medications.find(item => item.id === id)!;

describe('actual Dermatology Atlas condition coverage', () => {
  test('all 14 actual condition IDs—including the newly added vitiligo—have exactly one authored pathway', () => {
    expect(CONDITIONS.map(item => item.id)).toEqual(expectedIds);
    expect(new Set(CONDITIONS.map(item => item.id)).size).toBe(14);
    expect(Object.keys(DERMATOLOGY_PATHWAYS).sort()).toEqual([...expectedIds].sort());
  });

  test('every pathway has unique nodes, resolved edges and targets, normal/abnormal states and readable clinical fields', () => {
    for (const condition of CONDITIONS) {
      const pathway = DERMATOLOGY_PATHWAYS[condition.id];
      expect(pathway.conditionId).toBe(condition.id);
      expect(new Set(pathway.nodes.map(item => item.id)).size).toBe(pathway.nodes.length);
      expect(pathway.nodes.some(item => item.kind === 'trigger')).toBe(true);
      expect(pathway.nodes.some(item => item.kind === 'tissue')).toBe(true);
      expect(pathway.nodes.some(item => item.kind === 'morphology')).toBe(true);
      expect(pathway.normal.length).toBeGreaterThan(40);
      expect(pathway.abnormal.length).toBeGreaterThan(40);
      expect(pathway.caveat.length).toBeGreaterThan(60);
      for (const item of pathway.nodes) {
        expect(item.detail.length, `${condition.id}/${item.id}`).toBeGreaterThan(35);
        expect(item.why.length, `${condition.id}/${item.id}`).toBeGreaterThan(35);
        expect(item.location.length).toBeGreaterThan(3);
        for (const sourceId of item.sourceIds) expect(pathway.sources.some(source => source.id === sourceId), `${condition.id}/${item.id}/${sourceId}`).toBe(true);
      }
      for (const relationship of pathway.edges) {
        expect(node(pathway, relationship.from), `${condition.id}/${relationship.from}`).toBeDefined();
        expect(node(pathway, relationship.to), `${condition.id}/${relationship.to}`).toBeDefined();
      }
      expect(pathway.medications.length).toBeGreaterThan(0);
      for (const med of pathway.medications) {
        expect(node(pathway, med.targetNode), `${condition.id}/${med.id}`).toBeDefined();
        expect(med.targetType.length).toBeGreaterThan(5);
        expect(med.status.length).toBeGreaterThan(20);
        expect(med.use.length).toBeGreaterThan(35);
        expect(med.safety.length).toBeGreaterThan(45);
        expect(med.source.url).toMatch(/^https:\/\//);
      }
      expect(pathway.sources.length).toBeGreaterThan(0);
      expect(pathway.sources.every(source => source.url.startsWith('https://'))).toBe(true);
    }
  });

  test('the page embeds one static molecular panel per condition while preserving existing anatomy and photos', () => {
    const page = readFileSync('src/pages/DermatologyAtlas.tsx', 'utf8');
    expect(page).toContain("<MolecularPathway key={`pathway:${c.id}`} conditionId={c.id}/>");
    expect(page).toContain('<DermatologyScene');
    expect(page).toContain('<DermatologyClinicalPhotos condition={c.id}/>');
    expect(page).toContain('Illustrative skin tone');
  });
});

describe('psoriasis pathway and exact therapeutic levels', () => {
  const pathway = DERMATOLOGY_PATHWAYS.psoriasis;
  test('IL-23 p19+p40 signals through IL-23R–JAK2/TYK2–STAT3 to maintain pathogenic type-17 cells', () => {
    expect(node(pathway, 'il23-p19').label).toContain('p19');
    expect(node(pathway, 'il23-p40').label).toContain('IL-12');
    expect(node(pathway, 'il23r').label).toContain('Th17 / Tc17');
    expect(edge(pathway, 'il23r', 'jak2-tyk2')).toBeDefined();
    expect(edge(pathway, 'jak2-tyk2', 'stat3')).toBeDefined();
    expect(edge(pathway, 'stat3', 'il17')).toBeDefined();
  });

  test('IL-17A/F uses IL-17RA/RC–ACT1/TRAF6–NF-kB/MAPK, explicitly not JAK-STAT', () => {
    expect(node(pathway, 'il17').label).toBe('IL-17A + IL-17F');
    expect(node(pathway, 'il17r').label).toContain('IL-17RA / IL-17RC');
    expect(edge(pathway, 'il17r', 'act1')?.label).toBe('NOT JAK–STAT');
    expect(node(pathway, 'act1').label).toContain('ACT1 → TRAF6');
    expect(node(pathway, 'act1').label).toContain('NF-κB / MAPK');
    expect(edge(pathway, 'il17r', 'jak2-tyk2')).toBeUndefined();
  });

  test('keratinocyte chemokines, neutrophils, histology, morphology and positive feedback are explicit', () => {
    expect(node(pathway, 'chemokines').label).toContain('CXCL1 / CXCL8');
    expect(node(pathway, 'chemokines').label).toContain('CCL20');
    expect(edge(pathway, 'chemokines', 'neutrophils')).toBeDefined();
    expect(node(pathway, 'histology').label).toBe('Acanthosis +\nparakeratosis');
    expect(node(pathway, 'plaque').kind).toBe('morphology');
    expect(edge(pathway, 'chemokines', 'danger')?.kind).toBe('feedback');
    expect(edge(pathway, 'chemokines', 'danger')?.label).toContain('+');
    expect(node(pathway, 'il22').detail).toContain('STAT3/MAPK');
    expect(node(pathway, 'tnf').detail).toContain('TNF receptors');
  });

  test('selector options distinguish ligand subunits, IL-17 receptor, TNF and intracellular TYK2', () => {
    expect(medication(pathway, 'ustekinumab').targetNode).toBe('il23-p40');
    for (const id of ['guselkumab', 'risankizumab', 'tildrakizumab']) expect(medication(pathway, id).targetNode).toBe('il23-p19');
    for (const id of ['secukinumab', 'ixekizumab', 'bimekizumab']) expect(medication(pathway, id).targetNode).toBe('il17');
    expect(medication(pathway, 'bimekizumab').status).toContain('IL-17A/IL-17F');
    expect(medication(pathway, 'brodalumab')).toMatchObject({ targetNode: 'il17r', targetType: 'Cell-surface receptor' });
    expect(medication(pathway, 'tnf-blockers').targetNode).toBe('tnf');
    expect(medication(pathway, 'deucravacitinib')).toMatchObject({ targetNode: 'jak2-tyk2', targetType: 'Intracellular enzyme' });
    expect(medication(pathway, 'secukinumab').safety).toContain('inflammatory bowel disease');
    expect(medication(pathway, 'ustekinumab').safety).toContain('hepatitis B');
  });
});

describe('atopic dermatitis and vitiligo immune routes and clinical cautions', () => {
  test('atopic dermatitis includes barrier alarmins, Th2/ILC2, IL-4Rα–JAK/STAT6 and IL-31RA/OSMR itch loops', () => {
    const pathway = DERMATOLOGY_PATHWAYS.atopic;
    expect(node(pathway, 'alarmins').label).toBe('TSLP + IL-33\n+ IL-25');
    expect(node(pathway, 'type2-cell').label).toBe('Th2 cells + ILC2');
    expect(edge(pathway, 'il4-il13', 'il4r')).toBeDefined();
    expect(edge(pathway, 'il4r', 'stat6')).toBeDefined();
    expect(edge(pathway, 'differentiation', 'barrier-loss')?.kind).toBe('feedback');
    expect(node(pathway, 'il31r').label).toBe('IL-31RA + OSMRβ\non sensory nerves');
    expect(edge(pathway, 'scratch', 'barrier-loss')?.kind).toBe('feedback');
  });

  test('atopic selector separates receptor/ligand biologics from topical and oral intracellular JAK inhibition', () => {
    const pathway = DERMATOLOGY_PATHWAYS.atopic;
    expect(medication(pathway, 'dupilumab')).toMatchObject({ targetNode: 'il4r', targetType: 'Cell-surface receptor subunit' });
    for (const id of ['tralokinumab', 'lebrikizumab']) expect(medication(pathway, id).targetNode).toBe('il4-il13');
    expect(medication(pathway, 'nemolizumab').targetNode).toBe('il31r');
    expect(medication(pathway, 'systemic-jak').safety).toContain('mortality');
    expect(medication(pathway, 'systemic-jak').safety).toContain('CBC');
    expect(medication(pathway, 'topical-ruxolitinib-ad').safety).toContain('not identical to oral therapy');
  });

  test('vitiligo is a complete condition with IFNGR–JAK1/2–STAT1–CXCL9/10 recruitment and resident memory', () => {
    const lesson = CONDITIONS.find(item => item.id === 'vitiligo')!;
    expect(lesson.response).toContain('not guaranteed');
    expect(lesson.response).toContain('narrowband UVB');
    const pathway = DERMATOLOGY_PATHWAYS.vitiligo;
    expect(edge(pathway, 'ifng', 'ifngr')).toBeDefined();
    expect(edge(pathway, 'ifngr', 'jak-stat1')).toBeDefined();
    expect(edge(pathway, 'jak-stat1', 'cxcl')).toBeDefined();
    expect(node(pathway, 'cxcl').label).toBe('CXCL9 + CXCL10');
    expect(node(pathway, 'cxcr3-cd8').label).toContain('CXCR3+ cytotoxic');
    expect(edge(pathway, 'cxcr3-cd8', 'ifng')?.kind).toBe('feedback');
    expect(edge(pathway, 'il15', 'trm')).toBeDefined();
    expect(medication(pathway, 'ruxolitinib-vitiligo')).toMatchObject({ targetNode: 'jak-stat1', targetType: 'Intracellular enzymes' });
    expect(medication(pathway, 'il15-investigational').status).toContain('not an approved');
    expect(medication(pathway, 'cxcr3-investigational').status).toContain('Investigational');
  });
});

describe('non-psoriasis conditions keep disease-specific mechanisms', () => {
  test('irritant injury is direct and allergic dermatitis separates sensitization from elicitation', () => {
    expect(edge(DERMATOLOGY_PATHWAYS.irritant, 'exposure', 'direct-injury')?.label).toContain('direct');
    expect(DERMATOLOGY_PATHWAYS.irritant.nodes.some(item => item.id === 'memory-t')).toBe(false);
    expect(edge(DERMATOLOGY_PATHWAYS.allergic, 'langerhans', 'memory-t')?.label).toBe('sensitization');
    expect(edge(DERMATOLOGY_PATHWAYS.allergic, 'reexposure', 'tcell-cytokines')?.label).toBe('elicitation');
  });

  test('phototoxic injury is not merged with photoallergic delayed hypersensitivity', () => {
    const pathway = DERMATOLOGY_PATHWAYS.phytophoto;
    expect(edge(pathway, 'uva', 'photochemistry')?.label).toBe('activates');
    expect(edge(pathway, 'photochemistry', 'kc-injury')?.label).toBe('direct injury');
    expect(edge(pathway, 'photoallergen', 'photo-tcell')?.label).toBe('sensitization / elicitation');
    expect(node(pathway, 'photoallergen').label).toContain('comparison branch');
  });

  test('lipoma remains a subcutaneous adipocyte mass without an invented cytokine cascade', () => {
    const pathway = DERMATOLOGY_PATHWAYS.lipoma;
    expect(pathway.nodes.some(item => item.kind === 'mediator')).toBe(false);
    expect(node(pathway, 'adipocytes').location).toBe('Subcutaneous adipose tissue');
    expect(node(pathway, 'normal-skin').label).toContain('normal');
    expect(medication(pathway, 'excision').targetNode).toBe('lobules');
  });

  test('acne, rosacea, seborrheic dermatitis and tinea retain their distinct follicular, innate, yeast and fungal targets', () => {
    expect(edge(DERMATOLOGY_PATHWAYS.acne, 'cacnes', 'tlr2')).toBeDefined();
    expect(edge(DERMATOLOGY_PATHWAYS.acne, 'follicular-kc', 'microcomedone')).toBeDefined();
    expect(edge(DERMATOLOGY_PATHWAYS.rosacea, 'klk5', 'll37')?.label).toBe('processes cathelicidin');
    expect(node(DERMATOLOGY_PATHWAYS.rosacea, 'neuropeptides').kind).toBe('mediator');
    expect(node(DERMATOLOGY_PATHWAYS.seborrheic, 'malassezia').kind).toBe('organism');
    expect(medication(DERMATOLOGY_PATHWAYS.seborrheic, 'ketoconazole-sebderm').targetNode).toBe('fungal-cyp51');
    expect(edge(DERMATOLOGY_PATHWAYS.tinea, 'dermatophyte', 'keratin-invasion')?.label).toBe('keratin invasion');
    expect(medication(DERMATOLOGY_PATHWAYS.tinea, 'terbinafine-tinea').targetNode).toBe('squalene-epoxidase');
    expect(medication(DERMATOLOGY_PATHWAYS.tinea, 'azole-tinea').targetNode).toBe('fungal-cyp51-tinea');
  });

  test('urticaria, lichen planus and drug/viral exanthem comparisons are not assigned the psoriasis pathway', () => {
    expect(edge(DERMATOLOGY_PATHWAYS.urticaria, 'histamine', 'h1')).toBeDefined();
    expect(edge(DERMATOLOGY_PATHWAYS.urticaria, 'gq', 'permeability')).toBeDefined();
    expect(edge(DERMATOLOGY_PATHWAYS['lichen-planus'], 'granzyme-lp', 'apoptosis-signal')).toBeDefined();
    expect(node(DERMATOLOGY_PATHWAYS['lichen-planus'], 'interface-change').label).toContain('band-like');
    expect(node(DERMATOLOGY_PATHWAYS.exanthem, 'viral-comparison').detail).toContain('Different viruses');
    expect(DERMATOLOGY_PATHWAYS.exanthem.nodes.some(item => item.id === 'il23r')).toBe(false);
  });
});

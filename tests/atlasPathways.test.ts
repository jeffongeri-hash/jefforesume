import { EMBEDDED_CLINICAL_RESOURCES } from '../src/data/clinicalPathways/embeddedInventory';
import { MSK_REGIONAL_INVENTORY, MSK_OVERVIEW_REGIONS } from '../src/data/clinicalPathways/mskInventory';
import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { COMMON_DISEASE_PATHWAYS } from '../src/data/clinicalPathways/commonDisease';
import { GENETIC_PATHWAYS } from '../src/data/clinicalPathways/genetics';
import { CONGENITAL_PATHWAYS } from '../src/data/clinicalPathways/congenital';
import { PHYSIOLOGY_PATHWAYS, visualPathway, ctaPathway, movementPathway, mskStructurePathway } from '../src/data/clinicalPathways/learning';
import { ECG_LEADS, ecgPathway } from '../src/data/clinicalPathways/ecg';
import { EMERGENCY_ROUTE_PATHS, EXPANDED_EMERGENCY_PATHS } from '../src/data/clinicalPathways/coverage';
import { COMMON_DISEASE_LESSON_IDS } from '../src/data/commonDisease/atlasCoverage';
import { GENETIC_DISORDERS } from '../src/data/genetics';
import { CONGENITAL_ANOMALIES } from '../src/data/congenital';
import { LESIONS } from '../src/data/visualPathways';
import { FINDINGS } from '../src/data/ctaLearningAtlas';
import { MECHANICS } from '../src/data/msk/movementMechanics';
import { emergencyPathway } from '../src/data/clinicalPathways/emergency';
import * as sepsis from '../src/data/pathophysiology/sepsisShock';
import * as dka from '../src/data/pathophysiology/diabeticKetoacidosis';
import * as shock from '../src/data/pathophysiology/obstructiveShock';
import * as allergy from '../src/data/pathophysiology/anaphylacticShock';
import * as hemorrhage from '../src/data/pathophysiology/hemorrhagicShock';
import * as lad from '../src/data/pathophysiology/ladOcclusion';
import * as ischemic from '../src/data/pathophysiology/mcaStroke';
import * as bleed from '../src/data/pathophysiology/hemorrhagicStroke';
import type { DiseasePathway } from '../src/data/dermatologyPathways';
import type { LessonConfig } from '../src/components/pathophysiology/PathoLessonPage';
const config=(path:string,data:unknown):LessonConfig=>({path,crumb:path.split('/').pop()!,intro:'Conceptual lesson',variationsIntro:'Variable mechanisms',data} as LessonConfig);
const acute=(path:string,data:unknown,v='')=>emergencyPathway(config(path,data),v,'left');
const acuteGraphs=[acute('/pathophysiology-atlas/sepsis-distributive-shock',sepsis),acute('/pathophysiology-atlas/diabetic-ketoacidosis',dka),...['pe','tamponade','tension'].map(v=>acute('/pathophysiology-atlas/obstructive-shock',shock,v)),acute('/pathophysiology-atlas/anaphylactic-shock',allergy),acute('/pathophysiology-atlas/hemorrhagic-shock',hemorrhage),...['lad','rca'].map(v=>acute('/pathophysiology-atlas/lad-occlusion-myocardial-infarction',lad,v)),...['mca','aca','pca','basilar'].map(v=>acute('/pathophysiology-atlas/mca-ischemic-stroke',ischemic,v)),...['ich','sah'].map(v=>acute('/pathophysiology-atlas/hemorrhagic-stroke',bleed,v))];
const all=[...Object.values(COMMON_DISEASE_PATHWAYS),...Object.values(GENETIC_PATHWAYS),...Object.values(CONGENITAL_PATHWAYS),...Object.values(PHYSIOLOGY_PATHWAYS),...Object.keys(LESIONS).map(v=>visualPathway(v as keyof typeof LESIONS)),...Object.keys(FINDINGS).map(v=>ctaPathway(v as keyof typeof FINDINGS)),...MECHANICS.map(movementPathway),...ECG_LEADS.map(ecgPathway),mskStructurePathway({id:'normal',name:'Normal regional anatomy'}),...acuteGraphs] as DiseasePathway[];
const text=(p:DiseasePathway)=>p.nodes.map(n=>n.label+' '+n.detail).join(' ');
describe('actual atlas ID coverage',()=>{
 test('all 43 common, 69 genetic and 45 congenital IDs resolve, not aliases',()=>{expect(Object.keys(COMMON_DISEASE_PATHWAYS).sort()).toEqual([...COMMON_DISEASE_LESSON_IDS].sort());expect(Object.keys(GENETIC_PATHWAYS).sort()).toEqual(GENETIC_DISORDERS.map(d=>d.id).sort());expect(Object.keys(CONGENITAL_PATHWAYS).sort()).toEqual(CONGENITAL_ANOMALIES.map(d=>d.id).sort());expect(COMMON_DISEASE_LESSON_IDS.length).toBe(43);expect(GENETIC_DISORDERS.length).toBe(69);expect(CONGENITAL_ANOMALIES.length).toBe(45);});
 test('all 81 maintained pathophysiology URLs are inventoried including preserved non-primary lessons',()=>{const app=readFileSync('src/App.tsx','utf8');const paths=[...app.matchAll(/<Route path="(\/pathophysiology-atlas\/[^" ]+)"/g)].map(x=>x[1]);expect(paths.sort()).toEqual([...EMERGENCY_ROUTE_PATHS].sort());expect(new Set(paths).size).toBe(81);expect(EXPANDED_EMERGENCY_PATHS.length).toBe(17);});
 test('normal physiology, visual, CTA, movement and ECG companion counts',()=>{expect(Object.keys(PHYSIOLOGY_PATHWAYS)).toHaveLength(3);expect(Object.keys(LESIONS)).toHaveLength(7);expect(Object.keys(FINDINGS)).toHaveLength(4);expect(MECHANICS).toHaveLength(25);expect(ECG_LEADS).toHaveLength(12);});
});
describe('graph and target integrity',()=>{
 for(const p of all)test(p.conditionId,()=>{const ids=p.nodes.map(n=>n.id);expect(new Set(ids).size).toBe(ids.length);expect(ids.length).toBeGreaterThanOrEqual(5);expect(p.sources.length).toBeGreaterThan(0);expect(p.caveat.length).toBeGreaterThan(40);for(const n of p.nodes){expect(n.detail.length).toBeGreaterThan(15);expect(n.why.length).toBeGreaterThan(15);expect(n.location.length).toBeGreaterThan(0);for(const r of n.sourceIds)expect(p.sources.some(s=>s.id===r)).toBe(true);}for(const e of p.edges){expect(ids.includes(e.from)).toBe(true);expect(ids.includes(e.to)).toBe(true);expect(e.from).not.toBe(e.to);expect(e.label?.length).toBeGreaterThan(3);}for(const m of p.medications){expect(ids.includes(m.targetNode)).toBe(true);expect(m.use.length).toBeGreaterThan(10);expect(m.safety.length).toBeGreaterThan(10);expect(m.source.url.startsWith('https://')).toBe(true);}});
});
describe('priority clinical distinctions',()=>{
 test('pressor and insulin selectors highlight named receptors, not downstream outcomes',()=>{for(const [p,name,label] of [[acuteGraphs[0],'Norepinephrine','α1 receptor'],[acuteGraphs[0],'Vasopressin','V1 receptor'],[acuteGraphs[1],'Insulin','insulin receptor']] as const){const med=p.medications.find(m=>m.name===name)!;const node=p.nodes.find(n=>n.id===med.targetNode)!;expect(node.kind).toBe('receptor');expect(node.label.replace(/\n/g,' ')).toContain(label);expect(med.targetNode.startsWith('mechanism-')).toBe(false);expect(med.targetType.startsWith('Non-inhibitory')).toBe(true);}});
 test('sepsis PRR and NO mechanisms, multifactorial lactate and separate pressor receptors',()=>{const p=acuteGraphs[0],s=text(p);expect(s).toContain('TLR');expect(s).toContain('NF-κB');expect(s).toContain('glycocalyx');expect(s).toContain('cGMP');expect(s).toContain('Lactate does not prove hypoxia');expect(p.medications.find(m=>m.name==='Norepinephrine')?.targetType).toContain('α1');expect(p.medications.find(m=>m.name==='Vasopressin')?.targetType).toContain('V1');expect(p.medications.find(m=>m.name==='Norepinephrine')?.targetType).toContain('Non-inhibitory');});
 test('DKA serum potassium differs from stores, insulin conditional on labs and euglycemia',()=>{const p=acuteGraphs[1],s=text(p);expect(s).toContain('deplete potassium even when serum potassium is high');expect(s).toContain('SGLT2');expect(s).toContain('β-hydroxybutyrate');expect(p.medications[0].safety).toContain('defer insulin');expect(p.medications[0].targetType).toContain('agonist');});
 test('PE afterload versus tamponade constraint versus pleural tension',()=>{expect(text(acuteGraphs[2])).toContain('dead space');expect(text(acuteGraphs[2])).toContain('RV afterload');expect(text(acuteGraphs[3])).toContain('pericardial');expect(text(acuteGraphs[4])).toContain('pleural space outside the lung');expect(acuteGraphs[2].medications.find(m=>m.name==='Selected reperfusion')?.safety).toContain('not indicated for every PE');});
 test('anaphylaxis IM epinephrine receptor roles and adjunct non-substitution',()=>{const p=acuteGraphs[5];expect(p.medications[0].use).toContain('First-line');expect(p.medications[0].use).toContain('α1');expect(p.medications[0].use).toContain('β2');expect(p.medications[0].safety).toContain('never substitutes');});
 test('hemorrhage volume, oxygen content, initial Hb limits and conditional feedback',()=>{const p=acuteGraphs[6];expect(text(p)).toContain('Initial hemoglobin can be normal');expect(text(p)).toContain('arterial oxygen content');expect(p.edges.some(e=>e.kind==='feedback')).toBe(true);});
 test('LAD / RCA context, type-1 versus supply demand and no resurrection',()=>{expect(text(acuteGraphs[7])).toContain('type 2');expect(text(acuteGraphs[8])).toContain('RCA territory');expect(acuteGraphs[7].medications[0].use).toContain('does not resurrect');});
 test('stroke cytotoxic versus vasogenic, eligibility versus hemorrhage reversal',()=>{const p=acuteGraphs[9],q=acuteGraphs[13];expect(text(p)).toContain('cytotoxic');expect(text(p)).toContain('vasogenic');expect(p.medications[0].safety).toContain('Exclude hemorrhage');expect(q.medications[0].safety).toContain('no ischemic-stroke lysis');});
 test('diabetes muscle/adipose GLUT4 differs from hepatic output; psychiatry avoids chemical imbalance',()=>{expect(text(COMMON_DISEASE_PATHWAYS['type-2-diabetes'])).toContain('GLUT4');expect(text(COMMON_DISEASE_PATHWAYS['type-1-diabetes'])).toContain('not GLUT4-mediated');expect(text(COMMON_DISEASE_PATHWAYS['major-depressive-disorder'])).toContain('no proven universal chemical imbalance');expect(COMMON_DISEASE_PATHWAYS['major-depressive-disorder'].edges[0].kind).toBe('association');});
 test('congenital correct parallel circuits and no blanket ductal rule',()=>{expect(text(CONGENITAL_PATHWAYS['d-transposition-great-arteries'])).toContain('Parallel circuits');expect(text(CONGENITAL_PATHWAYS['patent-ductus-arteriosus'])).toContain('Ductus is normal fetal');expect(CONGENITAL_PATHWAYS['truncus-arteriosus'].medications[1].use).toContain('Not routinely');});
 test('shared renderer keeps text equivalent, keyboard nodes and non-inhibitory target semantics',()=>{const s=readFileSync('src/components/dermatology/MolecularPathway.tsx','utf8');expect(s).toContain('providedPathway ?? getDermatologyPathway');expect(s).toContain('onKeyDown={key}');expect(s).toContain('pathway.nodes.map(node => <details');expect(s).toContain("startsWith('Non-inhibitory')");expect(s).toContain('sourceFor(node.sourceIds)');});
});

describe('MSK structure coverage without invented disease',()=>{
 test('all 12 regional routes and three overview records adapt every actual structure',()=>{
  expect(MSK_REGIONAL_INVENTORY).toHaveLength(12);expect(MSK_OVERVIEW_REGIONS).toHaveLength(3);
  for(const {region} of [...MSK_REGIONAL_INVENTORY,...MSK_OVERVIEW_REGIONS.map(region=>({region}))])for(const s of region.structures){
   const p=mskStructurePathway(region,s);expect(p.conditionId).toBe(`msk-${region.id}-${s.id}`);expect(p.nodes[0].detail).toContain(s.role);expect(p.caveat).toContain('Normal anatomy/function');const ids=p.nodes.map(n=>n.id);for(const e of p.edges){expect(ids).toContain(e.from);expect(ids).toContain(e.to);}expect(p.medications).toHaveLength(0);
  }
 });
});

test('existing clinical blog embeds are inventoried separately, without claiming pathway completeness',()=>{
 const source=readFileSync('src/pages/BlogDetail.tsx','utf8');const slugs=EMBEDDED_CLINICAL_RESOURCES.map(r=>r.id);expect(new Set(slugs).size).toBe(slugs.length);
 for(const r of EMBEDDED_CLINICAL_RESOURCES){expect(source).toContain(`"${r.id}": {`);for(const embed of r.embeds)expect(source).toContain(embed);if(r.id!=='12-lead-ecg-atlas')expect(r.coverage).toBe('preserved-no-new-pathway');}
});

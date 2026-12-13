export type CongenitalSystem = 'Cardiac' | 'Neural tube / CNS' | 'Craniofacial / airway' | 'Thoracic' | 'Gastrointestinal' | 'Abdominal wall' | 'Hepatobiliary' | 'Renal' | 'Genitourinary' | 'Musculoskeletal';
export type CongenitalArt = { system: CongenitalSystem; focus: string; normal: string; anomaly: string };
export type CongenitalAnomaly = {
  id:string; name:string; system:CongenitalSystem; embryology:string; anatomy:string; transition:string; prenatal:string;
  presentation:string; stabilization:string; correction:string; followUp:string; counseling:string;
  sources:{name:string;url:string}[]; reviewed:string; coverage:'fully-illustrated'; art:CongenitalArt;
};
export type AnomalyInput=Omit<CongenitalAnomaly,'sources'|'reviewed'|'coverage'>&{source?:{name:string;url:string}};
const CDC={name:'CDC: Types of birth defects',url:'https://www.cdc.gov/birth-defects/about/types.html'};
export const anomaly=({source,...entry}:AnomalyInput):CongenitalAnomaly=>({...entry,sources:[source??CDC,{name:'CDC: Types of birth defects',url:'https://www.cdc.gov/birth-defects/about/types.html'},{name:'CDC: Screening and diagnosis of birth defects',url:'https://www.cdc.gov/birth-defects/screening/diagnosis.html'}],reviewed:'2026-12-13',coverage:'fully-illustrated'});
export const CONGENITAL_PHASES=[{id:'fetal',name:'Fetal anatomy and circulation',short:'Prenatal'},{id:'transition',name:'Birth and neonatal transition',short:'Transition'},{id:'presentation',name:'Presentation and diagnostic confirmation',short:'Presentation'},{id:'care',name:'Stabilization, correction and follow-up',short:'Care over time'}];
export const congenitalPhaseIndex=(time:number)=>Math.min(3,Math.max(0,Math.floor(time*4)));

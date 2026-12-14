# Atlas-wide mechanism pathway coverage

Baseline: `813b3ceb5d2f71fdf14d89854d4dd6ba9f29a2fe`. Preview only.

## What changed

The tested dermatology SVG renderer now accepts a supplied pathway via `src/components/clinical/MechanismPathway.tsx`. It retains static readability, keyboard node selection, source links, normal/abnormal panels, activating and blunt inhibitory arrows, feedback notation, target selection and a complete readable text map. Association edges are gray/dashed and explicitly not causal. Non-inhibitory anatomical or rehabilitation interventions use a highlighted target without a misleading inhibitory line.

Existing anatomical scenes, photographs, skin tones, playback and consideration panels remain independent. No routes were renamed; no new domain, countdown, database, auth, environment or publishing changes were made. Emergency Medicine remains separate from longitudinal resources.

## Exact inventory and depth

| Resource | Implemented inventory | Depth / limits |
|---|---:|---|
| Emergency/pathophysiology | 81 maintained direct lesson routes | 17 expanded causal maps; 64 maps adapt existing phase-specific mechanisms, deep explanations, anatomical structures, diagnostics and escalation into explicitly labeled branches. These 64 are not claimed to be equally deep newly authored molecular maps. |
| Common Disease | 43 unique lesson IDs | Authored condition-specific causal chains, diagnostic/complication links and existing clinical considerations. Exact drug targets are authored for selected mechanisms; 87 common-disease selector entries are present, but that is not 87 independently verified molecular drug targets; other lessons retain anatomical target proxies from existing medication records, not a new comprehensive receptor-level pharmacology catalogue. Mental-health graphs use associations and evidence limits, not chemical-imbalance claims. |
| Genetic Disorders | 69 unique IDs | Gene/function → molecular/organ effects → variable phenotype → confirmation, complications, surveillance and conditional counseling. Nine disorders have extra protein/substrate-level steps: CF, Duchenne, Becker, sickle-cell disease, Marfan, PKU, Pompe, Gaucher and Fabry. Remaining 60 use maintained condition-specific authored records, not independently reauthored protein-network maps. |
| Congenital Anomalies | 45 unique IDs | Developmental/structural → fetal/neonatal or organ effects → diagnosis, complications and intervention. Fourteen cardiac lesions include maintained connection, mixing, saturation and ductal-dependence states. Etiologic associations do not imply a universal causal gene or maternal blame. |
| Dermatology | 14 existing pathways preserved | Earlier deeper ligand/receptor/enzyme maps remain; only the shared renderer/schema is generalized. |
| Physiology lab | 3 IDs | Normal teaching sequence and clinical perturbation; conceptual, not validated patient simulation. |
| Visual pathways | 7 lesion IDs | Normal retinal/chiasmal/retrochiasmal sequence, field effects, bedside correlation and localization limits. |
| CTA learning | 4 finding IDs | Contrast timing, lumen/wall anatomy, diagnostic limitation and clinical relevance; not a synthetic diagnostic scan. |
| MSK | 14 existing routes: hub, 12 regions, movement lab | Selected-structure normal-function adapter for 950 regional study records plus 112 records in 3 overview regions. Counts are study records, not unique anatomical structures across overlapping regions. It does not invent diseases for normal anatomy. |
| Movement mechanics | 25 existing mechanics | Neural drive/force or external load/tissue stress, maintained phase roles and clinical limitations. |
| ECG/cardology | Existing embedded blog route; 12 leads | Separate normal conduction/projection companion beside unchanged HTML atlas. This is not a new arrhythmia/ACS diagnostic curriculum and does not classify tracings. |
| Other embedded clinical resources | 134 HEALTHCARE blog posts, 154 unique embedded files (including ECG) | Inventory is in `embeddedInventory.ts`. Only the 12-lead ECG post receives the new companion; the other 133 posts and their embedded lessons remain unchanged and are an explicit requested coverage gap. |

### Expanded emergency routes

Sepsis/distributive shock; hemorrhagic shock; cardiogenic shock; obstructive shock (PE/tamponade/tension); anaphylactic shock; DKA; LAD/RCA ACS; MCA/ACA/PCA/basilar ischemic stroke; ICH/SAH; asthma; COPD; bronchiolitis; pulmonary hypertension; croup/epiglottitis/foreign-body upper-airway obstruction; ectopic pregnancy; bowel perforation; retropharyngeal abscess.

Existing DKA, PE and anaphylaxis resources were verified rather than recreated. The original `/vascular-emergencies` PE variant also retains a source-linked branch map; the newly expanded PE physiology is in obstructive shock. Not all companion controls are asserted to represent independent diseases.

## Clinical integrity checks

Tests also ensure pressor/insulin selectors target separately named receptor nodes, not downstream outcomes. Tests cover real ID/route inventories, node uniqueness, edge endpoints and labels, target referential integrity, per-node source references, all actual MSK study records, and critical distinctions: multifactorial lactate; α1 versus V1 pressors; total-body potassium versus serum potassium and euglycemic DKA; PE versus mechanical external constraint; IM epinephrine and adjunct non-substitution; hemorrhage physiology; LAD/RCA and supply-demand injury; cytotoxic/vasogenic edema and ischemic eligibility versus hemorrhage reversal; muscle/adipose GLUT4 versus hepatic output; psychiatric uncertainty; d-TGA parallel circuits and no blanket PGE1.

Final regression: 768 tests across 27 files; 41,645 assertions; zero failures. Focused browser verification: 45 checks across all 25 movement selections, 7 CTA views and their examples, phone ECG/physiology/visual pathways and three newly expanded emergency lessons. Reduced-motion context; zero page errors. The ECG phone grid and standalone diagram color context were corrected and rechecked. Complete route/variant audit: 431 successful checks, including all 81 emergency routes, all 43 common/69 genetic/45 congenital IDs, all 14 preserved dermatology IDs, 14 MSK routes, 7 visual-pathway selections, 12 ECG leads, 135 emergency radio selections and representative phone layouts. Every available medication selector option highlighted one exact node. Zero page errors and no page-wide horizontal overflow. The diagrams themselves scroll horizontally on phones; dense multi-branch diagrams may cross arrows and depend on the text equivalent.

## Source audit and limitations

An HTTP destination audit inspected 463 unique maintained/new references: 372 returned 200, 6 returned 203, 79 returned 403, 3 returned 406 and 3 returned 404. The three 404 references were corrected: Hall peritonitis DOI, retired ACS trauma PDF (replaced by ACS imaging guidance), and retired SSC link (current adult guideline). Corrected DOI resolves; ACS replacement and current SSC return 200. The final audit of all 518 source links rendered in the browser returned 429 HTTP 200, 7 HTTP 203, 79 HTTP 403 and 3 HTTP 406, with no remaining 404 links. Publisher access restrictions remain unverified; a responding URL is not independent verification of every clinical statement. Some references are registry/search gateways and older foundational papers, not claim-level full-text citations.

The pathways are conceptual educational summaries, not validated causal models, dosing advice, individualized diagnosis or universal timelines. The other 133 embedded clinical posts, more independent molecular detail, complete drug-specific indication/label review across every condition and full claim-by-claim source review remain requested coverage/depth gaps; there is no claim of equal dermatology-level detail everywhere.

Latest platform build entry: build OK after final code changes; full regression remains 768 passing tests.

## Security / release

The known shared-countdown permission finding remains active at the user's explicit instruction. No policies or saved days were changed. Do not publish this change while that blocker remains unresolved.

# Congenital and genetic anatomy reconstruction QA

Scope: follow-on rebuild after `acec8aa`; preview only. Existing lesson text, molecular pathways, clinical considerations, routes, controls and emergency separation remain in place. No countdown, authentication, environment or database changes.

## Exact coverage

- **45/45 congenital IDs**: 14 cardiac and 31 noncardiac, each with an explicit plane/orientation, at least three anatomical landmarks, a magnified critical region, normal/abnormal geometry and phase-specific state.
- **15 cardiac-relevant genetic records**: 14 rendered through the shared ECG-derived four-chamber laboratory plus Pompe in its metabolic/myofiber laboratory. Sarcomeric HCM has nonobstructive/obstructive examples and a sarcomere inset. Down syndrome, Turner syndrome, 22q11.2 deletion and Noonan syndrome have selectable phenotype examples.
- **17 metabolic/inborn-error lessons**: all 15 actual `Metabolic` records plus Tay–Sachs and 21-hydroxylase-deficient CAH. Every record has a named compartment, enzyme/transporter, substrate, product, accumulated substance, organ-level consequence, mechanism-specific therapy limitation and direct GeneReviews reference.
- **23 cross-atlas associations**: reciprocal in the typed mapping; real genetic, congenital and registered emergency routes only. Missing pulmonary-stenosis, supravalvar-AS and CHARGE lessons are named without fabricated links.
- **76 unique revised lessons × desktop and 390×844 phone = 152 browser checks and 152 individual screenshots.** Checks cover normal/abnormal SVG differences, phase-state changes, reduced-motion disabling, horizontal overflow and runtime errors.
- A separate first-to-final-phase geometric audit covers **45/45 congenital lesions** and excludes timestamps, captions and empty annotation groups; all 45 change anatomical paths or transforms. Care-phase dashed geometry is explicitly a correction principle, not a procedural simulation.
- All 17 direct metabolic GeneReviews destinations and all 17 unique external association-source destinations returned HTTP 200 during this review.

## Organ-specific review checklist

| Group | IDs | Required visible anatomy checked |
|---|---|---|
| Cardiac septal / AV | `atrial-septal-defect`, `ventricular-septal-defect`, `atrioventricular-septal-defect` | Patient-right orientation, RA/RV/LA/LV, septal discontinuity location, AV leaflets, common AV junction/valve, phase-dependent shunt arrows |
| Great arteries / outflow | `patent-ductus-arteriosus`, `tetralogy-of-fallot`, `d-transposition-great-arteries`, `coarctation-of-aorta`, `truncus-arteriosus`, `interrupted-aortic-arch` | Ductus from isthmus toward LPA, VSD/overriding aorta/RVOT/RVH, VA discordance and parallel circuits, isthmic narrowing, common trunk, actual arch gap |
| Single-ventricle / venous / AV-valve | `hypoplastic-left-heart-syndrome`, `tapvr`, `pulmonary-atresia`, `tricuspid-atresia`, `ebstein-anomaly` | Hypoplastic LV/valves/ascending aorta, pulmonary venous confluence and anomalous drainage, RV–PA interruption, absent RA–RV inlet with hypoplastic RV, apical tricuspid displacement/atrialized RV |
| CNS / skull | `spina-bifida`, `anencephaly`, `encephalocele`, `congenital-hydrocephalus`, `craniosynostosis`, `microcephaly` | Vertebral arches/cord/meninges/placode, rostral vault defect, herniated sac contents, ventricles/aqueduct/CSF route, named sutures/growth vectors, brain-vault growth trajectory |
| Craniofacial / airway | `cleft-lip-and-palate`, `choanal-atresia`, `microtia` | Lip/alveolus/palate and nasal–oral compartments, posterior choana/nasopharynx, helix/antihelix/tragus/canal/tympanic boundary |
| Thoracic | `congenital-diaphragmatic-hernia` | Separate lungs/heart/diaphragm/abdominal viscera, posterolateral defect, herniation, lung hypoplasia and mediastinal relationship |
| GI | `esophageal-atresia-tef`, `duodenal-atresia`, `jejunoileal-atresia`, `malrotation-volvulus`, `hirschsprung-disease`, `anorectal-malformation` | Separate trachea/esophagus and subtype, exact atresia site/proximal dilation, SMA/mesenteric root twist, distal aganglionosis/plexus inset, sphincter/fistula variants |
| Abdominal wall / biliary | `omphalocele`, `gastroschisis`, `biliary-atresia` | Sac and cord insertion versus uncovered right-paraumbilical bowel, hepatic/cystic/common ducts with pancreas/duodenum and obliteration |
| Renal / GU | `renal-agenesis`, `multicystic-dysplastic-kidney`, `upj-obstruction`, `posterior-urethral-valves`, `hypospadias`, `cryptorchidism`, `bladder-exstrophy` | Laterality/contralateral kidney, noncommunicating cysts, pelvis/UPJ/ureter, posterior urethra/bladder, ventral meatus, descent pathway, open bladder plate/pubic diastasis |
| Limb | `developmental-dysplasia-hip`, `clubfoot`, `polydactyly`, `syndactyly`, `limb-reduction-defects` | Acetabulum/labrum/femoral head/capsule, CAVE bones and alignment, digital rays, soft-tissue/bony fusion, transverse versus longitudinal reduction caveat |

## Metabolic distinctions reviewed

- Pompe: lysosomal GAA, lysosomal glycogen → glucose, enlarged myocyte lysosomes, striated myofibers, infantile HCM/respiratory weakness versus late-onset skeletal/respiratory emphasis; not cytosolic glycogenolysis.
- Gaucher: macrophage GBA1, glucosylceramide → ceramide + glucose, glucosylceramide/glucosylsphingosine, liver/spleen/marrow and wrinkled-cytoplasm schematic; ERT/substrate-reduction and blood–brain-barrier limitations.
- Fabry, Tay–Sachs and MPS I use distinct lysosomal enzymes/substrates and kidney–heart, neuronal and connective-tissue insets.
- Iron/hepcidin/ferroportin and copper/ATP7B remain distinct from lysosomal storage.
- PKU/BH4, galactosemia/GALT and biotinidase recycling are cytosolic; MSUD/BCKDH, MCAD/VLCAD, OTC, PCC/biotin and MUT/adenosylcobalamin have mitochondrial-matrix geometry and separate crisis contexts.
- CAH shows adrenal cortex, ER/mitochondrial steroid steps, cortisol/aldosterone pathways, androgen shunting and phenotype-specific crisis caveats.

## Browser evidence and tests

Sandbox review artifacts: `/tmp/browser/genetic-congenital/audit/` (individual desktop/mobile screenshots and `results.json`), `/tmp/browser/genetic-congenital/geometry-playback.log`, and `/tmp/browser/genetic-congenital/screenshots/before-*.png` / `after-*.png` for AVSD, spina bifida, Down syndrome, Pompe and Gaucher.

Phenotype selectors were exercised for HCM obstruction, Down VSD, Turner bicuspid valve, 22q11.2 truncus and Noonan HCM. Down → AVSD reciprocal navigation and adrenal-crisis → CAH reverse navigation were exercised without runtime errors.

Final regression: **862 tests across 29 files, 42,707 assertions; zero failures.** Typecheck passed. Focused file: `tests/congenitalGeneticAnatomy.test.ts` (86 tests).

## Human-review limitations

These are original schematic SVG cutaways, not diagnostic imaging, validated simulations, quantitative developmental timelines or patient-specific predictions. Tiny in-SVG labels are supplemented by readable orientation/landmark panels on phones. Element screenshots can include the site's sticky navigation when Playwright scrolls a tall laboratory into view; this is a capture artifact, not hidden lesson content. Direct HTTP checks establish destination availability, not independent passage-level clinical peer review. A licensed external anatomy image was not needed or embedded; all rebuilt anatomy is original code-native SVG.

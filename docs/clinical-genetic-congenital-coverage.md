# Clinical, genetic and congenital atlas coverage

Reviewed 2026-12-13. Preview-only release; production publication remains blocked by the separate unresolved countdown permission choice.

## Common Disease Atlas: 43/43 existing lesson IDs

Every ID has a typed `ClinicalConsideration` with three treatment-goal classes, first-line/alternatives, pharmacology, initiate/continue/hold/avoid/escalate decisions, contraindications/interactions/adverse effects, special populations, monitoring, acute/stable distinctions, procedures/referrals, diagnostic pitfalls, evidence links and an interactive teaching scenario. Existing medication selectors remain linked to the anatomy. HF retains its detailed lab and adds only the scenario layer.

- `hfref-systolic-heart-failure`
- `hfpef-diastolic-heart-failure`
- `hfmref-and-hfimpef`
- `hypertension`
- `hyperlipidemia-dyslipidemia`
- `asthma`
- `copd-chronic-bronchitis`
- `emphysema`
- `type-1-diabetes`
- `type-2-diabetes`
- `chronic-kidney-disease`
- `urinary-retention`
- `benign-prostatic-hyperplasia`
- `pelvic-organ-prolapse`
- `atrial-fibrillation`
- `stable-coronary-artery-disease`
- `aortic-stenosis`
- `right-sided-heart-failure`
- `fluid-retention-peripheral-edema`
- `obstructive-sleep-apnea`
- `community-acquired-pneumonia`
- `prediabetes`
- `obesity-metabolic-dysfunction`
- `hypothyroidism`
- `hyperthyroidism`
- `urinary-incontinence`
- `uncomplicated-cystitis`
- `gerd`
- `peptic-ulcer-disease`
- `gallstones-biliary-colic`
- `masld-and-cirrhosis`
- `constipation`
- `inflammatory-bowel-disease`
- `migraine`
- `epilepsy`
- `benign-paroxysmal-positional-vertigo`
- `osteoarthritis`
- `rheumatoid-arthritis`
- `gout`
- `iron-deficiency-anemia`
- `vitamin-b12-deficiency`
- `major-depressive-disorder`
- `generalized-anxiety-disorder`

## Genetic Disorders Atlas: 69/69 registry records

All 62 requested core disorders plus BRCA1/2-related predisposition, Lynch syndrome, MEN2, FAP, RB1-related retinoblastoma, SCID and X-linked agammaglobulinemia. All are marked `fully-illustrated`: each has an authored gene/locus, inheritance nuances, penetrance/expressivity, molecular-to-tissue mechanism, variable findings, age, testing/differential, screening versus confirmation, surveillance, referrals, acute complications, interventions, counseling, reviewed date, sources and original organ/molecular SVG overlay. Filters cover system, inheritance, mechanism and newborn-screening relevance; direct links use `?disorder=…`. Six pedigree/mechanism examples cover AD, AR, X-linked, mitochondrial, imprinting and nondisjunction.

Exact authored IDs are the registry entries in:
- `src/data/genetics/disordersStructuralNeurologic.ts` (28)
- `src/data/genetics/disordersCardiopulmonaryRenal.ts` (19)
- `src/data/genetics/disordersMetabolicCancerImmune.ts` (22)

## Congenital Anomalies Atlas: 45/45 registry records

Fourteen congenital cardiac lesions and 31 noncardiac structural anomalies, all marked `fully-illustrated`. Every record has embryology, normal/anomaly anatomy, fetal/neonatal transition, prenatal screening versus diagnosis, presentation, urgent stabilization/transfer, correction principles and timing variability, long-term follow-up, counseling, sources and original SVG overlay. Direct links use `?anomaly=…`. The pure heart-flow registry distinguishes pulmonary/systemic/mixing/variable ductal dependence and avoids a blanket PGE1 rule.

Exact authored IDs are in `src/data/congenital/cardiacAnomalies.ts` (14) and `src/data/congenital/noncardiacAnomalies.ts` (31). Existing critical-CHD and malrotation emergency lessons are cross-linked rather than duplicated.

## Verification

- 169 new focused tests; 395 total tests across 25 files; 8,023 assertions; zero failures.
- TypeScript check clean and preview build OK.
- Browser: all 43 common-disease routes, all 69 genetic routes and all 45 congenital routes rendered with their required content and no page errors.
- Representative phone routes at 390×844 had no page-wide overflow; scenario, filters, comparison, playback, keyboard scrub and reduced-motion checks passed.
- Corrected nine retired MedlinePlus destinations and the ACOG guidance URL; corrected links returned 200. CDC/HRSA and some publisher sites return 403 to automated checks, so they are not represented as 200-verified. Condition-specific congenital references use NCBI Bookshelf searches plus CDC gateways rather than fabricated direct chapter IDs.

## Remaining limitations and coverage gaps

- This is not every known genetic disorder or structural birth defect; the implemented scope is exactly 69 and 45, respectively. No `planned` or `clinical-reference-only` record is hidden inside those counts.
- Graphics are conceptual original SVG, not diagnostic imaging, validated simulation, facial recognition or patient prediction. No clinical photographs are used.
- Real-device smoothness, screen-reader-specific announcement quality and every external source's full text were not independently clinically reviewed. Source availability and current drug labeling must be rechecked in practice.
- GeneReviews links intentionally open its maintained index/search when a stable chapter ID was not verified; no fake chapter identifiers were invented.
- Production was not published. Countdown data, policies, authentication and environment configuration were not changed.

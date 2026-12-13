# Common Disease Atlas anatomy coverage

Baseline `a97ce82`: 43 lesson IDs; 15 anatomy-led and 28 generic three-step fallbacks. This batch replaces all 28 fallbacks. Right-sided heart failure, already anatomy-led at baseline but linked to a left-ventricular EF phenotype, also receives a dedicated RV/venous/renal scene.

| Priority | System | Existing lesson IDs | Result |
|---|---|---|---|
| 1 | Cardiovascular | `atrial-fibrillation`, `stable-coronary-artery-disease`, `aortic-stenosis`, `right-sided-heart-failure`, `fluid-retention-peripheral-edema` | Dedicated atrial/AV/LAA, coronary/plaque/myocardium, valve/LV/Doppler, RV/venous/renal and microvascular/lymphatic scenes |
| 2 | GI / hepatic | `gerd`, `peptic-ulcer-disease`, `gallstones-biliary-colic`, `masld-and-cirrhosis`, `constipation`, `inflammatory-bowel-disease` | Disease-specific sagittal, layered-wall, ductal, lobular, transit/outlet and IBD distribution/depth scenes |
| 3 | Pulmonary | `obstructive-sleep-apnea`, `community-acquired-pneumonia` | Sagittal pharynx/PAP and alveolar exudate/V/Q scenes |
| 4 | Endocrine | `prediabetes`, `obesity-metabolic-dysfunction`, `hypothyroidism`, `hyperthyroidism` | Multi-organ metabolic and thyroid-follicle/HPT-axis scenes with etiologic variants |
| 5 | Neurology | `benign-paroxysmal-positional-vertigo`, `migraine`, `epilepsy` | Three-canal/utricle, trigeminovascular/CGRP and neuronal-network scenes |
| 6 | MSK / rheumatology | `osteoarthritis`, `rheumatoid-arthritis`, `gout` | Joint cutaway with osteophytes, pannus/erosions and MSU/neutrophil mechanisms |
| 7 | Hematology | `iron-deficiency-anemia`, `vitamin-b12-deficiency` | Iron absorption/transport/marrow/RBC and B12/IF/ileum/marrow/myelin scenes |
| 8 | Remaining GU | `urinary-incontinence`, `uncomplicated-cystitis` | Stress/urge/overflow bladder-outlet and localized/ascending urinary scenes |
| Safety | Behavioral health | `major-depressive-disorder`, `generalized-anxiety-disorder` | Generic sequence removed; formulation-based teaching explicitly explains why structural animation would mislead |

Preserved anatomy-led IDs: `hfref-systolic-heart-failure`, `hfpef-diastolic-heart-failure`, `hfmref-and-hfimpef`, `hypertension`, `hyperlipidemia-dyslipidemia`, `asthma`, `copd-chronic-bronchitis`, `emphysema`, `type-1-diabetes`, `type-2-diabetes`, `chronic-kidney-disease`, `urinary-retention`, `benign-prostatic-hyperplasia`, `pelvic-organ-prolapse`.

All scenes are original non-scale code-native SVG. They provide normal comparison, phase controls, target selection, red flags, interpretation limits and source links; none is represented as validated simulation or diagnostic imaging.

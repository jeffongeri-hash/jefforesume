# Current request: Procedure Lab integration
- [x] Copy all eight supplied files verbatim and add three lazy entry routes and clinical resource links.
- [x] Verified all eight files byte-identical, 41 modules, 13 specialist joints and 19 dressings; desktop/mobile defaults, deep links and navigation pass; build OK. No publishing requested.

# Previous request: Vascular Access & Catheter Care Atlas
- [x] `/vascular-access-atlas`: 3D device routes and close-ups, selection and precautions, ASRA PICC/POCUS summary, ultrasound lab, tip navigation, care checklists, complications and quiz.
- [x] Links from the menu, atlas cards, article list, circulation atlas, SonoLab access windows and POCUS atlas; sitemap.
- [x] Tests, desktop and phone checks. Not published.
- [ ] Owner: clinical review of teaching text, device routes and simulated images before relying on them.
- Not done: real licensed sonograms or recorded videos.

# Previous request: "Why the window?" pharmacology on the stroke atlas
- [x] `/stroke-atlas?view=pharmacology`: time/tissue 3D timeline, fast vs slow progressor, cell cascade, windows and clocks.
- [x] Drug cards with routes, label vs guideline, weight bands, indication comparison, support and complications.
- [x] Older guideline cards corrected against the 2026 tables (late thrombectomy, smaller vessels, early antiplatelets, glucose).
- [x] Tests, desktop and phone checks. Not published.
- [ ] Owner: clinical review of doses and teaching text before relying on them.

# Previous request: neuropathy lab and stroke atlas
- [x] Neuropathy lab at `/nerve-atlas?view=neuropathy` with the learner-supplied lecture picture.
- [x] Stroke atlas at `/stroke-atlas`: territories, perfusion, imaging, reperfusion, haemorrhage/TIA/prevention, cases.
- [x] Menu, atlas cards, article list, cross-links, sitemap, tests, desktop and phone checks.
- [ ] Owner: clinical review of teaching text, guideline summaries and schematic overlays before relying on them.
- [ ] Owner: confirm permission to publish the lecture picture (it shows a lecturer).
- Not done: real licensed scan examples; sensory-potential and EMG waveform traces.
- Not requested: publishing.

# Previous request: nerve and circulation atlases
- [x] `/nerve-atlas`: 3D body, plexuses, cranial nerves, cord, receptors, pathways, lidocaine and lesion views; 2D fallback.
- [x] `/vascular-atlas`: 3D body, guided tours, wall physiology and pathology views; 2D fallback.
- [x] Menu, atlas cards, article list, cross-links and sitemap; anatomy and teaching-rule tests; phone checks.
- [x] Arterial and venous leg tours recorded as muted MP4s on the tour view.
- [ ] Owner: clinical review of the teaching text and schematic paths.

# Current request: publish CT atlases and add their drop-down index
- [x] Group Head & Trunk and Abdominal CT Atlas under a dedicated CT Atlases heading in the desktop/mobile Browse menu.
- [x] Verify the menu index and both routes on desktop and narrow phone.
- [x] Owner confirmed clinical/radiologist review on December 23, 2026; enable normal indexing and sitemap entries.
- [x] Request publication of both CT atlases and the drop-down index after verification.
- [ ] Live `/abdominal-ct-atlas` shows the site page; live `/ct-atlas` serves the standalone bundle without the site header. Owner: decide whether to move it to a different address.

# Previous request: ultrasound navigation and CT atlas readiness
- [x] Feature the existing `/ultrasound-lab` in clinical resources and the desktop/mobile site directory.
- [x] Confirm the exact CT ZIP, `public/ct-atlas/` and `src/components/CtAtlas.tsx` are absent; keep CT routes and links disabled.
- [x] Document the unchanged-file import, route/static-file conflict check, radiologist review and CC BY-NC gates in `docs/ct-atlas-integration.md`.
- [x] Import the uploaded ZIP unchanged and enable `/ct-atlas` and `/abdominal-ct-atlas` (noindex, not in sitemap).
- [ ] Owner: clinical/radiologist review before publishing; remove the eight CC BY-NC case images if the site sells, runs ads or promotes a paid product.
- [ ] After the next publish, confirm the live host serves the React page (not the standalone document) at `/ct-atlas`.

# Current request: Freedom Countdown April target
- [x] End the countdown on April 30, 2027 with 140 work days; retain saved records and exclude later keys from the count.
- [x] Verify the date rules and desktop/phone calendar without publishing.
- [x] Record the owner's confirmed choice: keep shared public saving unchanged and leave the access warning active; no permission changes or warning dismissal.

# Completed: Freedom Countdown reopening and July target
- [x] Restore shared read/mark/unmark access for anyone with the hidden countdown link.
- [x] End the calendar on July 19, 2027, shorten it to 170 work days, and exclude later saved keys from its progress count.
- [x] Verify the date rules and anonymous load/save flow without publishing.

# Follow-on congenital and genetic anatomy reconstruction (preview only)
- [x] Inventory and review all 45 congenital IDs; replace generic organ art with organ-specific normal/abnormal cutaways and real developmental playback.
- [x] Replace genetic cardiac art and add verified reciprocal cross-atlas associations with exact routes.
- [x] Rebuild Pompe and Gaucher lysosomal cell/organ anatomy, then the remaining 17 metabolic/inborn-error lessons.
- [x] Visually review every revised congenital and genetic cardiac/metabolic lesson at desktop and mobile; run regression/build checks.
- [x] Save one consolidated preview-only commit; report exact coverage and gaps. Do not publish or touch countdown/auth/database.

# Completed: targeted anatomy QA and dermatology clinical photography (preview only)
- [x] Inventory the 15 requested lesson IDs and capture all existing anatomy labs for visual deficit review
- [x] Replace only the listed anatomy scenes with detailed condition-specific cutaways, comparisons, variants and meaningful playback — all 15 requested lesson routes
- [x] Add a dedicated right-heart four-chamber/RV pressure-volume laboratory without altering HFrEF/HFpEF, edema or dyslipidemia
- [x] Audit all 14 dermatology conditions; 28 unique self-hosted verified-license clinical photos (2 each), 14 separate external reference links and zero embedded coverage gaps
- [x] Add focused anatomy/photo provenance tests; review every targeted lesson on desktop and phone — 58 unique page/viewport combinations, 30/30 comparisons and 30/30 keyboard selections
- [x] Run full regression/build checks and document exact coverage/gaps — 776 tests across 28 files, 41,906 assertions, build OK; coverage in `docs/targeted-anatomy-photo-qa.md`
- [x] Save one consolidated commit without publishing
- Countdown permissions, saved records, database, auth and unrelated settings remain unchanged; the known countdown warning remains active by explicit user choice.

# Previous request: atlas-wide directed pathways (preview only)
- [x] Inventory actual routes, lesson IDs, variants and embedded ECG/MSK resources
- [x] Prioritize emergency and all 43 common-disease graphs using the dermatology renderer without removing existing content
- [x] Add genetics/congenital and meaningful normal-physiology pathways; disclose depth and remaining gaps
- [x] Verify node/edge/target integrity, clinical distinctions, sources, routes and desktop/mobile controls — 431 broad browser checks plus 45 focused checks passed
- [x] Run regression suite and fresh build check, document exact coverage — 768 tests/27 files, 41,645 assertions, build OK; 518 rendered source destinations audited
- [x] Save the verified batch as one consolidated commit; no publication
- Remaining requested depth: 64 emergency branch maps need independent deeper molecular/target authoring; 60 genetics records lack additional protein-level expansions; 133 embedded clinical posts have no new pathways. These are reported gaps, not completed coverage.
- Countdown permission warning remains active by the user's explicit choice; no database/auth/countdown changes.

# Emergency Pathophysiology Atlas

## Completed request: Dermatology Atlas molecular-pathophysiology upgrade
- [x] Added static, keyboard-accessible directed pathway diagrams to all 14 actual dermatology condition IDs, including a complete new vitiligo lesson
- [x] Distinguished triggers, cells, mediators, receptors, intracellular signals, tissue change and morphology with activating, inhibitory and positive-feedback notation
- [x] Added exact medication/intervention target highlighting, location labels, approved/investigational status and source-linked safety/monitoring notes
- [x] Preserved existing dermatology art, animation, photos, tones, routes and emergency/longitudinal separation; countdown/auth/database/settings unchanged
- [x] 528 tests across 26 files (9,947 assertions), all 14 desktop and phone route checks, keyboard/target controls, reduced motion and all 55 unique source URLs passed; build OK
- [x] No condition-pathway coverage gaps; diagrams are conceptual, not validated diagnostic simulations or individualized prescribing; commit once without publishing

## Completed request: emergency/longitudinal navigation and visual coverage
- [x] Separate Emergency Medicine from Clinical Anatomy & Disease Atlases on Professional and atlas navigation while preserving every direct URL
- [x] Keep outpatient dermatology, routine chronic and inherited-condition references out of the emergency hub's primary entries; label cross-links explicitly
- [x] Give all 69 genetic and 45 congenital records visible static normal/abnormal art plus playback-driven, record-specific causal visual states
- [x] Verify reduced motion, playback/scrub/pause, all 114 direct routes and mobile layout; 513 tests across 25 files and 8,616 assertions passed; coverage report updated

## Completed request: clinical intervention, genetics and congenital anomalies atlases
- [x] Add a typed Clinical Considerations / Intervention Lab to all 43 existing Common Disease Atlas lesson IDs while preserving the detailed HF lab
- [x] Build `/genetic-disorders-atlas` with 69 unique authored disorders, filters, direct links, molecular/organ art and six interactive inheritance examples
- [x] Build `/congenital-anomalies-atlas` with 45 unique structural anomalies, normal/anomaly art and correct neonatal physiology/safety distinctions
- [x] Add Professional and atlas-hub navigation plus direct-detail links and truthful coverage flags
- [x] Verify sources, run 395 tests across 25 files, confirm build OK and all 157 desktop condition routes plus representative phone/reduced-motion checks with no browser errors or overflow
- [x] Commit one consolidated batch to main; preview only, with no countdown data/permission/auth/env changes and no publication while its security choice remains unresolved

## Completed request: complete anatomy-first Common Disease Atlas batch
- [x] Inventory all 43 lesson IDs at a97ce82: 15 anatomy-led, 28 generic three-step fallbacks
- [x] Upgrade the 26 requested cardiovascular, GI, pulmonary, endocrine, neurologic, MSK/rheumatology, hematology and remaining GU lessons with reusable disease-specific scenes; also replace the prior right-HF EF view with dedicated RV/venous/renal anatomy
- [x] Replace behavioral-health generic sequences with non-anatomic conceptual education; do not imply structural lesions or a simple chemical imbalance
- [x] Preserve heart failure/organ labs, dermatology images, existing routes and all unrelated content; cross-link rather than duplicate emergency lessons
- [x] Verify 54 source destinations, replace six retired links, confirm PubMed guideline titles and disclose publisher bot-blocking; original SVG provenance documented
- [x] 226 tests across 24 files (26 new focused tests) and build OK; all 43 desktop routes and 29 new/updated phone routes passed with no overflow/browser errors, including playback, comparison, keyboard, reduced motion and six variant-intervention checks
- [x] Commit one consolidated change to main; preview only and no production publication while the countdown security choice remains unresolved
- [x] Leave countdown data, permissions, auth and environment configuration unchanged

## Previous request: anatomy-first Common Disease Atlas redesign
- [x] Reuse the ECG atlas four-chamber anatomy, valve timing, visual tokens and accessible playback inside `/common-disease-atlas`
- [x] Replace EF bars with synchronized normal/HFrEF/HFpEF anatomy, illustrative hemodynamics and counterclockwise PV loops
- [x] Add verified EF taxonomy, congestion/cardiorenal physiology, medication targets, monitoring/cautions and intervention overlays
- [x] Upgrade the requested existing asthma/COPD, diabetes, dyslipidemia, hypertension, retention/BPH, prolapse and CKD lessons without changing dermatology or unrelated routes
- [x] Verify authoritative sources, clinical rules and image provenance; 22 focused tests cover arithmetic, valves, guidelines, playback safety and targets
- [x] 200 full-suite tests, desktop/phone interactions, reduced motion, source checks and build passed; all 12 upgraded phone routes have no overflow or browser errors
- [ ] Publish after resolving the separately flagged shared-countdown permission without losing 70 existing saved days; awaiting the user's choice of admin-only preservation versus per-browser private saves with a one-time admin claim

## Current request: Accolades and Fair Value Monitor
- [x] Add the supplied patient testimonial verbatim without changing historical satisfaction metrics
- [x] Integrated the GitHub Fair Value Monitor at /fair-value-monitor with Yahoo Finance quote batches, five-minute refresh, explicit provider timestamps and failure/stale states; unlisted footer “Ongeri” link preserves hidden API-tool navigation
- [x] Three quote validation tests passed; real 65/65 Yahoo quotes verified on desktop/phone, calculator and local save/reload, filters, export, direct-file redirect, hidden link and simulated failed refresh; no page-wide overflow or browser errors, preview build OK

## Current request: Cardiology ECG atlas
- [x] Add uploaded lead-by-lead ECG release candidate as a Cardiology atlas volume, preserving its interactive HTML
- [x] Verified Cardiology link → blog → embedded atlas, 61 rendered SVGs, ECG case/overlay/lead zoom and conduction selection/playback; phone layout without page overflow, no browser errors, sitemap entry and clean preview build; uploaded HTML unchanged

## Active: Remaining core Shock & Circulation (preview only)
- [ ] Cardiogenic shock: separate route, pump failure/congestion, detailed mechanisms and signals
- [ ] Obstructive shock: separate route with PE, tamponade and tension pneumothorax mechanisms
- [ ] Anaphylactic shock: separate route, mediator-driven circulation and variable airway involvement
- [ ] Hub/routes/metadata/sitemap, functioning professional sources
- [ ] Automated tests, desktop/phone variants/controls/accessibility/reduced motion and prior-lesson regressions
- [ ] Leave unpublished; report routes, exact tests, limitations and available credits

## Completed: Shock & Circulation — hemorrhagic shock (preview only)
- [x] Built only /pathophysiology-atlas/hemorrhagic-shock with conceptual circulation, separate tissue inset, phase-linked detailed mechanisms/signals and shared accessible controls
- [x] Hub, route, metadata, 187-entry sitemap; all four professional/reference source destinations HTTP 200; completed ectopic lesson and all prior modules preserved
- [x] 172 tests across 20 files (9 new); desktop/phone five-phase mechanisms/signals, normal comparison, labels, keyboard selection/detail/scrub, play/pause/restart/speed, reduced motion and 12 prior-lesson phase regressions; no page errors or horizontal overflow
- [x] Preview only; non-scale illustrative anatomy, small phone labels supported by separate selectors, real-device smoothness unverified; platform-managed commit identifier and exact request credits unavailable (recorded project usage today: 12.50 credits at lookup)
- [x] User approved the remaining core shock lessons; scope recorded above, no publishing

## Active: Ectopic pregnancy (preview only)
- [x] Standalone pelvic animation, normal implantation comparison, phase-linked mechanisms and clinical signals
- [x] Hub, route, metadata, 186-entry sitemap; six direct source destinations HTTP 200 (ACOG full text may require access)
- [x] 163 automated tests (9 new), desktop/phone controls and keyboard/detail selection, system reduced motion and 11 prior-lesson regressions; no page errors or horizontal overflow
- [x] Preview only; report illustrative/non-scale anatomy and real-device limitations; commit identifier and exact per-request credits unavailable

## Active: Respiratory expansion (preview only)
- [x] Four dedicated respiratory routes and ten scenarios, phase-specific mechanisms/signals and shared conceptual anatomy
- [x] Hub, metadata and 185-entry sitemap; seven source links HTTP 200, ESC/ERS DOI registry verified (publisher 403); current GINA CO2 guidance checked
- [x] 154 automated tests (15 new); eight desktop/phone flows, keyboard/reduced motion, seven prior-lesson regressions; no page errors or horizontal overflow
- [x] Preview only, no deployment; report routes and limitations (platform-managed commit ID and exact request credits unavailable)

## Active: Upper-airway obstruction comparison (preview only)
- [x] Croup / epiglottitis / foreign-body data, sagittal animation and phase-specific mechanisms
- [x] Hub, route, metadata, sitemap and five direct source links verified (HTTP 200)
- [x] 139 automated tests; desktop/phone variants, controls, keyboard, reduced motion and six prior-lesson regressions
- [x] Preview only; report limitations and URL (commit is platform-managed; exact per-request cost unavailable)

- [x] Lesson 1: Bowel perforation → peritonitis → systemic deterioration (/pathophysiology-atlas/bowel-perforation), hub, links, sitemap, tests, desktop/phone checks — not published (user asked to hold)
- [x] Lesson 2: Retropharyngeal abscess (/pathophysiology-atlas/retropharyngeal-abscess) — preview only, not published

# Roadmap — Movement revision and physiology lab

- [x] Muscle-led movement: hidden bones, role colors, synchronized nerves and separate risk overlays, attachment-weighted motion (completed in prior work)
- [x] Three source-checked physiology lessons, interactive diagrams and linked navigation/metadata/sitemap (completed in prior work)
- [x] Automated tests, desktop/phone/reduced-motion checks and regional regressions (completed in prior work)
- [ ] Production release of later physiology revisions — paused for user preview approval; current request explicitly forbids publishing

## Previous movement release

- [x] Separate library: 15 movements, 10 injuries, 113 distinct structured records
- [x] Opt-in real-GLB bone overlays, controls, role cards and index-only connected cues
- [x] Hub/navigation, route, metadata and 172-entry sitemap
- [x] 82 automated tests; desktop/phone playback, reduced motion and anatomy selection checks; Shoulder, Knee, Ankle & Foot regressions
- [x] Fresh security scan: no critical findings, two existing unrelated warnings
- [x] Published release snapshot a301a3ac12a1feae4d7f9155c659308e0b9fbc36; production browser confirmed route H1, real GLBs, injury selection and step control (HTTP 200)

## Previous atlas releases

- [x] 1. Thigh — /msk-anatomy-atlas/lower-extremity/thigh (76 entries, 9 groups) — LIVE (200)
- [x] 2. Knee — /msk-anatomy-atlas/lower-extremity/knee (85 entries, 8 groups) — LIVE (200)
- [x] 3. Leg / Calf — /msk-anatomy-atlas/lower-extremity/calf (80 entries, 9 groups) — LIVE (200)
- [x] 4. Ankle & Foot incl. toes — /msk-anatomy-atlas/lower-extremity/ankle-foot (102 entries, 10 groups) — LIVE (200)
- [x] 5. Face — /msk-anatomy-atlas/axial/face (90 entries, 9 groups) — LIVE (200)
- [x] Gap audit — chains continuous (hip→toes; neck/back/face axial); hand digits release stays gated on explicit request; no bridge unit needed
- [x] Tests: 72/72 pass; build clean; AGENTS.md updated
- [x] Playwright desktop+phone verified; shoulder/hip/neck regressions pass; hub shows 12 cards
- [x] Pages confirmed live on production; second publish requested to ship the regenerated sitemap (live sitemap was stale at 166 entries; local has 171)

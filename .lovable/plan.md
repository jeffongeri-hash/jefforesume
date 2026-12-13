# Separate emergency and longitudinal atlases

## Navigation
- Add shared, typed clinical-resource navigation data and responsive cards.
- On Professional, create two visually distinct sections: **Emergency Medicine** and **Clinical Anatomy & Disease Atlases**.
- Keep `/pathophysiology-atlas` and every existing lesson URL unchanged. Remove outpatient dermatology and routine/chronic entries from its primary lesson inventory; retain clinically relevant emergency lessons.
- Label cross-links explicitly as **Related emergency lesson** or **Related longitudinal atlas** across the major atlas hubs, without duplicating lessons.
- Preserve breadcrumbs, SEO, direct links, sitemap and the existing visual theme.

## Genetics and congenital visual coverage
- Keep labeled static normal and abnormal anatomical/molecular references visible for every selected disorder/anomaly.
- Add playback-driven causal visual states, not text-only phase changes: molecular/lesion mechanism → tissue/anatomic effect → findings/transition → care/follow-up.
- Use each record’s existing `art.focus` and system to select disease-specific visual behavior (for example, sickling and impaired capillary transit, cyst growth, septal shunting, CDH herniation, volvulus, or neural-tube defects).
- Drive all motion from the existing scrubber/playhead; no autoplay or independent SVG loops. Reduced-motion users can inspect the same states with phase buttons and scrubbing.
- Display an explicit coverage badge: static comparison + playable causal animation, original conceptual SVG, reviewed date.

## Verification and delivery
- Add focused tests for section separation, retained routes, all 69 genetic and 45 congenital records having distinct static and animated states, and reduced-motion/control behavior.
- Run the focused and full test suites; inspect desktop and phone navigation, direct routes, playback, scrub, pause, comparison and reduced motion in the browser.
- Update the coverage report and roadmap with exact counts and any remaining limitations.
- Commit one consolidated preview-only change. Do not publish or alter countdown data, permissions, authentication or unrelated content.

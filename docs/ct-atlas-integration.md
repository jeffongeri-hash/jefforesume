# CT atlas import readiness

Status: waiting for the original `ct-atlas-for-lovable.zip` upload. The repository currently contains neither `public/ct-atlas/index.html` nor `src/components/CtAtlas.tsx`; no CT routes, navigation cards, public links or substitute images are enabled.

## Required source package

Use only the original package described as approximately 51 MB with 289 archive entries. Do not replace missing case images or vendor files. Before copying, stage the archive outside the project, inspect all entries, exclude `.git` metadata and confirm that it contains the supplied README, `ct-atlas/` and `CtAtlas.tsx`.

1. Upload `ct-atlas-for-lovable.zip` to this Lovable project chat. The failed ChatGPT transfer did not attach it.
2. Extract to a temporary staging directory and read the supplied README and license files. Preserve all credits, source links, educational-not-diagnostic notices and license notices.
3. Copy `ct-atlas/` unchanged to `public/ct-atlas/`, including `index.html`, data, case images, JavaScript and vendor files. Copy `CtAtlas.tsx` unchanged to `src/components/CtAtlas.tsx` unless a concrete compatibility error requires a disclosed minimal adjustment.
4. Confirm both `public/ct-atlas/index.html` and `src/components/CtAtlas.tsx` exist before changing navigation. If either is missing, stop and keep the CT destinations unavailable.
5. Add a lazy page that renders the existing site `Header`, then fills the remaining viewport below it with `<CtAtlas atlas="ct" />` or `<CtAtlas atlas="abdomen" />`. Register exactly `/ct-atlas` and `/abdominal-ct-atlas` above the SPA catch-all in `src/App.tsx`.
6. Only after both pages render, add both destinations to the clinical atlas resource data and the site directory. Do not add sitemap entries before the routes work.
7. Keep the standalone supplied document at `/ct-atlas/index.html`. Link the React experience only at the extensionless `/ct-atlas`; do not register a `/ct-atlas/` alias or use the standalone document as the SPA destination. Verify on the actual host that the static directory does not redirect or shadow the extensionless React route.
8. Test direct loading, internal navigation, browser back/forward, desktop and narrow-phone layouts, asset requests, console errors and preservation of every pre-existing route. Confirm the abdominal view really passes `atlas="abdomen"`.

## Review and licensing gates

- The supplied README requires clinical/radiologist review before publication. Importing and previewing the routes does not satisfy that review.
- Eight case images are identified as CC BY-NC. If the site or atlas is used for commercial, advertising or paid-product promotion, remove those eight images as the README requires and verify that no broken references remain.
- Do not offer a public ZIP download until the exact package is present, its redistribution terms are confirmed, and the owner explicitly requests that download.

# WEIRD — Work handoff / 2026-12-02

## Verified checkpoint
- Repository: safherofficial/weird, main.
- Integrated release commit: f1368b99794c24b291b3ec3fc3badeb4bbcffa28.
- PR #109 merged after successful branch CI run 46978741368: 54 Python tests, TypeScript, asset and SEO audit, six viewport browser checks, five review social cards at 1200×630.
- Production uses GitHub Pages only: https://safherofficial.github.io/weird/
- Check current Pages deployment for the integrated release before claiming it is online. Do not deploy to Vercel.
- Five curated Source Watch selections are integrated; the five articles remain DRAFT. Do not invent human approval or bypass the approval gate.
- The editorial-art-review artifact is in Actions run 46978741368 (retention seven days). Its review cards are not public article cards. The SVG artwork and generation code are permanently in Git.

## Architecture and constraints
Four desks only: Breaking Trenches, Rug Report, Community, Manifest. Preserve the immersive Blender/Three.js newsroom, existing GLB and cat assets. No paid APIs, no unauthorized scraping, no fabricated metrics, no automatic publication. X-first editorial focus, multi-platform research. Reddit and search engines remain manual where authorized free APIs are unavailable. All fictional cat bylines are editorial personas, never actual human reviewers.

P1–P8 infrastructure is integrated. P6 has bounded research adapters, dated evidence packs, conservative narrative clustering, read-only scheduled research and curated public Source Watch. Automatic semantic event verification, calibrated cross-platform audience attention, and live provider-run validation remain incomplete. Do not present source counts or discovery score as verified popularity.

## Read these files first
- ct/review/first-edition-2026-12-02.md — five complete drafts and receipts.
- ct/review/launch-review-2026-12-02.md — final source recheck and publication blockers.
- ct/review/evidence-packs.json, ct/review/quality-drafts.json, ct/source-watch.json — structured inputs.
- ct/approved.json — approved-only ledger; remains empty at this checkpoint.
- docs/P6_TRENCHES_INTELLIGENCE.md and docs/EDITORIAL_QUALITY_ENGINE.md — implementation constraints.
- ct/README.md — operational documentation.
- .github/workflows/ct-desk.yml and pages-preview.yml — research and deploy.
- newsroom-runtime/review-artwork.mjs — regenerate draft social cards outside Pages after building _site.

## Next actions in Work
1. Verify main HEAD and successful deployment of f1368b99794c24b291b3ec3fc3badeb4bbcffa28; check public Source Watch has five dated cards.
2. Review and recheck the first candidate: Byte, "Pump.fun built a toll booth. The toll is still zero." Official fee schedule was 0% as inspected December 2; December 4 was a proposed activation date, not an observed activation. Obtain original X access or document the remaining limitation. Human approval is required before promotion.
3. Other drafts: Byte order book (no inspected product-specific primary fact), Wick ETF split (Farside tables inspected; no original X status), Cope three PLATOs (mint records unverified; no original X status), Boss WET calendar discrepancy (unreconciled vesting schedules; no original X status). Keep holds explicit.
4. Validate actual research provider coverage using a bounded read-only run; report failures and unknown engagement. Continue editorial production and Rug Report only with receipts and appropriate review.
5. For each change, work on editorial/* branch, run CI, merge only when green, verify GitHub Pages. Preserve the four desks and original art/Blender assets. Never claim an unverified deployment.

Latest integrated PR: https://github.com/safherofficial/weird/pull/109
Branch verification and review artifact: https://github.com/safherofficial/weird/actions/runs/46978741368
Public desk: https://safherofficial.github.io/weird/breaking-trenches/

## Newsroom design checkpoint

The four desks now share editorial controls and reduced-motion-aware page transitions. Breaking Trenches has a browsable, dated headline strip generated from the curated Source Watch selection. Rug Report opens with a chronology linked to the archived Ansem case. Community features Wick and private postmortem prompts. Boss introduces Manifest.

The three WebP portraits in github-pages/assets/portraits are crops of the corresponding live close-ups from newsroom-with-chief.glb. Byline, staff and article images use the same portraits. The artwork build embeds these local portraits into the topical compositions before exporting standalone SVG and PNG. Cope has a typographic signature pending an official mesh. The home directory includes an opt-in sound control.

Visual comparison: docs/visual-qa/desk-comparison.webp. Browser QA covered eight public pages at desktop and mobile widths, all internal HTML link targets, the article fixtures, camera selection, touch, keyboard and reduced motion. Build, asset and SEO audit, TypeScript, 54 editorial tests and browser smoke passed locally. No approved dispatches at this checkpoint.

Local mobile Lighthouse 12, software Chromium, Performance / Accessibility / Best Practices / SEO: Breaking Trenches 100 / 100 / 100 / 100 (LCP 1.6 s, CLS 0); homepage 50 / 100 / 100 / 100 (LCP 7.1 s, CLS 0.009). The newsroom remains above the mobile loading target. Field INP and physical-device frame rates require representative device measurements.

SwiftShader interaction sample at 1280 and 390 CSS pixels: 3 and 10 requestAnimationFrame callbacks per second respectively. Longest sampled interaction durations were 1936 and 624 ms. These software-renderer samples are not field INP.

## Scene navigation checkpoint

The homepage opens native profile dialogs for Boss, Wick and Byte, populated at build time from the published canonical staff cards and their approved dispatch links. Closing the card restores the pre-selection camera position and orbit target. The directory remains the screen-reader and touch alternative.

newsroom-runtime/interactions.ts registers character mesh prefixes, camera offsets and four environment portals. Hit testing resolves the nearest visible triangle against its named GLB ancestor and a world-space bounding box, since the Draco export batches many props into each mesh. The masthead opens Breaking Trenches, the litter tray opens Rug Report, the coffee machine opens Community, and Bulletin_Right opens Manifest. The GLB and the X wall sign are preserved.

Visual QA: docs/visual-qa/scene-portals.webp. Chromium exercised direct mesh clicks on all four portals and all three cats, Escape and touch close, drag vs tap, keyboard access and history return. A software-renderer sample after repeated selections measured about 2 animation frames per second at desktop and mobile viewport sizes, with one WebGL canvas. Hardware GPU performance remains unmeasured.

## Editorial character identity lock

For internal pages, use the canonical Blender renders under `github-pages/assets/editorial/`. The staging and source fingerprint are documented in `blender/editorial/README.md`. This replaces the earlier portrait-crop workflow for desk headers, staff profiles, bylines, article artwork and social cards. Keep the homepage, its live GLB and its original profile photographs independent. Staff without an official mesh retain their typographic signature. Review sheets and draft social cards remain outside the published site.

Visual reference: `docs/visual-qa/canonical-editorial-studio.webp`.

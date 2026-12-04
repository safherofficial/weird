# HISSWIRE — Work handoff

The four desks and GitHub Pages remain canonical. Preserve the Blender newsroom and its character assets. See [the current publishing policy](PUBLISHING_POLICY.md): X-first, not X-only, automatic release of qualifying dispatches, no drafts in public Git or artifacts. Treat the snapshots below as historical design notes, not release instructions.

## HISSWIRE brand checkpoint · 4 December 2026

The public identity is **HISSWIRE** / *The trenches gazette* / **INDEPENDENT DEGEN MEDIA**. The editorial philosophy is “The cats are fictional. The stories aren't.” Use `newsroom-runtime/brand.json` for generated content. The home’s HTML header, physical 3D masthead, and home share card use only the name and subtitle. Keep the positioning line on internal pages. The build audit checks the pre-rendered mastheads, titles, publisher metadata and social-card destinations on every canonical page. New automatic release records use `HISSWIRE Editorial System`.

Compatibility and provenance:

- The repository name, Pages base URL, encoded share destinations, redirects and official X account retain their existing addresses.
- The historical approval records in `ct/approved.json` retain the historical reviewer. The validator reserves both system names for automated approval. Public copy and publisher metadata use the current identity.
- Existing runtime event names, scene object IDs, Blender custom properties and historical source filenames remain stable for scene tools, integrations and archival links. These identifiers are not public mastheads.
- The visual QA images linked by the earlier checkpoints below document those revisions. Current browser captures: [desktop newsroom](visual-qa/hisswire-newsroom-desktop.webp), [tablet](visual-qa/hisswire-newsroom-tablet.webp), [mobile](visual-qa/hisswire-newsroom-mobile.webp) and [all four desks](visual-qa/hisswire-desks.webp).
- Passport, Rewards and Collectibles, a PWA manifest and RSS were absent from this release baseline.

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

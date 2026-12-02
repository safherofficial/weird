# Final architecture — initial migration (not release-ready)

Baseline: 1fc8debb68d56cb961dd3f044a6fd48787171347. This branch is a deliberately bounded migration of GitHub Pages navigation, institutional manifesto and historical investigative material. The original Blender/GLB assets remain untouched. Only web-distribution assets are copied by the revised Pages builder.

## Audit findings
- Parallel Next.js legacy application (`app/`, root package, legacy tests) and static Gazette (`github-pages/`, `newsroom-runtime/`). The former requires a dependency-aware purge; it is not safe to delete wholesale before testing.
- Seven original static desks and seven GLB route values. Runtime aliases preserve the original geometry while directing visitors to four desks. Legacy public URLs become migration pages.
- The CT engine currently writes `github-pages/editorial/index.html`; its automatic publishing and draft/review flow must be migrated and tested before merging this branch. Existing historical material moved without fresh verification; no new allegations added. No automatic editorial changes are authorized by this branch.
- `vercel.json` declares Git deployments disabled for main and **. Live Vercel integration was not independently checked. Do not deploy Vercel.
- X logo placement requires inspecting the scene geometry. The canonical config has a null social URL only; no physical X object yet.
- Browser, TypeScript, build, source verification, complete legacy dependency audit and deployment remain outstanding. Do not merge or publish until those gates pass.

## Second migration
CT discovery now writes unapproved candidate briefs into ignored cache storage. A separate validated approved ledger feeds the Pages build. Hourly light discovery and three-hour full refresh have read-only permissions. Legacy static desk source pages are removed; the build generates compatibility redirects from the canonical route map. Legacy Next.js app and its tests are not yet purged. Do not merge before the new CI succeeds and the remaining acceptance gates are checked.

## Legacy purge on the isolated refactor branch

Inspected the Pages build, the previous Next layout/home, the dependency manifests, the workflow definitions, security/accessibility/SEO regression test assumptions, the standalone on-chain generator and its market validation tests, and Blender asset input/output references. The live Pages build consumes only github-pages, newsroom-runtime and ct. The root Next application was a separate deployment target, its tests and generated badges depended on that application, and its daily publication workflow was independent of CT discovery. The previous generator's useful numeric and evidence-selection behavior is adapted in ct/market.py and tested; market-only selection and daily forced reports are retired. Previous reports, old application and old tests remain recoverable in the baseline Git history, not in the active codebase. Privacy and terms are now static technical routes. Vercel is configured for a future static release but Git deployment stays disabled. Original character and newsroom assets were not deleted. Purge removes 236 tracked files (2390685 bytes before compression) from this branch; actual build-bundle and runtime metrics still require measurement. Browser tests retain the chief click and mesh navigation and add six viewport widths and editorial navigation checks. Tests are pending for this commit. No public deployment authorized until remaining acceptance checks pass.

## Third migration: 3D social plaque

The existing compressed GLB and editable Blender source are unchanged. A lightweight wall-mounted Three.js mesh is constructed at runtime from the known clear region between the right bulletin board and masthead (Blender upper inset front maps to z=-4.41). It uses an extruded X outline and solid backing, not an HTML overlay. Click and keyboard equivalent report coming soon until a valid official x.com profile is configured. Browser smoke now exercises the projected mesh click, keyboard action, manifest target and page errors. The visual placement is based on the source geometry; CI must verify the click before release. Previous branch CI passed at 96ee319a4528fbe3e9d045770c0ca29c7b6bf070.

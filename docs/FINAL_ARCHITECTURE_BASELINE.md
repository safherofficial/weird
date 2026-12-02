# Final architecture — initial migration (not release-ready)

Baseline: 1fc8debb68d56cb961dd3f044a6fd48787171347. This branch is a deliberately bounded migration of GitHub Pages navigation, institutional manifesto and historical investigative material. The original Blender/GLB assets remain untouched. Only web-distribution assets are copied by the revised Pages builder.

## Audit findings
- Parallel Next.js legacy application (`app/`, root package, legacy tests) and static Gazette (`github-pages/`, `newsroom-runtime/`). The former requires a dependency-aware purge; it is not safe to delete wholesale before testing.
- Seven original static desks and seven GLB route values. Runtime aliases preserve the original geometry while directing visitors to four desks. Legacy public URLs become migration pages.
- The CT engine currently writes `github-pages/editorial/index.html`; its automatic publishing and draft/review flow must be migrated and tested before merging this branch. Existing historical material moved without fresh verification; no new allegations added. No automatic editorial changes are authorized by this branch.
- `vercel.json` declares Git deployments disabled for main and **. Live Vercel integration was not independently checked. Do not deploy Vercel.
- X logo placement requires inspecting the scene geometry. The canonical config has a null social URL only; no physical X object yet.
- Browser, TypeScript, build, source verification, complete legacy dependency audit and deployment remain outstanding. Do not merge or publish until those gates pass.

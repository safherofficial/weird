# HISSWIRE

*The trenches gazette*

**INDEPENDENT DEGEN MEDIA**

The cats are fictional. The stories aren't.

An independent crypto-native satirical newspaper with an immersive Blender newsroom.

## Canonical architecture
- `github-pages/`: public source templates, shared style, optimized scene.
- `newsroom-runtime/`: Three.js/R3F rendering, canonical navigation, static build, browser tests.
- `ct/`: X-linked discovery, corroboration, market evidence, reviewed article ledger, publication gate and tests.
- `blender/`, `assets/`: scene and character sources. The original .blend and GLB remain tracked.
- `.github/workflows/`: evidence refresh, non-deploying checks and GitHub Pages release.

The public desks are Breaking Trenches, Rug Report, Community and Manifest. Legacy URLs are generated as migration redirects. The manifest is permanent. No wallet connection, token sale, gamification or old simulator is part of the current application.

## Development
Requires Node 22 and Python 3.11+.
```sh
npm run setup
npm run build
npm run typecheck
npm run test:editorial
npm run test:browser
python3 -m http.server 4173 --directory _site
```
The browser test requires Chrome. Only the build output is deployed. The Pages workflow builds and validates before publication. Vercel automatic Git deployments remain disabled; its static build configuration is retained for a future explicitly authorized release.

See ct/README.md for review and publication. See docs/FINAL_ARCHITECTURE_BASELINE.md for migration and retained history. No paid APIs, external database or made-up articles.

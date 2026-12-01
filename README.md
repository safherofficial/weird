# WEIRD — The Trenches Gazette

WEIRD is an independent satirical newspaper about crypto culture. Its homepage is a full-bleed, viewport-sized 3D newsroom built in Blender: seven physical hotspots open seven editorial desks. The scene occupies the complete first screen with only discreet brand, theme and editorial-index controls.

**The market is a joke. We just report it.**

## The seven desks

| Desk | Editorial territory |
| --- | --- |
| BREAKING TRENCHES | Important, absurd and developing stories from the ecosystem. |
| KOL WATCH | Influencer incentives, calls, pivots and disclosures. |
| THE RUG REPORT | Rug pulls, abandoned promises and evidence-led accountability. |
| LAUNCHPAD CONFESSIONAL | Launch mechanics, fees, bonding curves and graduation. |
| BAGHOLDER DIARIES | The human stories of ordinary investors. |
| MARKET CIRCUS | Satirical analysis of market behaviour and contradictions. |
| THE DEGEN FILES | Long-form investigations into crypto culture and ecosystem oddities. |

## Editorial contract

- Facts need sources, attribution and timestamps.
- Claims are attributed, not converted into facts by repetition.
- Satire, fictional examples and composite characters are labelled.
- We do not invent breaking news, quotes, wallet identities, motives or market data.
- Real people and projects are covered with care and evidence.
- Reader stories require permission; the current site does not accept public uploads.
- WEIRD is not a trading terminal, token issuer, alpha group or financial adviser.

Read docs/BRAND_VOICE.md for the full editorial guide.

## Technology

- Next.js App Router, React and TypeScript.
- Blender-generated, immersive newsroom GLB with embedded PBR material maps (albedo, roughness and normal).\n- Reusable `public/assets/weird-chief-cat.glb`, also integrated at the Editor-in-Chief desk.
- Full-height side walls, exposed ceiling structure, practical pendants and a standing-height visitor camera.
- Blender pipeline and material notes: docs/BLENDER_NEWSROOM.md.
- model-viewer hotspots anchored to the Blender scene.
- Static export for GitHub Pages at https://safherofficial.github.io/weird/.
- No application database, visitor account system, wallet connection or market API.

## Local development

Requirements: Node.js 22 and npm 10 or later.

\`\`\`bash
npm ci
npm run dev
\`\`\`

## Verification

\`\`\`bash
npm run typecheck
npm run test:quality
npm run build
npm run test:browser
\`\`\`

The GitHub Pages workflow builds out/, verifies the generated pages and both GLB assets, then publishes the artifact. The Blender asset workflow rebuilds the standalone Editor-in-Chief cat and the complete newsroom GLB whenever tools/blender/ changes.

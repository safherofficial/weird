# THE DYOR DEPARTMENT — Blender HQ preview

This directory contains the GitHub Pages development preview of the actual 3D newsroom. The room is the homepage, not a decorative embed or a CSS recreation.

## Scene output

The preview workflow rebuilds the scene from the original Blender environment builder, integrates the Chief Editor character at the director's workstation, and publishes these outputs:

- `assets/newsroom-with-chief.glb` — optimized web scene.
- `assets/newsroom-preview.png` — rendered poster and loading fallback.
- `assets/WEIRD_Trenches_Gazette_Environment_With_Chief.blend` — editable Blender source scene.

The Blender scene keeps the original newsroom architecture, four desks, director's workstation, monitors, shelves, editorial props, cat-life objects, materials, lights, and the Chief Editor character.

## Surface and lighting pass

The material pass uses procedural PBR finishes for the scene's distinct object families: wood grain, brass and metal, painted panels, paper, concrete, ceramic, woven upholstery, satin polymer, and a leather desk mat. The monitor housings, keyboards, and mice use a restrained satin polymer instead of one generic metal finish. Chair cushions use a soft woven finish; the director's blotter uses a pebbled leather finish.

The render uses soft warm/cool bounce fills alongside the existing newsroom lighting and a 96-sample Eevee render pass. These procedural materials remain editable in the `.blend` file. The web GLB carries the glTF-compatible material properties.

## Homepage interaction

The room itself is the navigation surface. The page has thirteen numbered hotspots linked to the thirteen canonical department routes, plus a directory fallback and the Passport entry point.

The camera has no automatic rotation. Pan and zoom are disabled. The initial view is fixed; a user can orbit horizontally only between 10° and 38° (28° total, approximately ±14° from the default), while pitch and distance remain fixed. This is intentionally a small viewing adjustment, not a free camera.

The GLB hotspots are rendered as web annotations and remain linked to the route registry. The 3D room is not rotated by animation.

## Build and verification

The scene is rebuilt by `.github/workflows/pages-preview.yml` on changes to the Blender builder, character asset, or this preview directory. The workflow uploads separate four-angle Chief Editor QA renders and the Pages site artifact before publication.

GitHub Pages is the development preview. The Vercel deployment remains reserved for the final release.

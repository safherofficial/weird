# Blender newsroom scene

The homepage newsroom is a real-time, explorable GLB exported from Blender. It is the full-bleed environment for the first screen, not a thumbnail or an illustration inside a card.

## Interior and visitor perspective

- The floor and rear wall have been expanded to give the room a more substantial footprint.
- Full-height left and right walls, wall panelling, acoustic inserts, skirting, crown details and pilasters create an enclosed office.
- Exposed ceiling beams and long rails establish the overhead volume without putting a solid roof in front of the visitor's view.
- Three pendant fixtures, wall sconces and a warmer/cooler area-light rig provide practical visual cues and layered illumination.
- The front remains open: the homepage camera begins just inside the entrance at approximately standing eye height.
- The seven editorial destinations remain anchored to their existing 3D positions.

## Material pipeline

The Blender builder creates deterministic, packed image maps for the materials that benefit from surface detail. The maps are embedded in the exported GLB, so they do not depend on external image URLs.

| Surface | Material treatment |
| --- | --- |
| Walnut desks, trim and woodwork | Subtle directional grain, varied albedo, roughness and normal |
| Newsprint, pinned notes and folders | Paper-fibre variation and restrained surface relief |
| Painted green walls and ink surfaces | Fine plaster variation, matte finish |
| Brass and gunmetal | Brushed surface detail, metallic response and roughness variation |
| Concrete floor | Low-contrast aggregate and subtle normal variation |
| Chair upholstery and sisal | Woven/fibrous surface relief and softer response |

Each textured material receives 384×384 base-colour, roughness and tangent-space normal maps. The maps are packed into the Blender project data and exported as glTF-compatible PBR textures. Less suitable surfaces, such as glass-like monitor panels, water, rubber and emissive light sources, retain dedicated material settings rather than receiving unnecessary noisy texture.

## Build

From the repository root, with Blender and NumPy installed:

```bash
PYTHONPATH=/usr/lib/python3/dist-packages blender --background --python-exit-code 1 --python tools/blender/build_weird_gazette_environment.py
```

The export is written to `public/assets/weird-trenches-gazette.glb`. The GitHub Actions asset workflow runs this build when `tools/blender/**` changes, rejects Blender Python errors, checks that the output exists, and commits the resulting GLB to the feature branch.

## Web viewer

`app/components/gazette-newsroom-3d.tsx` controls the initial standing-height camera, field of view, controlled zoom range and the seven interactive editorial hotspots. The homepage scene itself remains fixed to the viewport with no page scroll, preserving the full-bleed layout.

# WEIRD Editor-in-Chief Cat

The turquoise cat from the supplied 2D reference is modelled in Blender as a reusable, self-contained GLB and is also placed into the newsroom scene at the central Editor-in-Chief workstation.

## Silhouette and visual features

- One broad, smooth turquoise body/head with a softly flattened lower silhouette.
- Two rounded triangular ears with warm red-orange inner surfaces.
- Dark, thick-rimmed sunglasses with separate lenses, bridge, temples and subtle highlights.
- Restrained raised muzzle and nose details to keep the calm expression.
- Deep red tie with a separate knot and tapered blade.
- Two forearms reaching toward the editor desk, rounded paws resting on the desktop and small black claw tips.
- Curved turquoise tail ending in a spherical tip on the character's right side.

## Placement

The character is seated on the existing central editor chair. Its root origin is at the bottom of the seated pose; local forward is Blender -Y. The paws are posed at the front edge of the editor's desk, keeping the sunglasses and tie visible to the visitor.

The character has its own Blender collection, `07_EDITOR_IN_CHIEF_CAT`, with named component objects. This makes later repositioning, rigging and animation easier. The current model is a posed static asset; it is **not yet rigged or animated**.

## Exports

The Blender pipeline produces both:

- `public/assets/weird-chief-cat.glb`: reusable standalone character with its origin at the pose base.
- `public/assets/weird-trenches-gazette.glb`: full newsroom with the cat already integrated at the central desk.

Run the existing asset workflow or, from the repository root:

```bash
PYTHONPATH=/usr/lib/python3/dist-packages blender --background --python-exit-code 1 --python tools/blender/build_weird_gazette_environment.py
```

Both GLBs are exported from the same Blender scene to avoid scale, material or placement drift between the standalone and integrated versions.

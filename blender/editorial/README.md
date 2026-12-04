# HISSWIRE editorial render library

The editorial cast comes from the same GLB as the interactive newsroom. The renderer imports the model into a disposable Blender scene and selects the named meshes used by the homepage interactions. It translates each whole character onto the set, keeping the geometry, material slots, texture coordinates and accessories intact. Boss includes his body, glasses and tail. Cope uses a typographic signature until an official model exists.

| Source mesh prefix | Portrait | Wide composition |
| --- | --- | --- |
| CHIEF_EDITOR_ | boss-portrait.webp | boss-desk.webp, dossier-desk.webp |
| WICK_Market_Correspondent_ | wick-portrait.webp | wick-desk.webp |
| BYTE_Protocol_Correspondent_ | byte-portrait.webp | byte-desk.webp |

The assets under `github-pages/assets/editorial/` are separate from the homepage photographs. The 480 × 420 portraits feed the desk roster, bylines and illustrated article artwork. The 1200 × 630 compositions feed the four desk headers and their downloadable promotional cards under `assets/social/` in the built site. The screens show fictional studio signals. They are never documentary evidence.

Render source SHA-256: `ae686cd6fb57f10dc1284cc93aeb867741a9ee818eb704e98442a15e143c1a7f`.

## Reproduce

Run from the repository root with Blender 4.3+, its glTF importer with Draco decoding support, Python with Pillow, and the DejaVu Sans Mono and Sans Condensed Bold Oblique fonts.

```sh
python3 blender/editorial/screens.py /tmp/hisswire-editorial-screens
blender -b --python-exit-code 1 -P blender/editorial/render.py -- \
  github-pages/assets/newsroom-with-chief.glb /tmp/hisswire-editorial-screens \
  "$PWD/github-pages/assets/editorial"
```

For Blender builds without a Draco decoder, decode the original with glTF Transform’s NodeIO and draco3dgltf, dispose only the KHR_draco_mesh_compression extension, then export an uncompressed temporary GLB. Supply that copy to the renderer. Pass one or more desk keys (byte, wick, boss, dossier) after the output directory to render a subset. Nothing is written back to the original scene. Check the result against the live model whenever the newsroom export changes.

from __future__ import annotations

import math
import sys
from pathlib import Path

import bpy
# Ubuntu's Blender package uses the system dist-packages for optional exporter deps.
SYSTEM_DIST_PACKAGES = Path('/usr/lib/python3/dist-packages')
if SYSTEM_DIST_PACKAGES.is_dir() and str(SYSTEM_DIST_PACKAGES) not in sys.path:
    sys.path.insert(0, str(SYSTEM_DIST_PACKAGES))
from mathutils import Matrix, Vector

ROOT = Path(__file__).resolve().parents[1]
BUILDER = ROOT / "blender" / "build_weird_gazette_environment.py"
CHARACTER_GLB = ROOT / "assets" / "chief-cat.glb"
OUTPUT_DIR = ROOT / "github-pages" / "assets"
FINAL_BLEND = OUTPUT_DIR / "WEIRD_Trenches_Gazette_Environment_With_Chief.blend"
FINAL_GLB = OUTPUT_DIR / "newsroom-with-chief.glb"
PREVIEW_PNG = OUTPUT_DIR / "newsroom-preview.png"

def fail(message: str) -> None:
    print(f"[WEIRD BUILD ERROR] {message}", file=sys.stderr)
    raise RuntimeError(message)

def world_bounds(objects):
    points = []
    for obj in objects:
        if obj.type != "MESH":
            continue
        for corner in obj.bound_box:
            points.append(obj.matrix_world @ Vector(corner))
    if not points:
        fail("No mesh geometry found in the imported chief editor GLB.")
    minimum = Vector((min(p.x for p in points), min(p.y for p in points), min(p.z for p in points)))
    maximum = Vector((max(p.x for p in points), max(p.y for p in points), max(p.z for p in points)))
    return minimum, maximum

def main() -> None:
    if not BUILDER.is_file():
        fail(f"Missing original environment builder: {BUILDER}")
    if not CHARACTER_GLB.is_file():
        fail(f"Missing approved chief cat GLB: {CHARACTER_GLB}")

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    # Execute the original builder in a dedicated namespace, then disable its
    # standalone preview/export. The merged newsroom gets one final render/export.
    builder_globals = {
        "__file__": str(BUILDER),
        "__name__": "_weird_original_newsroom_builder",
    }
    source = BUILDER.read_text(encoding="utf-8")
    exec(compile(source, str(BUILDER), "exec"), builder_globals, builder_globals)
    builder_globals["RENDER_PREVIEW"] = False
    builder_globals["EXPORT_GLB"] = False
    builder_globals["build_environment"]()

    scene = bpy.context.scene
    office_collection = bpy.data.collections.get("02A_INDIVIDUAL_WORKSTATIONS")
    if office_collection is None or bpy.data.objects.get("DIRECTOR_EDITOR_IN_CHIEF_Seat") is None:
        fail("The original director workstation or its chair was not generated.")

    # Import the already-approved cat GLB into the real newsroom scene.
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(CHARACTER_GLB))
    imported = [obj for obj in bpy.data.objects if obj not in before]
    imported_meshes = [obj for obj in imported if obj.type == "MESH"]
    if not imported_meshes:
        fail("The chief editor GLB imported without any mesh objects.")

    minimum, maximum = world_bounds(imported_meshes)
    source_height = maximum.z - minimum.z
    if source_height <= 1e-5:
        fail(f"Invalid chief editor model height: {source_height}")

    # Use the actual chair geometry as the placement anchor, so later furniture
    # edits cannot silently offset the Chief Editor from the director's seat.
    # The original character faces -Y; the director's workstation faces +Y.
    chair = bpy.data.objects.get("DIRECTOR_EDITOR_IN_CHIEF_Seat")
    if chair is None:
        fail("The director's original chair seat is missing.")
    chair_corners = [chair.matrix_world @ Vector(corner) for corner in chair.bound_box]
    seat_top = max(point.z for point in chair_corners)
    seat_center = chair.matrix_world.translation.copy()
    target = Vector((seat_center.x, seat_center.y, seat_top))

    # Scale relative to the chair rather than the whole room. The 1.48 m model
    # height keeps the cat visually dominant but proportionate to the furniture.
    target_height = 1.48
    scale = target_height / source_height
    pivot = Vector(((minimum.x + maximum.x) * 0.5,
                    (minimum.y + maximum.y) * 0.5,
                    minimum.z))
    face_desk = Matrix.Rotation(math.pi, 4, "Z")
    transform = (
        Matrix.Translation(target)
        @ face_desk
        @ Matrix.Diagonal((scale, scale, scale, 1.0))
        @ Matrix.Translation(-pivot)
    )

    imported_set = set(imported)
    roots = [obj for obj in imported if obj.parent not in imported_set]
    if not roots:
        fail("Could not identify root objects in the imported chief editor GLB.")
    for root in roots:
        root.matrix_world = transform @ root.matrix_world

    character_collection = bpy.data.collections.new("09_CHIEF_EDITOR_CHARACTER")
    scene.collection.children.link(character_collection)
    for obj in imported:
        for old_collection in list(obj.users_collection):
            old_collection.objects.unlink(obj)
        character_collection.objects.link(obj)
        obj["weird_asset_role"] = "chief_editor_character"
        obj["weird_source_asset"] = "assets/chief-cat.glb"

    anchor = bpy.data.objects.new("CHIEF_EDITOR_SEATED_ANCHOR", None)
    character_collection.objects.link(anchor)
    anchor.location = target
    anchor.empty_display_type = "PLAIN_AXES"
    anchor.empty_display_size = 0.28
    anchor["description"] = "Placement origin for the chief editor cat, seated at the director's original desk."

    # Keep the original editorial set as an editable Blender scene.
    scene.render.filepath = str(PREVIEW_PNG)
    scene.render.resolution_x = 1920
    scene.render.resolution_y = 1080
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.film_transparent = False
    scene.camera.data.lens = 45

    bpy.ops.wm.save_as_mainfile(
        filepath=str(FINAL_BLEND),
        check_existing=False,
        compress=True,
    )
    print(f"[WEIRD BUILD] Editable Blender scene saved: {FINAL_BLEND}")

    # Render a real preview from the Blender scene, not a CSS reconstruction.
    bpy.ops.render.render(write_still=True)
    if not PREVIEW_PNG.is_file() or PREVIEW_PNG.stat().st_size < 20000:
        fail("Blender did not produce a valid newsroom preview render.")

    # glTF/GLB does not reliably carry Blender text/curve objects; convert only
    # for the web export after the editable .blend has already been saved.
    curve_objects = [obj for obj in scene.objects if obj.type in {"CURVE", "FONT"}]
    if curve_objects:
        bpy.ops.object.select_all(action="DESELECT")
        for obj in curve_objects:
            obj.select_set(True)
        bpy.context.view_layer.objects.active = curve_objects[0]
        bpy.ops.object.convert(target="MESH")

    bpy.ops.object.select_all(action="DESELECT")
    exportable = [obj for obj in scene.objects
                  if obj.type in {"MESH", "EMPTY", "ARMATURE"}]
    for obj in exportable:
        obj.select_set(True)
    if not exportable:
        fail("No scene objects were selected for the final GLB export.")
    bpy.context.view_layer.objects.active = next(
        (obj for obj in exportable if obj.type == "MESH"), exportable[0]
    )
    bpy.ops.export_scene.gltf(
        filepath=str(FINAL_GLB),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_yup=True,
        export_cameras=False,
        export_lights=False,
        export_materials="EXPORT",
    )
    if not FINAL_GLB.is_file() or FINAL_GLB.stat().st_size < 1000000:
        fail("The integrated newsroom GLB export is missing or unexpectedly small.")

    print("[WEIRD BUILD] COMPLETE")
    print(f"[WEIRD BUILD] Imported chief editor objects: {len(imported)}")
    print(f"[WEIRD BUILD] Character height: {target_height:.2f} m (scale {scale:.5f})")
    print(f"[WEIRD BUILD] Chair seat target: ({target.x:.3f}, {target.y:.3f}, {target.z:.2f})")
    print(f"[WEIRD BUILD] Final GLB: {FINAL_GLB} ({FINAL_GLB.stat().st_size} bytes)")
    print(f"[WEIRD BUILD] Final BLEND: {FINAL_BLEND} ({FINAL_BLEND.stat().st_size} bytes)")
    print(f"[WEIRD BUILD] Preview: {PREVIEW_PNG} ({PREVIEW_PNG.stat().st_size} bytes)")

if __name__ == "__main__":
    main()

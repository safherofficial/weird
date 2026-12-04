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
    print(f"[HISSWIRE BUILD ERROR] {message}", file=sys.stderr)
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

def render_character_diagnostics(scene, character_objects, target: Vector) -> list[Path]:
    """Render the imported character alone from four horizontal viewing angles."""
    qa_dir = OUTPUT_DIR / "qa"
    qa_dir.mkdir(parents=True, exist_ok=True)

    original_camera = scene.camera
    original_world = scene.world
    original_render = {
        "filepath": scene.render.filepath,
        "resolution_x": scene.render.resolution_x,
        "resolution_y": scene.render.resolution_y,
        "resolution_percentage": scene.render.resolution_percentage,
        "film_transparent": scene.render.film_transparent,
        "file_format": scene.render.image_settings.file_format,
        "color_mode": scene.render.image_settings.color_mode,
    }
    hidden_state = {obj: obj.hide_render for obj in scene.objects}
    diagnostic_objects = []

    for obj in scene.objects:
        obj.hide_render = obj not in character_objects

    qa_collection = bpy.data.collections.new("TEMP_CHIEF_EDITOR_VISUAL_QA")
    scene.collection.children.link(qa_collection)

    # Neutral studio floor and broad softboxes reveal the silhouette and face.
    floor_material = bpy.data.materials.new("QA | neutral charcoal floor")
    floor_material.diffuse_color = (0.055, 0.068, 0.055, 1.0)
    floor_material.use_nodes = True
    floor_bsdf = floor_material.node_tree.nodes.get("Principled BSDF")
    if floor_bsdf:
        floor_bsdf.inputs["Base Color"].default_value = (0.055, 0.068, 0.055, 1.0)
        floor_bsdf.inputs["Roughness"].default_value = 0.72

    bpy.ops.mesh.primitive_plane_add(size=5.0, location=(target.x, target.y, target.z - 0.025))
    floor = bpy.context.object
    floor.name = "QA | studio floor"
    floor.data.materials.append(floor_material)
    for old in list(floor.users_collection):
        old.objects.unlink(floor)
    qa_collection.objects.link(floor)
    diagnostic_objects.append(floor)

    center = target + Vector((0.0, 0.0, 0.73))

    def add_area(name, offset, energy, color, size):
        data = bpy.data.lights.new(name, type="AREA")
        data.energy = energy
        data.color = color
        data.shape = "DISK"
        data.size = size
        obj = bpy.data.objects.new(name, data)
        qa_collection.objects.link(obj)
        obj.location = center + Vector(offset)
        obj.rotation_euler = (center - obj.location).to_track_quat("-Z", "Y").to_euler()
        diagnostic_objects.append(obj)
        return obj

    add_area("QA | key softbox", (-3.0, -3.2, 4.2), 1250, (1.0, 0.83, 0.69), 4.0)
    add_area("QA | fill softbox", (3.4, -1.0, 2.4), 850, (0.70, 0.84, 1.0), 3.5)
    add_area("QA | rear rim", (0.0, 3.0, 3.4), 1100, (1.0, 0.72, 0.48), 3.0)

    camera_data = bpy.data.cameras.new("QA | Chief Editor camera")
    camera_data.type = "ORTHO"
    camera_data.ortho_scale = 3.15
    camera_data.lens = 50
    camera_obj = bpy.data.objects.new("QA | Chief Editor camera", camera_data)
    qa_collection.objects.link(camera_obj)
    diagnostic_objects.append(camera_obj)
    scene.camera = camera_obj

    qa_world = bpy.data.worlds.new("QA | neutral studio world")
    qa_world.use_nodes = True
    background = qa_world.node_tree.nodes.get("Background")
    if background:
        background.inputs["Color"].default_value = (0.12, 0.14, 0.12, 1.0)
        background.inputs["Strength"].default_value = 0.28
    scene.world = qa_world

    scene.render.resolution_x = 800
    scene.render.resolution_y = 800
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.film_transparent = False

    outputs = []
    views = {
        "front": (0.0, -4.6, 1.2),
        "right": (4.6, 0.0, 1.2),
        "rear": (0.0, 4.6, 1.2),
        "left": (-4.6, 0.0, 1.2),
    }
    for label, offset in views.items():
        camera_obj.location = center + Vector(offset)
        camera_obj.rotation_euler = (center - camera_obj.location).to_track_quat("-Z", "Y").to_euler()
        output = qa_dir / f"chief-editor-{label}.png"
        scene.render.filepath = str(output)
        bpy.ops.render.render(write_still=True)
        if not output.is_file() or output.stat().st_size < 15000:
            fail(f"Missing Chief Editor diagnostic render: {output}")
        outputs.append(output)
        print(f"[HISSWIRE QA] {label} view: {output} ({output.stat().st_size} bytes)")

    # Restore the entire newsroom scene exactly as it was before the diagnostic.
    for obj, hidden in hidden_state.items():
        if obj.name in bpy.data.objects:
            obj.hide_render = hidden
    scene.camera = original_camera
    scene.world = original_world
    for key, value in original_render.items():
        if key == "filepath":
            scene.render.filepath = value
        elif key == "resolution_x":
            scene.render.resolution_x = value
        elif key == "resolution_y":
            scene.render.resolution_y = value
        elif key == "resolution_percentage":
            scene.render.resolution_percentage = value
        elif key == "film_transparent":
            scene.render.film_transparent = value
        elif key == "file_format":
            scene.render.image_settings.file_format = value
        elif key == "color_mode":
            scene.render.image_settings.color_mode = value

    bpy.data.collections.remove(qa_collection, do_unlink=True)
    if qa_world.users == 0:
        bpy.data.worlds.remove(qa_world)
    if floor_material.users == 0:
        bpy.data.materials.remove(floor_material)
    return outputs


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
    # Four-angle Blender QA confirmed the face is visible from the original -Y
    # orientation. Keep that front-facing direction so the homepage camera sees
    # the Chief Editor's face while he remains seated at the Director's desk.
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
    face_desk = Matrix.Identity(4)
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

    # Refine export-compatible PBR surfaces without touching the chief model.
    character_materials = {m for obj in imported_meshes for m in obj.data.materials if m}
    for mat in bpy.data.materials:
        if mat in character_materials or not mat.use_nodes:
            continue
        name = mat.name.lower()
        bsdf = next((n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
        if not bsdf:
            continue
        if any(k in name for k in ("wood", "walnut", "oak")):
            roughness, metallic = 0.38, 0.0
        elif any(k in name for k in ("steel", "metal", "chrome", "aluminum")):
            roughness, metallic = 0.29, 0.75
        elif any(k in name for k in ("fabric", "cloth", "carpet", "concrete", "plaster")):
            roughness, metallic = 0.83, 0.0
        elif any(k in name for k in ("plastic", "monitor", "rubber")):
            roughness, metallic = 0.48, 0.0
        else:
            continue
        for key, value in (("Roughness", roughness), ("Metallic", metallic)):
            socket = bsdf.inputs.get(key)
            if socket and not socket.is_linked:
                socket.default_value = value
        print(f"[HISSWIRE PBR] Refined {mat.name}")

    # Generate packed UV textures rather than relying on Blender-only procedural
    # shaders, which the GLB exporter cannot reproduce.
    import numpy as np
    rng = np.random.default_rng(42)
    size = 512
    y, x = np.mgrid[0:size, 0:size].astype(np.float32) / size
    textures = {}
    for mat in bpy.data.materials:
        if mat in character_materials or not mat.use_nodes:
            continue
        name = mat.name.lower()
        kind = next((k for k in ("walnut", "concrete", "upholstery", "leather", "newswall", "newsprint", "brass") if k in name), None)
        if not kind:
            continue
        bsdf = next((n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
        if not bsdf:
            continue
        noise = rng.normal(0, 1, (size,size)).astype(np.float32)
        if kind == "walnut":
            relief = .5 + .18*np.sin(2*np.pi*(38*y + .55*np.sin(2*np.pi*2*x))) + .09*np.sin(2*np.pi*(81*y + .7*np.sin(2*np.pi*x))) + .035*noise
        elif kind == "upholstery":
            relief = .5 + .12*np.sin(2*np.pi*96*x)*np.sin(2*np.pi*96*y) + .05*noise
        else:
            relief = .5 + .065*noise + .10*np.sin(2*np.pi*7*x)*np.sin(2*np.pi*9*y)
        base = np.array(mat.diffuse_color[:3], dtype=np.float32)
        color = np.clip(base[None,None,:]*(.60 + .85*relief[:,:,None]),0,1)
        # Image pixels are linear; pack as sRGB for standard glTF color sampling.
        rgba = np.concatenate((color,np.ones((size,size,1),dtype=np.float32)),axis=2)
        image = bpy.data.images.new("WEB_PBR_"+mat.name,width=size,height=size,alpha=True)
        image.pixels.foreach_set(rgba.ravel())
        image.update()
        image.pack()
        nodes, links = mat.node_tree.nodes, mat.node_tree.links
        tex = nodes.new("ShaderNodeTexImage")
        tex.image = image
        tex.label = "Packed web-compatible surface texture"
        for link in list(bsdf.inputs["Base Color"].links):
            links.remove(link)
        links.new(tex.outputs["Color"],bsdf.inputs["Base Color"])
        # Direct image normal map survives glTF export, unlike procedural bump.
        dy, dx = np.gradient(relief)
        normal = np.stack((-dx*2.0,-dy*2.0,np.ones_like(dx)),axis=-1)
        normal /= np.linalg.norm(normal,axis=-1,keepdims=True)
        pixels = np.concatenate((normal*.5+.5,np.ones((size,size,1),dtype=np.float32)),axis=2)
        ni = bpy.data.images.new("WEB_NORMAL_"+mat.name,width=size,height=size,alpha=True)
        ni.colorspace_settings.name = "Non-Color"
        ni.pixels.foreach_set(pixels.astype(np.float32).ravel())
        ni.update()
        ni.pack()
        nt = nodes.new("ShaderNodeTexImage")
        nt.image = ni
        nm = nodes.new("ShaderNodeNormalMap")
        nm.inputs["Strength"].default_value = .35
        links.new(nt.outputs["Color"],nm.inputs["Color"])
        for link in list(bsdf.inputs["Normal"].links):
            links.remove(link)
        links.new(nm.outputs["Normal"],bsdf.inputs["Normal"])
        textures[mat.name] = True
        print("[HISSWIRE WEB TEXTURE]",mat.name)
    # Default primitive UVs are retained; add UVs to custom meshes if missing.
    for obj in scene.objects:
        if obj.type != "MESH" or obj in imported_set:
            continue
        if not any(m and m.name in textures for m in obj.data.materials):
            continue
        if not obj.data.uv_layers:
            uv = obj.data.uv_layers.new(name="UVMap")
            for poly in obj.data.polygons:
                axis = max(range(3),key=lambda a:abs(poly.normal[a]))
                axes = [a for a in range(3) if a != axis]
                for li in poly.loop_indices:
                    co = obj.data.vertices[obj.data.loops[li].vertex_index].co
                    uv.data[li].uv = (co[axes[0]],co[axes[1]])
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
    print(f"[HISSWIRE BUILD] Editable Blender scene saved: {FINAL_BLEND}")

    # Render a real preview from the Blender scene, not a CSS reconstruction.
    bpy.ops.render.render(write_still=True)
    if not PREVIEW_PNG.is_file() or PREVIEW_PNG.stat().st_size < 20000:
        fail("Blender did not produce a valid newsroom preview render.")

    # Capture the chief model from all sides before final GLB export. These are
    # QA-only files and do not alter the saved editable newsroom.
    diagnostic_paths = render_character_diagnostics(scene, set(imported_meshes), target)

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
        export_extras=True,
    )
    if not FINAL_GLB.is_file() or FINAL_GLB.stat().st_size < 1000000:
        fail("The integrated newsroom GLB export is missing or unexpectedly small.")

    print("[HISSWIRE BUILD] COMPLETE")
    print(f"[HISSWIRE BUILD] Imported chief editor objects: {len(imported)}")
    print(f"[HISSWIRE BUILD] Character height: {target_height:.2f} m (scale {scale:.5f})")
    print(f"[HISSWIRE BUILD] Chair seat target: ({target.x:.3f}, {target.y:.3f}, {target.z:.2f})")
    print(f"[HISSWIRE BUILD] Final GLB: {FINAL_GLB} ({FINAL_GLB.stat().st_size} bytes)")
    print(f"[HISSWIRE BUILD] Final BLEND: {FINAL_BLEND} ({FINAL_BLEND.stat().st_size} bytes)")
    print(f"[HISSWIRE BUILD] Preview: {PREVIEW_PNG} ({PREVIEW_PNG.stat().st_size} bytes)")
    print(f"[HISSWIRE BUILD] Chief Editor diagnostic views: {len(diagnostic_paths)}")

if __name__ == "__main__":
    main()

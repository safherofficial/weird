"""HISSWIRE — The trenches gazette | Character-free Blender environment builder.

Run with Blender 3.6+ / 4.x:
    blender --background --python build_weird_gazette_environment.py

Creates a polished, modular editorial newsroom set. No characters are created.
Named empty markers indicate where characters can be placed later.
Outputs: output/WEIRD_Trenches_Gazette_Environment.blend, .glb, preview.png
"""
from __future__ import annotations

import json
import math
from pathlib import Path
import bpy
from mathutils import Vector

# -----------------------------------------------------------------------------
# Project settings
# -----------------------------------------------------------------------------
def resolve_script_dir():
    """Resolve a safe folder for the script, including Blender Text Editor runs."""
    try:
        candidate = Path(__file__).expanduser().resolve()
        if candidate.exists() and candidate.is_file():
            return candidate.parent
    except Exception:
        pass

    # When run from Blender's Text Editor, __file__ may be missing or synthetic.
    try:
        blend_dir = Path(bpy.path.abspath("//")).resolve()
        if bpy.data.filepath and blend_dir.exists():
            return blend_dir
    except Exception:
        pass

    return Path.home() / "Desktop"


def make_safe_output_dir(parent):
    """Create a directory; never try to create a directory over an existing file."""
    base = parent / "WEIRD_GAZETTE_OUTPUT"
    candidate = base
    index = 2
    while candidate.exists() and not candidate.is_dir():
        candidate = parent / f"WEIRD_GAZETTE_OUTPUT_{index}"
        index += 1
    candidate.mkdir(parents=True, exist_ok=True)
    return candidate


def choose_fresh_output_paths(output_dir):
    """Choose a fresh output set to prevent Windows file/extension collisions."""
    stem = "WEIRD_Trenches_Gazette_Environment"
    index = 1
    while True:
        suffix = "" if index == 1 else f"_v{index}"
        base = output_dir / f"{stem}{suffix}"
        blend = base.with_suffix(".blend")
        glb = base.with_suffix(".glb")
        preview = output_dir / f"{base.name}_Preview.png"
        # Also avoid a directory whose name collides with a requested file.
        if not any(path.exists() for path in (blend, glb, preview)):
            if not any(path.is_dir() for path in (blend, glb, preview)):
                return blend, glb, preview
        index += 1


SCRIPT_DIR = resolve_script_dir()
BRAND_FILE = SCRIPT_DIR.parent / "newsroom-runtime" / "brand.json"
BRAND = json.loads(BRAND_FILE.read_text(encoding="utf-8")) if BRAND_FILE.is_file() else {
    "name": "HISSWIRE", "subtitle": "The trenches gazette", "positioning": "INDEPENDENT DEGEN MEDIA",
}
OUTPUT_DIR = make_safe_output_dir(SCRIPT_DIR)
BLEND_PATH, GLB_PATH, PREVIEW_PATH = choose_fresh_output_paths(OUTPUT_DIR)

CLEAN_SCENE = True
EXPORT_GLB = True
RENDER_PREVIEW = True
RENDER_WIDTH = 1920
RENDER_HEIGHT = 1080
RENDER_SAMPLES = 96

# Coordinates: front of set is -Y, backdrop is +Y, Z is up.
# The centre foreground remains open for later character placement.

# Palette — HISSWIRE / The trenches gazette
COLORS = {
    "ink": (0.018, 0.028, 0.025, 1),
    "deep_green": (0.035, 0.105, 0.078, 1),
    "green": (0.075, 0.205, 0.145, 1),
    "lime": (0.72, 0.94, 0.10, 1),
    "paper": (0.91, 0.86, 0.72, 1),
    "paper_light": (0.98, 0.95, 0.84, 1),
    "muted_paper": (0.68, 0.63, 0.51, 1),
    "wood": (0.20, 0.105, 0.057, 1),
    "wood_light": (0.36, 0.21, 0.11, 1),
    "brass": (0.56, 0.34, 0.12, 1),
    "metal": (0.075, 0.095, 0.09, 1),
    "screen": (0.012, 0.045, 0.038, 1),
    "red": (0.52, 0.075, 0.055, 1),
    "warm_glow": (1.0, 0.48, 0.12, 1),
}

# -----------------------------------------------------------------------------
# Scene and object helpers
# -----------------------------------------------------------------------------
def clear_scene():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    # Remove old generated collections too, so rerunning the builder does not
    # create duplicate collection trees in the same Blender file.
    for col in list(bpy.data.collections):
        bpy.data.collections.remove(col, do_unlink=True)
    for datablocks in (bpy.data.meshes, bpy.data.curves, bpy.data.materials,
                       bpy.data.cameras, bpy.data.lights):
        for block in list(datablocks):
            if block.users == 0:
                datablocks.remove(block)


def collection(name):
    col = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(col)
    return col


def move_to(obj, col):
    for old in list(obj.users_collection):
        old.objects.unlink(obj)
    col.objects.link(obj)
    return obj


def material(name, color, roughness=0.55, metallic=0.0, emission=None, emission_strength=0.0):
    mat = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    mat.diffuse_color = color
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = color
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if emission is not None:
        if "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = emission
        elif "Emission" in bsdf.inputs:
            bsdf.inputs["Emission"].default_value = emission
        if "Emission Strength" in bsdf.inputs:
            bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def add_procedural_finish(mat, kind, base_color):
    """Add restrained PBR surface variation without external texture files."""
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    bsdf = nodes.get("Principled BSDF")
    if bsdf is None:
        return mat

    texcoord = nodes.new("ShaderNodeTexCoord")
    texcoord.location = (-900, 100)
    noise = nodes.new("ShaderNodeTexNoise")
    noise.location = (-690, 100)
    noise.inputs["Detail"].default_value = 5.0
    noise.inputs["Roughness"].default_value = 0.72
    bump = nodes.new("ShaderNodeBump")
    bump.location = (-180, -80)

    if kind == "wood":
        # Directional grain plus fine pores: visible in highlights, never cartoonish.
        mapping = nodes.new("ShaderNodeMapping")
        mapping.location = (-700, 360)
        mapping.inputs["Scale"].default_value = (1.2, 13.0, 2.0)
        wave = nodes.new("ShaderNodeTexWave")
        wave.location = (-490, 360)
        wave.wave_type = "BANDS"
        wave.bands_direction = "X"
        wave.inputs["Scale"].default_value = 2.2
        wave.inputs["Distortion"].default_value = 7.0
        wave.inputs["Detail"].default_value = 3.0
        ramp = nodes.new("ShaderNodeValToRGB")
        ramp.location = (-270, 350)
        ramp.color_ramp.elements[0].position = 0.22
        ramp.color_ramp.elements[0].color = (0.085, 0.034, 0.016, 1)
        ramp.color_ramp.elements[1].position = 0.78
        ramp.color_ramp.elements[1].color = (0.48, 0.25, 0.105, 1)
        mix = nodes.new("ShaderNodeMixRGB")
        mix.location = (0, 240)
        mix.blend_type = "MULTIPLY"
        mix.inputs[0].default_value = 0.18
        mix.inputs[1].default_value = base_color
        links.new(texcoord.outputs["Generated"], mapping.inputs["Vector"])
        links.new(mapping.outputs["Vector"], wave.inputs["Vector"])
        links.new(wave.outputs["Color"], ramp.inputs["Fac"])
        links.new(ramp.outputs["Color"], mix.inputs[2])
        links.new(mix.outputs["Color"], bsdf.inputs["Base Color"])
        noise.inputs["Scale"].default_value = 34.0
        bump.inputs["Strength"].default_value = 0.13
        bump.inputs["Distance"].default_value = 0.018
        bsdf.inputs["Roughness"].default_value = 0.43
    elif kind == "paper":
        noise.inputs["Scale"].default_value = 145.0
        bump.inputs["Strength"].default_value = 0.10
        bump.inputs["Distance"].default_value = 0.004
        bsdf.inputs["Roughness"].default_value = 0.88
    elif kind == "plaster":
        noise.inputs["Scale"].default_value = 5.5
        bump.inputs["Strength"].default_value = 0.19
        bump.inputs["Distance"].default_value = 0.035
        bsdf.inputs["Roughness"].default_value = 0.84
    elif kind == "metal":
        noise.inputs["Scale"].default_value = 78.0
        bump.inputs["Strength"].default_value = 0.12
        bump.inputs["Distance"].default_value = 0.009
        bsdf.inputs["Roughness"].default_value = 0.34
    elif kind == "concrete":
        noise.inputs["Scale"].default_value = 3.8
        bump.inputs["Strength"].default_value = 0.24
        bump.inputs["Distance"].default_value = 0.045
        bsdf.inputs["Roughness"].default_value = 0.91
    elif kind == "cardboard":
        noise.inputs["Scale"].default_value = 72.0
        bump.inputs["Strength"].default_value = 0.16
        bump.inputs["Distance"].default_value = 0.012
        bsdf.inputs["Roughness"].default_value = 0.94
    elif kind == "wool":
        noise.inputs["Scale"].default_value = 118.0
        noise.inputs["Detail"].default_value = 2.0
        bump.inputs["Strength"].default_value = 0.30
        bump.inputs["Distance"].default_value = 0.012
        bsdf.inputs["Roughness"].default_value = 0.96
        if "Sheen Weight" in bsdf.inputs:
            bsdf.inputs["Sheen Weight"].default_value = 0.38
    elif kind == "sisal":
        noise.inputs["Scale"].default_value = 82.0
        noise.inputs["Detail"].default_value = 4.0
        bump.inputs["Strength"].default_value = 0.34
        bump.inputs["Distance"].default_value = 0.022
        bsdf.inputs["Roughness"].default_value = 0.98
    elif kind == "ceramic":
        noise.inputs["Scale"].default_value = 135.0
        bump.inputs["Strength"].default_value = 0.035
        bump.inputs["Distance"].default_value = 0.002
        bsdf.inputs["Roughness"].default_value = 0.22
        if "Coat Weight" in bsdf.inputs:
            bsdf.inputs["Coat Weight"].default_value = 0.28
            bsdf.inputs["Coat Roughness"].default_value = 0.16
    elif kind == "rubber":
        noise.inputs["Scale"].default_value = 48.0
        bump.inputs["Strength"].default_value = 0.10
        bump.inputs["Distance"].default_value = 0.008
        bsdf.inputs["Roughness"].default_value = 0.64
    elif kind == "fabric":
        noise.inputs["Scale"].default_value = 112.0
        noise.inputs["Detail"].default_value = 3.0
        bump.inputs["Strength"].default_value = 0.24
        bump.inputs["Distance"].default_value = 0.009
        bsdf.inputs["Roughness"].default_value = 0.91
        if "Sheen Weight" in bsdf.inputs:
            bsdf.inputs["Sheen Weight"].default_value = 0.32
    elif kind == "plastic":
        noise.inputs["Scale"].default_value = 86.0
        bump.inputs["Strength"].default_value = 0.07
        bump.inputs["Distance"].default_value = 0.004
        bsdf.inputs["Roughness"].default_value = 0.34
        bsdf.inputs["Metallic"].default_value = 0.06
        if "Coat Weight" in bsdf.inputs:
            bsdf.inputs["Coat Weight"].default_value = 0.22
            bsdf.inputs["Coat Roughness"].default_value = 0.22
    elif kind == "leather":
        noise.inputs["Scale"].default_value = 58.0
        noise.inputs["Detail"].default_value = 3.0
        bump.inputs["Strength"].default_value = 0.15
        bump.inputs["Distance"].default_value = 0.006
        bsdf.inputs["Roughness"].default_value = 0.76
        if "Sheen Weight" in bsdf.inputs:
            bsdf.inputs["Sheen Weight"].default_value = 0.08
    elif kind == "paint":
        noise.inputs["Scale"].default_value = 46.0
        bump.inputs["Strength"].default_value = 0.075
        bump.inputs["Distance"].default_value = 0.004
        bsdf.inputs["Roughness"].default_value = 0.52
        if "Coat Weight" in bsdf.inputs:
            bsdf.inputs["Coat Weight"].default_value = 0.08
            bsdf.inputs["Coat Roughness"].default_value = 0.38
    else:  # fallback for any unclassified surface
        noise.inputs["Scale"].default_value = 22.0
        bump.inputs["Strength"].default_value = 0.08
        bump.inputs["Distance"].default_value = 0.008

    links.new(texcoord.outputs["Generated"], noise.inputs["Vector"])
    links.new(noise.outputs["Fac"], bump.inputs["Height"])
    links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    return mat


def assign(obj, mat):
    if obj.data and hasattr(obj.data, "materials"):
        obj.data.materials.clear()
        obj.data.materials.append(mat)
    return obj


def smooth(obj):
    if obj.type == "MESH":
        for poly in obj.data.polygons:
            poly.use_smooth = True
    return obj


def bevelled_box(name, loc, dims, mat, col, bevel=0.06, segments=3):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = dims
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel > 0:
        mod = obj.modifiers.new("Soft crafted edges", "BEVEL")
        mod.width = bevel
        mod.segments = segments
        mod.profile = 0.5
        obj.modifiers.new("Weighted corner normals", "WEIGHTED_NORMAL")
    assign(obj, mat)
    return move_to(obj, col)


def cylinder(name, loc, radius, depth, mat, col, vertices=48, rotation=None, bevel=0.025):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth,
                                        location=loc, rotation=rotation or (0, 0, 0))
    obj = bpy.context.object
    obj.name = name
    if bevel > 0:
        mod = obj.modifiers.new("Rounded cylinder rims", "BEVEL")
        mod.width = bevel
        mod.segments = 3
        obj.modifiers.new("Weighted normals", "WEIGHTED_NORMAL")
    smooth(obj)
    assign(obj, mat)
    return move_to(obj, col)


def sphere(name, loc, scale, mat, col):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=20, location=loc)
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    smooth(obj)
    assign(obj, mat)
    return move_to(obj, col)


def text_obj(name, body, loc, size, mat, col, rotation=(math.pi / 2, 0, 0), align="CENTER", extrude=0.003):
    curve = bpy.data.curves.new(name + "_Text", type="FONT")
    curve.body = body
    curve.size = size
    curve.align_x = align
    curve.align_y = "CENTER"
    curve.extrude = extrude
    curve.bevel_depth = 0.001
    curve.bevel_resolution = 2
    obj = bpy.data.objects.new(name, curve)
    col.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = rotation
    curve.materials.append(mat)
    return obj


def polyline(name, points, radius, mat, col):
    curve = bpy.data.curves.new(name + "_Curve", "CURVE")
    curve.dimensions = "3D"
    curve.resolution_u = 1
    curve.bevel_depth = radius
    curve.bevel_resolution = 3
    spline = curve.splines.new("POLY")
    spline.points.add(len(points) - 1)
    for p, co in zip(spline.points, points):
        p.co = (*co, 1)
    obj = bpy.data.objects.new(name, curve)
    col.objects.link(obj)
    curve.materials.append(mat)
    return obj


def area_light(name, loc, target, power, color, size, col, shape="DISK"):
    data = bpy.data.lights.new(name, type="AREA")
    data.energy = power
    data.color = color
    data.shape = shape
    data.size = size
    if hasattr(data, "use_shadow"):
        data.use_shadow = True
    if hasattr(data, "use_shadow_jitter"):
        data.use_shadow_jitter = True
    obj = bpy.data.objects.new(name, data)
    col.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat("-Z", "Y").to_euler()
    return obj


def add_camera(col):
    data = bpy.data.cameras.new("WEIRD_Set_Camera")
    obj = bpy.data.objects.new("WEIRD_Set_Camera", data)
    col.objects.link(obj)
    obj.location = (9.5, -21.5, 10.2)
    target = Vector((0, 0.8, 3.0))
    obj.rotation_euler = (target - obj.location).to_track_quat("-Z", "Y").to_euler()
    data.type = "ORTHO"
    data.ortho_scale = 21.8
    data.lens = 48
    bpy.context.scene.camera = obj
    return obj


def add_marker(name, loc, col, note):
    obj = bpy.data.objects.new(name, None)
    col.objects.link(obj)
    obj.empty_display_type = "ARROWS"
    obj.empty_display_size = 0.65
    obj.location = loc
    obj["purpose"] = note
    return obj

# -----------------------------------------------------------------------------
# Modular set dressing
# -----------------------------------------------------------------------------
def add_bookshelf(x, col, mats, side):
    y = 3.42
    # Outer dark frame and three shelves.
    bevelled_box(f"{side}_Shelf_Back", (x, y + 0.10, 2.85), (2.3, 0.22, 5.2), mats["deep_green"], col, 0.06)
    for z in (0.55, 1.72, 2.88, 4.04, 5.18):
        bevelled_box(f"{side}_Shelf_{z:.2f}", (x, y - 0.12, z), (2.45, 0.62, 0.13), mats["wood_light"], col, 0.045)
    for dx in (-1.12, 1.12):
        bevelled_box(f"{side}_Shelf_Side_{dx}", (x + dx, y - 0.02, 2.85), (0.13, 0.62, 5.35), mats["wood"], col, 0.035)
    # Books / folders — intentionally mixed heights for a lived-in newsroom.
    book_mats = [mats["paper"], mats["green"], mats["red"], mats["wood_light"], mats["muted_paper"]]
    for shelf_index, z in enumerate((0.82, 1.98, 3.14, 4.30)):
        x_cursor = x - 0.92
        heights = (0.56, 0.72, 0.48, 0.64, 0.53, 0.77, 0.46)
        for i, h in enumerate(heights):
            w = (0.17 + 0.035 * ((i + shelf_index) % 3))
            obj = bevelled_box(f"{side}_File_{shelf_index}_{i}",
                               (x_cursor + w / 2, y - 0.30, z + h / 2),
                               (w, 0.28, h), book_mats[(i + shelf_index) % len(book_mats)], col, 0.018, 2)
            if (i + shelf_index) % 2 == 0:
                bevelled_box(f"{side}_File_Label_{shelf_index}_{i}",
                              (x_cursor + w / 2, y - 0.447, z + h * 0.52),
                              (w * 0.58, 0.012, 0.10), mats["paper_light"], col, 0.008, 2)
            x_cursor += w + 0.075


def add_desk_lamp(x, y, col, mats, index):
    cylinder(f"DeskLamp_{index}_Base", (x, y, 1.56), 0.26, 0.10, mats["brass"], col)
    cylinder(f"DeskLamp_{index}_Stem", (x, y, 1.91), 0.045, 0.64, mats["brass"], col)
    sphere(f"DeskLamp_{index}_Joint", (x, y, 2.25), (0.095, 0.095, 0.095), mats["brass"], col)
    polyline(f"DeskLamp_{index}_Arm", [(x, y, 2.24), (x + 0.24, y, 2.44), (x + 0.47, y, 2.43)], 0.045, mats["brass"], col)
    cylinder(f"DeskLamp_{index}_Shade", (x + 0.49, y, 2.38), 0.23, 0.18, mats["wood_light"], col, rotation=(0, 0, 0))
    sphere(f"DeskLamp_{index}_Bulb", (x + 0.49, y, 2.27), (0.10, 0.10, 0.07), mats["warm_glow"], col)


def local_xy(cx, cy, lx, ly, yaw):
    """Convert a desk-local XY point into room coordinates."""
    ca, sa = math.cos(yaw), math.sin(yaw)
    return (cx + lx * ca - ly * sa, cy + lx * sa + ly * ca)


def add_monitor(x, y, z, col, mats, index, yaw=0.0):
    """Create a monitor whose display normal points along the desk's local -Y axis."""
    def p(lx, ly):
        return local_xy(x, y, lx, ly, yaw)

    bx, by = p(0.0, 0.0)
    body = bevelled_box(f"Monitor_{index}_Body", (bx, by, z),
                        (1.35, 0.18, 0.88), mats["hardware_plastic"], col, 0.08)
    body.rotation_euler.z = yaw
    gx, gy = p(0.0, -0.098)
    glass = bevelled_box(f"Monitor_{index}_Glass", (gx, gy, z + 0.015),
                         (1.20, 0.018, 0.71), mats["screen"], col, 0.035)
    glass.rotation_euler.z = yaw
    glass["screen_facing"] = "CHARACTER_STAGE_CENTER"
    glass["screen_yaw_radians"] = float(yaw)

    nx, ny = p(0.0, 0.03)
    cylinder(f"Monitor_{index}_Neck", (nx, ny, z - 0.57), 0.07, 0.32,
             mats["hardware_plastic"], col)
    fx, fy = p(0.0, 0.0)
    foot = bevelled_box(f"Monitor_{index}_Foot", (fx, fy, z - 0.75),
                        (0.52, 0.32, 0.08), mats["hardware_plastic"], col, 0.035)
    foot.rotation_euler.z = yaw

    # The chart is drawn in monitor-local coordinates, then rotated toward the cat.
    chart_local = [(-0.45, -0.112, z - 0.17), (-0.27, -0.112, z - 0.06),
                   (-0.10, -0.112, z - 0.22), (0.08, -0.112, z - 0.04),
                   (0.25, -0.112, z - 0.09), (0.45, -0.112, z + 0.07)]
    chart_points = []
    for lx, ly, lz in chart_local:
        wx, wy = p(lx, ly)
        chart_points.append((wx, wy, lz))
    polyline(f"Monitor_{index}_Chart", chart_points, 0.018, mats["lime"], col)
    for j in range(3):
        lx, ly = (-0.25 + j * 0.20), -0.114
        wx, wy = p(lx, ly)
        line = bevelled_box(f"Monitor_{index}_DataLine_{j}",
                            (wx, wy, z + 0.25), (0.16, 0.012, 0.025),
                            mats["paper"], col, 0.006, 2)
        line.rotation_euler.z = yaw
    return glass


def add_office_chair(name, cx, cy, yaw, col, mats, desk_depth):
    """A compact, worn swivel chair placed on the operator side of the desk."""
    # The operator sits on the screen side of the desk; the backrest is away from it.
    seat_lx, seat_ly = local_xy(cx, cy, 0.0, -desk_depth * 0.5 - 0.62, yaw)
    cylinder(f"{name}_Gas_Lift", (seat_lx, seat_ly, 0.43), 0.075, 0.46,
             mats["metal"], col)
    seat = bevelled_box(f"{name}_Seat", (seat_lx, seat_ly, 0.70),
                        (0.82, 0.72, 0.20), mats["upholstery"], col, 0.14, 5)
    seat.rotation_euler.z = yaw
    back_x, back_y = local_xy(cx, cy, 0.0, -desk_depth * 0.5 - 0.99, yaw)
    back = bevelled_box(f"{name}_Backrest", (back_x, back_y, 1.13),
                        (0.82, 0.18, 0.88), mats["upholstery"], col, 0.13, 5)
    back.rotation_euler.z = yaw
    # Simple five-spoke caster base, deliberately robust and easy to edit.
    hub_x, hub_y = seat_lx, seat_ly
    cylinder(f"{name}_Base_Hub", (hub_x, hub_y, 0.20), 0.12, 0.09,
             mats["metal"], col)
    for i in range(5):
        a = yaw + math.tau * i / 5
        end = (hub_x + 0.43 * math.cos(a), hub_y + 0.43 * math.sin(a), 0.13)
        start = (hub_x, hub_y, 0.19)
        polyline(f"{name}_Caster_Spoke_{i}", [start, end], 0.035, mats["metal"], col)
        sphere(f"{name}_Caster_{i}", (end[0], end[1], 0.10),
               (0.095, 0.065, 0.065), mats["rubber"], col)


def add_workstation(name, cx, cy, yaw, width, depth, monitor_count, role, col, mats, target=(0.0, -2.70)):
    """Build a complete, independent desk/PC/keyboard/chair workstation.

    All monitor screens point toward the shared character stage, not toward the
    website camera. The desks themselves are rotated to aim their operator side
    and display surface into the stage area.
    """
    # Keep every complete workstation self-contained and toggleable in the Outliner.
    station_collection = bpy.data.collections.new(f"WS_{name}")
    col.children.link(station_collection)
    col = station_collection

    def p(lx, ly):
        return local_xy(cx, cy, lx, ly, yaw)

    def local_box(obj_name, lx, ly, z, dims, mat, bevel=0.035):
        wx, wy = p(lx, ly)
        obj = bevelled_box(obj_name, (wx, wy, z), dims, mat, col, bevel, 3)
        obj.rotation_euler.z = yaw
        return obj

    # Separate tabletop, apron, legs and drawers make every station independent.
    local_box(f"{name}_Desk_Top", 0, 0, 1.39, (width, depth, 0.22),
              mats["wood_light"], 0.10)
    local_box(f"{name}_Front_Apron", 0, -depth * 0.5 + 0.16, 0.98,
              (width * 0.88, 0.16, 0.72), mats["wood"], 0.055)
    for lx in (-width * 0.5 + 0.16, width * 0.5 - 0.16):
        for ly in (-depth * 0.5 + 0.14, depth * 0.5 - 0.14):
            wx, wy = p(lx, ly)
            leg = bevelled_box(f"{name}_Desk_Leg_{lx:.2f}_{ly:.2f}",
                               (wx, wy, 0.70), (0.16, 0.16, 1.25),
                               mats["wood"], col, 0.035, 3)
            leg.rotation_euler.z = yaw
    for drawer_i, lx in enumerate((-width * 0.27, width * 0.27)):
        local_box(f"{name}_Drawer_{drawer_i}", lx, -depth * 0.5 + 0.06,
                  1.08, (width * 0.34, 0.045, 0.34), mats["wood_light"], 0.025)
        wx, wy = p(lx, -depth * 0.5 - 0.005)
        cylinder(f"{name}_Drawer_Handle_{drawer_i}", (wx, wy, 1.08),
                 0.035, 0.06, mats["brass"], col, rotation=(math.pi / 2, 0, yaw))

    # A desk mat, keyboard, mouse, and one or three individually oriented displays.
    local_box(f"{name}_Desk_Mat", 0.0, -0.34, 1.515,
              (min(width * 0.60, 2.15), 0.58, 0.025), mats["desk_mat"], 0.035)
    local_box(f"{name}_Keyboard", 0.0, -0.37, 1.555,
              (0.88, 0.25, 0.045), mats["hardware_plastic"], 0.035)
    wx, wy = p(0.62, -0.36)
    mouse = sphere(f"{name}_Mouse", (wx, wy, 1.57), (0.10, 0.14, 0.055),
                   mats["hardware_plastic"], col)
    mouse.rotation_euler.z = yaw

    if monitor_count == 3:
        monitor_offsets = (-1.20, 0.0, 1.20)
    elif monitor_count == 2:
        monitor_offsets = (-0.56, 0.56)
    else:
        monitor_offsets = (0.0,)
    for i, mx in enumerate(monitor_offsets):
        wx, wy = p(mx, 0.30)
        # Aim each physical display individually at the stage centre. This is
        # important for the three-monitor director desk: outer screens toe inward.
        screen_dx = target[0] - wx
        screen_dy = target[1] - wy
        screen_yaw = math.atan2(screen_dx, -screen_dy)
        add_monitor(wx, wy, 2.47 if monitor_count == 1 else 2.52,
                    col, mats, f"{name}_{i+1}", yaw=screen_yaw)

    # Front-facing nameplate, readable in the room render while remaining attached
    # to the desk rather than floating in the set.
    label_y = -depth * 0.5 + 0.08
    wx, wy = p(0.0, label_y)
    plate = bevelled_box(f"{name}_Nameplate", (wx, wy, 1.16),
                         (min(width * 0.52, 1.75), 0.035, 0.27),
                         mats["deep_green"], col, 0.035, 3)
    plate.rotation_euler.z = yaw
    txt_x, txt_y = p(0.0, label_y - 0.025)
    label = text_obj(f"{name}_Role_Label", role, (txt_x, txt_y, 1.16),
                     0.105 if width < 4 else 0.13, mats["paper_light"], col,
                     rotation=(math.pi / 2, 0, yaw))

    # Small, slightly chaotic desk-specific work props.
    paper_x, paper_y = p(-width * 0.30, -0.48)
    add_loose_paper(f"{name}_Loose_Proof", (paper_x, paper_y, 1.515), yaw + 0.10,
                    col, mats, (0.52, 0.37))
    folder_x, folder_y = p(width * 0.30, 0.36)
    folder = bevelled_box(f"{name}_Folder", (folder_x, folder_y, 1.55),
                          (0.56, 0.42, 0.045), mats["blue_folder"], col, 0.02, 2)
    folder.rotation_euler.z = yaw - 0.16

    # A worn swivel chair at each station — the director's seat sits just clear
    # of the central character platform's rear edge.
    add_office_chair(name, cx, cy, yaw, col, mats, depth)

    # Store placement metadata for later character / animation integration.
    root = bpy.data.objects.new(f"ANCHOR_{name}", None)
    col.objects.link(root)
    root.empty_display_type = "CIRCLE"
    root.empty_display_size = 0.34
    root.location = (cx, cy, 0.08)
    root["role"] = role
    root["monitor_count"] = int(monitor_count)
    root["screen_target"] = "CHARACTER_STAGE_CENTER"
    root["screen_target_position"] = (float(target[0]), float(target[1]), 1.4)
    return root


def add_paper_stack(name, loc, count, col, mats, angle=0.0):
    x, y, z = loc
    for i in range(count):
        obj = bevelled_box(f"{name}_Sheet_{i:02d}",
                           (x + i * 0.012, y - i * 0.006, z + i * 0.025),
                           (0.78, 0.55, 0.025),
                           mats["paper_light"] if i % 2 == 0 else mats["paper"], col, 0.008, 2)
        obj.rotation_euler[2] = angle + (0.012 if i % 2 else -0.006)
    # a bold masthead stripe on the top sheet
    bevelled_box(f"{name}_MastheadStripe", (x + (count - 1) * 0.012, y - 0.006, z + count * 0.025 + 0.014),
                 (0.50, 0.035, 0.008), mats["green"], col, 0.004, 2)


def rotate_offset(x, y, angle):
    ca, sa = math.cos(angle), math.sin(angle)
    return (x * ca - y * sa, x * sa + y * ca)


def add_loose_paper(name, loc, angle, col, mats, size=(0.68, 0.48)):
    """One slightly skewed editorial sheet with subtle printed column rules."""
    x, y, z = loc
    w, h = size
    page = bevelled_box(name, loc, (w, h, 0.014), mats["paper_light"], col, 0.008, 2)
    page.rotation_euler[2] = angle
    # Printed rules are aligned with the sheet, not the room.
    for i, (lx, ly, length) in enumerate(((-w * .27, h * .22, w * .42),
                                           (-w * .27, h * .10, w * .48),
                                           (-w * .27, -h * .02, w * .38),
                                           (-w * .27, -h * .14, w * .45))):
        ox, oy = rotate_offset(lx, ly, angle)
        line = bevelled_box(f"{name}_Print_{i}", (x + ox, y + oy, z + 0.010),
                            (length, 0.009, 0.003), mats["muted_paper"], col, 0.001, 1)
        line.rotation_euler[2] = angle
    return page


def add_crumpled_paper(name, loc, scale, col, mat, seed=0):
    """Low-poly paper wad for floor and desk corners."""
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=1, location=loc)
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    # Deterministic irregularity, with a few compressed axes like a hand-crumpled sheet.
    for index, vertex in enumerate(obj.data.vertices):
        factor = 0.78 + 0.19 * ((index * 17 + seed * 13) % 11) / 10.0
        vertex.co *= factor
    assign(obj, mat)
    return move_to(obj, col)


def add_cardboard_box(name, loc, size, col, mats, rotation=0.0, open_flaps=False):
    x, y, z = loc
    w, d, h = size
    body = bevelled_box(name + "_Body", (x, y, z + h / 2), (w, d, h), mats["cardboard"], col, 0.035, 2)
    body.rotation_euler[2] = rotation
    tape = bevelled_box(name + "_Tape", (x, y, z + h + 0.006), (w * 0.15, d * 1.02, 0.012), mats["paper_light"], col, 0.004, 1)
    tape.rotation_euler[2] = rotation
    if open_flaps:
        for side in (-1, 1):
            flap = bevelled_box(name + f"_Flap_{side}", (x + side * w * .31, y, z + h + .035),
                                (w * .44, d * .98, 0.018), mats["cardboard"], col, 0.012, 2)
            flap.rotation_euler[2] = rotation + side * 0.12
            flap.rotation_euler[1] = side * 0.08
    return body


def add_pencil_cluster(x, y, z, col, mats, index):
    cylinder(f"PencilCup_{index}_Body", (x, y, z + 0.18), 0.15, 0.36, mats["metal"], col, vertices=32, bevel=0.018)
    cylinder(f"PencilCup_{index}_Rim", (x, y, z + 0.36), 0.16, 0.035, mats["brass"], col, vertices=32, bevel=0.008)
    pencil_mats = (mats["red"], mats["green"], mats["wood_light"], mats["lime"])
    for j in range(5):
        px = x + (j - 2) * 0.042
        py = y + ((j % 2) - 0.5) * 0.055
        pencil = cylinder(f"PencilCup_{index}_Pencil_{j}", (px, py, z + 0.58 + (j % 3) * 0.045),
                          0.018, 0.48, pencil_mats[j % len(pencil_mats)], col, vertices=10, bevel=0.003)
        pencil.rotation_euler[1] = (j - 2) * 0.07


def add_stapler(loc, col, mats, index):
    x, y, z = loc
    base = bevelled_box(f"Stapler_{index}_Base", (x, y, z), (0.34, 0.17, 0.055), mats["metal"], col, 0.025, 3)
    top = bevelled_box(f"Stapler_{index}_Top", (x, y - 0.005, z + 0.075), (0.31, 0.15, 0.10), mats["metal"], col, 0.045, 4)
    top.rotation_euler[1] = -0.06
    return base


def add_trash_bin(name, loc, col, mats):
    x, y, z = loc
    cylinder(name + "_Body", (x, y, z + 0.34), 0.28, 0.68, mats["metal"], col, vertices=32, bevel=0.025)
    cylinder(name + "_Rim", (x, y, z + 0.69), 0.295, 0.055, mats["brass"], col, vertices=32, bevel=0.012)
    for i in range(4):
        add_crumpled_paper(f"{name}_Paper_{i}", (x + (i - 1.5) * 0.095, y + ((i % 2) - .5) * .10, z + 0.78),
                           (0.095, 0.075, 0.07), col, mats["paper"], seed=i + 3)


def rod_between(name, start, end, radius, mat, col, vertices=20):
    """Create a cylinder whose long axis runs between two world-space points."""
    a, b = Vector(start), Vector(end)
    direction = b - a
    obj = cylinder(name, (a + b) * 0.5, radius, direction.length, mat, col,
                   vertices=vertices, bevel=min(radius * 0.35, 0.018))
    obj.rotation_euler = direction.to_track_quat("Z", "Y").to_euler()
    return obj


def add_yarn_ball(name, loc, radius, wool_mat, thread_mat, col, phase=0.0):
    """A slightly irregular wool ball wrapped in several visible yarn strands."""
    ball = sphere(name + "_Wool_Core", loc, (radius, radius * 0.96, radius * 1.03), wool_mat, col)
    ball.name = name + "_Wool_Core"
    ball.rotation_euler[2] = phase

    center = Vector(loc)
    # Three tilted great-circle wraps create the unmistakable wound-yarn pattern.
    normals = [Vector((0.16, 0.91, 0.38)), Vector((0.88, -0.22, 0.42)),
               Vector((0.48, 0.52, -0.71)), Vector((-0.62, 0.36, 0.70))]
    for ring_index, normal in enumerate(normals):
        normal.normalize()
        helper = Vector((0, 0, 1)) if abs(normal.z) < 0.88 else Vector((0, 1, 0))
        u = normal.cross(helper).normalized()
        v = normal.cross(u).normalized()
        points = []
        for step in range(65):
            angle = math.tau * step / 64 + phase + ring_index * 0.31
            point = center + (u * math.cos(angle) + v * math.sin(angle)) * radius * 1.008
            points.append(tuple(point))
        polyline(f"{name}_Yarn_Wrap_{ring_index}", points, max(0.006, radius * 0.044), thread_mat, col)

    # A loose strand trails on the floor, giving the ball a less manufactured look.
    tail_start = center + Vector((radius * 0.60, -radius * 0.25, -radius * 0.54))
    tail_end = (center.x + radius * 2.5, center.y - radius * 1.8, max(0.018, center.z - radius * 0.92))
    tail_points = [tuple(tail_start),
                   (center.x + radius * 1.05, center.y - radius * 0.75, max(0.02, center.z - radius * 0.78)),
                   (center.x + radius * 1.75, center.y - radius * 0.35, max(0.018, center.z - radius * 0.92)),
                   tail_end]
    polyline(name + "_Loose_Yarn_Tail", tail_points, max(0.005, radius * 0.025), thread_mat, col)
    return ball


def add_cat_mouse_toy(name, loc, angle, col, mats):
    """Small handmade plush mouse toy with ears, eyes and a curled fabric tail."""
    x, y, z = loc
    body = sphere(name + "_Body", (x, y, z + 0.105), (0.27, 0.145, 0.12), mats["toy_plush"], col)
    body.rotation_euler[2] = angle
    head_x = x + math.cos(angle) * 0.205
    head_y = y + math.sin(angle) * 0.205
    sphere(name + "_Head", (head_x, head_y, z + 0.15), (0.13, 0.12, 0.105), mats["toy_plush"], col)
    for side in (-1, 1):
        ex = head_x - math.sin(angle) * 0.075 + math.cos(angle) * 0.052 * side
        ey = head_y + math.cos(angle) * 0.075 + math.sin(angle) * 0.052 * side
        ear = sphere(name + f"_Ear_{side}", (ex, ey, z + 0.235), (0.065, 0.045, 0.075), mats["toy_ear"], col)
        ear.rotation_euler[2] = angle + side * 0.16
    for side in (-1, 1):
        ex = head_x + math.cos(angle) * 0.075 - math.sin(angle) * 0.028 * side
        ey = head_y + math.sin(angle) * 0.075 + math.cos(angle) * 0.028 * side
        sphere(name + f"_Eye_{side}", (ex, ey - 0.012, z + 0.17), (0.018, 0.012, 0.018), mats["ink"], col)
    nose = sphere(name + "_Nose", (head_x + math.cos(angle) * 0.118,
                                   head_y + math.sin(angle) * 0.118, z + 0.135),
                  (0.025, 0.022, 0.02), mats["toy_ear"], col)
    tail_points = []
    for i in range(20):
        t = i / 19
        tail_points.append((x - math.cos(angle) * (0.22 + 0.35 * t),
                            y - math.sin(angle) * (0.22 + 0.35 * t) + math.sin(t * math.tau) * 0.06,
                            z + 0.09 + 0.08 * math.sin(t * math.pi)))
    polyline(name + "_Fabric_Tail", tail_points, 0.018, mats["toy_tail"], col)
    return body


def add_jingle_ball(name, loc, radius, mat, accent_mat, col):
    sphere(name + "_Shell", loc, (radius, radius, radius), mat, col)
    # Two fine bands and a tiny slit suggest an actual lightweight cat bell ball.
    for index, zoff in enumerate((-0.30, 0.30)):
        ring_points = []
        for step in range(49):
            a = math.tau * step / 48
            rr = radius * math.sqrt(1.0 - zoff * zoff)
            ring_points.append((loc[0] + rr * math.cos(a), loc[1] + rr * math.sin(a), loc[2] + radius * zoff))
        polyline(f"{name}_Band_{index}", ring_points, 0.006, accent_mat, col)
    return


def add_cat_litter_tray(loc, col, mats, seed=19):
    """Open, visibly filled litter tray with raised sides and scattered granules."""
    import random
    rng = random.Random(seed)
    x, y, z = loc
    # Rubber mat beneath the tray protects the already battered office floor.
    mat = bevelled_box("Cat_Litter_Mat", (x, y, z + 0.018), (1.98, 1.45, 0.035), mats["rubber"], col, 0.09, 4)
    mat.rotation_euler[2] = -0.08
    # Tray base and raised side/back walls. The front rim is deliberately lower for access.
    bevelled_box("Cat_Litter_Tray_Base", (x, y, z + 0.105), (1.72, 1.18, 0.17), mats["tray_plastic"], col, 0.08, 4)
    wall_h = 0.42
    side_x = x - 0.79
    side_x2 = x + 0.79
    for side, sx in (("L", side_x), ("R", side_x2)):
        wall = bevelled_box(f"Cat_Litter_Tray_Side_{side}", (sx, y, z + 0.32), (0.14, 1.16, wall_h), mats["tray_plastic"], col, 0.05, 3)
        wall.rotation_euler[2] = -0.08
    bevelled_box("Cat_Litter_Tray_Back", (x, y + 0.52, z + 0.32), (1.70, 0.14, wall_h), mats["tray_plastic"], col, 0.05, 3)
    bevelled_box("Cat_Litter_Tray_Low_Front", (x, y - 0.52, z + 0.245), (1.70, 0.14, 0.27), mats["tray_plastic"], col, 0.05, 3)
    # Litter bed and roughly 130 pebble-like pellets; individual particles catch highlights.
    bevelled_box("Cat_Litter_Bed", (x, y, z + 0.215), (1.42, 0.84, 0.045), mats["litter_base"], col, 0.025, 2)
    pellet_mats = (mats["litter_grain"], mats["litter_grain_light"], mats["litter_grain_dark"])
    for i in range(132):
        px = x + rng.uniform(-0.67, 0.67)
        py = y + rng.uniform(-0.37, 0.37)
        pz = z + rng.uniform(0.245, 0.275)
        size = rng.uniform(0.018, 0.034)
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=1, location=(px, py, pz))
        grain = bpy.context.object
        grain.name = f"Cat_Litter_Granule_{i:03d}"
        grain.scale = (size * rng.uniform(0.85, 1.35), size * 0.72, size * 0.55)
        grain.rotation_euler[2] = rng.uniform(-math.pi, math.pi)
        assign(grain, pellet_mats[i % len(pellet_mats)])
        move_to(grain, col)


def add_food_bowl(name, loc, col, mats, is_water=False, seed=7):
    """Lathed ceramic bowl with a rounded rim and either kibble or water."""
    import random
    rng = random.Random(seed)
    x, y, z = loc
    profile = [(0.00, 0.045), (0.31, 0.045), (0.39, 0.095), (0.43, 0.22),
               (0.395, 0.255), (0.345, 0.205), (0.285, 0.115), (0.00, 0.115)]
    verts, faces = [], []
    segments = 64
    for radius, height in profile:
        for step in range(segments):
            a = math.tau * step / segments
            verts.append((x + radius * math.cos(a), y + radius * math.sin(a), z + height))
    for ring in range(len(profile) - 1):
        for step in range(segments):
            a = ring * segments + step
            b = ring * segments + (step + 1) % segments
            c = (ring + 1) * segments + (step + 1) % segments
            d = (ring + 1) * segments + step
            faces.append((a, b, c, d))
    mesh = bpy.data.meshes.new(name + "_CeramicMesh")
    mesh.from_pydata(verts, [], faces)
    mesh.materials.append(mats["bowl_ceramic"] if not is_water else mats["bowl_water_ceramic"])
    bowl = bpy.data.objects.new(name + "_Bowl", mesh)
    col.objects.link(bowl)
    for poly in mesh.polygons:
        poly.use_smooth = True
    bevel = bowl.modifiers.new("Ceramic soft rim", "BEVEL")
    bevel.width = 0.012
    bevel.segments = 3
    bowl.modifiers.new("Ceramic normals", "WEIGHTED_NORMAL")

    # A little colored glaze band just below the rolled top lip.
    rim_points = []
    for step in range(65):
        a = math.tau * step / 64
        rim_points.append((x + 0.397 * math.cos(a), y + 0.397 * math.sin(a), z + 0.238))
    polyline(name + "_Glaze_Rim", rim_points, 0.012, mats["bowl_rim"], col)

    if is_water:
        cylinder(name + "_Water_Surface", (x, y, z + 0.146), 0.285, 0.012, mats["water"], col, vertices=64, bevel=0.004)
        # Soft concentric highlight rings keep the water readable without looking like glass.
        for ring_r in (0.13, 0.21):
            points = [(x + ring_r * math.cos(math.tau * i / 64),
                       y + ring_r * math.sin(math.tau * i / 64), z + 0.154) for i in range(65)]
            polyline(name + f"_Water_Ripple_{ring_r}", points, 0.0025, mats["water_highlight"], col)
    else:
        kibble_mats = (mats["kibble"], mats["kibble_dark"], mats["kibble_light"])
        for i in range(34):
            angle = rng.uniform(0, math.tau)
            r = 0.265 * math.sqrt(rng.random())
            px, py = x + r * math.cos(angle), y + r * math.sin(angle)
            bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8,
                                                  radius=1, location=(px, py, z + 0.17 + rng.uniform(0, 0.025)))
            piece = bpy.context.object
            piece.name = f"{name}_Kibble_{i:02d}"
            size = rng.uniform(0.035, 0.052)
            piece.scale = (size * 1.15, size * 0.82, size * 0.52)
            piece.rotation_euler[2] = angle
            smooth(piece)
            assign(piece, kibble_mats[i % len(kibble_mats)])
            move_to(piece, col)
    return bowl


def add_feather_wand(name, start, end, col, mats):
    """A dropped play wand with a short cord and a tiny bunch of feathers."""
    a, b = Vector(start), Vector(end)
    rod_between(name + "_Wooden_Handle", a, b, 0.026, mats["toy_wood"], col, vertices=16)
    # Small grip wraps at the handle end.
    for index in range(3):
        t = 0.12 + index * 0.055
        point = a.lerp(b, t)
        sphere(name + f"_Grip_Wrap_{index}", tuple(point), (0.033, 0.033, 0.022), mats["toy_rope"], col)
    cord_start = b
    cord_end = b + Vector((0.18, -0.05, 0.22))
    polyline(name + "_Cord", [tuple(cord_start), tuple(cord_start + Vector((0.10, 0.03, 0.10))), tuple(cord_end)], 0.008, mats["toy_rope"], col)
    feather_colors = (mats["feather_coral"], mats["feather_teal"], mats["feather_gold"])
    for index, offset in enumerate(((-0.06, 0.0, 0.0), (0.04, 0.025, 0.02), (0.0, -0.035, -0.025))):
        center = cord_end + Vector(offset)
        feather = sphere(name + f"_Feather_{index}", tuple(center), (0.045, 0.025, 0.19), feather_colors[index], col)
        feather.rotation_euler[1] = -0.45 + index * 0.36
        polyline(name + f"_Feather_Shaft_{index}",
                 [tuple(center + Vector((0, 0, -0.16))), tuple(center), tuple(center + Vector((0, 0, 0.16)))],
                 0.0035, mats["paper_light"], col)


def add_scratch_pad(name, loc, angle, col, mats):
    """Low corrugated cardboard scratch pad with a sisal-like rough centre."""
    x, y, z = loc
    base = bevelled_box(name + "_Base", (x, y, z + 0.075), (1.42, 0.72, 0.15), mats["cardboard"], col, 0.10, 4)
    base.rotation_euler[2] = angle
    top = bevelled_box(name + "_Sisal_Core", (x, y, z + 0.16), (1.22, 0.53, 0.035), mats["sisal"], col, 0.07, 3)
    top.rotation_euler[2] = angle
    for index in range(23):
        local_x = -0.56 + index * 0.05
        p1 = Vector((local_x, -0.23, z + 0.185))
        p2 = Vector((local_x + 0.025 * math.sin(index), 0.23, z + 0.185))
        ca, sa = math.cos(angle), math.sin(angle)
        def rot(v):
            return (x + v.x * ca - v.y * sa, y + v.x * sa + v.y * ca, v.z)
        polyline(f"{name}_Sisal_Ridge_{index:02d}", [rot(p1), rot(p2)], 0.008, mats["sisal_fiber"], col)


def add_cat_props(col, mats):
    """Distribute believable cat-life clutter at room edges, leaving the stage open."""
    # A proper litter corner beside the left archive area, with the tray visibly filled.
    add_cat_litter_tray((-7.62, -4.78, 0.0), col, mats, seed=23)

    # Ceramic bowls on a small washable mat, tucked along the right-hand wall.
    bowl_mat = bevelled_box("Cat_Feeding_Mat", (7.02, -3.54, 0.035), (1.72, 1.05, 0.07), mats["rubber"], col, 0.11, 5)
    bowl_mat.rotation_euler[2] = -0.06
    add_food_bowl("Cat_Food", (6.62, -3.52, 0.07), col, mats, is_water=False, seed=11)
    add_food_bowl("Cat_Water", (7.43, -3.52, 0.07), col, mats, is_water=True, seed=13)

    # Three loose, brightly coloured wool balls and their unwound strands.
    add_yarn_ball("Yarn_Ball_Coral", (-5.85, -4.62, 0.205), 0.205, mats["yarn_coral"], mats["yarn_coral_thread"], col, 0.18)
    add_yarn_ball("Yarn_Ball_Turquoise", (5.70, -4.65, 0.17), 0.17, mats["yarn_teal"], mats["yarn_teal_thread"], col, 0.61)
    add_yarn_ball("Yarn_Ball_Mustard", (-5.35, -2.05, 0.18), 0.18, mats["yarn_gold"], mats["yarn_gold_thread"], col, 1.02)

    # Plush mouse and little bell balls have been abandoned in the walking lanes.
    add_cat_mouse_toy("Plush_Mouse_DeskSide", (-4.40, -5.10, 0.0), 0.52, col, mats)
    add_cat_mouse_toy("Plush_Mouse_RightSide", (6.00, -1.92, 0.0), -0.72, col, mats)
    add_jingle_ball("Cat_Jingle_Ball_Coral", (-4.68, -4.12, 0.12), 0.12, mats["toy_ball_coral"], mats["toy_ball_metal"], col)
    add_jingle_ball("Cat_Jingle_Ball_Lime", (5.15, -3.18, 0.105), 0.105, mats["toy_ball_lime"], mats["toy_ball_metal"], col)

    # A feather wand and scratcher are left casually beside the right archive boxes.
    add_feather_wand("Cat_Feather_Wand", (7.62, -2.35, 0.065), (6.40, -2.92, 0.065), col, mats)
    add_scratch_pad("Cat_Scratcher", (5.82, -5.48, 0.0), -0.10, col, mats)


def add_wall_clock(col, mats):
    cylinder("WallClock_Rim", (-5.85, 4.18, 5.55), 0.68, 0.16, mats["brass"], col, rotation=(math.pi / 2, 0, 0))
    cylinder("WallClock_Face", (-5.85, 4.075, 5.55), 0.57, 0.035, mats["paper_light"], col, rotation=(math.pi / 2, 0, 0))
    # Front-facing tick marks and hands.
    for i in range(12):
        a = i * math.tau / 12
        xx = -5.85 + math.sin(a) * 0.46
        zz = 5.55 + math.cos(a) * 0.46
        bevelled_box(f"WallClock_Tick_{i}", (xx, 4.045, zz), (0.035, 0.018, 0.085), mats["ink"], col, 0.01, 2)
    polyline("WallClock_Hand_Hour", [(-5.85, 4.03, 5.55), (-6.02, 4.02, 5.69)], 0.025, mats["ink"], col)
    polyline("WallClock_Hand_Minute", [(-5.85, 4.015, 5.55), (-5.70, 4.015, 5.88)], 0.018, mats["red"], col)


def build_environment():
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    if CLEAN_SCENE:
        clear_scene()

    scene = bpy.context.scene
    env = collection("01_ENVIRONMENT_ARCHITECTURE")
    furniture = collection("02_NEWSROOM_FURNITURE")
    workstations = collection("02A_INDIVIDUAL_WORKSTATIONS")
    details = collection("03_EDITORIAL_PROPS")
    graphics = collection("04_BRAND_GRAPHICS")
    markers = collection("05_CHARACTER_INSERTION_MARKERS")
    lights = collection("06_LIGHTING")
    cameras = collection("07_CAMERAS")
    cat_props = collection("08_CAT_LIFE_AND_TOYS")

    mats = {
        "ink": material("MAT_Ink_BlackGreen", COLORS["ink"], 0.82),
        "deep_green": material("MAT_Deep_Newswall_Green", COLORS["deep_green"], 0.82),
        "green": material("MAT_Gazette_Green", COLORS["green"], 0.58),
        "lime": material("MAT_Alert_Lime", COLORS["lime"], 0.32, 0.03, COLORS["lime"], 0.22),
        "paper": material("MAT_Aged_Newsprint", COLORS["paper"], 0.9),
        "paper_light": material("MAT_Cream_Paper", COLORS["paper_light"], 0.9),
        "muted_paper": material("MAT_Muted_Files", COLORS["muted_paper"], 0.9),
        "wood": material("MAT_Dark_Walnut", COLORS["wood"], 0.48),
        "wood_light": material("MAT_Walnut_Edge", COLORS["wood_light"], 0.45),
        "brass": material("MAT_Aged_Brass", COLORS["brass"], 0.34, 0.72),
        "metal": material("MAT_Gunmetal", COLORS["metal"], 0.4, 0.58),
        "screen": material("MAT_Monitor_Glass", COLORS["screen"], 0.18, 0.10, COLORS["screen"], 0.16),
        "upholstery": material("MAT_Worn_Olive_Upholstery", (0.025, 0.135, 0.098, 1), 0.91),
        "hardware_plastic": material("MAT_Satin_Gunmetal_Polymer", (0.022, 0.034, 0.030, 1), 0.36, 0.06),
        "desk_mat": material("MAT_Deep_Green_Desk_Leather", (0.028, 0.065, 0.052, 1), 0.76),
        "red": material("MAT_Editorial_Red", COLORS["red"], 0.54),
        "warm_glow": material("MAT_Warm_Bulb", COLORS["warm_glow"], 0.28, 0.0, COLORS["warm_glow"], 1.2),
        "cardboard": material("MAT_Worn_Cardboard", (0.31, 0.205, 0.115, 1), 0.94),
        "sticky": material("MAT_Faded_Sticky_Note", (0.78, 0.69, 0.31, 1), 0.88),
        "blue_folder": material("MAT_Old_Blue_Folder", (0.055, 0.16, 0.22, 1), 0.72),
        "rubber": material("MAT_Cat_Mat_Rubber", (0.055, 0.075, 0.070, 1), 0.72),
        "tray_plastic": material("MAT_Litter_Tray_Aged_Plastic", (0.12, 0.22, 0.20, 1), 0.46),
        "litter_base": material("MAT_Litter_Dust_Base", (0.40, 0.34, 0.23, 1), 0.95),
        "litter_grain": material("MAT_Litter_Granule_Warm", (0.60, 0.52, 0.38, 1), 0.92),
        "litter_grain_light": material("MAT_Litter_Granule_Light", (0.72, 0.64, 0.49, 1), 0.92),
        "litter_grain_dark": material("MAT_Litter_Granule_Dark", (0.34, 0.29, 0.21, 1), 0.95),
        "bowl_ceramic": material("MAT_Cat_Bowl_Deep_Teal_Glaze", (0.035, 0.28, 0.24, 1), 0.22, 0.08),
        "bowl_water_ceramic": material("MAT_Cat_Bowl_Cream_Glaze", (0.82, 0.75, 0.60, 1), 0.21, 0.05),
        "bowl_rim": material("MAT_Cat_Bowl_Gold_Rim", (0.68, 0.40, 0.13, 1), 0.24, 0.56),
        "water": material("MAT_Cat_Bowl_Water", (0.18, 0.36, 0.40, 1), 0.13, 0.08),
        "water_highlight": material("MAT_Cat_Water_Highlight", (0.70, 0.84, 0.82, 1), 0.12, 0.12),
        "kibble": material("MAT_Cat_Kibble_Brown", (0.20, 0.095, 0.035, 1), 0.82),
        "kibble_dark": material("MAT_Cat_Kibble_Dark", (0.09, 0.045, 0.022, 1), 0.86),
        "kibble_light": material("MAT_Cat_Kibble_Light", (0.36, 0.19, 0.075, 1), 0.82),
        "yarn_coral": material("MAT_Yarn_Coral_Wool", (0.70, 0.12, 0.16, 1), 0.96),
        "yarn_coral_thread": material("MAT_Yarn_Coral_Thread", (0.90, 0.30, 0.26, 1), 0.95),
        "yarn_teal": material("MAT_Yarn_Turquoise_Wool", (0.035, 0.44, 0.42, 1), 0.96),
        "yarn_teal_thread": material("MAT_Yarn_Turquoise_Thread", (0.12, 0.68, 0.62, 1), 0.95),
        "yarn_gold": material("MAT_Yarn_Mustard_Wool", (0.84, 0.48, 0.08, 1), 0.96),
        "yarn_gold_thread": material("MAT_Yarn_Mustard_Thread", (1.0, 0.70, 0.18, 1), 0.95),
        "toy_plush": material("MAT_Cat_Toy_Plum_Fabric", (0.36, 0.31, 0.24, 1), 0.98),
        "toy_ear": material("MAT_Cat_Toy_Pink_Felt", (0.72, 0.26, 0.27, 1), 0.94),
        "toy_tail": material("MAT_Cat_Toy_Tail_Rope", (0.53, 0.41, 0.27, 1), 0.96),
        "toy_ball_coral": material("MAT_Cat_Ball_Coral", (0.77, 0.15, 0.13, 1), 0.34),
        "toy_ball_lime": material("MAT_Cat_Ball_Lime", (0.67, 0.83, 0.09, 1), 0.32),
        "toy_ball_metal": material("MAT_Cat_Ball_Metal_Detail", (0.72, 0.61, 0.38, 1), 0.26, 0.72),
        "toy_wood": material("MAT_Cat_Wand_Wood", (0.24, 0.12, 0.055, 1), 0.48),
        "toy_rope": material("MAT_Cat_Wand_Rope", (0.48, 0.38, 0.25, 1), 0.92),
        "feather_coral": material("MAT_Cat_Feather_Coral", (0.88, 0.22, 0.21, 1), 0.91),
        "feather_teal": material("MAT_Cat_Feather_Teal", (0.055, 0.55, 0.50, 1), 0.91),
        "feather_gold": material("MAT_Cat_Feather_Gold", (0.93, 0.62, 0.12, 1), 0.91),
        "sisal": material("MAT_Cat_Scratcher_Sisal", (0.49, 0.34, 0.18, 1), 0.98),
        "sisal_fiber": material("MAT_Cat_Scratcher_Fiber", (0.70, 0.54, 0.32, 1), 0.98),
    }
    mats["floor"] = material("MAT_Worn_Concrete_Floor", (0.045, 0.052, 0.047, 1), 0.92)
    add_procedural_finish(mats["floor"], "concrete", mats["floor"].diffuse_color)
    # Physically based procedural finishes: no downloaded textures or missing links.
    for key, kind in (("ink", "plaster"), ("deep_green", "plaster"), ("green", "paint"),
                      ("upholstery", "fabric"), ("hardware_plastic", "plastic"),
                      ("desk_mat", "leather"),
                      ("lime", "paint"), ("paper", "paper"), ("paper_light", "paper"),
                      ("muted_paper", "paper"), ("wood", "wood"), ("wood_light", "wood"),
                      ("brass", "metal"), ("metal", "metal"), ("screen", "metal"),
                      ("red", "paint"), ("cardboard", "cardboard"), ("sticky", "paper"),
                      ("blue_folder", "paint"), ("rubber", "rubber"), ("tray_plastic", "rubber"),
                      ("litter_base", "concrete"), ("litter_grain", "concrete"),
                      ("litter_grain_light", "concrete"), ("litter_grain_dark", "concrete"),
                      ("bowl_ceramic", "ceramic"), ("bowl_water_ceramic", "ceramic"),
                      ("bowl_rim", "metal"), ("water", "ceramic"), ("water_highlight", "ceramic"),
                      ("kibble", "cardboard"), ("kibble_dark", "cardboard"), ("kibble_light", "cardboard"),
                      ("yarn_coral", "wool"), ("yarn_coral_thread", "wool"),
                      ("yarn_teal", "wool"), ("yarn_teal_thread", "wool"),
                      ("yarn_gold", "wool"), ("yarn_gold_thread", "wool"),
                      ("toy_plush", "wool"), ("toy_ear", "wool"), ("toy_tail", "sisal"),
                      ("toy_ball_coral", "paint"), ("toy_ball_lime", "paint"), ("toy_ball_metal", "metal"),
                      ("toy_wood", "wood"), ("toy_rope", "sisal"),
                      ("feather_coral", "wool"), ("feather_teal", "wool"), ("feather_gold", "wool"),
                      ("sisal", "sisal"), ("sisal_fiber", "sisal")):
        add_procedural_finish(mats[key], kind, COLORS.get(key, mats[key].diffuse_color))

    # Floor and architectural envelope.
    bevelled_box("Room_Floor", (0, 0, -0.22), (18.8, 14.2, 0.44), mats["floor"], env, 0.12, 5)
    bevelled_box("Back_Wall_Main", (0, 4.72, 4.0), (18.8, 0.42, 8.0), mats["deep_green"], env, 0.08, 4)
    bevelled_box("Back_Wall_Lower_Wainscot", (0, 4.46, 1.35), (18.2, 0.12, 2.35), mats["wood"], env, 0.025, 2)
    bevelled_box("Back_Wall_Upper_Inset", (0, 4.46, 4.55), (17.9, 0.10, 4.0), mats["green"], env, 0.035, 3)
    # Brass trim lines define the set without enclosing the character stage.
    for z in (2.56, 6.50):
        bevelled_box(f"Wall_Brass_Trim_{z}", (0, 4.37, z), (18.1, 0.055, 0.055), mats["brass"], env, 0.018, 2)
    for x in (-8.7, 8.7):
        bevelled_box(f"Wall_Vertical_Pilaster_{x}", (x, 4.38, 4.0), (0.16, 0.10, 7.6), mats["wood_light"], env, 0.035, 3)

    # Left and right editorial shelves.
    add_bookshelf(-7.0, furniture, mats, "LEFT")
    add_bookshelf(7.0, furniture, mats, "RIGHT")
    add_wall_clock(details, mats)

    # Large brand masthead above the desk.
    bevelled_box("Masthead_Plaque", (0, 4.30, 5.54), (8.3, 0.18, 1.48), mats["ink"], graphics, 0.12, 5)
    bevelled_box("Masthead_Inner_Border", (0, 4.19, 5.54), (8.05, 0.04, 1.25), mats["brass"], graphics, 0.06, 3)
    bevelled_box("Masthead_Inner_Field", (0, 4.16, 5.54), (7.92, 0.045, 1.12), mats["deep_green"], graphics, 0.04, 3)
    title = text_obj("Masthead_Title", BRAND["name"], (0, 4.115, 5.79), 0.70, mats["paper_light"], graphics)
    title.data.space_character = 1.20
    subtitle = text_obj("Masthead_Subtitle", BRAND["subtitle"], (0, 4.105, 5.43), 0.29, mats["lime"], graphics)
    subtitle.data.shear = 0.12
    positioning = text_obj("Masthead_Positioning", BRAND["positioning"], (0, 4.105, 5.14), 0.185, mats["lime"], graphics)
    positioning.data.space_character = 1.12

    # Auxiliary wall graphics: old-school bulletin board / daily dispatches.
    bevelled_box("Bulletin_Left_Frame", (-4.65, 4.24, 3.92), (2.55, 0.16, 1.55), mats["brass"], graphics, 0.08, 4)
    bevelled_box("Bulletin_Left_Paper", (-4.65, 4.135, 3.92), (2.38, 0.04, 1.38), mats["paper"], graphics, 0.04, 3)
    text_obj("Bulletin_Left_Headline", "DAILY DISPATCH", (-4.65, 4.10, 4.32), 0.24, mats["ink"], graphics)
    text_obj("Bulletin_Left_Copy_1", "VOLATILITY: HIGH", (-4.65, 4.09, 3.98), 0.13, mats["red"], graphics)
    text_obj("Bulletin_Left_Copy_2", "COMMON SENSE: MISSING", (-4.65, 4.09, 3.70), 0.105, mats["ink"], graphics)

    bevelled_box("Bulletin_Right_Frame", (4.65, 4.24, 3.92), (2.55, 0.16, 1.55), mats["brass"], graphics, 0.08, 4)
    bevelled_box("Bulletin_Right_Paper", (4.65, 4.135, 3.92), (2.38, 0.04, 1.38), mats["paper_light"], graphics, 0.04, 3)
    text_obj("Bulletin_Right_Headline", "EDITORIAL POLICY", (4.65, 4.10, 4.32), 0.22, mats["ink"], graphics)
    text_obj("Bulletin_Right_Copy_1", "VERIFY BEFORE YOU SHILL", (4.65, 4.09, 3.98), 0.11, mats["green"], graphics)
    text_obj("Bulletin_Right_Copy_2", "NO SCREENSHOT IS A SOURCE", (4.65, 4.09, 3.70), 0.10, mats["red"], graphics)

    # A few hastily pinned notes on the side wall: deliberately untidy, not a clean showroom.
    for i, (x, z, ang, label) in enumerate(((-7.65, 6.05, -0.10, "CALL KOL"), (-6.25, 3.75, 0.14, "URGENT"),
                                            (6.28, 6.02, 0.10, "DRAFT"), (7.55, 3.78, -0.16, "CHECK FACTS"))):
        note = bevelled_box(f"Wall_Sticky_{i}", (x, 4.105, z), (0.72, 0.035, 0.54), mats["sticky"], graphics, 0.018, 2)
        note.rotation_euler[1] = ang
        note.rotation_euler[2] = (i - 1.5) * 0.035
        text_obj(f"Wall_Sticky_Label_{i}", label, (x, 4.075, z), 0.095, mats["ink"], graphics)
        sphere(f"Wall_Sticky_Pin_{i}", (x - 0.25, 4.095, z + 0.18), (0.035, 0.025, 0.035), mats["red"], graphics)

    # ON AIR badge above wall clock, small but legible.
    bevelled_box("OnAir_Sign_Base", (-5.85, 4.25, 6.72), (1.72, 0.14, 0.42), mats["ink"], graphics, 0.09, 4)
    bevelled_box("OnAir_Sign_Light", (-5.85, 4.16, 6.72), (1.52, 0.035, 0.24), mats["red"], graphics, 0.06, 3)
    text_obj("OnAir_Sign_Text", "ON AIR", (-5.85, 4.12, 6.72), 0.20, mats["paper_light"], graphics)

    # Four independent workstations: one central director desk plus three lateral
    # employee desks. Every PC screen points toward the shared cat/character stage.
    stage_target = (0.0, -2.70)

    def face_stage(cx, cy):
        dx = stage_target[0] - cx
        dy = stage_target[1] - cy
        return math.atan2(dx, -dy)

    add_workstation("DIRECTOR_EDITOR_IN_CHIEF", 0.0, 1.45, 0.0,
                    5.85, 2.05, 3, "EDITOR IN CHIEF", workstations, mats,
                    target=stage_target)
    add_workstation("EMPLOYEE_LEFT_REAR", -5.75, 1.15,
                    face_stage(-5.75, 1.15), 2.70, 1.48, 1,
                    "MARKET DESK", workstations, mats, target=stage_target)
    add_workstation("EMPLOYEE_RIGHT_REAR", 5.75, 1.15,
                    face_stage(5.75, 1.15), 2.70, 1.48, 1,
                    "FACT CHECK", workstations, mats, target=stage_target)
    add_workstation("EMPLOYEE_LEFT_FRONT", -5.75, -2.25,
                    face_stage(-5.75, -2.25), 2.70, 1.48, 1,
                    "SOCIAL / SHILL DESK", workstations, mats, target=stage_target)

    # The editor's desk is the busiest: old phone, coffee, paper avalanche and lamps.
    add_desk_lamp(-2.40, 0.94, details, mats, "DIRECTOR_LEFT")
    add_desk_lamp(2.40, 0.94, details, mats, "DIRECTOR_RIGHT")
    add_paper_stack("Newspaper_Stack_Left", (-2.35, 0.58, 1.55), 5, details, mats, -0.08)
    add_paper_stack("Newspaper_Stack_Right", (2.14, 0.62, 1.55), 4, details, mats, 0.10)
    bevelled_box("Director_Desk_Inbox", (0.64, 0.78, 1.58),
                 (0.74, 0.48, 0.13), mats["green"], details, 0.04, 3)
    bevelled_box("Director_Desk_Inbox_Papers", (0.64, 0.74, 1.67),
                 (0.60, 0.37, 0.035), mats["paper_light"], details, 0.018, 2)
    cylinder("Director_Coffee_Cup", (-0.55, 0.50, 1.72), 0.16, 0.28,
             mats["paper_light"], details)
    cylinder("Director_Coffee_Surface", (-0.55, 0.50, 1.865), 0.13, 0.012,
             mats["wood"], details, bevel=0.005)
    polyline("Director_Coffee_Cup_Handle", [(-0.39, 0.50, 1.82), (-0.27, 0.50, 1.82),
              (-0.25, 0.50, 1.68), (-0.39, 0.50, 1.67)], 0.035, mats["paper_light"], details)
    bevelled_box("Director_Telephone_Base", (0.98, 0.53, 1.62),
                 (0.52, 0.42, 0.17), mats["metal"], details, 0.07, 4)
    bevelled_box("Director_Telephone_Dial", (0.98, 0.50, 1.72),
                 (0.31, 0.25, 0.035), mats["brass"], details, 0.08, 4)
    polyline("Director_Telephone_Cord", [(1.22, 0.66, 1.68), (1.42, 0.76, 1.83),
              (1.38, 0.88, 1.94), (1.22, 0.83, 1.81)], 0.025, mats["metal"], details)

    # Loose copy, folders, pencils and crumpled drafts make the director's station
    # feel overrun by deadlines rather than arranged for a showroom.
    add_loose_paper("Director_Loose_Copy_01", (-1.62, 0.92, 1.545), -0.24,
                    details, mats, (0.76, 0.53))
    add_loose_paper("Director_Loose_Copy_02", (0.04, 0.78, 1.548), 0.18,
                    details, mats, (0.66, 0.47))
    add_loose_paper("Director_Loose_Copy_03", (1.83, 0.98, 1.545), -0.38,
                    details, mats, (0.70, 0.50))
    add_loose_paper("Director_Loose_Copy_04", (-0.12, 0.48, 1.553), -0.08,
                    details, mats, (0.48, 0.35))
    folder = bevelled_box("Director_Misfiled_Folder", (-2.05, 1.00, 1.57),
                          (0.86, 0.62, 0.045), mats["blue_folder"], details, 0.025, 3)
    folder.rotation_euler[2] = 0.31
    bevelled_box("Director_Folder_Tab", (-2.34, 1.25, 1.60),
                 (0.22, 0.12, 0.04), mats["blue_folder"], details, 0.015, 2)
    add_paper_stack("Director_Urgent_Copy_Pile", (2.55, 1.15, 1.56), 7,
                    details, mats, -0.21)
    add_pencil_cluster(-2.78, 1.52, 1.54, details, mats, "DIRECTOR")
    add_stapler((1.78, 0.52, 1.55), details, mats, "DIRECTOR")
    add_crumpled_paper("Director_Crumpled_Draft_A", (-1.08, 0.63, 1.69),
                       (0.085, 0.075, 0.07), details, mats["paper"], 1)
    add_crumpled_paper("Director_Crumpled_Draft_B", (2.86, 0.77, 1.66),
                       (0.075, 0.065, 0.07), details, mats["paper"], 4)

    # Sticky notes sit on the glass-side corners of the director's three displays.
    director_monitor_yaws = (math.radians(15.1), 0.0, math.radians(-15.1))
    director_note_positions = ((-1.57, 1.64, 2.72), (0.36, 1.64, 2.72),
                               (1.57, 1.64, 2.72))
    for i, ((x, y, z), note_yaw) in enumerate(zip(director_note_positions,
                                                  director_monitor_yaws)):
        note = bevelled_box(f"Director_Monitor_Sticky_{i}", (x, y, z),
                            (0.36, 0.025, 0.24), mats["sticky"], details, 0.012, 2)
        note.rotation_euler.z = note_yaw
        text_obj(f"Director_Monitor_Sticky_Text_{i}",
                 ("URGENT", "SELL?", "VERIFY")[i], (x, y - 0.018, z),
                 0.070, mats["ink"], details,
                 rotation=(math.pi / 2, 0, note_yaw))

    # Filing cabinets are pushed to the outer side walls so all four desks
    # retain independent footprints and clear operator aisles.
    for side, x in (("LEFT", -8.25), ("RIGHT", 8.25)):
        bevelled_box(f"{side}_Cabinet_Base", (x, 0.65, 0.58), (2.15, 1.18, 1.08), mats["wood"], furniture, 0.08, 4)
        for dx in (-0.52, 0.52):
            bevelled_box(f"{side}_Cabinet_Door_{dx}", (x + dx, 0.035, 0.58), (0.96, 0.035, 0.88), mats["wood_light"], furniture, 0.035, 3)
            cylinder(f"{side}_Cabinet_Knob_{dx}", (x + dx, -0.02, 0.58), 0.055, 0.10, mats["brass"], furniture, rotation=(math.pi / 2, 0, 0))

    # Storage overflow and neglected office corners. The central performance area stays clear.
    # Archive boxes and bins are grouped in the outer wall corners, away from desks.
    add_cardboard_box("Archive_Box_Left", (-8.15, 2.00, 0.0), (0.90, 0.78, 0.68), furniture, mats, rotation=-0.16, open_flaps=True)
    add_cardboard_box("Archive_Box_Left_Stack", (-8.72, 2.58, 0.0), (0.72, 0.62, 0.52), furniture, mats, rotation=0.10)
    add_cardboard_box("Archive_Box_Right", (8.15, 2.00, 0.0), (0.92, 0.82, 0.72), furniture, mats, rotation=0.13)
    add_cardboard_box("Archive_Box_Right_Stack", (8.72, 2.58, 0.0), (0.68, 0.60, 0.50), furniture, mats, rotation=-0.11, open_flaps=True)
    add_trash_bin("Overflow_Bin_Left", (-8.15, -2.25, 0.0), details, mats)
    add_trash_bin("Overflow_Bin_Right", (8.15, -2.25, 0.0), details, mats)
    add_crumpled_paper("Floor_Draft_Left_01", (-4.65, -1.35, 0.08), (0.13, 0.10, 0.09), details, mats["paper"], 8)
    add_crumpled_paper("Floor_Draft_Left_02", (-7.25, -2.55, 0.08), (0.11, 0.09, 0.08), details, mats["paper"], 9)
    add_crumpled_paper("Floor_Draft_Right_01", (4.75, -1.55, 0.08), (0.12, 0.10, 0.085), details, mats["paper"], 10)
    add_loose_paper("Floor_Abandoned_Proof_Left", (-4.20, -6.05, 0.008), 0.36, details, mats, (0.62, 0.46))
    add_loose_paper("Floor_Abandoned_Proof_Right", (4.15, -4.05, 0.008), -0.25, details, mats, (0.58, 0.42))
    # A coiled cable escaping from the workstation toward the neglected side wall.
    polyline("Desk_Cable_Run", [(2.95, 1.50, 0.22), (3.25, 1.45, 0.12), (3.75, 1.18, 0.08),
                                (4.10, 0.78, 0.06), (4.32, 0.35, 0.06), (4.55, 0.05, 0.06)],
             0.028, mats["metal"], details)

    # Cat-life details belong to the newsroom, but stay around the perimeter.
    # The central stage footprint remains completely clear for the future cast.
    add_cat_props(cat_props, mats)

    # A low-profile empty stage platform: reserved for future cast, never occupied here.
    bevelled_box("Character_Stage_Platform", (0, -2.65, 0.02), (7.6, 4.0, 0.16), mats["deep_green"], env, 0.18, 6)
    bevelled_box("Stage_Front_Accent", (0, -4.66, 0.11), (7.15, 0.035, 0.045), mats["lime"], graphics, 0.015, 3)
    # A subtle floor inlay, like a theatre / newsroom broadcast set.
    for x in (-3.35, 3.35):
        polyline(f"Stage_Side_Inlay_{x}", [(x, -4.25, 0.115), (x, -1.10, 0.115)], 0.018, mats["brass"], graphics)

    # Character insertion empties: safe anchor points only, not visible mesh characters.
    add_marker("CHARACTER_STAGE_CENTER", (0.0, -2.70, 0.12), markers,
               "Main future character anchor. Keep the centre stage clear until characters are approved.")
    add_marker("CHARACTER_STAGE_LEFT", (-2.05, -2.45, 0.12), markers,
               "Optional second character anchor, stage-left.")
    add_marker("CHARACTER_STAGE_RIGHT", (2.05, -2.45, 0.12), markers,
               "Optional third character anchor, stage-right.")
    add_marker("CHARACTER_STAGE_REAR", (0.0, -0.85, 0.12), markers,
               "Optional rear anchor for a character standing closer to the editor desk.")

    # Camera, light rig, world and render settings.
    add_camera(cameras)
    area_light("Key_Light_Softbox", (-7.5, -9.0, 12.5), (0, 0.6, 2.6), 1550, (1.0, 0.79, 0.58), 7.0, lights)
    area_light("Fill_Light_Cool", (8.0, -5.5, 7.5), (0, 0.2, 2.6), 850, (0.60, 0.78, 1.0), 6.0, lights)
    area_light("Rim_Light_Back", (0.0, 5.0, 10.5), (0, -1.0, 1.8), 1750, (0.72, 1.0, 0.76), 5.5, lights)
    area_light("Top_Light_Broad", (0.0, -0.2, 12.8), (0, 0.6, 0), 850, (1.0, 0.91, 0.76), 8.0, lights)
    area_light("Desk_Practical_Warm", (-2.6, 0.55, 3.3), (-1.4, 0.7, 1.5), 170, (1.0, 0.56, 0.24), 1.8, lights)
    area_light("Archive_Corner_Fill", (5.0, 2.0, 5.0), (5.5, 1.5, 0.7), 260, (0.78, 0.86, 0.72), 3.0, lights)
    area_light("Shelf_Left_Warm_Bounce", (-8.0, -0.8, 5.8), (-7.0, 3.2, 2.7), 310, (1.0, 0.72, 0.48), 3.2, lights)
    area_light("Shelf_Right_Cool_Bounce", (8.2, -0.7, 5.6), (7.0, 3.0, 2.8), 285, (0.70, 0.84, 1.0), 3.2, lights)
    area_light("Front_Desk_Soft_Fill", (0.0, -8.8, 5.2), (0.0, 0.8, 1.4), 390, (0.82, 1.0, 0.72), 5.0, lights)

    world = bpy.data.worlds.new("WEIRD_Newsroom_World") if not bpy.data.worlds else bpy.data.worlds[0]
    scene.world = world
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.055, 0.075, 0.068, 1)
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.34

    # Render engine compatibility across Blender 3.6 and 4.x.
    try:
        scene.render.engine = "BLENDER_EEVEE_NEXT"
    except Exception:
        scene.render.engine = "BLENDER_EEVEE"
    if hasattr(scene, "eevee") and hasattr(scene.eevee, "taa_render_samples"):
        scene.eevee.taa_render_samples = RENDER_SAMPLES
    scene.render.resolution_x = RENDER_WIDTH
    scene.render.resolution_y = RENDER_HEIGHT
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.filepath = str(PREVIEW_PATH)
    # Subtle contact shadows and filmic contrast help the procedural materials read.
    try:
        scene.eevee.use_gtao = True
        scene.eevee.gtao_distance = 3.0
        scene.eevee.gtao_factor = 1.28
    except Exception:
        pass
    try:
        scene.render.image_settings.color_depth = "8"
        scene.view_settings.look = "AgX - Medium High Contrast"
    except Exception:
        pass
    scene.render.resolution_percentage = 100
    scene.render.film_transparent = False
    scene.render.image_settings.color_mode = "RGBA"
    scene.view_settings.view_transform = "AgX" if "AgX" in [i.name for i in bpy.types.ColorManagedViewSettings.bl_rna.properties["view_transform"].enum_items] else "Standard"
    scene.render.image_settings.file_format = "PNG"
    scene.camera.data.lens = 45
    scene.render.use_file_extension = True

    # Use a neutral, well-composed viewport on opening the .blend file.
    for area in bpy.context.screen.areas if bpy.context.screen else []:
        if area.type == "VIEW_3D":
            area.spaces.active.region_3d.view_distance = 19
            area.spaces.active.region_3d.view_location = (0, 0.3, 2.7)

    # Save the editable source first; render and export follow.
    # The explicit .blend suffix and a fresh versioned path prevent the
    # Windows *.blend.blend / existing-file collision seen on repeat runs.
    bpy.ops.wm.save_as_mainfile(
        filepath=str(BLEND_PATH.with_suffix(".blend")),
        check_existing=False,
        compress=True,
    )
    if RENDER_PREVIEW:
        bpy.ops.render.render(write_still=True)
    if EXPORT_GLB and hasattr(bpy.ops, "export_scene") and hasattr(bpy.ops.export_scene, "gltf"):
        bpy.ops.export_scene.gltf(filepath=str(GLB_PATH), export_format="GLB",
                                  export_cameras=False, export_lights=False,
                                  export_apply=True, export_materials="EXPORT")

    print("\nHISSWIRE environment build complete.")
    print(f"OUTPUT DIRECTORY: {OUTPUT_DIR}")
    print(f"BLEND: {BLEND_PATH}")
    if RENDER_PREVIEW:
        print(f"PREVIEW: {PREVIEW_PATH}")
    if EXPORT_GLB:
        print(f"GLB: {GLB_PATH}")
    print("Four independent workstations were created: one director desk and three lateral employee desks.")
    print("All PC screens are aimed toward CHARACTER_STAGE_CENTER, not the visitor camera.")
    print("Procedural PBR finishes, newsroom clutter and cat-life props were added. No characters were created.")
    print("Add the cast later using the CHARACTER_STAGE_* anchors.\n")


if __name__ == "__main__":
    build_environment()
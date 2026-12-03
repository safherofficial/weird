"""Blender background renderer. Arguments after -- are GLB, screens dir, output dir, [desk]."""
import math
from pathlib import Path
import random
import sys

import bpy
from mathutils import Vector

source, screens, destination, *selection = sys.argv[sys.argv.index("--") + 1:]
destination = Path(destination)
destination.mkdir(parents=True, exist_ok=True)
# Prefixes belong to the interaction meshes of the live newsroom export.
setups = {
    "byte": ("BYTE_Protocol_Correspondent_", (.02, .94, .72), (.81, .08, .53)),
    "wick": ("WICK_Market_Correspondent_", (.95, .06, .52), (.06, .65, .98)),
    "boss": ("CHIEF_EDITOR_", (1., .50, .09), (.13, .70, .83)),
    "dossier": ("CHIEF_EDITOR_", (1., .06, .03), (.12, .57, .81)),
}


def surface(name, color, metal=0, rough=.42, glow=0, texture=False):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    shader = nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color, 1)
    shader.inputs["Metallic"].default_value = metal
    shader.inputs["Roughness"].default_value = rough
    shader.inputs["Emission Color"].default_value = (*color, 1)
    shader.inputs["Emission Strength"].default_value = glow
    if texture:
        noise = nodes.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = 120
        bump = nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = .18
        bump.inputs["Distance"].default_value = .012
        mat.node_tree.links.new(noise.outputs["Fac"], bump.inputs["Height"])
        mat.node_tree.links.new(bump.outputs["Normal"], shader.inputs["Normal"])
    return mat


def block(name, pos, size, material, bevel=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=pos)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(material)
    if bevel:
        edge = obj.modifiers.new("Machined edges", "BEVEL")
        edge.width, edge.segments = bevel, 3
        obj.modifiers.new("Face normals", "WEIGHTED_NORMAL")
    return obj


def aim(obj, point):
    obj.rotation_euler = (Vector(point) - obj.location).to_track_quat("-Z", "Y").to_euler()


def softbox(pos, target, power, color, size):
    bpy.ops.object.light_add(type="AREA", location=pos)
    light = bpy.context.object
    light.data.energy, light.data.color, light.data.shape = power, color, "DISK"
    light.data.size = size
    aim(light, target)


def stage(key, accent, rim):
    alloy = surface("Gunmetal", (.044, .058, .078), .76, .29, texture=True)
    enamel = surface("Ink enamel", (.013, .020, .032), .48, .31, texture=True)
    trim = surface("Status lamps", accent, glow=3)
    edge = surface("Service light", rim, glow=3)
    block("Press bench", (0, 0, -.10), (28, 22, .20), alloy, .032)
    block("Rack wall", (0, 3.8, 2), (25, .6, 8), enamel)
    rng = random.Random(12)
    screen = surface("Phosphor", (.01, .02, .025), .09)
    shader = screen.node_tree.nodes.get("Principled BSDF")
    img = screen.node_tree.nodes.new("ShaderNodeTexImage")
    img.image = bpy.data.images.load(str(Path(screens) / (key + ".png")))
    for name in ("Base Color", "Emission Color"):
        screen.node_tree.links.new(img.outputs["Color"], shader.inputs[name])
    shader.inputs["Emission Strength"].default_value = 1.65
    for x, z, width in [(-3.1, 2.45, 3.75), (1.4, 3.6, 3.35), (4.8, 1.8, 2.95)]:
        height = width * .625
        block("Terminal housing", (x, 2.78, z), (width+.18, .24, height+.18), alloy, .055)
        bpy.ops.mesh.primitive_plane_add(size=1, location=(x, 2.64, z), rotation=(math.pi/2, 0, 0))
        plane = bpy.context.object
        plane.scale = (width, height, 1)
        plane.data.materials.append(screen)
        block("Pilot light", (x-width*.42, 2.61, z-height/2-.048), (.12,.018,.017), trim)
    for x in [-5.9, -.92, 3.35, 6.8]:
        block("Rack rail", (x, 2.45, 2.8), (.09,.16,5.6), alloy, .025)
        for z in [1.4, 4.7]:
            block("Edge light", (x, 2.355, z), (.029,.018,.64), edge)
    for x in [-3.6, -.25, 2.25]:
        block("Patch bay", (x, 2.75, .58), (2.15,.42,.8), alloy, .06)
        for i in range(14):
            block("Vent", (x-.88+i*.073, 2.53, .59), (.033,.018,.37), enamel)
        for i in range(4):
            block("Rack LED", (x+.42+i*.12, 2.52, .47+rng.choice([0,.09])), (.056,.018,.038), trim)
    # Desk-specific props occupy the left foreground, clear of the character.
    if key in ("boss", "dossier"):
        paper = surface("Newsprint", (.42,.37,.26), rough=.83, texture=True)
        for i in range(3):
            block("Copy sheet", (-2.25+i*.045,-.1+i*.025,.024+i*.025),
                  (1.63,1.02,.024), paper, .009)
        for col in range(3):
            for line in range(8):
                block("Printed column", (-2.78+col*.51,.20-line*.081,.089),
                      (.42 if line%3 else .29,.022,.004), enamel)
        block("Editorial pencil", (-1.89,-.64,.045), (.76,.045,.045), trim, .008)
    else:
        block("Desk console", (-2.34,-.03,.18), (1.65,.91,.36), enamel, .065)
        for row in range(3):
            for col in range(7):
                block("Switch", (-2.96+col*.18,.22-row*.18,.379),
                      (.133,.12,.038), alloy if row or col%3 else trim, .014)
        block("Display slit", (-2.32,-.50,.22), (1.10,.015,.029), trim)
    for i in range(8):
        block("Bench marking", (-3.7+i*.15,-.88,.006), (.08,.32,.01), alloy)
    softbox((-3.2,-4.7,6), (0,0,1.3), 440, (1,.90,.82), 4.0)
    softbox((2.3,-4.0,3.8), (0,0,1.5), 160, (.71,.85,1), 3.3)
    softbox((-2.8,1.5,3.4), (0,0,1.35), 680, accent, 2.1)
    softbox((2.6,1.25,4.35), (0,0,1.7), 840, rim, 1.6)


def photograph(key, prefix, accent, rim):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(Path(source).resolve()))
    objects = list(bpy.context.scene.objects)
    models = [o for o in objects if o.type == "MESH" and o.name.startswith(prefix)]
    if len(models) != (3 if prefix == "CHIEF_EDITOR_" else 1):
        raise ValueError(f"Unexpected canonical meshes for {prefix}")
    corners = [o.matrix_world @ Vector(c) for o in models for c in o.bound_box]
    low, high = (Vector([op(c[k] for c in corners) for k in range(3)]) for op in (min, max))
    origin = (low + high) / 2
    origin.z = low.z
    for obj in models:
        transform = obj.matrix_world.copy()
        obj.parent = None
        transform.translation -= origin
        obj.matrix_world = transform
    for obj in objects:
        if obj not in models:
            bpy.data.objects.remove(obj, do_unlink=True)
    stage(key, accent, rim)
    scene = bpy.context.scene
    scene.world = bpy.data.worlds.new("Night studio")
    scene.world.color = (.13,.15,.20)
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 64
    scene.cycles.use_denoising = False
    scene.view_settings.view_transform = "AgX"
    scene.render.image_settings.file_format = "WEBP"
    scene.render.image_settings.quality = 87
    bpy.ops.object.camera_add()
    cam = scene.camera = bpy.context.object
    height = high.z - low.z
    for portrait in (False, True):
        # The lens aims at eye height. The landscape keeps the monitor on the left.
        look = Vector((.24 if portrait else -.47, 0, height*(.62 if portrait else .47)))
        cam.location = look + Vector((.95 if key == "wick" else -.45, -8.7, 1.47))
        aim(cam, look)
        cam.data.lens = (81 if portrait else 47) * 2.65/height
        cam.data.dof.use_dof = True
        cam.data.dof.focus_distance = (cam.location-look).length-.55
        cam.data.dof.aperture_fstop = 3.2
        scene.render.resolution_x, scene.render.resolution_y = (480,420) if portrait else (1200,630)
        scene.render.resolution_percentage = 100
        if key == "dossier" and portrait:
            continue
        postfix = "portrait" if portrait else "desk"
        scene.render.filepath = str(destination / f"{key}-{postfix}.webp")
        bpy.ops.render.render(write_still=True)


for key in selection or setups:
    photograph(key, *setups[key])

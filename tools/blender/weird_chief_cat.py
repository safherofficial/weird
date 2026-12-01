"""Stylized WEIRD editor-in-chief cat, modelled as a reusable Blender/GLB asset."""
import bpy
from mathutils import Vector


def material(name, color, roughness=0.48, metallic=0.0, coat=0.0, sheen=0.0):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*color, 1.0)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if bsdf.inputs.get("Coat Weight"):
        bsdf.inputs["Coat Weight"].default_value = coat
        bsdf.inputs["Coat Roughness"].default_value = 0.22
    if bsdf.inputs.get("Sheen Weight"):
        bsdf.inputs["Sheen Weight"].default_value = sheen
    if bsdf.inputs.get("Subsurface Weight"):
        bsdf.inputs["Subsurface Weight"].default_value = 0.035 if name == "MAT_Chief_Teal" else 0.0
    return m


def parent(obj, root, location=(0.0, 0.0, 0.0)):
    # The character root sits at the bottom of its seated pose.
    obj.location = (location[0], location[1], location[2] - 0.33)
    obj.parent = root
    return obj


def sphere(name, root, location, scale, mat, segments=48, rings=32):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=rings, radius=1.0)
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    parent(obj, root, location)
    for face in obj.data.polygons:
        face.use_smooth = True
    obj.data.materials.append(mat)
    return obj


def rounded_cube(name, root, location, dimensions, mat, bevel=0.06):
    bpy.ops.mesh.primitive_cube_add(size=1.0)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = dimensions
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    parent(obj, root, location)
    modifier = obj.modifiers.new("Soft rounded silhouette", "BEVEL")
    modifier.width = bevel
    modifier.segments = 5
    obj.modifiers.new("Weighted corner normals", "WEIGHTED_NORMAL")
    obj.data.materials.append(mat)
    return obj


def extruded_polygon(name, root, outline, y_center, thickness, mat, bevel=0.025):
    # glTF front faces must point toward the character's -Y viewing side.
    outline = list(outline)
    area = sum(
        outline[i][0] * outline[(i + 1) % len(outline)][1]
        - outline[(i + 1) % len(outline)][0] * outline[i][1]
        for i in range(len(outline))
    )
    if area < 0:
        outline.reverse()
    n = len(outline)
    y0, y1 = y_center - thickness * 0.5, y_center + thickness * 0.5
    vertices = [(x, y0, z - 0.33) for x, z in outline] + [(x, y1, z - 0.33) for x, z in outline]
    faces = [tuple(range(n)), tuple(reversed(range(n, 2 * n)))]
    for i in range(n):
        j = (i + 1) % n
        faces.append((i, j, j + n, i + n))
    mesh = bpy.data.meshes.new(name + "_Mesh")
    mesh.from_pydata(vertices, [], faces)
    mesh.materials.append(mat)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    root.users_collection[0].objects.link(obj)
    obj.parent = root
    if bevel:
        mod = obj.modifiers.new("Rounded perimeter", "BEVEL")
        mod.width = bevel
        mod.segments = 4
        obj.modifiers.new("Weighted normals", "WEIGHTED_NORMAL")
    return obj


def curve(name, root, points, radius, mat, resolution=24):
    data = bpy.data.curves.new(name + "_Curve", "CURVE")
    data.dimensions = "3D"
    data.resolution_u = resolution
    data.bevel_depth = radius
    data.bevel_resolution = 4
    spline = data.splines.new("BEZIER")
    spline.bezier_points.add(len(points) - 1)
    for point, co in zip(spline.bezier_points, points):
        point.co = Vector((co[0], co[1], co[2] - 0.33))
        point.handle_left_type = "AUTO"
        point.handle_right_type = "AUTO"
    obj = bpy.data.objects.new(name, data)
    root.users_collection[0].objects.link(obj)
    obj.parent = root
    data.materials.append(mat)
    return obj


def create_editor_in_chief_cat(scene):
    """Create the seated cat at the central editor workstation, facing the visitor (-Y)."""
    col = bpy.data.collections.new("07_EDITOR_IN_CHIEF_CAT")
    scene.collection.children.link(col)
    root = bpy.data.objects.new("WEIRD_CHIEF_CAT_ROOT", None)
    col.objects.link(root)
    root.location = (0.0, -0.45, 0.80)
    root.empty_display_type = "SPHERE"
    root.empty_display_size = 0.12
    root["character"] = "WEIRD Editor-in-Chief Cat"
    root["front_axis"] = "-Y"
    root["pose"] = "Seated at the central editor desk, paws resting on desktop"
    root["origin"] = "Bottom of seated pose"
    root["ready_for_rigging"] = True

    teal = material("MAT_Chief_Teal", (0.018, 0.43, 0.37), 0.39, coat=0.20)
    teal_light = material("MAT_Chief_Teal_Light", (0.025, 0.48, 0.42), 0.42, coat=0.16)
    ear_red = material("MAT_Chief_Inner_Ear", (0.58, 0.075, 0.035), 0.58)
    tie_red = material("MAT_Chief_Tie_Red", (0.31, 0.012, 0.022), 0.58, sheen=0.24)
    frame = material("MAT_Chief_Glasses_Frame", (0.006, 0.009, 0.009), 0.21, metallic=0.22, coat=0.30)
    lens = material("MAT_Chief_Glasses_Lens", (0.018, 0.027, 0.028), 0.17, metallic=0.16, coat=0.55)
    glint = material("MAT_Chief_Glasses_Glint", (0.12, 0.18, 0.17), 0.22, metallic=0.10)
    claw = material("MAT_Chief_Claws", (0.005, 0.008, 0.008), 0.34)
    nose = material("MAT_Chief_Nose", (0.014, 0.25, 0.22), 0.44)

    # Broad, smooth turquoise body/head with a slightly flattened lower silhouette.
    body = sphere("Chief_Cat_Body_Head", root, (0.0, 0.12, 0.97),
                  (0.92, 0.66, 0.91), teal, 64, 48)
    for vertex in body.data.vertices:
        z = vertex.co.z
        if z < -0.55:
            vertex.co.z = -0.55 + (z + 0.55) * 0.34
        vertex.co.x *= 1.0 + max(0.0, -z) * 0.075
    body.data.update()

    # Soft triangular ears, mirrored without changing the front-face winding.
    ear_l = [(-0.86, 1.78), (-0.34, 1.78), (-0.40, 2.36),
             (-0.60, 2.77), (-0.78, 2.66), (-0.88, 2.32)]
    ear_r = [(-x, z) for x, z in reversed(ear_l)]
    extruded_polygon("Chief_Cat_Ear_L", root, ear_l, 0.16, 0.20, teal, 0.075)
    extruded_polygon("Chief_Cat_Ear_R", root, ear_r, 0.16, 0.20, teal, 0.075)
    inner_l = [(-0.74, 1.98), (-0.46, 1.98), (-0.52, 2.34),
               (-0.64, 2.57), (-0.75, 2.33)]
    inner_r = [(-x, z) for x, z in reversed(inner_l)]
    extruded_polygon("Chief_Cat_Ear_Inset_L", root, inner_l, 0.035, 0.035, ear_red, 0.035)
    extruded_polygon("Chief_Cat_Ear_Inset_R", root, inner_r, 0.035, 0.035, ear_red, 0.035)

    # Gentle muzzle and a small blended nose; no exaggerated cartoon smile.
    sphere("Chief_Cat_Muzzle_L", root, (-0.145, -0.445, 1.31),
           (0.185, 0.105, 0.135), teal_light, 32, 24)
    sphere("Chief_Cat_Muzzle_R", root, (0.145, -0.445, 1.31),
           (0.185, 0.105, 0.135), teal_light, 32, 24)
    sphere("Chief_Cat_Nose", root, (0.0, -0.558, 1.34),
           (0.065, 0.035, 0.045), nose, 24, 16)

    # Iconic black sunglasses: separate frames, dark lenses, bridge, temples and glints.
    for side, x in (("L", -0.285), ("R", 0.285)):
        rounded_cube("Chief_Glasses_Frame_" + side, root, (x, -0.435, 1.60),
                     (0.53, 0.105, 0.305), frame, 0.105)
        rounded_cube("Chief_Glasses_Lens_" + side, root, (x, -0.497, 1.602),
                     (0.405, 0.035, 0.205), lens, 0.078)
        curve("Chief_Glasses_Glint_" + side, root,
              [(x - 0.13, -0.521, 1.675), (x - 0.045, -0.522, 1.682)],
              0.009, glint, 8)
    rounded_cube("Chief_Glasses_Bridge", root, (0.0, -0.495, 1.60),
                 (0.19, 0.085, 0.075), frame, 0.032)
    for side, sign in (("L", -1.0), ("R", 1.0)):
        curve("Chief_Glasses_Temple_" + side, root,
              [(sign * 0.53, -0.41, 1.62), (sign * 0.69, -0.24, 1.62),
               (sign * 0.72, 0.13, 1.60)],
              0.035, frame, 16)

    # Deep red tie with a separate knot and a gently tapered blade.
    tie = [(-0.105, 1.48), (0.105, 1.48), (0.155, 1.16),
           (0.205, 0.79), (0.0, 0.69), (-0.205, 0.79), (-0.155, 1.16)]
    extruded_polygon("Chief_Tie_Blade", root, tie, -0.535, 0.065, tie_red, 0.028)
    knot = [(-0.13, 1.52), (0.13, 1.52), (0.075, 1.39), (0.0, 1.35), (-0.075, 1.39)]
    extruded_polygon("Chief_Tie_Knot", root, knot, -0.555, 0.075, tie_red, 0.018)

    # Forearms reach towards the desk; the two paws land on its front edge.
    for side, x in (("L", -0.53), ("R", 0.53)):
        curve("Chief_Forearm_" + side, root,
              [(x * 0.78, -0.18, 0.98), (x, 0.42, 1.12), (x, 0.96, 1.22)],
              0.135, teal, 22)
        sphere("Chief_Paw_" + side, root, (x, 1.045, 1.22),
               (0.235, 0.34, 0.17), teal, 40, 28)
        for index, dx in enumerate((-0.105, 0.0, 0.105)):
            cx = x + dx
            points = [(cx - 0.027, 1.18), (cx + 0.027, 1.18),
                      (cx + 0.018, 1.10), (cx, 1.04), (cx - 0.018, 1.10)]
            extruded_polygon("Chief_Claw_" + side + "_" + str(index), root,
                             points, 0.77, 0.025, claw, 0.008)

    # Curled tail and oversized round tip on the character's right side.
    curve("Chief_Cat_Tail", root,
          [(0.70, 0.24, 0.62), (1.02, 0.31, 0.46), (1.43, 0.31, 0.48),
           (1.72, 0.27, 0.72), (1.74, 0.25, 1.00)],
          0.145, teal, 32)
    sphere("Chief_Cat_Tail_Ball", root, (1.74, 0.25, 1.12),
           (0.34, 0.34, 0.34), teal, 48, 32)

    # A subtle forehead sheen keeps the rounded toy-like surface from looking flat.
    sphere("Chief_Cat_Forehead_Highlight", root, (-0.18, -0.405, 1.91),
           (0.13, 0.018, 0.045), teal_light, 24, 12)

    return root, col

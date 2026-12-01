"""Build the WEIRD Trenches Gazette newsroom and export its public GLB.

Run from repository root with Blender 3.6+ / 4.x:
  blender --background --python tools/blender/build_weird_gazette_environment.py

The scene intentionally contains no characters. The central stage remains clear.
"""
from pathlib import Path
import math
import random
import bpy
from mathutils import Vector

# Ubuntu-packaged Blender uses python3-numpy from /usr/lib/python3/dist-packages.

random.seed(27)
ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "public" / "assets" / "weird-trenches-gazette.glb"

def clear_scene():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for block in list(bpy.data.collections):
        if block.name != "Collection":
            bpy.data.collections.remove(block, do_unlink=True)

def collection(name):
    col = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(col)
    return col

def move_to(obj, col):
    for old in list(obj.users_collection):
        old.objects.unlink(obj)
    col.objects.link(obj)
    return obj

def mat(name, color, roughness=.65, metallic=0, texture=None, emission=None):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.diffuse_color = (*color, 1)
    m.use_nodes = True
    nodes = m.node_tree.nodes
    links = m.node_tree.links
    bsdf = nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*color, 1)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if emission:
        socket = bsdf.inputs.get("Emission Color") or bsdf.inputs.get("Emission")
        if socket:
            socket.default_value = (*emission, 1)
        if bsdf.inputs.get("Emission Strength"):
            bsdf.inputs["Emission Strength"].default_value = .45
    if texture:
        noise = nodes.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value = {"wood": 5.0, "paper": 145.0, "plaster": 5.5,
                                               "metal": 72.0, "wool": 118.0, "concrete": 4.0,
                                               "sisal": 82.0}.get(texture, 32.0)
        noise.inputs["Detail"].default_value = 4.0
        bump = nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = .16 if texture != "wool" else .28
        bump.inputs["Distance"].default_value = .012 if texture in ("wood", "metal", "sisal") else .006
        links.new(noise.outputs["Fac"], bump.inputs["Height"])
        links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    return m

def box(name, loc, dims, material, col, bevel=.04, yaw=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = dims
    obj.rotation_euler.z = yaw
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        mod = obj.modifiers.new("Soft worn edges", "BEVEL")
        mod.width = bevel
        mod.segments = 3
        obj.modifiers.new("Weighted corner normals", "WEIGHTED_NORMAL")
    obj.data.materials.append(material)
    return move_to(obj, col)

def cylinder(name, loc, radius, depth, material, col, rotation=(0, 0, 0), vertices=32):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth,
                                        location=loc, rotation=rotation)
    obj = bpy.context.object
    obj.name = name
    mod = obj.modifiers.new("Soft cylinder edges", "BEVEL")
    mod.width = min(.025, depth * .12)
    mod.segments = 2
    obj.modifiers.new("Weighted normals", "WEIGHTED_NORMAL")
    for p in obj.data.polygons:
        p.use_smooth = True
    obj.data.materials.append(material)
    return move_to(obj, col)

def sphere(name, loc, scale, material, col, segments=20, rings=12):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=rings, location=loc)
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    for p in obj.data.polygons:
        p.use_smooth = True
    obj.data.materials.append(material)
    return move_to(obj, col)

def rod(name, points, radius, material, col):
    curve = bpy.data.curves.new(name + "_Curve", "CURVE")
    curve.dimensions = "3D"
    curve.resolution_u = 1
    curve.bevel_depth = radius
    curve.bevel_resolution = 2
    spline = curve.splines.new("POLY")
    spline.points.add(len(points) - 1)
    for point, co in zip(spline.points, points):
        point.co = (*co, 1)
    obj = bpy.data.objects.new(name, curve)
    col.objects.link(obj)
    curve.materials.append(material)
    return obj

def text(name, body, loc, size, material, col, yaw=0):
    curve = bpy.data.curves.new(name + "_Text", type="FONT")
    curve.body = body
    curve.size = size
    curve.align_x = "CENTER"
    curve.align_y = "CENTER"
    curve.extrude = .002
    obj = bpy.data.objects.new(name, curve)
    col.objects.link(obj)
    obj.location = loc
    obj.rotation_euler = (math.pi / 2, 0, yaw)
    curve.materials.append(material)
    return obj

def local_xy(cx, cy, lx, ly, yaw):
    c, s = math.cos(yaw), math.sin(yaw)
    return (cx + lx*c - ly*s, cy + lx*s + ly*c)

def add_monitor(name, x, y, z, yaw, col, mats):
    def p(lx, ly):
        return local_xy(x, y, lx, ly, yaw)
    box(name + "_Back", (x, y, z), (1.34, .18, .88), mats["metal"], col, .075, yaw)
    gx, gy = p(0, -.099)
    glass = box(name + "_Glass", (gx, gy, z + .01), (1.19, .018, .70),
                mats["screen"], col, .025, yaw)
    glass["screen_facing"] = "CHARACTER_STAGE_CENTER"
    glass["screen_yaw_radians"] = float(yaw)
    nx, ny = p(0, .03)
    cylinder(name + "_Neck", (nx, ny, z - .56), .065, .32, mats["metal"], col)
    fx, fy = p(0, 0)
    box(name + "_Foot", (fx, fy, z - .75), (.5, .29, .07), mats["metal"], col, .025, yaw)
    # A quiet chart trace on the glass, facing the future character stage.
    pts = []
    for lx, dz in ((-.43,-.17),(-.25,-.04),(-.08,-.20),(.10,-.02),(.27,-.11),(.43,.08)):
        xx, yy = p(lx, -.112)
        pts.append((xx, yy, z + dz))
    rod(name + "_Chart", pts, .012, mats["lime"], col)
    for i in range(3):
        xx, yy = p(-.28 + i*.22, -.114)
        box(name + f"_DataLine_{i}", (xx, yy, z + .25), (.14, .008, .018),
            mats["paper"], col, .003, yaw)

def add_chair(name, cx, cy, yaw, depth, col, mats):
    sx, sy = local_xy(cx, cy, 0, -depth*.5-.62, yaw)
    cylinder(name+"_Lift", (sx,sy,.43), .07, .46, mats["metal"], col)
    box(name+"_Seat", (sx,sy,.70), (.82,.72,.20), mats["fabric"], col, .12, yaw)
    bx, by = local_xy(cx,cy,0,-depth*.5-.99,yaw)
    box(name+"_Back", (bx,by,1.13), (.82,.18,.88), mats["fabric_light"], col, .12, yaw)
    cylinder(name+"_Hub",(sx,sy,.20),.12,.09,mats["metal"],col)
    for i in range(5):
        a = yaw + math.tau*i/5
        end = (sx+.42*math.cos(a), sy+.42*math.sin(a), .12)
        rod(name+f"_Spoke_{i}", [(sx,sy,.19), end], .03, mats["metal"], col)
        sphere(name+f"_Caster_{i}",(end[0],end[1],.10),(.08,.06,.06),mats["rubber"],col,12,8)

def workstation(name, cx, cy, yaw, width, depth, monitor_count, role, col, mats):
    ws = collection("WS_" + name)
    col.children.link(ws)
    def b(n,lx,ly,z,dims,ma="wood_edge",bevel=.035):
        x,y = local_xy(cx,cy,lx,ly,yaw)
        return box(name+"_"+n,(x,y,z),dims,mats[ma],ws,bevel,yaw)
    b("Desk_Top",0,0,1.39,(width,depth,.22),"wood_edge",.10)
    b("Apron",0,-depth*.5+.15,.98,(width*.87,.15,.68),"wood")
    for lx in (-width*.5+.16,width*.5-.16):
        for ly in (-depth*.5+.14,depth*.5-.14):
            x,y=local_xy(cx,cy,lx,ly,yaw)
            box(name+"_Leg",(x,y,.70),(.15,.15,1.25),mats["wood"],ws,.03,yaw)
    for i,lx in enumerate((-.27*width,.27*width)):
        b(f"Drawer_{i}",lx,-depth*.48,1.08,(width*.32,.05,.33),"wood_edge")
        x,y=local_xy(cx,cy,lx,-depth*.5-.01,yaw)
        cylinder(name+f"_DrawerHandle_{i}",(x,y,1.08),.035,.065,mats["brass"],ws,(math.pi/2,0,yaw),16)
    b("Desk_Mat",0,-.34,1.515,(min(width*.60,2.1),.57,.025),"ink")
    b("Keyboard",0,-.38,1.555,(.88,.24,.045),"metal")
    for row in range(3):
        for key in range(12):
            x,y=local_xy(cx,cy,-.39+key*.071,-.455+row*.07,yaw)
            box(name+f"_Key_{row}_{key}",(x,y,1.582),(.048,.038,.012),
                mats["paper"] if key%6==0 else mats["metal"],ws,.004,yaw)
    x,y=local_xy(cx,cy,.62,-.36,yaw)
    sphere(name+"_Mouse",(x,y,1.57),(.10,.14,.055),mats["metal"],ws,16,10)
    offsets=(-1.2,0,1.2) if monitor_count == 3 else (0,)
    for i,offset in enumerate(offsets):
        mx,my=local_xy(cx,cy,offset,.30,yaw)
        dx,dy=-mx,-2.70-my
        screen_yaw=math.atan2(dx,-dy)
        if monitor_count == 3:
            screen_yaw=(i-1)*math.radians(15.1)
        add_monitor(name+f"_Monitor_{i+1}",mx,my,2.52,screen_yaw,ws,mats)
    b("Nameplate",0,-depth*.5+.08,1.17,(min(width*.52,1.7),.035,.24),"green")
    px,py=local_xy(cx,cy,-width*.30,-.46,yaw)
    box(name+"_Loose_Proof",(px,py,1.52),(.52,.36,.025),mats["paper"],ws,.008,yaw+.1)
    fx,fy=local_xy(cx,cy,width*.29,.36,yaw)
    box(name+"_Folder",(fx,fy,1.55),(.56,.42,.045),mats["folder"],ws,.02,yaw-.16)
    add_chair(name+"_Chair",cx,cy,yaw,depth,ws,mats)
    root=bpy.data.objects.new("ANCHOR_"+name,None)
    ws.objects.link(root)
    root.location=(cx,cy,.08)
    root["role"]=role
    root["monitor_count"]=monitor_count
    root["screen_target"]="CHARACTER_STAGE_CENTER"

def make_mats():
    return {
      "ink":mat("MAT_Ink",(0.012,.02,.016),.82,texture="plaster"),
      "deep":mat("MAT_Deep_Green",(.025,.075,.05),.86,texture="plaster"),
      "green":mat("MAT_Gazette_Green",(.06,.17,.10),.62,texture="plaster"),
      "lime":mat("MAT_Alert_Lime",(.72,.94,.10),.32,.04,emission=(.55,.72,.05)),
      "paper":mat("MAT_Aged_Newsprint",(.82,.77,.64),.91,texture="paper"),
      "paper_light":mat("MAT_Cream_Paper",(.96,.92,.81),.9,texture="paper"),
      "wood":mat("MAT_Dark_Walnut",(.16,.075,.035),.49,texture="wood"),
      "wood_edge":mat("MAT_Walnut_Edge",(.31,.17,.075),.45,texture="wood"),
      "brass":mat("MAT_Aged_Brass",(.52,.31,.11),.33,.72,texture="metal"),
      "metal":mat("MAT_Gunmetal",(.055,.067,.061),.39,.62,texture="metal"),
      "screen":mat("MAT_Monitor_Glass",(.008,.028,.023),.18,.16,emission=(.02,.08,.04)),
      "red":mat("MAT_Editorial_Red",(.48,.05,.03),.55),
      "sticky":mat("MAT_Sticky",(.78,.68,.31),.88,texture="paper"),
      "folder":mat("MAT_Blue_Folder",(.035,.12,.17),.75),
      "cardboard":mat("MAT_Cardboard",(.34,.22,.12),.94,texture="paper"),
      "concrete":mat("MAT_Concrete",(.05,.06,.052),.93,texture="concrete"),
      "fabric":mat("MAT_Chair_Fabric",(.035,.095,.063),.95,texture="wool"),
      "fabric_light":mat("MAT_Chair_Fabric_Light",(.075,.19,.12),.92,texture="wool"),
      "rubber":mat("MAT_Rubber",(.035,.045,.04),.82),
      "ceramic":mat("MAT_Bowl_Teal",(.025,.25,.21),.22,.08,texture="metal"),
      "ceramic_cream":mat("MAT_Bowl_Cream",(.79,.71,.55),.2,.05,texture="metal"),
      "water":mat("MAT_Water",(.10,.30,.34),.13,.1),
      "kibble":mat("MAT_Kibble",(.19,.085,.03),.82),
      "coral":mat("MAT_Yarn_Coral",(.68,.085,.11),.96,texture="wool"),
      "coral_thread":mat("MAT_Yarn_Coral_Thread",(.94,.28,.22),.95,texture="wool"),
      "teal":mat("MAT_Yarn_Teal",(.02,.36,.33),.96,texture="wool"),
      "teal_thread":mat("MAT_Yarn_Teal_Thread",(.10,.61,.54),.95,texture="wool"),
      "gold":mat("MAT_Yarn_Gold",(.76,.39,.045),.96,texture="wool"),
      "gold_thread":mat("MAT_Yarn_Gold_Thread",(1,.64,.12),.95,texture="wool"),
      "plush":mat("MAT_Plush_Toy",(.34,.27,.19),.98,texture="wool"),
      "pink":mat("MAT_Pink_Felt",(.73,.24,.25),.94,texture="wool"),
      "sisal":mat("MAT_Sisal",(.46,.31,.16),.99,texture="sisal"),
      "warm":mat("MAT_Warm_Bulb",(1,.35,.08),.25,emission=(1,.18,.025)),
    }

def build():
    clear_scene()
    scene=bpy.context.scene
    mats=make_mats()
    env=collection("01_ENVIRONMENT")
    furn=collection("02_FURNITURE")
    details=collection("03_EDITORIAL_CLUTTER")
    graphics=collection("04_GAZETTE_BRANDING")
    cat=collection("05_CAT_LIFE_AND_TOYS")
    markers=collection("06_CHARACTER_INSERTION_MARKERS")
    # Open-front newsroom architecture.
    box("Room_Floor",(0,0,-.22),(18.8,14.2,.44),mats["concrete"],env,.12)
    box("Back_Wall",(0,4.72,4),(18.8,.42,8),mats["deep"],env,.08)
    box("Lower_Wainscot",(0,4.46,1.35),(18.2,.12,2.35),mats["wood"],env,.02)
    box("Upper_Inset",(0,4.46,4.55),(17.9,.10,4),mats["green"],env,.03)
    for z in (2.56,6.50): box("Brass_Trim",(0,4.37,z),(18.1,.055,.055),mats["brass"],env,.01)
    for x in (-8.7,8.7): box("Wall_Pilaster",(x,4.38,4),(.16,.1,7.6),mats["wood_edge"],env,.03)
    # Side shelving, mixed books and file folders.
    for side,x in (("LEFT",-7.0),("RIGHT",7.0)):
        box(side+"_Shelf_Back",(x,3.52,2.85),(2.3,.22,5.2),mats["green"],furn,.05)
        for z in (.55,1.72,2.88,4.04,5.18):
            box(side+"_Shelf",(x,3.30,z),(2.45,.62,.13),mats["wood_edge"],furn,.03)
        for dx in (-1.12,1.12):
            box(side+"_Shelf_Side",(x+dx,3.40,2.85),(.13,.62,5.35),mats["wood"],furn,.025)
        for level,z in enumerate((.82,1.98,3.14,4.30)):
            cursor=x-.92
            for i,h in enumerate((.56,.72,.48,.64,.53,.77,.46)):
                w=.17+.035*((i+level)%3)
                bookmat=(mats["paper"],mats["green"],mats["red"],mats["wood_edge"])[i%4]
                box(side+"_Book",(cursor+w/2,3.12,z+h/2),(w,.28,h),bookmat,furn,.012)
                cursor+=w+.075
    # Main masthead plaque and readable lettering.
    box("Masthead_Plaque",(0,4.30,5.54),(8.3,.18,1.48),mats["ink"],graphics,.12)
    box("Masthead_Border",(0,4.19,5.54),(8.05,.04,1.25),mats["brass"],graphics,.05)
    box("Masthead_Field",(0,4.16,5.54),(7.92,.045,1.12),mats["deep"],graphics,.04)
    text("Masthead_Title","THE TRENCHES GAZETTE",(0,4.115,5.72),.52,mats["paper_light"],graphics)
    text("Masthead_Tagline","THE MARKET IS A JOKE. WE JUST REPORT IT.",(0,4.105,5.20),.16,mats["lime"],graphics)
    for side,x in (("LEFT",-4.65),("RIGHT",4.65)):
        box(side+"_Bulletin_Frame",(x,4.24,3.92),(2.55,.16,1.55),mats["brass"],graphics,.06)
        box(side+"_Bulletin_Paper",(x,4.135,3.92),(2.38,.04,1.38),mats["paper_light"],graphics,.03)
        text(side+"_Bulletin_Title","DAILY DISPATCH" if side=="LEFT" else "EDITORIAL POLICY",
             (x,4.10,4.34),.20,mats["ink"],graphics)
        for i in range(7):
            xx=x+random.uniform(-.90,.90); zz=3.48+random.uniform(-.22,.42)
            box(side+"_Pinned_Note",(xx,4.095,zz),(random.uniform(.13,.38),.012,random.uniform(.08,.17)),
                random.choice((mats["sticky"],mats["paper"],mats["red"])),graphics,.005)
    # Wall clock and red ON AIR light.
    cylinder("Clock_Brass_Rim",(-5.85,4.18,5.55),.68,.16,mats["brass"],details,(math.pi/2,0,0))
    cylinder("Clock_Cream_Face",(-5.85,4.075,5.55),.57,.035,mats["paper_light"],details,(math.pi/2,0,0))
    for i in range(12):
        a=i*math.tau/12
        box("Clock_Tick",(-5.85+math.sin(a)*.46,4.04,5.55+math.cos(a)*.46),
            (.035,.018,.085),mats["ink"],details,.004)
    box("OnAir_Sign",(-5.85,4.25,6.72),(1.72,.14,.42),mats["ink"],graphics,.07)
    box("OnAir_Glow",(-5.85,4.16,6.72),(1.52,.035,.24),mats["red"],graphics,.04)
    # Four independent workstations; displays all point to the empty cat stage.
    target=(0.0,-2.70)
    face_stage=lambda x,y: math.atan2(target[0]-x,-(target[1]-y))
    workstation("DIRECTOR_EDITOR_IN_CHIEF",0,1.45,0,5.85,2.05,3,"EDITOR IN CHIEF",furn,mats)
    workstation("EMPLOYEE_LEFT_REAR",-5.75,1.15,face_stage(-5.75,1.15),2.70,1.48,1,"MARKET DESK",furn,mats)
    workstation("EMPLOYEE_RIGHT_REAR",5.75,1.15,face_stage(5.75,1.15),2.70,1.48,1,"FACT CHECK",furn,mats)
    workstation("EMPLOYEE_LEFT_FRONT",-5.75,-2.25,face_stage(-5.75,-2.25),2.70,1.48,1,"SOCIAL / SHILL DESK",furn,mats)
    # A director desk under siege: lamps, newsprint, coffee, old phone, folders.
    for i,x in enumerate((-2.40,2.40)):
        cylinder("DeskLamp_Base",(x,.94,1.56),.25,.10,mats["brass"],details)
        cylinder("DeskLamp_Stem",(x,.94,1.91),.045,.64,mats["brass"],details)
        rod("DeskLamp_Arm",[(x,.94,2.24),(x+.25,.94,2.43),(x+.55,.94,2.42)],.04,mats["brass"],details)
        cylinder("DeskLamp_Shade",(x+.55,.94,2.38),.22,.18,mats["wood_edge"],details)
        sphere("DeskLamp_Bulb",(x+.55,.94,2.27),(.10,.10,.07),mats["warm"],details)
    for i in range(9):
        x=-2.65+i*.68
        box("Newspaper_Stack",(x,.50+random.uniform(-.18,.25),1.55),(.72,.48,.035),mats["paper_light"],details,.012,random.uniform(-.4,.4))
    box("Director_Inbox",(.64,.78,1.58),(.74,.48,.13),mats["green"],details,.03)
    box("Director_Inbox_Papers",(.64,.74,1.67),(.60,.37,.035),mats["paper_light"],details,.01)
    cylinder("Coffee_Cup",(-.55,.50,1.72),.16,.28,mats["paper_light"],details)
    cylinder("Coffee_Surface",(-.55,.50,1.87),.13,.012,mats["wood"],details)
    box("Telephone_Base",(.98,.53,1.62),(.52,.42,.17),mats["metal"],details,.05)
    box("Telephone_Dial",(.98,.50,1.72),(.31,.25,.035),mats["brass"],details,.05)
    for i,(x,y,angle) in enumerate(((-1.62,.92,-.24),(.04,.78,.18),(1.83,.98,-.38),(-.12,.48,-.08))):
        box("Loose_Copy_"+str(i),(x,y,1.55),(.66,.46,.025),mats["paper"],details,.008,angle)
    box("Misfiled_Folder",(-2.05,1,1.57),(.86,.62,.045),mats["folder"],details,.02,.31)
    for i,(x,y) in enumerate(((-1.57,1.64),(.36,1.64),(1.57,1.64))):
        box("Monitor_Sticky_"+str(i),(x,y,2.72),(.36,.025,.24),mats["sticky"],details,.006,math.radians((i-1)*15))
    # Cabinets, archive boxes, waste bins, scattered copy and cables.
    for x in (-8.25,8.25):
        box("Filing_Cabinet",(x,.65,.58),(2.15,1.18,1.08),mats["wood"],furn,.07)
        for dx in (-.52,.52):
            box("Cabinet_Door",(x+dx,.035,.58),(.96,.035,.88),mats["wood_edge"],furn,.025)
            sphere("Cabinet_Knob",(x+dx,-.02,.58),(.05,.05,.05),mats["brass"],furn,12,8)
    for i,(x,y) in enumerate(((-8.15,2),(-8.72,2.58),(8.15,2),(8.72,2.58))):
        box("Archive_Box_"+str(i),(x,y,.35),(.90,.78,.68),mats["cardboard"],furn,.035,random.uniform(-.18,.18))
    for x in (-8.15,8.15):
        cylinder("Overflow_Bin",(x,-2.25,.42),.43,.78,mats["metal"],details)
    for i in range(18):
        x=random.uniform(-7.5,7.5); y=random.uniform(-6.5,3.4)
        if abs(x)<4 and -4.8<y<-.5: continue
        box("Abandoned_Floor_Proof",(x,y,.012),(random.uniform(.35,.68),random.uniform(.28,.48),.018),
            mats["paper"],details,.004,random.uniform(-1.1,1.1))
    rod("Escaped_Desk_Cable",[(2.95,1.50,.22),(3.25,1.45,.12),(3.75,1.18,.08),
        (4.10,.78,.06),(4.32,.35,.06),(4.55,.05,.06)],.025,mats["metal"],details)
    # Cat corner: litter, bowls, yarn, toys, sisal scratcher.
    box("Litter_Mat",(-7.62,-4.78,.025),(1.70,1.35,.05),mats["rubber"],cat,.06)
    box("Litter_Tray",(-7.62,-4.78,.20),(1.24,.94,.34),mats["green"],cat,.07)
    box("Litter_Bed",(-7.62,-4.78,.38),(1.05,.75,.05),mats["cardboard"],cat,.02)
    for i in range(85):
        x=-7.62+random.uniform(-.47,.47); y=-4.78+random.uniform(-.32,.32)
        sphere("Litter_Granule",(x,y,.43+random.uniform(0,.04)),(.023,.03,.017),
               mats["paper"],cat,8,6)
    box("Feeding_Mat",(7.02,-3.54,.035),(1.72,1.05,.07),mats["rubber"],cat,.08)
    for name,x,ceramic,contents in (("Food_Bowl",6.62,mats["ceramic"],mats["kibble"]),
                                     ("Water_Bowl",7.43,mats["ceramic_cream"],mats["water"])):
        cylinder(name,(x,-3.52,.20),.38,.28,ceramic,cat)
        cylinder(name+"_Contents",(x,-3.52,.35),.27,.018,contents,cat)
        if name=="Food_Bowl":
            for i in range(18):
                a=i*math.tau/18
                sphere("Cat_Kibble",(x+math.cos(a)*random.uniform(.06,.20),
                    -3.52+math.sin(a)*random.uniform(.06,.20),.39),
                    (.032,.025,.018),mats["kibble"],cat,8,6)
    def yarn(name,loc,r,core,thread,phase):
        sphere(name,loc,(r,r,r),core,cat,24,16)
        pts=[]
        for j in range(5):
            phi=phase+j*.58
            pts=[]
            for k in range(80):
                t=k/79
                lat=-math.pi/2+t*math.pi
                lon=phi+7*t
                pts.append((loc[0]+r*1.025*math.cos(lat)*math.cos(lon),
                            loc[1]+r*1.025*math.cos(lat)*math.sin(lon),
                            loc[2]+r*1.025*math.sin(lat)))
            for k in range(0,len(pts)-1,4):
                rod(name+"_Wool_Thread",pts[k:k+2],.006,thread,cat)
    yarn("Yarn_Ball_Coral",(-5.85,-4.62,.205),.205,mats["coral"],mats["coral_thread"],.18)
    yarn("Yarn_Ball_Teal",(5.70,-4.65,.17),.17,mats["teal"],mats["teal_thread"],.61)
    yarn("Yarn_Ball_Gold",(-5.35,-2.05,.18),.18,mats["gold"],mats["gold_thread"],1.02)
    for name,x,y in (("Mouse_Toy_Left",-4.4,-5.1),("Mouse_Toy_Right",6,-1.92)):
        sphere(name+"_Body",(x,y,.16),(.25,.13,.12),mats["plush"],cat)
        sphere(name+"_Head",(x+.20,y,.19),(.12,.105,.10),mats["plush"],cat)
        for dx in (-.07,.08):
            sphere(name+"_Ear",(x+.17+dx,y,.27),(.06,.035,.055),mats["pink"],cat,12,8)
        rod(name+"_Tail",[(x-.18,y,.15),(x-.34,y+.10,.16),(x-.45,y+.12,.18)],.018,mats["sisal"],cat)
    for name,x,y,ma in (("Jingle_Coral",-4.68,-4.12,mats["red"]),("Jingle_Lime",5.15,-3.18,mats["lime"])):
        sphere(name,(x,y,.12),(.12,.12,.12),ma,cat)
        cylinder(name+"_Bell",(x,y,.23),.045,.035,mats["brass"],cat)
    box("Cat_Scratcher_Base",(5.82,-5.48,.10),(1.22,.86,.20),mats["cardboard"],cat,.06,-.10)
    for i in range(9):
        box("Cat_Scratcher_Rib",(5.82,-5.48+i*.075-.30,.22),(1.14,.028,.04),mats["sisal"],cat,.008,-.10)
    rod("Feather_Wand",[(7.62,-2.35,.13),(7.1,-2.58,.13),(6.40,-2.92,.13)],.024,mats["wood"],cat)
    for i in range(10):
        a=(6.40+random.uniform(-.08,.08),-2.92+random.uniform(-.08,.08),.14+random.uniform(0,.18))
        b=(a[0]+random.uniform(-.3,.3),a[1]+random.uniform(-.22,.22),a[2]+random.uniform(.12,.30))
        rod("Wand_Feather",[a,b],.018,(mats["red"],mats["teal"],mats["gold"])[i%3],cat)
    # Stage is intentionally empty: characters are a later integration step.
    box("Character_Stage_Platform",(0,-2.65,.02),(7.6,4.0,.16),mats["deep"],env,.16)
    box("Stage_Front_Accent",(0,-4.66,.11),(7.15,.035,.045),mats["lime"],graphics,.01)
    for x in (-3.35,3.35):
        rod("Stage_Side_Inlay",[(x,-4.25,.115),(x,-1.10,.115)],.018,mats["brass"],graphics)
    for name,loc in (("CHARACTER_STAGE_CENTER",(0,-2.70,.12)),
                     ("CHARACTER_STAGE_LEFT",(-2.05,-2.45,.12)),
                     ("CHARACTER_STAGE_RIGHT",(2.05,-2.45,.12)),
                     ("CHARACTER_STAGE_REAR",(0,-.85,.12))):
        marker=bpy.data.objects.new(name,None)
        markers.objects.link(marker)
        marker.location=loc
    # Scene and export settings.
    world=bpy.data.worlds.new("WEIRD_Newsroom_World") if not bpy.data.worlds else bpy.data.worlds[0]
    scene.world=world
    world.use_nodes=True
    world.node_tree.nodes["Background"].inputs["Color"].default_value=(.055,.075,.068,1)
    world.node_tree.nodes["Background"].inputs["Strength"].default_value=.55
    # Keep a camera and lights in the editable Blender file; export excludes them.
    camera_data=bpy.data.cameras.new("WEIRD_Set_Camera")
    camera=bpy.data.objects.new("WEIRD_Set_Camera",camera_data)
    scene.collection.objects.link(camera)
    camera.location=(9.5,-21.5,10.2)
    target=Vector((0,.8,3.0))
    camera.rotation_euler=(target- camera.location).to_track_quat("-Z","Y").to_euler()
    camera_data.type="ORTHO"
    camera_data.ortho_scale=21.8
    scene.camera=camera
    for name,loc,target_loc,power,color,size in (
        ("Key",(-7.5,-9,12.5),(0,.6,2.6),1550,(1,.79,.58),7),
        ("Fill",(8,-5.5,7.5),(0,.2,2.6),850,(.60,.78,1),6),
        ("Rim",(0,5,10.5),(0,-1,1.8),1750,(.72,1,.76),5.5),
        ("Top",(0,-.2,12.8),(0,.6,0),850,(1,.91,.76),8)):
        data=bpy.data.lights.new("WEIRD_"+name,"AREA")
        data.energy=power
        data.color=color
        data.shape="DISK"
        data.size=size
        obj=bpy.data.objects.new("WEIRD_"+name,data)
        scene.collection.objects.link(obj)
        obj.location=loc
        obj.rotation_euler=(Vector(target_loc)-obj.location).to_track_quat("-Z","Y").to_euler()
    engine_ids = {item.identifier for item in scene.render.bl_rna.properties["engine"].enum_items}
    scene.render.engine = "BLENDER_EEVEE" if "BLENDER_EEVEE" in engine_ids else "CYCLES"
    scene.render.resolution_x=1440
    scene.render.resolution_y=900
    scene.render.resolution_percentage=100
    scene.render.image_settings.file_format="PNG"
    scene.view_settings.view_transform="AgX"
    scene.camera.data.lens=45
    # Export all actual geometry and PBR materials, omitting cameras/lights/empties.
    OUTPUT.parent.mkdir(parents=True,exist_ok=True)
    if not hasattr(bpy.ops.export_scene,"gltf"):
        try:
            bpy.ops.preferences.addon_enable(module="io_scene_gltf2")
        except Exception as exc:
            raise RuntimeError("Blender glTF 2.0 exporter is unavailable: "+str(exc))
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.export_scene.gltf(filepath=str(OUTPUT),export_format="GLB",
        export_apply=True,export_materials="EXPORT",export_cameras=False,export_lights=False,
        export_yup=True)
    print("EXPORTED:",OUTPUT)
    print("FOUR WORKSTATIONS / SIX MONITORS / CENTRAL STAGE EMPTY / NO CHARACTERS")

if __name__=="__main__":
    build()

"""Private Forge GLB -> single-piece millimetre STL/3MF. Blender 4.3+."""
import argparse, hashlib, json, math, struct, sys, zipfile
from pathlib import Path
import bpy, bmesh, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree

def fail(msg):
    raise ValueError(msg)

def mesh_object(name, vs, fs):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(vs,[],fs)
    mesh.update()
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    return obj

def tag_node(o,s):
    return s in o.name.lower()

def normalize_factory(parts, height, base):
    source=[o for o in parts if not tag_node(o,'mouth')]
    body=next((o for o in source if tag_node(o,'torso surface')),None)
    if not body: fail('Forge torso not found; supply a Character Forge Live GLB.')
    points=[o.matrix_world@v.co for o in source for v in o.data.vertices]
    bpts=[body.matrix_world@v.co for v in body.data.vertices]
    limits=[(min(q[i] for q in points),max(q[i] for q in points)) for i in range(3)]
    pz=limits[2][0]
    center=Vector(((min(q.x for q in bpts)+max(q.x for q in bpts))/2,
                   (min(q.y for q in bpts)+max(q.y for q in bpts))/2,pz))
    overlap=1.00
    scale=(height-base+overlap)/(limits[2][1]-pz)
    return lambda v:(v-center)*scale+Vector((0,0,base-overlap))

def clean_shell(vs,faces):
    # glTF splits vertices at UV/material seams; weld before closing actual edges.
    ob=mesh_object('solid piece',vs,faces)
    bm=bmesh.new();bm.from_mesh(ob.data)
    bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=.015)
    if any(e.is_boundary for e in bm.edges):
        bmesh.ops.holes_fill(bm,edges=[e for e in bm.edges if e.is_boundary],sides=0)
    if bm.faces:
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    bm.to_mesh(ob.data);bm.free();ob.data.update()
    return ob

def mouth_relief(o, xf):
    im=next((n.image for m in o.data.materials if m and m.node_tree for n in m.node_tree.nodes
             if n.type=='TEX_IMAGE' and n.image),None)
    uv=o.data.uv_layers.active
    if not im or not uv or im.channels!=4:
        fail('Mouth alpha/UV not found; cannot preserve the selected mouth.')
    px=np.empty(len(im.pixels),dtype=np.float32)
    im.pixels.foreach_get(px); iw,ih=im.size
    pixels=px.reshape((ih,iw,4))
    nx,ny=102,70
    alpha=np.empty((ny,nx)); lum=np.empty_like(alpha)
    for y in range(ny):
        for x in range(nx):
            color=pixels[int((y+.5)*ih/ny),int((x+.5)*iw/nx)]
            alpha[y,x]=color[3];lum[y,x]=float(np.mean(color[:3]))
    grid=alpha>.34
    # Fill ambiguous diagonal seams and broaden strokes by one sample (~0.25–0.40 mm).
    original=grid.copy()
    grid[1:,:]|=original[:-1,:];grid[:-1,:]|=original[1:,:]
    grid[:,1:]|=original[:,:-1];grid[:,:-1]|=original[:,1:]
    for y in range(ny-1):
        for x in range(nx-1):
            a,b,c,d=grid[y,x],grid[y,x+1],grid[y+1,x],grid[y+1,x+1]
            if (a and d and not b and not c) or (b and c and not a and not d):
                grid[y,x]=grid[y+1,x+1]=True
    if int(grid.sum())<8 or int(grid.sum())>nx*ny*.85:
        fail('Mouth image has no usable alpha silhouette.')
    o.data.calc_loop_triangles()
    uvverts,faces,xyz=[],[],[]
    for tri in o.data.loop_triangles:
        u=[uv.data[i].uv for i in tri.loops]
        if abs((u[1]-u[0]).cross(u[2]-u[0]))<1e-10: continue
        k=len(uvverts);uvverts += [Vector((q.x,q.y,0)) for q in u]
        faces.append((k,k+1,k+2))
        xyz.append([xf(o.matrix_world@o.data.vertices[i].co) for i in tri.vertices])
    if not faces: fail('Mouth is missing a usable UV mesh.')
    bvh=BVHTree.FromPolygons(uvverts,faces,all_triangles=True)
    from mathutils.geometry import barycentric_transform
    verts,polys,lookup=[],[],{}
    def point(x,y,outer):
        key=(x,y,outer)
        if key in lookup:return lookup[key]
        u=(x-.000001 if x==nx else x+.000001 if x==0 else x)/nx
        v=(y-.000001 if y==ny else y+.000001 if y==0 else y)/ny
        hit,_,i,_=bvh.ray_cast(Vector((u,v,1)),Vector((0,0,-1)),2)
        if i is None: fail('Mouth UV falls outside the decal mesh.')
        k=i*3
        p=barycentric_transform(hit,*uvverts[k:k+3],*xyz[i])
        normal=(xyz[i][1]-xyz[i][0]).cross(xyz[i][2]-xyz[i][0]).normalized()
        if normal.y>0:normal=-normal
        shade=float(lum[max(0,min(y,ny-1)),max(0,min(x,nx-1))])
        p+=normal*((.95+.42*shade) if outer else -1.02)
        lookup[key]=len(verts);verts.append(p);return lookup[key]
    for y,x in zip(*np.where(grid)):
        x=int(x);y=int(y)
        pts=[(x,y),(x+1,y),(x+1,y+1),(x,y+1)]
        out=[point(*p,True) for p in pts]; inside=[point(*p,False) for p in pts]
        polys.extend([out,inside[::-1]])
        for i,(dy,dx) in enumerate([(-1,0),(0,1),(1,0),(0,-1)]):
            yy,xx=y+dy,x+dx
            if yy<0 or yy>=ny or xx<0 or xx>=nx or not grid[yy,xx]:
                j=(i+1)%4;polys.append((out[j],out[i],inside[i],inside[j]))
    return clean_shell(verts,polys),int(grid.sum())

def cylinder(name,radius,distance,where):
    bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=radius,depth=distance,location=where)
    a=bpy.context.object;a.name=name;return a

def make_base(parts,xf,base):
    feet=[xf(o.matrix_world@v.co) for o in parts if tag_node(o,'paw') for v in o.data.vertices]
    floor=[p for p in feet if p.z<base+2.5]
    rx=max([27.5]+[abs(p.x)+6 for p in floor])
    ry=max([22.5]+[abs(p.y)+6 for p in floor])
    if max(rx,ry)>48: fail('Paw footprint is atypical; check export orientation.')
    a=cylinder('Flat print plinth',1,base,(0,-ry*.075,base/2))
    a.scale.x=rx;a.scale.y=ry
    return a

def weld(solids,voxel,adaptive):
    vs,fs=[],[]
    for o in solids:
        off=len(vs); vs.extend(o.matrix_world@v.co for v in o.data.vertices)
        fs.extend(tuple(off+i for i in f.vertices) for f in o.data.polygons)
    obj=mesh_object('HISSWIRE print master',vs,fs)
    for o in solids:bpy.data.objects.remove(o,do_unlink=True)
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active=obj;obj.select_set(True)
    obj.data.remesh_voxel_size=voxel
    obj.data.remesh_voxel_adaptivity=adaptive
    obj.data.use_remesh_preserve_volume=True
    if 'FINISHED' not in bpy.ops.object.voxel_remesh(): fail('Blender could not remesh this cat.')
    return obj

def groups(mesh):
    p=list(range(len(mesh.vertices)))
    def root(a):
        while p[a]!=a:p[a]=p[p[a]];a=p[a]
        return a
    for e in mesh.edges:
        a,b=e.vertices; a,b=root(a),root(b)
        if a!=b:p[b]=a
    cc={}
    for i in range(len(p)):cc.setdefault(root(i),[]).append(i)
    return sorted(cc.values(),key=len,reverse=True)

def discard_dust(obj, keep, drop_total):
    bm=bmesh.new();bm.from_mesh(obj.data);bm.verts.ensure_lookup_table()
    gone=[v for v in bm.verts if v.index not in keep]
    if gone:bmesh.ops.delete(bm,geom=gone,context='VERTS')
    bm.to_mesh(obj.data);bm.free()
    return drop_total+len(gone)

def join_islands(obj, voxel, max_gap, radius,adaptive):
    log=[];dust=0
    for attempt in range(3):
        cc=groups(obj.data)
        if not cc:fail('No print geometry after remesh.')
        if len(cc)==1:return obj,log,dust
        main=cc[0]
        pts=obj.data.vertices
        real=[];tiny=[]
        for island in cc[1:]:
            span=max(max(pts[i].co[a] for i in island)-min(pts[i].co[a] for i in island) for a in range(3))
            if span<.72 and len(island)<28:tiny.extend(island)
            else:real.append(island)
        if not real:
            return obj,log,discard_dust(obj,set(main),dust)
        if len(real)>42:fail('Too many detached ornamental pieces for unattended reconstruction.')
        kd=KDTree(len(main))
        for i in main:kd.insert(pts[i].co,i)
        kd.balance();new=[]
        for island in real:
            found=(None,None,math.inf)
            for i in island:
                q,_,d=kd.find(pts[i].co)
                if d<found[2]:found=(pts[i].co.copy(),q,d)
            a,b,d=found
            if d>max_gap:fail(f'Detached part gap {d:.2f} mm exceeds safe connector limit {max_gap:g} mm.')
            diff=b-a
            if diff.length<1e-5:continue
            add=cylinder('Reinforced junction',radius,d+3.0,(a+b)/2)
            add.rotation_euler=diff.to_track_quat('Z','Y').to_euler()
            new.append(add);log.append(round(d,3))
        if not new:fail('Detached element could not be connected.')
        bpy.context.view_layer.update()
        obj=weld([obj]+new,voxel,adaptive)
    if len(groups(obj.data))!=1:fail('The printed copy is still disconnected; no file was exported.')
    return obj,log,dust

def finalize(obj,voxel):
    bm=bmesh.new();bm.from_mesh(obj.data)
    zmin=min(v.co.z for v in bm.verts)
    cut=zmin+voxel*.87
    bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],dist=.0002,
                          plane_co=(0,0,cut),plane_no=(0,0,1),clear_inner=True)
    rim=[e for e in bm.edges if e.is_boundary and all(abs(v.co.z-cut)<.003 for v in e.verts)]
    if not rim:fail('Could not locate base plane.')
    bmesh.ops.holes_fill(bm,edges=rim,sides=0)
    for v in bm.verts:v.co.z=max(0.0,v.co.z-cut)
    bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=.004)
    bmesh.ops.dissolve_degenerate(bm,edges=bm.edges[:],dist=.0002)
    bmesh.ops.triangulate(bm,faces=bm.faces[:])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    bm.to_mesh(obj.data);bm.free();obj.data.update()
    return audit_geometry(obj)

def audit_geometry(obj):
    bm=bmesh.new();bm.from_mesh(obj.data)
    # A printable shell needs two consistently wound faces on every edge.
    boundary=sum(not e.is_manifold or not e.is_contiguous for e in bm.edges)
    degenerate=sum(f.calc_area()<1e-7 for f in bm.faces)
    volumes=bm.calc_volume(signed=True)
    base_area=sum(f.calc_area() for f in bm.faces if all(abs(v.co.z)<1e-6 for v in f.verts))
    bm.free()
    if boundary or degenerate or volumes<=0 or len(groups(obj.data))!=1 or base_area<500:
        fail(f'Geometry did not close: edges={boundary}, degenerate faces={degenerate}, volume={volumes:.2f}, base={base_area:.2f}.')
    return {'open_or_inconsistent_edges':boundary,'degenerate_faces':degenerate,'connected_components':1,'volume_mm3':round(volumes,2),'flat_contact_mm2':round(base_area,2)}

def compact(master, detail):
    previous=master.data.copy()
    initial=len(master.data.polygons)
    before=audit_geometry(master)
    size=tuple(master.dimensions)
    if initial<=detail:
        bpy.data.meshes.remove(previous);return before,initial,False
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active=master
    master.select_set(True)
    try:
        mod=master.modifiers.new('Slicer-friendly triangulation','DECIMATE')
        mod.ratio=detail/initial
        mod.use_collapse_triangulate=True
        if 'FINISHED' not in bpy.ops.object.modifier_apply(modifier=mod.name):fail('Decimation did not finish.')
        after=audit_geometry(master)
        if abs(after['volume_mm3']/before['volume_mm3']-1)>.017 or abs(after['flat_contact_mm2']/before['flat_contact_mm2']-1)>.035 or max(abs(x-y) for x,y in zip(size,master.dimensions))>.4:
            fail('Decimation changed the committed shape.')
    except ValueError as exc:
        print("Keeping dense print mesh:",exc,flush=True)
        old=master.data
        master.data=previous
        if old is not previous and old.users==0:bpy.data.meshes.remove(old)
        return before,initial,False
    bpy.data.meshes.remove(previous)
    return after,initial,True

def save_formats(obj,dest,name):
    mesh=obj.data
    coords=[tuple(v.co) for v in mesh.vertices]
    faces=[tuple(f.vertices) for f in mesh.polygons]
    out=dest/(name+'.stl')
    with out.open('wb') as f:
        f.write(b'HISSWIRE PRINT EDITION | coordinates in millimetres'.ljust(80,b' '))
        f.write(struct.pack('<I',len(faces)))
        for face,t in zip(mesh.polygons,faces):
            f.write(struct.pack('<12fH',*face.normal,*(a for i in t for a in coords[i]),0))
    verts=''.join(f'<vertex x="{x:.6f}" y="{y:.6f}" z="{z:.6f}"/>' for x,y,z in coords)
    tris=''.join(f'<triangle v1="{a}" v2="{b}" v3="{c}"/>' for a,b,c in faces)
    model='<?xml version="1.0" encoding="UTF-8"?><model unit="millimeter" xml:lang="en" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02"><resources><object id="1" type="model"><mesh><vertices>'+verts+'</vertices><triangles>'+tris+'</triangles></mesh></object></resources><build><item objectid="1"/></build></model>'
    types='<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>'
    rels='<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>'
    with zipfile.ZipFile(dest/(name+'.3mf'),'w',zipfile.ZIP_DEFLATED) as z:
        z.writestr('[Content_Types].xml',types);z.writestr('_rels/.rels',rels);z.writestr('3D/3dmodel.model',model)
    return len(coords),len(faces)

def build_model(a,adaptive):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.unit_settings.system='METRIC';bpy.context.scene.unit_settings.scale_length=.001
    bpy.ops.import_scene.gltf(filepath=str(a.input.resolve()))
    parts=[o for o in bpy.context.scene.objects if o.type=='MESH']
    if not parts or len(parts)>190:fail('Unexpected Forge scene contents.')
    mouths=[o for o in parts if tag_node(o,'original mouth')]
    if len(mouths)!=1:fail('Expected one named Forge mouth decal; no fallback substitution made.')
    xf=normalize_factory(parts,a.height_mm,4.0)
    solids=[clean_shell([xf(o.matrix_world@v.co) for v in o.data.vertices],
                        [tuple(f.vertices) for f in o.data.polygons]) for o in parts if o not in mouths]
    mouth,mask=mouth_relief(mouths[0],xf);solids.extend([mouth,make_base(parts,xf,4.0)])
    for o in list(bpy.context.scene.objects):
        if o not in solids:bpy.data.objects.remove(o,do_unlink=True)
    bpy.context.view_layer.update()
    master=weld(solids,a.voxel_mm,adaptive)
    master,bridges,dust=join_islands(master,a.voxel_mm,a.max_gap_mm,.95,adaptive)
    finalize(master,a.voxel_mm)
    report,original_triangles,optimized=compact(master,140_000)
    return master, report, original_triangles, optimized, mask, bridges, dust

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--input',required=True,type=Path)
    parser.add_argument('--output',required=True,type=Path)
    parser.add_argument('--name',required=True)
    parser.add_argument('--height-mm',type=float,default=85)
    parser.add_argument('--voxel-mm',type=float,default=.26)
    parser.add_argument('--max-gap-mm',type=float,default=11)
    parser.add_argument('--expected-sha256',help='Optional authorized GLB SHA-256 from the private receipt')
    parser.add_argument('--save-blend',action='store_true')
    a=parser.parse_args(sys.argv[sys.argv.index('--')+1:])
    if a.input.suffix.lower()!='.glb' or not a.name or not all(c.isascii() and (c.isalnum() or c in '-_') for c in a.name):
        fail('Expected a local GLB and a safe output name.')
    actual_hash=hashlib.sha256(a.input.read_bytes()).hexdigest()
    if a.expected_sha256 and a.expected_sha256.lower()!=actual_hash:
        fail('The source GLB does not match the authorized design hash.')
    if not 75<=a.height_mm<=125 or not .18<=a.voxel_mm<=.36 or not 1<=a.max_gap_mm<=16: fail('Height, voxel step or connector limit out of range.')
    try:
        master, report, original_triangles, optimized, mask, bridges, dust = build_model(a,.17)
        adaptive=.17
    except ValueError as exc:
        # Retry from the unmodified original. Adaptive simplification can open narrow seams.
        print("Adaptive mode rejected; trying dense remesh:",exc,flush=True)
        master, report, original_triangles, optimized, mask, bridges, dust = build_model(a,0.0)
        adaptive=0.0
    report.update({'design':a.name,'profile':'solid-monochrome-v1','remesh_triangles':original_triangles,'decimated':optimized,'units':'millimeter','source_sha256':actual_hash,'face_relief_cells':mask,'voxel_mm':a.voxel_mm,'voxel_adaptivity':adaptive,'bridge_gaps_mm':bridges,'discarded_subvoxel_vertices':dust,'size_mm':[round(max(v.co[i] for v in master.data.vertices)-min(v.co[i] for v in master.data.vertices),3) for i in range(3)],'printer_supports':'review in slicer; not certified support-free','layer_check':'pending external verification'})
    materials=master.data.materials;materials.clear()
    mat=bpy.data.materials.new('Matte HISSWIRE print');mat.diffuse_color=(.21,.29,.12,1);materials.append(mat)
    master.name='HISSWIRE / '+a.name+' / PRINT MASTER'
    a.output.mkdir(parents=True,exist_ok=True)
    print('Saving print edition',a.name,flush=True)
    report['vertices'],report['triangles']=save_formats(master,a.output,a.name)
    (a.output/(a.name+'.json')).write_text(json.dumps(report,indent=2)+'\n')
    if a.save_blend:bpy.ops.wm.save_as_mainfile(filepath=str((a.output/(a.name+'.blend')).resolve()))
    print(json.dumps(report,indent=2),flush=True)

if __name__=='__main__':main()

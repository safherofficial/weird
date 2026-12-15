"""Independent digital preflight for the pair of exports (requires NumPy).
Checks both formats describe one coherent sealed mesh and closes each 0.20 mm section.
Not a printer profile, support generator, or physical print test.
"""
from pathlib import Path
from collections import Counter
import argparse, json, zipfile, struct
from xml.etree import ElementTree as ET
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components

def require(test, msg):
    if not test: raise ValueError(msg)

def check(stem):
    ns='{http://schemas.microsoft.com/3dmanufacturing/core/2015/02}'
    with zipfile.ZipFile(stem.with_suffix('.3mf')) as z:
        require(z.testzip() is None,'Corrupt 3MF archive')
        root=ET.fromstring(z.read('3D/3dmodel.model'))
    require(root.attrib['unit']=='millimeter','Wrong units')
    items=root.findall(f'{ns}build/{ns}item')
    objs=root.findall(f'{ns}resources/{ns}object')
    require(len(items)==len(objs)==1 and items[0].attrib['objectid']==objs[0].attrib['id'],'Only one print body is expected')
    v=np.array([[float(e.attrib[k]) for k in ('x','y','z')] for e in objs[0].iter(ns+'vertex')])
    f=np.array([[int(e.attrib[k]) for k in ('v1','v2','v3')] for e in objs[0].iter(ns+'triangle')])
    require(np.all(np.isfinite(v)) and len(f)>3 and min(f.ravel())>=0 and max(f.ravel())<len(v),'Invalid vertices or faces')
    a=f[:,[0,1,1,2,2,0]].reshape(-1,2)
    und=np.sort(a,axis=1)
    _,counts=np.unique(und,axis=0,return_counts=True)
    require(np.all(counts==2),'Open or nonmanifold edges in 3MF')
    require(len(np.unique(a,axis=0))==len(a),'Inconsistent winding')
    e=np.unique(und,axis=0)
    graph=coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(v),len(v))).tocsr()
    require(connected_components(graph,directed=False,return_labels=False)==1,'Detached geometry')
    tri=v[f]
    twice_area=np.linalg.norm(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]),axis=1)
    require(np.min(twice_area)>1e-8,'Degenerate triangles')
    size=np.ptp(v,axis=0)
    require(abs(v[:,2].min())<1e-5 and 74<=size[2]<=125.01,'Bad orientation or scale')
    with stem.with_suffix('.stl').open('rb') as f1:
        f1.read(80)
        n=struct.unpack('<I',f1.read(4))[0]
        st=np.fromfile(f1,dtype=[('n','<f4',(3,)),('v','<f4',(3,3)),('attr','<u2')])
    require(n==len(st)==len(tri),'Mismatched STL face count')
    require(np.max(np.abs(st['v']-tri))<0.000012,'3MF and STL describe different meshes')
    z0=tri[:,:,2].min(axis=1);z1=tri[:,:,2].max(axis=1)
    layers=np.arange(.101271,float(size[2]),.20)
    segmax=0
    heights=set(np.round(v[:,2],6))
    for z in layers:
        # A plane passing exactly through a vertex has an ambiguous zero-length section.
        while round(float(z),6) in heights:
            z+=0.000007
        cuts=(z0<z)&(z1>z)
        t=tri[cuts]
        tf=f[cuts]
        require(len(t)>0,f'No intersection at layer {z:.2f}')
        end=[]
        for i,j in [(0,1),(1,2),(2,0)]:
            p,q=t[:,i],t[:,j]
            mask=(p[:,2]<z)!=(q[:,2]<z)
            end.append(np.sort(tf[mask][:,[i,j]],axis=1))
        edges=np.concatenate(end)
        require(len(edges)==2*len(t),f'Incorrect segment endpoints at {z:.2f}')
        # Count the original mesh edge IDs. Coordinate rounding can merge nearby independent contours.
        _,counts=np.unique(edges,axis=0,return_counts=True)
        require(np.all(counts==2),f'Open/branched contour at {z:.2f}')
        segmax=max(segmax,len(t))
    return {'size_mm':np.round(size,3).tolist(),'triangles':int(n),'components':1,'closed_layers_tested':len(layers),'layer_step_mm':.2,'largest_section_segments':segmax,'stl_and_3mf_match':True,'physical_print_performed':False}

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('stem',type=Path,nargs='+')
    for s in p.parse_args().stem:
        report=check(s);s.with_suffix('.print-check.json').write_text(json.dumps(report,indent=2)+'\n')
        print(s.name,json.dumps(report),flush=True)

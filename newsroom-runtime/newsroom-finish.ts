import * as THREE from 'three';
import brand from './brand.json';
import {addSignage} from './newsroom-signs';
import {portals} from './interactions';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

function mastheadMap(){
 const canvas=document.createElement('canvas');
 canvas.width=2048;
 canvas.height=288;
 const ctx=canvas.getContext('2d',{alpha:false})!;
 const enamel=ctx.createLinearGradient(0,0,0,canvas.height);
 enamel.addColorStop(0,'#27473b');
 enamel.addColorStop(.42,'#143329');
 enamel.addColorStop(1,'#0c211d');
 ctx.fillStyle=enamel;
 ctx.fillRect(0,0,canvas.width,canvas.height);

 const center=canvas.width/2;
 ctx.textAlign='center';
 // Size by cap height so the masthead stays centred with platform serif fallbacks.
 ctx.letterSpacing='12px';
 ctx.font='bold 216px Georgia, "Times New Roman", serif';
 const caps=ctx.measureText(brand.name);
 const baseline=98+(caps.actualBoundingBoxAscent-caps.actualBoundingBoxDescent)/2;
 const maxWidth=canvas.width-180;
 ctx.fillStyle='#061610';
 ctx.fillText(brand.name,center,baseline+6,maxWidth);
 const ivory=ctx.createLinearGradient(0,24,0,baseline);
 ivory.addColorStop(0,'#fffdf1');
 ivory.addColorStop(1,'#f3e5bf');
 ctx.fillStyle=ivory;
 ctx.fillText(brand.name,center,baseline,maxWidth);

 ctx.letterSpacing='1px';
 ctx.font='bold italic 74px Georgia, "Times New Roman", serif';
 ctx.fillStyle='#d9e8af';
 ctx.fillText(brand.subtitle,center,253,1120);
 const halfText=Math.min(560,ctx.measureText(brand.subtitle).width/2);
 const halfTitle=Math.min(maxWidth,caps.width)/2;
 ctx.fillStyle='#c69f62';
 for(const side of [-1,1]){
   ctx.fillRect(center+side*(halfText+42),229,side*(halfTitle-halfText-42),5);
   ctx.beginPath();
   ctx.arc(center+side*956,144,11,0,2*Math.PI);
   ctx.fill();
 }

 const map=new THREE.CanvasTexture(canvas);
 map.colorSpace=THREE.SRGBColorSpace;
 map.anisotropy=4;
 return map;
}

function stoneMap(){
 const c=document.createElement('canvas');c.width=c.height=256;
 const g=c.getContext('2d')!;
 g.fillStyle='#777b76';g.fillRect(0,0,256,256);
 let seed=81245;
 const r=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<9900;i++){
   const x=r()*256,y=r()*256,shade=r();
   g.fillStyle=shade>.58?'rgba(234,216,198,.16)':shade>.25?'rgba(0,8,7,.13)':'rgba(72,119,107,.13)';
   g.fillRect(x,y,.5+r()*1.8,.5+r()*1.8);
 }
 const fade=g.createLinearGradient(0,0,0,256);
 fade.addColorStop(0,'rgba(225,237,217,.055)');fade.addColorStop(1,'rgba(19,31,26,.055)');
 g.fillStyle=fade;g.fillRect(0,0,256,256);
 g.fillStyle='#404441';g.fillRect(0,0,256,1);g.fillRect(0,0,1,256);
 g.fillStyle='#8c8f85';g.fillRect(1,1,254,.66);g.fillRect(1,1,.66,254);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(13,17);t.anisotropy=4;return t;
}

export function fitNewsroomFinish(model:THREE.Object3D){
 const room=new THREE.Group();room.name='HISSWIRE | Architectural finishes';
 const texture=stoneMap();
 const floorMat=new THREE.MeshStandardMaterial({color:'#50514f',map:texture,bumpMap:texture,bumpScale:.017,metalness:.09,roughness:.64,envMapIntensity:.35});
 const bronze=new THREE.MeshStandardMaterial({color:'#b59361',roughness:.37,metalness:.56});
 const fume=new THREE.MeshStandardMaterial({color:'#24342d',roughness:.73,metalness:.14});
 const panel=new THREE.MeshStandardMaterial({color:'#202a25',roughness:.62,metalness:.25});
 const rib=new THREE.MeshStandardMaterial({color:'#36423b',roughness:.69,metalness:.26});
 const cloth=new THREE.MeshStandardMaterial({color:'#243c34',roughness:.89,metalness:.08});
 const dark=new THREE.MeshStandardMaterial({color:'#1e2926',roughness:.51,metalness:.30});
 const mint=new THREE.MeshBasicMaterial({color:'#7ad7aa',toneMapped:false});
 const amber=new THREE.MeshBasicMaterial({color:'#edbc85',toneMapped:false});
 const geometries=new Map<string,THREE.BufferGeometry>();
 const newMaterials=new Set<THREE.Material>([floorMat,bronze,fume,panel,rib,cloth,dark,mint,amber]);
 function mesh(geo:THREE.BufferGeometry,m:THREE.Material,x:number,y:number,z:number,parent:THREE.Object3D=room){
   const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.raycast=()=>{};parent.add(o);return o;
 }
 function box(w:number,h:number,d:number,m:THREE.Material,x:number,y:number,z:number,parent:THREE.Object3D=room,edge=0){
   const key=[w,h,d,edge].join('/');
   if(!geometries.has(key))geometries.set(key,edge?new RoundedBoxGeometry(w,h,d,2,Math.min(edge,w*.45,h*.45,d*.45)):new THREE.BoxGeometry(w,h,d));
   return mesh(geometries.get(key)!,m,x,y,z,parent);
 }
 // The GLB batches the original raised lettering with the other wall graphics.
 // Fit a single enamel face inside its brass surround, clear of the type at local z=.199.
 const plaque=model.getObjectByName(portals['breaking-trenches'].group);
 let masthead:THREE.CanvasTexture|undefined;
 if(plaque){
   masthead=mastheadMap();
   const face=new THREE.PlaneGeometry(7.84,1.10);
   const ink=new THREE.MeshBasicMaterial({map:masthead,toneMapped:false});
   geometries.set('masthead',face);
   newMaterials.add(ink);
   const sign=mesh(face,ink,plaque.position.x,plaque.position.y,plaque.position.z+.229);
   sign.name='HISSWIRE | Masthead';
   box(7.91,1.15,.079,bronze,sign.position.x,sign.position.y,sign.position.z-.047,room,.015);
 }
 // Extend the brass mounts to the new faces, including desks viewed from the side.
 function backing(face:THREE.Mesh<THREE.PlaneGeometry>,depth:number){
   const {width,height}=face.geometry.parameters;
   const mount=box(width+.026,height+.026,depth,bronze,0,0,0,room,.012);
   mount.position.copy(face.position);
   mount.quaternion.copy(face.quaternion);
   mount.translateZ(-depth/2-.006);
 }
 const removeSigns=addSignage(model,room,backing);
 // The original carpet and baked contact shadows remain above this finish.
 const floor=new THREE.PlaneGeometry(18.34,25.88);
 geometries.set('floor',floor);
 const stone=mesh(floor,floorMat,0,.002,7.99);
 stone.rotation.x=-Math.PI*.5;stone.receiveShadow=true;
 const grout=new THREE.MeshStandardMaterial({color:'#3b4842',metalness:.05,roughness:.81});
 newMaterials.add(grout);
 for(let x=-6;x<=6;x++)box(.013,.001,25.72,grout,x*1.41,.0032,8.0).receiveShadow=true;
 for(let z=0;z<17;z++)box(18.31,.001,.012,grout,0,.0036,z*1.51-4.1).receiveShadow=true;
 const joints=box(18.30,.009,.038,bronze,0,.008,-4.025);joints.receiveShadow=true;
 const fascia=new THREE.Group();fascia.position.set(0,0,-4.34);room.add(fascia);
 for(const x of [-5.98,0,5.98]){
  box(5.76,1.52,.092,panel,x,7.01,0,fascia,.04);
  box(5.64,1.39,.108,cloth,x,7.01,.026,fascia,.04);
  for(const z of [-1,1]){
    box(5.56,.027,.039,bronze,x,7.01+z*.67,.093,fascia,.007);
    box(.038,1.347,.045,bronze,x+z*2.78,7.01,.09,fascia,.009);
  }
  for(let j=0;j<20;j++)box(.026,1.09,.020,rib,x-2.52+j*.266,7.02,.087,fascia,.007);
  box(4.93,.028,.028,dark,x,6.41,.116,fascia);
 }
 for(const x of [-9.10,-3.0,3.0,9.10]){
   box(.103,1.65,.18,dark,x,7.08,.005,fascia,.025);
   box(.028,1.42,.045,bronze,x,7.08,.106,fascia,.007);
 }
 const wallZ=[-2.62,.24,3.10,5.96,8.82,11.68];
 for(const sign of [-1,1]){
 const wall=new THREE.Group();wall.position.x=sign*9.15;wall.rotation.y=-sign*Math.PI*.5;room.add(wall);
 for(const z of wallZ){
   const ix=-sign*z;
   box(2.70,2.58,.075,fume,ix,7.05,-.015,wall,.04);
   box(2.60,.022,.03,bronze,ix,8.30,.038,wall);
   box(2.58,.022,.03,bronze,ix,5.8,.038,wall);
   for(let j=0;j<7;j++)box(.022,2.28,.018,rib,ix-1.10+j*.366,7.05,.034,wall);
 }
 }
 // Rear rails only. No added geometry enters the cat, prop or link raycasts.
 for(const x of [-5.7,0,5.7]){
   box(3.34,.097,.21,dark,x,7.59,-.99,room,.035);
   box(2.82,.019,.027,amber,x,7.55,-.868,room,.007);
   for(const dx of [-1.52,1.52])box(.052,.073,.028,bronze,x+dx,7.59,-.864,room,.012);
 }
 for(const x of [-8.98,8.98]){
  box(.028,.024,12.25,dark,x,7.77,1.86,room,.008);
  box(.019,.017,10.64,mint,x+(x<0?.02:-.02),7.755,1.86,room,.006);
 }
 // These trims are immobile and non-interactive: batch them by material
 // and shadow policy, rather than issuing one draw call for every slat.
 room.updateMatrixWorld(true);
 const batches=new Map<THREE.Material,Map<boolean,THREE.Mesh[]>>();
 room.traverse(o=>{
   if(!(o instanceof THREE.Mesh)||Array.isArray(o.material))return;
   let byShadow=batches.get(o.material);
   if(!byShadow)batches.set(o.material,byShadow=new Map());
   const list=byShadow.get(o.receiveShadow)??[];
   list.push(o);byShadow.set(o.receiveShadow,list);
 });
 for(const [m,byShadow] of batches)for(const [shadow,list] of byShadow){
   if(list.length<2)continue;
   const pieces=list.map(o=>{
     const copy=o.geometry.clone().applyMatrix4(o.matrixWorld);
     if(!copy.index)return copy;
     const flat=copy.toNonIndexed();copy.dispose();return flat;
   });
   const joined=mergeGeometries(pieces);
   pieces.forEach(g=>g.dispose());
   if(!joined)continue;
   const output=mesh(joined,m,0,0,0);
   output.receiveShadow=shadow;
   list.forEach(o=>o.removeFromParent());
   geometries.set('batch-'+geometries.size,joined);
 }
 model.add(room);

 const clones=new Map<THREE.Material,THREE.Material>();
 const tune=(original:THREE.Material)=>{
   if(!(original instanceof THREE.MeshStandardMaterial))return original;
   if(!/^(MAT_Aged_Brass|MAT_Gunmetal|MAT_Monitor_Glass|Night \| (Satin brass|Graphite chassis|Graphite mount|Smoked walnut panels|Black walnut|Ink green weave))$/.test(original.name))return original;
   const hit=clones.get(original);if(hit)return hit;
   const m=original.clone();
   if(/brass/i.test(m.name)){m.color.lerp(new THREE.Color('#a78960'),.30);m.metalness=.64;m.roughness=.34;m.envMapIntensity=.56;}
   if(/graphite|gunmetal/i.test(m.name)){m.color.lerp(new THREE.Color('#343f3b'),.25);m.roughness=.42;m.envMapIntensity=.38;}
   if(/walnut/i.test(m.name)){m.color.lerp(new THREE.Color('#5b4435'),.14);m.roughness=.50;m.envMapIntensity=.26;}
   if(/weave/.test(m.name)){m.roughness=.93;m.color.lerp(new THREE.Color('#283d35'),.25);}
   if(/Monitor_Glass/.test(m.name)){m.roughness=.28;m.envMapIntensity=.20;}
   clones.set(original,m);return m;
 };
 model.traverse(o=>{
   if(!(o instanceof THREE.Mesh)||o.userData.catId||o.parent===room)return;
   for(let ancestor=o.parent;ancestor;ancestor=ancestor.parent)if(ancestor===room)return;
   o.material=Array.isArray(o.material)?o.material.map(tune):tune(o.material);
 });
 return ()=>{
  room.removeFromParent();texture.dispose();masthead?.dispose();removeSigns();
  for(const g of geometries.values())g.dispose();
  for(const m of newMaterials)m.dispose();
  for(const m of clones.values())m.dispose();
 };
}

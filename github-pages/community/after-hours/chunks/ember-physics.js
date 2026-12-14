// Units are local to each set. Burn time and fracture points are shared by both cameras.
import {B as Vector3,N as Mesh,V as Group,pa as CylinderGeometry,wa as Standard,J as Basic} from './chunk-YRQ7GFU4.js';
const clamp=x=>Math.min(1,Math.max(0,x));
const joints=[0,3.35,9.15,15.9,22.4,28.2,35.6,42.4,50.2,58];
export const life=joints.at(-1);
export function burnAt(seconds){
 const t=Math.min(life,Math.max(0,seconds));
 let index=0;
 while(index+1<joints.length && t>=joints[index+1])index++;
 const age=t-joints[index];
 const fraction=index===joints.length-1?0:age/(joints[index+1]-joints[index]);
 return {t,index,age,fraction,remaining:1-t/life};
}
const hash=k=>{const x=Math.sin(93.7*k+13.2)*43291.67;return x-Math.floor(x)};

// The tip frame always has +Y pointing out of the roll. Detached pieces are
// parented to the scene and never inherit subsequent turns of the cigar.
export function makeAsh(scene,element,film=false){
 const owned=[],keep=x=>(owned.push(x),x);
 const geo=keep(new CylinderGeometry(.91,1,1,18,8));
 const pos=geo.attributes.position;
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),z=pos.getZ(i),y=pos.getY(i),theta=Math.atan2(z,x);
   const r=.97+.056*Math.cos(theta*5+y*19)+.034*Math.cos(theta*9-y*28);
   pos.setXYZ(i,x*r,y+.045*Math.cos(theta*7)*(.5+y),z*r);
 }
 geo.computeVertexNormals();
 // Per-vertex carbon flecks follow the geometry, including the end cap.
 const colors=pos.clone();
 for(let i=0;i<pos.count;i++){
   const k=hash(i+811),tone=.14+.84*k*k;
   colors.setXYZ(i,tone*.88,tone*.94,tone);
 }
 geo.setAttribute("color",colors);
 const tones=[0xb9b8b8,0x898784,0x625e60].map(color=>keep(new Standard({color,vertexColors:true,roughness:1,flatShading:true})));
 const shadow=keep(new Basic({color:0x160e0a,transparent:true,opacity:.37,depthWrite:false}));
 const sleeve=new Group();
 for(let j=0;j<9;j++){
   const ring=new Mesh(geo,tones[[2,1,0,1,0,1,0,1,0][j]]);
   ring.position.y=(j+.5)/9;ring.scale.set(1-j*.012,.127,1-j*.012);
   ring.rotation.y=j*.86;sleeve.add(ring);
 }
 const deposits=new Group();scene.add(deposits);
 const active=[];
 let serial=0,previous=0;
 function drop(origin,r,span,age,still){
   const id=++serial;
   const start=origin.localToWorld(new Vector3(0,span*.52,0));
   const q=origin.getWorldQuaternion(origin.quaternion.clone());
   const target=film?{x:-.27,y:1.074,z:1.134,r:.225}:{x:.13,y:.286,z:.72,r:.78};
   const direction=Math.atan2(start.z-target.z,start.x-target.x)+(hash(id+41)-.5)*.88;
   const dist=Math.min(target.r*.71,Math.hypot(start.x-target.x,start.z-target.z)*.75);
   const group=new Group();deposits.add(group);
   if(deposits.children.length>14)deposits.remove(deposits.children[0]);
   for(let j=0;j<5;j++){
     const seed=id*10+j;
     const radius=r*(j===0?.70:.15+.21*hash(seed));
     const h=j===0?Math.max(.42*r,span*.66):radius*(.54+hash(seed+24));
     const mesh=new Mesh(geo,tones[j%3]);group.add(mesh);
     mesh.scale.set(radius,h,radius);
     const offset=(j?.73+hash(seed+61):.26)*r, a=hash(seed+103)*6.283;
     const dx=Math.cos(direction)*dist+Math.cos(a)*offset;
     const dz=Math.sin(direction)*dist+Math.sin(a)*offset;
     const limit=Math.min(1,(target.r-radius)/Math.max(.001,Math.hypot(dx,dz)));
     const x=target.x+dx*limit,z=target.z+dz*limit;
     const landing=new Vector3(x,target.y+h*.5,z);
     const shade=new Mesh(geo,shadow);shade.position.set(x,target.y+.001+hash(seed)*.0004,z);
     shade.scale.set(radius*1.18,.0005,radius*1.12);group.add(shade);
     const time=Math.sqrt(2*Math.max(.015,start.y-landing.y)/(film?5.8:6.7))*(1+.16*hash(seed));
     active.push({mesh,shade,start,q,landing,time,age:still?1.5:age,seed,radius});
   }
   element.dataset.ashDrops=String(serial);
 }
 function tick(dt){
   for(let i=active.length-1;i>=0;i--){
     const p=active[i];p.age+=dt;
     const t=clamp(p.age/p.time),after=clamp((p.age-p.time)/.19);
     const bounce=p.radius*.66*Math.sin(Math.PI*after)*(1-after);
     const mesh=p.mesh;
     mesh.position.lerpVectors(p.start,p.landing,t*.86+after*.14);
     mesh.position.y=p.start.y+(p.landing.y-p.start.y)*t*t+bounce;
     mesh.quaternion.copy(p.q);
     const turn=(t+.12*after)*(1.7+hash(p.seed+222)*3.2);
     mesh.rotateX(turn);mesh.rotateZ(turn*.73);
     // Crumble on contact, bringing the fractured base flat against the tray.
     if(t>.77){
       const flat=p.q.clone().setFromAxisAngle(up,hash(p.seed)*6.283);
       mesh.quaternion.slerp(flat,clamp((t-.77)/.23));
     }
     p.shade.visible=t>.82;
     if(after>=1)active.splice(i,1);
   }
   const motion=active.length?'falling':'still';
   if(element.dataset.ashMotion!==motion)element.dataset.ashMotion=motion;
   return active.length>0;
 }
 const up=new Vector3(0,1,0);
 function update(origin,r,clock,dt,still=false){
   const b=burnAt(clock);
   if(origin!==sleeve.parent)origin.add(sleeve);
   const span=r*(film?1.14:.96);
   const moving=tick(dt),before=previous;
   while(previous<b.index){
     previous++;
     drop(origin,r,span,b.t-joints[previous],still);
   }
   sleeve.visible=b.fraction>.012;
   sleeve.scale.set(r,span*b.fraction,r);
   element.dataset.ashLength=String(Math.round(b.fraction*100));
   return before===previous?moving:tick(0);
 }
 function reset(clear=true){
   previous=0;sleeve.visible=false;
   if(clear){active.length=0;deposits.clear();serial=0;}
   element.dataset.ashDrops=String(serial);
 }
 function dispose(){sleeve.removeFromParent();deposits.removeFromParent();owned.forEach(x=>x.dispose());active.length=0}
 return {update,reset,dispose};
}

// Each wisp remembers its emission point in world coordinates, even if the
// user rotates the roll or the actor breathes during its lifetime.
export function smokeTrail(sprites,mouth=false){
 const life=mouth?1.92:2.55, gap=life/sprites.length;
 const slots=sprites.map((o,i)=>({o,i,age:life,origin:new Vector3(),power:0}));
 let due=0,serial=0;
 return function step(dt,source,power,scale,still=false){
   due-=dt;
   if(power>0&&due<=0){
     const slot=slots[serial++%slots.length];slot.origin.copy(source);
     slot.age=0;slot.power=power;due=gap;
   }
   let alive=false;
   for(const p of slots){
     const {o,i}=p;
     if(still){p.age=(i+.45)*gap;p.power=power;p.origin.copy(source)}else p.age+=dt;
     const t=p.age/life;
     o.visible=t<1&&p.power>0;
     if(!o.visible)continue;
     alive=true;
     const bend=Math.sin(t*5.25+i*.72),size=scale*(.085+t*(mouth?.64:.52));
     o.position.copy(p.origin);
     o.position.y+=scale*(mouth?.37:.89)*t;
     o.position.x+=scale*t*((mouth?.57:-.32)+.17*bend);
     o.position.z+=scale*t*(mouth?.79:.11*Math.cos(t*7+i*.41));
     o.scale.set(size,size*(mouth?1.06:1.43),1);
     o.material.rotation=bend*.65;
     o.material.opacity=Math.min(.94,p.power*Math.sin(Math.PI*Math.pow(t,.69))*(1-.38*t));
   }
   return alive;
 };
}

 // Same fracture timeline for the accessible, non-WebGL stations.
export function flatAsh(layer){
 const ns="http://www.w3.org/2000/svg";
 const shape=(tag,attrs)=>{
   const node=layer.ownerDocument.createElementNS(ns,tag);
   for(const [name,value] of Object.entries(attrs))node.setAttribute(name,value);
   layer.append(node);return node;
 };
 const tip=shape('rect',{height:12,rx:1,fill:'#a79d90',stroke:'#453d36','stroke-width':.55});
 const chips=Array.from({length:9},(_,i)=>shape('path',{d:"M-5 0L-3 -3L1 -2L3 -3L5 0L2 2L-3 2Z",fill:i%2?'#887e74':'#bbb2a4',stroke:'#544b47','stroke-width':.65}));
 return (elapsed,x,y,still=false)=>{
   const b=burnAt(elapsed);
   tip.setAttribute('x',x+2);tip.setAttribute('y',y-6);tip.setAttribute('width',7*b.fraction);
   tip.setAttribute('visibility',b.fraction>.015?'visible':'hidden');
   chips.forEach((chip,i)=>{
     const visible=i<b.index;
     chip.setAttribute('visibility',visible?'visible':'hidden');
     if(!visible)return;
     const t=still?1:clamp((elapsed-joints[i+1])/.36);
     const endX=226-8*i+5*hash(i),endY=117+8*hash(i+33);
     chip.setAttribute('transform','translate('+((1-t)*(x+5)+t*endX)+' '+(y+(endY-y)*t*t)+') rotate('+t*(85+i*49)+')');
   });
   layer.dataset.ashDrops=String(b.index);
 };
}

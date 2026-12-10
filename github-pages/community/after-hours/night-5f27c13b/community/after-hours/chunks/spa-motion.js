import {a as GLTFLoader} from './chunk-4SYN6LW5.js';
import {a as RoundedBoxGeometry} from './chunk-ZREVBUII.js';
import './chunk-PG3KV7LE.js';
import {B as Vec,F as Mat4,Ga as Hemi,ga as Instances,H as Color,Ia as Point,J as Basic,Ja as Directional,N as Mesh,O as Box,Q as Camera,S as Plane,V as Group,W as Renderer,Y as Fog,Z as Scene,aa as SpriteMat,ba as Sprite,e as ACES,na as Texture,pa as Cylinder,ta as Sphere,u as SRGB,wa as Standard} from './chunk-YRQ7GFU4.js';

const css=`.spa-film{position:relative;overflow:hidden;isolation:isolate;aspect-ratio:1.75;min-height:255px;border:1px solid #94794d;border-radius:6px;background:#141616;color:#fff4d8}.spa-film canvas,.spa-film img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.spa-film canvas{opacity:0;pointer-events:none}.spa-film canvas[data-ready]{opacity:1}.spa-film::after{content:'';position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 48px #0b100f8c;background:linear-gradient(180deg,#12161193,transparent 23%,transparent 73%,#121611ae)}.spa-film__meta{position:absolute;z-index:2;inset:9px 12px auto;display:flex;align-items:center;justify-content:space-between;gap:12px;font:700 10px/1.2 ui-monospace,monospace;letter-spacing:.12em}.spa-film__caption{position:absolute;z-index:2;inset:auto 12px 10px;font:600 clamp(18px,4vw,27px)/1 Georgia,serif;text-shadow:0 1px 5px #000}.spa-film button{background:#152423;color:#ffefce;border:1px solid #ab946e;border-radius:3px;min-height:44px;padding:4px 10px}.spa-film button:focus-visible{outline:2px solid #ffe6b5;outline-offset:3px}@media(max-width:520px){.spa-film{aspect-ratio:1.25}}`;
const sat=x=>Math.min(1,Math.max(0,x)), smooth=(t,a,b)=>{const u=sat((t-a)/(b-a));return u*u*(3-2*u);}, lerp=(a,b,u)=>a+(b-a)*u;
export function mountSpaFilm(host,{onReady,onClose,deferStart=false,asset='./afterglow-wick.glb',poster='./spa-motion-still.webp'}={}){
 const doc=host.ownerDocument,win=doc.defaultView,box=doc.createElement('section');
 box.className='spa-film';box.setAttribute('aria-label','Wick unwinds in the H. Club spa');
 box.innerHTML='<style>'+css+'</style><img alt="Wick relaxing in the warm HISSWIRE spa"><div class="spa-film__meta"><span>H. / AFTER HOURS · PRIVATE SPA</span><button type="button">Back to spa</button></div><div class="spa-film__caption">Off the clock.</div>';
 const image=box.querySelector('img');image.src=new URL(poster,doc.baseURI).href;box.querySelector('button').onclick=()=>onClose?.();host.prepend(box);
 const reduce=win.matchMedia('(prefers-reduced-motion: reduce)').matches,coarse=win.matchMedia('(pointer:coarse)').matches;
 let dead=false,shown=false,ready=false,playing=!deferStart,raf=0,previous=null,elapsed=0,ro,renderer,model,timer;
 const request=new AbortController(),owned=new Set(), own=o=>(owned.add(o),o);
 function reveal(mode){if(dead||shown)return;shown=true;win.clearTimeout(timer);box.dataset.ready=mode;onReady?.({mode});}
 function still(){ready=false;win.cancelAnimationFrame(raf);raf=0;box.dataset.shot='still';renderer?.domElement.removeAttribute('data-ready');image.hidden=false;if(dead||shown)return;if(image.complete){reveal('poster');return;}image.addEventListener('load',()=>reveal('poster'),{once:true});image.addEventListener('error',()=>reveal('poster'),{once:true});timer=win.setTimeout(()=>reveal('poster'),750);}
 function freeModel(m){const set=new Set(),drop=x=>{if(x&&!set.has(x)){set.add(x);x.dispose?.();}};m?.traverse(o=>{drop(o.geometry);for(const mat of [].concat(o.material||[])){for(const a of Object.values(mat))if(a?.isTexture)drop(a);drop(mat);}});}
 function cleanup(){if(dead)return;dead=true;request.abort();win.clearTimeout(timer);win.cancelAnimationFrame(raf);doc.removeEventListener('visibilitychange',visible);ro?.disconnect();freeModel(model);for(const a of owned)a.dispose?.();renderer?.dispose();renderer?.forceContextLoss?.();box.remove();}
 cleanup.start=()=>{playing=true;schedule();};
 function schedule(){if(!dead&&ready&&playing&&!reduce&&!doc.hidden&&!raf&&elapsed<12)raf=win.requestAnimationFrame(frame);}
 function visible(){if(doc.hidden){win.cancelAnimationFrame(raf);raf=0;previous=null;}else schedule();}
 try{renderer=new Renderer({antialias:!coarse,powerPreference:'default'});}catch{still();return cleanup;}
 const stage=renderer.domElement;stage.setAttribute('aria-hidden','true');box.insertBefore(stage,box.querySelector('.spa-film__meta'));stage.addEventListener('webglcontextlost',event=>{event.preventDefault();request.abort();still();},{once:true});
 renderer.outputColorSpace=SRGB;renderer.toneMapping=ACES;renderer.toneMappingExposure=1.18;
 const scene=new Scene();scene.background=new Color(0x121b1b);scene.fog=new Fog(0x121b1b,8.5,23);
 const camera=new Camera(37,1,.04,24),rounded=own(new RoundedBoxGeometry(1,1,1,3,.087)),cub=own(new Box()),ball=own(new Sphere(1,14,9)),pipe=own(new Cylinder(1,1,1,28));
 const material=(color,roughness=.65,metalness=0,extra={})=>own(new Standard({color,roughness,metalness,...extra}));
 const apply=(geometry,mat,x,y,z,w,h,d,parent=scene)=>{const m=new Mesh(geometry,mat);m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;};
 const block=(m,x,y,z,w,h,d,p)=>apply(cub,m,x,y,z,w,h,d,p), round=(m,x,y,z,w,h,d,p)=>apply(rounded,m,x,y,z,w,h,d,p);
 const sphere=(m,x,y,z,w,h,d,p)=>apply(ball,m,x,y,z,w,h,d,p), cyl=(m,x,y,z,w,h,d=w,p)=>apply(pipe,m,x,y,z,w,h,d,p);
 const oak=material(0x4c3021),wall=material(0x203330),ink=material(0x171f20),rim=material(0xcc9d62,.40,.35),rim2=material(0x9c6a43,.39,.45),dark=material(0x302320),steps=material(0x685646,.46),milk=material(0xadcfc2,.77),cream=material(0xc5cdb0,.80),rose=material(0x443329);
 block(ink,0,-.17,0,20,.34,20);
 block(wall,0,2.7,-3.45,15,5.4,.2); block(oak,0,.24,-3.31,15,.39,.19);
 for(let i=-12;i<=12;i++)block(i%2?dark:oak,i*.47,2.65,-3.29,.063,5.2,.12);
 for(const x of [-3.6,3.55]){
  round(rim2,x,2.18,-3.175,1.56,2.48,.06);
  round(wall,x,2.18,-3.13,1.49,2.40,.06);
  round(rim2,x,2.18,-3.08,.045,2.26,.023);
  round(rim2,x,2.18,-3.056,1.41,.03,.021);
 }
 for(const x of [-2.45,2.52]){
  cyl(rim,x,2.52,-3.02,.12,.19,.12);
  const lit=material(0xf4cf93,.49,0,{emissive:0xd98632,emissiveIntensity:1.05});
  cyl(lit,x,2.71,-3.005,.087,.24);
  const amber=new Point(0xffbb75,17,7,2);amber.position.set(x,2.60,-2.80);scene.add(amber);
 }
 const blue=new Point(0x7bcdd0,8,7,2);blue.position.set(1.7,1.8,1.3);scene.add(blue);
 scene.add(new Hemi(0xc4e4dc,0x443326,1.45));const key=new Directional(0xffcf9a,2.15);key.position.set(-4,6,3);scene.add(key);
 const backLight=new Directional(0x90d4d7,1.35);backLight.position.set(1,5,-4);scene.add(backLight);
 // Hollow model: vanity panels/basin walls have no faces across the water.
 const waterY=1.02,edgeY=1.14,halfX=2.37,halfZ=1.74,innerX=2.21,innerZ=1.59;
 for(const x of [-halfX,halfX]){
  round(dark,x,.61,0,.28,1.11,3.73);round(steps,x,.88,0,.27,.39,3.7);
  round(rim,x,edgeY,0,.34,.16,3.88);round(rim2,x,edgeY-.16,0,.29,.047,3.73);
  for(let i=-7;i<=7;i++)round(oak,x+Math.sign(x)*.15,.42,i*.245,.021,.78,.062);
 }
 for(const z of [-halfZ,halfZ]){
  round(dark,0,.61,z,4.76,1.11,.28);round(steps,0,.88,z,4.76,.39,.27);
  round(rim,0,edgeY,z,4.75,.16,.34);round(rim2,0,edgeY-.16,z,4.75,.047,.29);
  for(let i=-9;i<=9;i++)round(oak,i*.248,.42,z+Math.sign(z)*.15,.069,.78,.024);
 }
 for(let i=0;i<3;i++)round(steps,-.42,.25+i*.12,2.65-i*.28,1.57,.14,.42);
 round(rose,-.44,.50,2.24,1.42,.16,.43);round(rim2,-.44,.57,2.33,1.41,.018,.12);
 const grid=own(new Plane(innerX*2,innerZ*2,coarse?22:34,coarse?18:26));grid.rotateX(-Math.PI/2);
 const waves=grid.attributes.position;
 const water=material(0x276066,.24,.28,{emissive:0x155157,emissiveIntensity:.24});
 apply(grid,water,0,waterY,0,1,1,1);
 function painted(fn){const c=doc.createElement('canvas');c.width=c.height=128;fn(c.getContext('2d'));const t=own(new Texture(c));t.colorSpace=SRGB;return t;}
 const steamTex=painted(c=>{for(const [x,y,r,a] of [[43,81,35,.23],[74,68,31,.18],[51,51,27,.15],[81,38,19,.14]]){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(234,242,223,'+a+')');g.addColorStop(1,'rgba(234,242,223,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}});
 const foamSet=[milk,cream,material(0xc3e6dc,.32),material(0x87b8ae,.25)];
 const foam=[],foamCount=coarse?56:84,foamTransform=new Mat4();
 const foamBatches=foamSet.map((m,i)=>{
  const batch=own(new Instances(ball,m,Math.floor((foamCount+3-i)/4)));batch.frustumCulled=false;
  scene.add(batch);return batch;
 });
 let seed=80703;const rnd=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
 for(let i=0;i<foamCount;i++){
  const group=i%4;const a=rnd()*Math.PI*2,r=.20+rnd()*.7;
  const x=[-1.42,1.49,.20,.71][group]+Math.cos(a)*r,z=[.76,-.88,-.53,.81][group]+Math.sin(a)*r*.75;
  const size=.017+rnd()*.052;foam.push({batch:foamBatches[i%4],index:Math.floor(i/4),x,z,size,phase:rnd()*6.2});
 }
 const steam=Array.from({length:coarse?5:9},(_,i)=>{const m=own(new SpriteMat({map:steamTex,transparent:true,opacity:.2,depthWrite:false})),o=new Sprite(m);o.renderOrder=2;scene.add(o);return {o,i};});
 const wick=new Group();scene.add(wick);wick.scale.setScalar(.85);
 const robeMat=material(0x742f42,.94),thread=material(0xccbb8a,.82),inside=material(0x4d2732,.94);
 const fabric=own(new Plane(1,1,coarse?15:23,coarse?14:22));fabric.rotateX(-Math.PI/2);
 robeMat.side=thread.side=inside.side=2;
 const robe=new Group();scene.add(robe);
 apply(fabric,robeMat,0,0,0,1,1,1,robe);const cloth=fabric.attributes.position;
 const hem=Array.from({length:20},(_,i)=>round(thread,0,0,0,.027,.014,.028,robe));
 const belt=round(inside,0,.077,.14,.95,.020,.10,robe);
 const sleeves=[];
 for(const sign of [-1,1]){
  const sleeve=round(robeMat,sign*.59,.043,-.19,.25,.040,.36,robe);
  const cuff=round(thread,sign*.68,.059,-.06,.14,.023,.051,robe);
  sleeve.rotation.y=cuff.rotation.y=sign*.53;sleeves.push([sign,sleeve,cuff]);
 }
 // Guest tray and props, all inside the same spectacle.
 round(dark,1.56,1.29,-1.46,.65,.09,.46);round(rim2,1.56,1.34,-1.46,.63,.045,.43);
 round(dark,-.69,1.29,-1.48,.65,.09,.34);round(rim2,-.69,1.34,-1.48,.63,.045,.32);
 const drink=new Group(),cigar=new Group();scene.add(drink,cigar);
 const coupe=material(0xadd7cc,.19,.28,{transparent:true,opacity:.52,depthWrite:false});
 const sour=material(0xcb821d,.18,.12,{emissive:0x723205,emissiveIntensity:.16});
 cyl(coupe,0,.012,0,.125,.024,.125,drink);cyl(coupe,0,.125,0,.021,.23,.021,drink);
 apply(own(new Cylinder(.195,.08,.15,28,1,true)),coupe,0,.277,0,1,1,1,drink);
 apply(own(new Cylinder(.164,.092,.10,28)),sour,0,.262,0,1,1,1,drink);
 const peel=material(0xffbd4b,.60);sphere(peel,.153,.338,.013,.067,.017,.025,drink).rotation.z=.34;
 const tobacco=material(0x87533b,.82),ash=material(0x6b5750,.94),ember=material(0xed7539,.75,{emissive:0xe05020,emissiveIntensity:.86});
 const roll=cyl(tobacco,0,.225,0,.041,.45,.041,cigar);
 cyl(rim2,0,.12,0,.044,.049,.044,cigar);
 const cigarAsh=cyl(ash,0,.439,0,.039,.037,.039,cigar);
 const emberTip=sphere(ember,0,.462,0,.035,.01,.035,cigar);
 const propSmoke=Array.from({length:4},()=>{const m=own(new SpriteMat({map:steamTex,transparent:true,opacity:0,depthWrite:false})),o=new Sprite(m);o.renderOrder=2;scene.add(o);return o;});
 const armMat=material(0xc27d41,.83),pawMat=material(0xe4b777,.82);
 const upperMat=material(0xcf8d50,.79);
 const armUp=new Vec(0,1,0),linkDir=new Vec(),actorPoint=new Vec();
 const limbs=[];
 for(let i=0;i<2;i++){
  const wrist=new Group();scene.add(wrist);
  sphere(pawMat,0,-.013,.003,.100,.078,.099,wrist);
  for(let toe=0;toe<3;toe++)sphere(pawMat,(toe-1)*.046,.026,.052,.034,.039,.037,wrist);
  const upper=sphere(upperMat,0,0,0,.104,1,.113),fore=sphere(armMat,0,0,0,.084,1,.091);
  const elbowPad=sphere(upperMat,0,0,0,.092,.102,.098);
  limbs.push({wrist,upper,fore,elbowPad,shoulder:new Vec(),elbow:new Vec(),palm:new Vec(),under:new Vec(),held:new Vec()});
 }
 const eye=new Vec(),target=new Vec(),v=new Vec(),bite=new Vec();
 const baseDrink=new Vec(1.56,1.365,-1.46),baseCigar=new Vec(-.49,1.408,-1.48);
 const heldDrink=new Vec(),heldCigar=new Vec();
 const pace=(t,a,b)=>{const u=sat((t-a)/(b-a));return u*u*u*(10+u*(-15+6*u));};
 function shapeLink(mesh,from,to,width,depth){
  linkDir.subVectors(to,from);
  const length=Math.max(.001,linkDir.length());
  mesh.position.copy(from).lerp(to,.5);
  mesh.scale.set(width,length*.58+.035,depth);
  mesh.quaternion.setFromUnitVectors(armUp,linkDir.multiplyScalar(1/length));
 }
 let clothSettled=false;
 // In the room model Wick's face is on -Z; starting on +Z shows the fur-covered back.
 function paint(t){
  const toss=pace(t,.72,1.91),settle=pace(t,1.77,2.38);
  const rise=pace(t,1.86,2.44),enter=pace(t,2.19,3.18),dip=pace(t,2.98,3.86);
  const swim=pace(t,3.66,6.43),turn=pace(t,3.87,6.23),orbit=pace(t,3.48,6.57),rest=pace(t,8.35,10.45);
  box.dataset.shot=t<1.95?'robe':t<4.37?'descent':t<8.85?'bar':'lounge';
  const launch=pace(t,1.24,1.86)*(1-rise),weight=rise*(1-dip);
  const stroke=Math.sin((t-3.78)*5.05)*Math.sin(Math.PI*swim)*.030;
  wick.position.set(-.48+.38*enter+.42*swim+.038*stroke,.60-.072*launch+.68*rise-.99*dip+.31*swim+stroke+Math.sin(t*2.35)*.012*rest,2.45-1.42*enter-1.97*swim);
  wick.scale.set(.85+.035*launch-.020*weight,.85-.052*launch+.035*weight,.85+.028*launch-.022*weight);
  wick.rotation.set(-.09*weight-.075*Math.sin(Math.PI*dip)+.044*rest,.04+(Math.PI-.09)*turn, -.096*Math.sin(Math.PI*turn)-.035*rest+stroke*.28+.058*Math.sin(Math.PI*toss));
  wick.updateMatrixWorld(true);
  const startRobe=1-toss;
  robe.position.set(lerp(wick.position.x,-1.77,toss),wick.position.y+lerp(.75,-.53,toss)+Math.sin(Math.PI*toss)*1.14,lerp(wick.position.z+.63,2.48,toss));
  robe.rotation.set(lerp(1.38,0,toss)+Math.sin(Math.PI*toss)*.67,Math.sin(Math.PI*toss)*.52,Math.sin(Math.PI*toss)*1.64);
  robe.position.y=lerp(robe.position.y,.595,settle);
  if(!clothSettled||settle<1){
  for(let i=0;i<cloth.count;i++){
   const j=i%((coarse?15:23)+1),row=Math.floor(i/((coarse?15:23)+1)),u=j/(coarse?15:23)-.5,w=row/(coarse?14:22)-.5;
   cloth.setXYZ(i,u*(lerp(1.03,1.04,toss)+w*.25),Math.cos(u*11)*(.04+.09*Math.sin(Math.PI*toss))+(1-settle)*Math.sin(w*5+t*4)*.042-.22*u*u*startRobe,-w*.96);
  }
  cloth.needsUpdate=true;fabric.computeVertexNormals();
  for(let i=0;i<hem.length;i++){const u=i/(hem.length-1)-.5;hem[i].position.set(u*1.14,Math.cos(u*11)*(.04+.09*Math.sin(Math.PI*toss))+(1-settle)*Math.sin(2.5+t*4)*.042+.012,-.48);}
  belt.scale.x=.95-.06*Math.sin(t*6)*startRobe;for(const [sign,sleeve,cuff] of sleeves){sleeve.rotation.z=cuff.rotation.z=sign*(.09+.20*Math.sin(Math.PI*toss));sleeve.position.y=.052+.06*Math.sin(t*4+sign)*Math.sin(Math.PI*toss);cuff.position.y=sleeve.position.y+.011;}
  clothSettled=settle===1;
  }
  for(let i=0;i<waves.count;i++){const x=waves.getX(i),z=waves.getZ(i),d=Math.hypot(x-wick.position.x,z-wick.position.z);waves.setY(i,Math.sin(x*5.1+z*2+t*2.65)*.019+Math.sin(z*7.2-x*1.4-t*3.4)*.017+Math.sin(d*13-t*5)*Math.exp(-d*.8)*.046*Math.sin(Math.PI*dip));}
  waves.needsUpdate=true;grid.computeVertexNormals();
  for(const f of foam){
   const x=f.x+.063*Math.sin(t*.85+f.phase),z=f.z+.044*Math.cos(t+f.phase);
   const y=waterY+f.size*.55+.022*Math.sin(t*2.7+f.phase)+Math.sin(Math.PI*dip)*.019*Math.sin(t*7+f.phase);
   foamTransform.makeScale(f.size,f.size*.8,f.size).setPosition(x,y,z);
   f.batch.setMatrixAt(f.index,foamTransform);
  }
  for(const batch of foamBatches)batch.instanceMatrix.needsUpdate=true;
  for(const {o,i} of steam){const p=(t*.21+i*.201)%1,size=.29+p*.74;o.position.set(-1.88+(i%6)*.71+p*.19,waterY+.06+p*.64,.21+Math.sin(i*1.8)*1.1);o.scale.set(size,size*.76,1);o.material.opacity=Math.sin(p*Math.PI)*.45;}
  const reachDrink=pace(t,6.08,6.97),carryDrink=pace(t,6.97,7.88);
  const reachCigar=pace(t,7.27,8.07),carryCigar=pace(t,8.07,8.96);
  const breath=Math.sin(t*2.35)*.012*rest;
  heldDrink.set(wick.position.x+.51,1.33+breath,-.44);
  wick.localToWorld(bite.set(.106,.908,-.673));heldCigar.copy(bite);
  drink.position.copy(baseDrink).lerp(heldDrink,carryDrink);drink.rotation.z=-.10*carryDrink;
  cigar.position.copy(baseCigar).lerp(heldCigar,carryCigar);
  cigar.rotation.set(.08+.27*carryCigar,.12-.23*carryCigar,1.48-.38*carryCigar);
  const lit=pace(t,8.41,8.83);
  emberTip.visible=cigarAsh.visible=lit>.001;ember.emissiveIntensity=.9*lit;
  for(let i=0;i<2;i++){
   const L=limbs[i],right=i===0,sign=right?1:-1,reach=right?reachDrink:reachCigar;
   const prop=right?drink:cigar;
   wick.localToWorld(L.shoulder.set(-sign*.51,.43+.15*reach,-.20));
   L.under.copy(L.shoulder).add(actorPoint.set(sign*.08,-.32,.08));
   L.held.copy(prop.position).add(actorPoint.set(-sign*.032,right?.115:-.079,right?.045:.066));
   L.palm.copy(L.under).lerp(L.held,reach);L.palm.y+=Math.sin(Math.PI*reach)*.10;
   // Keep the arm rooted in the shoulder even while the paw reaches for the shelf.
   L.elbow.copy(L.shoulder).lerp(L.palm,.49);L.elbow.x+=sign*.10;L.elbow.y-=.14-.09*rest;L.elbow.z-=.028;
   L.wrist.position.copy(L.palm);L.wrist.rotation.set(.12,sign*.15,-sign*.38);
   L.elbowPad.position.copy(L.elbow);
   shapeLink(L.upper,L.shoulder,L.elbow,.094,.104);
   shapeLink(L.fore,L.elbow,L.palm,.078,.087);
   const inShot=reach>.001&&L.palm.y>waterY-.10;
   L.upper.visible=L.fore.visible=L.elbowPad.visible=L.wrist.visible=inShot;
  }
  cigar.updateMatrixWorld(true);cigar.localToWorld(v.set(0,.465,0));
  propSmoke.forEach((o,i)=>{const p=(t*.27+i*.24)%1;o.position.copy(v);o.position.y+=p*.36;o.position.x-=p*.18;o.position.z-=p*.076;const size=.052+.21*p;o.scale.set(size,size,1);o.material.opacity=lit*.58*Math.sin(Math.PI*p);});
  // Orbit up and around the far end, keeping the prop shelf and new waterline readable.
  const motion=pace(t,.02,2.62),rearX=lerp(-2.85,-2.16,motion),rearY=lerp(3.34,3.18,motion),rearZ=lerp(4.15,4.43,motion);
  const yaw=lerp(-.49,.42,orbit),dist=lerp(Math.hypot(rearX,rearZ),4.54,orbit)*(camera.aspect<1.4?1.11:1);
  eye.set(Math.sin(yaw)*dist,lerp(rearY,2.28,orbit)+Math.sin(Math.PI*orbit)*.30,Math.cos(yaw)*dist);
  target.set(lerp(-.16,.13,orbit),lerp(1.41,1.43,orbit),lerp(.37,-.70,orbit));
  camera.position.copy(eye);camera.fov=lerp(34,31,orbit);camera.updateProjectionMatrix();camera.lookAt(target);
  renderer.render(scene,camera);stage.dataset.ready='';image.hidden=true;
  reveal('3d');
 }
 function frame(now){raf=0;if(!ready||dead||doc.hidden||!box.isConnected){previous=null;return;}if(previous===null)previous=now;const dt=(now-previous)/1000;if(dt>= (coarse?.031:.015)){elapsed=Math.min(12,elapsed+Math.min(.235,dt));previous=now;paint(elapsed);}schedule();}
 function size(){if(dead)return;const w=Math.max(box.clientWidth,1),h=Math.max(box.clientHeight,1);camera.aspect=w/h;renderer.setPixelRatio(Math.min(coarse?1.08:1.42,win.devicePixelRatio||1));renderer.setSize(w,h,false);if(ready)paint(reduce?12:elapsed);}
 ro=new win.ResizeObserver(size);ro.observe(box);size();doc.addEventListener('visibilitychange',visible);
 const url=new URL(asset,doc.baseURI);
 timer=win.setTimeout(()=>{request.abort();still();},5200);
 fetch(url,{signal:request.signal}).then(r=>{if(!r.ok)throw Error('Spa actor unavailable');return r.arrayBuffer();}).then(bytes=>new GLTFLoader().parseAsync(bytes,new URL('.',url).href)).then(gltf=>{
  if(dead||request.signal.aborted){freeModel(gltf.scene);return;}
  model=gltf.scene;wick.add(model);ready=true;paint(reduce?12:0);schedule();
 }).catch(()=>{if(!dead)still();});
 return cleanup;
}

import {makeAsh,smokeTrail,life} from './ember-physics.js';
import {a as GLTFLoader} from './chunk-4SYN6LW5.js';
import {a as RoundedBoxGeometry} from './chunk-ZREVBUII.js';
import './chunk-PG3KV7LE.js';
import {e as ACESFilmicToneMapping,Ga as HemisphereLight,H as Color,Ia as PointLight,J as MeshBasicMaterial,Ja as DirectionalLight,N as Mesh,O as BoxGeometry,Q as PerspectiveCamera,V as Group,S as PlaneGeometry,W as WebGLRenderer,Y as Fog,Z as Scene,aa as SpriteMaterial,ba as Sprite,w as MathUtils,na as CanvasTexture,pa as CylinderGeometry,ta as SphereGeometry,u as SRGBColorSpace,B as Vector3,wa as MeshStandardMaterial} from './chunk-YRQ7GFU4.js';
const T={ACESFilmicToneMapping,HemisphereLight,Color,PointLight,MeshBasicMaterial,DirectionalLight,Mesh,BoxGeometry,PerspectiveCamera,Group,PlaneGeometry,WebGLRenderer,Fog,Scene,SpriteMaterial,Sprite,MathUtils,CanvasTexture,CylinderGeometry,SphereGeometry,SRGBColorSpace,Vector3,MeshStandardMaterial};
const css=`.afterglow{position:relative;aspect-ratio:1.75;min-height:230px;isolation:isolate;overflow:hidden;border:1px solid #987b50;border-radius:6px;background:#100e10;color:#ffeece;margin-bottom:12px}.afterglow img,.afterglow canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.afterglow img{object-position:center 42%;filter:brightness(.85)}.afterglow canvas{opacity:0;pointer-events:none}.afterglow canvas[data-ready]{opacity:1}.afterglow::after{content:'';position:absolute;inset:0;box-shadow:inset 0 0 80px 8px #1108058f;background:linear-gradient(180deg,#100c0ca8,transparent 30%,transparent 57%,#110905bf);pointer-events:none}.afterglow .ag-top,.afterglow .ag-note{position:absolute;z-index:2;left:12px;right:12px;display:flex;align-items:center;justify-content:space-between;gap:8px}.afterglow .ag-top{top:8px}.afterglow .ag-note{bottom:12px;justify-content:flex-end;text-align:right;transition:opacity .55s ease}.afterglow:not([data-shot=lounge]):not([data-shot=still]) .ag-note{opacity:0}.afterglow .ag-note .ag-meta{font-size:8px;letter-spacing:.08em}.afterglow .ag-meta{display:block;color:#ecd1a3;font:700 9px/1.26 ui-monospace,monospace;letter-spacing:.13em}.afterglow .ag-title{font:500 clamp(20px,4vw,36px)/.95 Georgia,serif;text-shadow:0 2px 6px #000}.afterglow button{flex:none;color:#fff4df;background:#251710;text-shadow:none;border:1px solid #ad8b60;min-height:44px;padding:4px 10px;border-radius:3px}.afterglow button:focus-visible{outline:2px solid #ffe6b5;outline-offset:3px}@media(max-width:600px){.afterglow{aspect-ratio:1.18}.afterglow .ag-meta{font-size:8px}.afterglow .ag-note .ag-meta{display:none}.afterglow button{font-size:11px;padding-inline:8px}}@media(prefers-reduced-motion:reduce){.afterglow canvas{transition:none}}`;
// At most one transfer per actor. Keep bytes, never share a live GL scene.
const warmModels=new Map();
export function warmAfterglow(kind){
 const cigar=kind==='cigar';
 const asset=cigar?'afterglow-byte-coated.glb':'afterglow-wick.glb';
 const url=new URL(asset,document.baseURI).href;
 if(warmModels.has(url))return;
 const coat=new Image();
 coat.src=new URL(cigar?'afterglow-byte-coat-v2.jpg':'afterglow-wick-coat-0.png',document.baseURI).href;
 const request=fetch(url,{cache:'force-cache',priority:'low'}).then(response=>{
   if(!response.ok)throw Error('Model preload unavailable');
   return response.arrayBuffer();
 }).catch(()=>{warmModels.delete(url);return null});
 warmModels.set(url,request);
}
export function mountAfterglow(container,{matchCut=false,kind='cigar',session={time:0},onClose,onReady,deferStart=false,asset='./afterglow-byte-coated.glb',poster='./afterglow-byte-poster.webp'}={}){
 const startTime=session.time,wick=kind!=='cigar';
 const name=wick?'Wick':'Byte';
 const doc=container.ownerDocument,win=doc.defaultView;
 const propName=kind==='blunt'?'BLUNT':kind==='joint'?'JOINT':'CIGAR';
 const box=doc.createElement('section');box.className='afterglow';box.dataset.kind=propName.toLowerCase();box.setAttribute('aria-label','Afterglow cinematic: '+name+' and his '+propName.toLowerCase());
 box.innerHTML='<style>'+css+'</style><img alt="'+name+' in the Afterglow lounge"><div class="ag-top"><span class="ag-meta">H. / AFTERGLOW &nbsp;·&nbsp; '+propName+'</span><button type="button">Back to tray</button></div><div class="ag-note"><div><strong class="ag-title">'+name+'</strong><span class="ag-meta">'+(wick?"MARKET":"PROTOCOL")+' CORRESPONDENT / OFF THE CLOCK</span></div></div>';
 const img=box.querySelector('img');
 if(wick)img.addEventListener('error',()=>{if(!dead)img.src=new URL('./afterglow-wick.webp',doc.baseURI).href;},{once:true});
 img.src=new URL(poster,doc.baseURI).href;
 box.querySelector('button').onclick=()=>onClose?.();container.prepend(box);
 const reduced=win.matchMedia('(prefers-reduced-motion: reduce)').matches,mobile=win.matchMedia('(pointer:coarse)').matches;
 let ashes,dead=false,raf=0,ro=null,renderer,model,waiting=0,signalled=false;
 const request=new AbortController();
 function reveal(mode){if(dead||signalled)return;signalled=true;box.dataset.ready=mode;win.clearTimeout(waiting);onReady?.({mode});}
 function fallback(){if(dead)return;box.dataset.shot='still';if(img.complete){reveal('poster');return;}img.addEventListener('load',()=>reveal('poster'),{once:true});waiting=win.setTimeout(()=>reveal('poster'),650);}
 function cleanup(){request.abort();doc.removeEventListener('visibilitychange',onVisibility);clean();}
 const alloc=new Set();const own=x=>(alloc.add(x),x);
 function disposeModel(obj){const released=new Set();const dispose=x=>{if(x&&!released.has(x)){released.add(x);x.dispose();}};obj.traverse(o=>{dispose(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){for(const x of Object.values(m))if(x?.isTexture)dispose(x);dispose(m);}});}
 function clean(){if(dead)return;dead=true;ashes?.dispose();win.clearTimeout(waiting);win.cancelAnimationFrame(raf);ro?.disconnect();if(model)disposeModel(model);for(const x of alloc)x.dispose?.();renderer?.dispose();renderer?.forceContextLoss?.();box.remove();}
 try{renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'default'});}catch{fallback();return cleanup;}
 const stage=renderer.domElement;stage.setAttribute('aria-hidden','true');box.insertBefore(stage,box.querySelector('.ag-top'));
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.19;
 const scene=new T.Scene();scene.background=new T.Color(0x171113);scene.fog=new T.Fog(0x171113,7.3,17);
 const camera=new T.PerspectiveCamera(36,1,.04,24);
 const rb=own(new RoundedBoxGeometry(1,1,1,3,.10)),cube=own(new T.BoxGeometry()),sphere=own(new T.SphereGeometry(1,16,10)),tube=own(new T.CylinderGeometry(1,1,1,22));
 const mat=(color,r=.64,metal=0)=>own(new T.MeshStandardMaterial({color,roughness:r,metalness:metal}));
 const mesh=(g,m,x,y,z,w,h,d,parent=scene)=>{const a=new T.Mesh(g,m);a.position.set(x,y,z);a.scale.set(w,h,d);parent.add(a);return a;};
 const b=(m,x,y,z,w,h,d,p)=>mesh(rb,m,x,y,z,w,h,d,p);
 const block=(m,x,y,z,w,h,d,p)=>mesh(cube,m,x,y,z,w,h,d,p);
 const l=(m,x,y,z,w,h,d=w,p)=>mesh(tube,m,x,y,z,w,h,d,p);
 const s=(m,x,y,z,w,h,d,p)=>mesh(sphere,m,x,y,z,w,h,d,p);
 function diskTexture(paint){const cv=doc.createElement('canvas');cv.width=cv.height=128;const ctx=cv.getContext('2d');paint(ctx,128);const tex=own(new T.CanvasTexture(cv));tex.colorSpace=T.SRGBColorSpace;return tex;}
 const upholstery=mat(0x512329,.48),seam=mat(0x6a3336,.48),dark=mat(0x221414,.67),brass=mat(0xa58157,.29,.45),wood=mat(0x42281b,.46),edge=mat(0x291e1a,.52),wall=mat(0x262925,.85),slat=mat(0x352723,.66),rug=mat(0x291b24,.86),rail=mat(0x543828,.55);
 const shadowTexture=diskTexture((c,w)=>{const g=c.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);g.addColorStop(0,'#000d');g.addColorStop(.54,'#0007');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,w,w);});
 const shad=own(new T.MeshBasicMaterial({map:shadowTexture,transparent:true,opacity:.8,depthWrite:false}));
 const floorShadow=(x,y,z,w,d)=>{const a=mesh(own(new T.PlaneGeometry()),shad,x,y,z,w,d,1);a.rotation.x=-Math.PI/2;};
 block(edge,0,-.17,0,20,.34,20);block(wall,0,2.4,-2.8,14,4.8,.22);block(rail,0,.18,-2.66,14,.32,.11);
 for(let j=-13;j<=13;j++){const x=j*.48;block(slat,x,2.1,-2.63,.028,4.35,.04);if(j%2===0)block(wood,x+.015,2.1,-2.62,.023,4.35,.035);}
 for(const a of [-2.7,2.9]){block(rail,a,2.35,-2.58,1.3,2.55,.09);block(wall,a,2.35,-2.51,1.23,2.48,.06);}
 b(rug,0,.017,.24,4.8,.026,3.8);floorShadow(0,.034,.07,3.8,2.65);
 for(const [x,z] of [[-.85,-.54],[.85,-.54],[-.85,.54],[.85,.54]]){b(wood,x,.17,z,.18,.34,.19);b(brass,x,.044,z,.175,.072,.184);}
 b(wood,0,.37,0,2.2,.30,1.6);b(upholstery,0,.53,.12,2.16,.31,1.7);b(seam,0,.664,.145,1.92,.17,1.52);
 const back=b(upholstery,0,1.38,-.69,2.37,1.92,.44);back.rotation.x=-.11;b(seam,0,2.22,-.76,2.46,.31,.52);
 for(let row=0;row<4;row++)for(let col=-3;col<=3;col++){const x=col*.28+(row%2)*.12,y=.87+row*.36;if(Math.abs(x)>.98)continue;s(dark,x,y,-.485,.034,.032,.025);s(brass,x,y,-.465,.011,.011,.009);}
 for(const side of [-1,1]){b(upholstery,side*1.08,.855,.022,.46,.84,1.71);b(seam,side*1.09,1.258,.05,.51,.32,1.74);for(let n=0;n<12;n++)s(brass,side*1.1,.69+n*.027,.89,.014,.014,.014);}
 const marble=mat(0x57524a,.31),metal=mat(0x51402c,.27,.54);
 l(metal,2.08,.08,.23,.47,.12);l(metal,2.08,.44,.23,.057,.65);l(marble,2.08,.78,.23,.50,.095);
 l(brass,2.02,.859,.16,.17,.073);l(dark,2.02,.900,.16,.137,.018);
 l(metal,-2.28,.074,-.39,.38,.12);l(brass,-2.28,1.38,-.39,.037,2.6);
 const shadeMat=mat(0xf6d9a1,.86);shadeMat.emissive=new T.Color(0xd09752);shadeMat.emissiveIntensity=.59;
 mesh(own(new T.CylinderGeometry(.28,.49,.59,32,1,true)),shadeMat,-2.28,2.64,-.39,1,1,1);l(brass,-2.28,2.94,-.39,.28,.028);l(brass,-2.28,2.34,-.39,.49,.022);
 const glow=new T.PointLight(0xffbf78,19,7,2);glow.position.set(-2.28,2.45,-.34);scene.add(glow);
 scene.add(new T.HemisphereLight(0xe4c3a9,0x43232c,1.07));
 const key=new T.DirectionalLight(0xffd5a4,2.45);key.position.set(-2.9,4.4,4.1);scene.add(key);
 const rim=new T.DirectionalLight(0xa2c2cb,1.05);rim.position.set(1.4,2.8,-3.7);scene.add(rim);
 const fill=new T.DirectionalLight(0xffd3aa,.53);fill.position.set(3.2,1.6,2.9);scene.add(fill);
 const actor=new T.Group();actor.rotation.y=Math.PI;actor.position.set(.03,.744,.15);actor.scale.setScalar(.85);scene.add(actor);
 // Mouth corner from the vanilla muzzle mesh: front surface z≈-.683 at
 // x=.102,y=.906. Bury only the filter end and point it out of the muzzle.
 const bite=new T.Group();actor.add(bite);
 const isCigar=propName==='CIGAR',isJoint=propName==='JOINT';
 bite.position.set(.103,isCigar?.902:.908,isCigar?-.650:-.657);
 const smokeMouth=new T.Vector3(-.023,.864,-.709);
 const axis=new T.Vector3(),Y=new T.Vector3(0,1,0);
 const fiber=mat(propName==='JOINT'?0xe8dbc4:propName==='BLUNT'?0x986346:0x754a31,.68);
 const length=isCigar?.49:isJoint?.34:.395,radius=isCigar?.041:isJoint?.019:.029;
 const prop=new T.Group();bite.add(prop);
 const grain=diskTexture((ctx,w)=>{
   ctx.fillStyle='#efe4ce';ctx.fillRect(0,0,w,w);
   for(let j=1;j<=930;j++){
     ctx.fillStyle=j%3?'#57310b44':'#fff4d166';
     ctx.fillRect((j*97.59)%w,(j*j*.38)%w,.6+(j%4)*.5,.75);
   }
   for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(0,i*38-10);ctx.lineTo(w,i*38+14);ctx.strokeStyle='#3316025c';ctx.stroke()}
 });
 fiber.map=grain;fiber.bumpMap=grain;fiber.bumpScale=.002;
 const wrapper=mesh(own(new T.CylinderGeometry(radius*(isJoint?1.13:.99),radius*(isJoint?.83:1),length,24)),fiber,0,length/2,0,1,1,1,prop);
 if(isJoint){
   const paperLip=mat(0xc9bca1,.84);
   l(paperLip,0,.074,0,radius*.92,.012,radius*.92,prop);
 }
 if(propName==='CIGAR')l(brass,0,.143,0,radius*1.03,.049,radius*1.03,prop);
 // The mouth end stays fixed. Burn only the free portion in front of the band.
 const socket=new T.Group();prop.add(socket);
 const live=mat(0x7b2514,.80);live.emissive=new T.Color(0xff4b0d);live.emissiveIntensity=1.85;
 const ember=s(live,0,length,0,radius*1.034,.010,radius*1.034,prop);
 ashes=makeAsh(scene,box,true);
 // Brass pedestal and inset slate bowl below the burn line.
 const tray=new T.Group();tray.position.set(-.27,1.074,1.134);scene.add(tray);
 l(metal,0,-.55,0,.033,.96,.033,tray);
 l(brass,0,-1.01,0,.205,.05,.205,tray);
 l(wood,0,-.079,0,.323,.064,.323,tray);
 l(brass,0,-.046,0,.297,.012,.297,tray);
 l(dark,0,-.024,0,.268,.042,.268,tray);
 const rimGeometry=own(new T.CylinderGeometry(.276,.268,.028,48,1,true));
 mesh(rimGeometry,brass,0,.004,0,1,1,1,tray);
 l(brass,0,-.002,0,.268,.002,.268,tray);
 l(dark,0,-.00075,0,.252,.0015,.252,tray);
 const emberLight=new T.PointLight(0xff5d20,.055,.55,2);prop.add(emberLight);emberLight.position.y=length;
 const tip=new T.Vector3(),mouth=new T.Vector3();
 // The film stages an original animated close-up of the approved model.
 const lighter=new T.Group();scene.add(lighter);
 const lighterMetal=mat(0x775633,.29,.72),lighterTrim=mat(0xb39465,.32,.6),lighterBlack=mat(0x282525,.49,.35),pawMat=mat(wick?0xda9453:0xa778cf,.84),pawPad=mat(wick?0xf0c58f:0xd7b5ee,.78);
 b(lighterMetal,0,-.116,0,.137,.193,.097,lighter);
 b(lighterTrim,0,-.076,.05,.106,.045,.009,lighter);
 b(lighterBlack,0,-.022,0,.128,.036,.088,lighter);
 const hinge=b(lighterMetal,-.07,-.016,-.016,.12,.038,.102,lighter);
 hinge.rotation.z=-1.24;
 const burner=b(lighterTrim,0,-.001,0,.083,.045,.066,lighter);
 for(let i=0;i<3;i++)b(lighterBlack,(i-1)*.025,.001,.035,.01,.014,.003,lighter);
 const paw=s(pawMat,.043,-.19,.006,.153,.106,.11,lighter);paw.rotation.z=-.42;
 const fore=s(pawMat,.139,-.255,-.003,.20,.099,.094,lighter);fore.rotation.z=-.73;
 for(let i=0;i<3;i++)s(pawPad,-.015+i*.039,-.149,.057,.032,.048,.042,lighter);
 const flameTex=diskTexture((ctx,w)=>{
  ctx.scale(w/128,w/128);
  const tongues=[[64,76,27,42,'#e445146a','#e96e2300'],[66,68,19,40,'#ff9b2eaf','#ef622500'],[70,57,14,39,'#ffdd8c9f','#ff903500'],[63,88,12,28,'#fff5b0c8','#ffc26200'],[63,102,13,9,'#86b6d39c','#4c8def00']];
  for(const [x,y,rx,ry,c0,c1] of tongues){ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);const g=ctx.createRadialGradient(0,0,.06,0,0,1);g.addColorStop(0,c0);g.addColorStop(1,c1);ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();}
  const heart=ctx.createLinearGradient(0,39,0,108);heart.addColorStop(0,'#ff9c373a');heart.addColorStop(.33,'#ffae46af');heart.addColorStop(.69,'#fff2bafa');heart.addColorStop(.91,'#ffc177e8');heart.addColorStop(1,'#6ba5e9d9');
  ctx.fillStyle=heart;ctx.beginPath();ctx.moveTo(67,107);ctx.bezierCurveTo(55,103,54,93,57,83);ctx.bezierCurveTo(64,68,69,55,72,35);ctx.bezierCurveTo(75,53,70,68,74,78);ctx.bezierCurveTo(79,92,76,105,67,107);ctx.fill();

 });
 const fireMat=own(new T.SpriteMaterial({map:flameTex,transparent:true,opacity:0,depthWrite:false,toneMapped:false}));
 const fire=new T.Sprite(fireMat);fire.renderOrder=3;scene.add(fire);
 const flare=new T.PointLight(0xff9b54,0,2.4,2);scene.add(flare);
 const shotFace=new T.Vector3(),shotTarget=new T.Vector3(),heroTarget=new T.Vector3(-.075,1.52,.12),heroEye=new T.Vector3(),burnerPoint=new T.Vector3();
 const smooth=(t,a,b)=>T.MathUtils.smoothstep(t,a,b);
 const smokeTex=diskTexture((c,w)=>{
  const wisps=[[49,69,32,.21],[69,61,28,.26],[48,47,17,.32],[84,42,18,.27],[67,34,13,.24],[59,51,27,.16],[56,84,21,.18]];
  for(const [x,y,r,a] of wisps){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(233,222,210,'+a+')');g.addColorStop(.52,'rgba(221,218,216,'+a*.48+')');g.addColorStop(1,'rgba(221,218,216,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}
 });
 const plumes=Array.from({length:mobile?13:19},(_,i)=>{const a=own(new T.SpriteMaterial({map:smokeTex,transparent:true,opacity:.08,depthWrite:false}));const o=new T.Sprite(a);o.renderOrder=2;scene.add(o);return {o,i};});
 const split=mobile?8:11;
 const wisps=smokeTrail(plumes.slice(0,split).map(p=>p.o));
 const exhale=smokeTrail(plumes.slice(split).map(p=>p.o),true);
 const end=life-startTime+4.4;
 // The flame is already in contact on the tray. Enter on the same beat.
 const entry=matchCut&&!reduced?1.18:0;
 let previous=null,last=0,elapsed=entry,ready=false,playing=!deferStart,painted=entry;
 cleanup.freeze=()=>{playing=false;win.cancelAnimationFrame(raf);raf=0;previous=null;};
 cleanup.start=()=>{playing=true;if(ready&&!reduced&&!raf&&!doc.hidden&&elapsed<end)raf=win.requestAnimationFrame(frame);};
 function paint(t){
  const range=camera.aspect<1.46?1.13:1;
  const dt=Math.max(0,t-painted);painted=t;
  const wide=smooth(t,5.72,8.35),orbit=smooth(t,.05,2.36);
  const clock=reduced?startTime:Math.min(life,startTime+Math.max(0,t-1.74));
  if(!reduced)session.time=clock;
  const active=clock<life;
  const pulse=(t-3.1+6.6)%6.6;
  const finish=1-smooth(clock,life-.62,life);
  const currentLength=length-(length-(isCigar?.184:.11))*clock/life;
  wrapper.scale.y=currentLength/length;wrapper.position.y=currentLength*.5;
  ember.position.y=currentLength;socket.position.y=currentLength+.004;
  emberLight.position.y=currentLength;
  const ignition=smooth(t,.66,.82)*(1-smooth(t,2.28,2.70));
  const lit=smooth(t,1.52,2.14)*finish;
  const breath=smooth(t,3.10,3.3)*smooth(pulse,0,.91)*(1-smooth(pulse,.93,1.72))*finish;
  const out=smooth(t,4.75,5.1)*smooth(pulse,1.75,2.21)*(1-smooth(pulse,2.49,3.37))*finish;
  actor.rotation.y=Math.PI+.055*Math.sin(t*.50)*wide;actor.rotation.z=.013*Math.sin(t*.85)*wide;actor.position.y=.744+.004*Math.sin(t*1.35)+.01*breath;
  // Rotate around the fixed bite point, not through the cheek. The roll
  // projects forward as well as laterally so the first profile shows length.
  const draw=breath,release=smooth(t,2.1,3.8)*(1-wide);
  axis.set((isCigar?.62:.54)-.025*draw,.112+.075*draw-.035*release,-.81).normalize();
  prop.quaternion.setFromUnitVectors(Y,axis);
  actor.updateMatrixWorld(true);
  ashes.update(socket,radius*(isJoint?1.09:.98),clock,dt,reduced);
  prop.localToWorld(tip.set(0,currentLength,0));actor.localToWorld(mouth.copy(smokeMouth));
  const approach=smooth(t,.09,.89),retract=smooth(t,2.33,3.93);
  // Keep the burner in frame even for the narrower paper roll, then ease the paw down.
  const contact=entry?1-smooth(t,entry,2.12):0;
  const gap=T.MathUtils.lerp(.18,.034+radius*2.15,contact);
  const flameScale=gap/.18;
  lighter.position.copy(tip).add(burnerPoint.set(.14*(1-approach)-.53*retract,-gap-(1-approach)*.25-1.12*retract,.008*(1-contact)+.10*(1-approach)+.22*retract));
  lighter.rotation.set(.05,.46+.32*orbit,-.23+.07*orbit);
  lighter.visible=t<3.94;
  const flicker=.84+.11*Math.sin(t*38.3)+.09*Math.sin(t*58.1);
  fire.visible=ignition>.001;fireMat.opacity=ignition;
  fire.position.copy(lighter.position);fire.position.y+=.117*flameScale;fire.position.x+=.014*flameScale*Math.sin(t*25);
  fire.scale.set((.145+.026*flicker)*flameScale,(.248+.055*flicker)*flameScale,1);fireMat.rotation=.04*Math.sin(t*31);
  flare.position.copy(tip).add(burnerPoint.set(.015,-.03,.095));flare.intensity=ignition*(.23+.39*flicker);
  // Start just past Byte's shoulder and move around to reveal the lit cheek.
  const yaw=T.MathUtils.lerp(-1.34,.04,orbit),distance=T.MathUtils.lerp(2.56,2.32,orbit)*(camera.aspect<1.46?1.13:1);
  shotFace.copy(mouth).lerp(tip,.42);shotFace.y+=.115-.19*smooth(t,3.44,5.06);
  shotTarget.copy(shotFace).lerp(heroTarget,wide);
  camera.position.set(shotFace.x+Math.sin(yaw)*distance,shotFace.y+.176+orbit*.041,shotFace.z+Math.cos(yaw)*distance);
  heroEye.set((.38+.10*(1-smooth(t,4.4,9.4)))*range,2.14,(4.72+.10*(1-smooth(t,4.4,9.4)))*range);
  camera.position.lerp(heroEye,wide);camera.fov=T.MathUtils.lerp(27.5,36,wide);
  if(entry&&t<3.12){
   const close=1-smooth(t,entry,3.12);
   const distance=radius*18.5;
   // Match the projected radius, position and direction of the outgoing tip.
   burnerPoint.set(tip.x-distance*.965,tip.y+distance*.17,tip.z+distance*.20);
   camera.position.lerp(burnerPoint,close);
   shotTarget.lerp(burnerPoint.copy(tip).addScaledVector(Y,-radius*.24),close);
   camera.fov=T.MathUtils.lerp(camera.fov,30,close);
  }
  camera.updateProjectionMatrix();camera.lookAt(shotTarget);
  ember.visible=lit>.001;ember.material.emissiveIntensity=lit*(1.35+1.65*breath);emberLight.intensity=lit*(.036+.085*breath);
  box.dataset.shot=t<2.55?'ignition':t<5.72?'draw':t<8.35?'pullback':'lounge';
  wisps(dt,tip,active?lit*(1.15+.18*breath):0,.96,reduced);
  exhale(dt,mouth,out*1.17,.83,reduced);
  renderer.render(scene,camera);stage.setAttribute('data-ready','');img.hidden=true;reveal('3d');
 }
 function measure(){
  if(dead)return;const w=Math.max(1,box.clientWidth),h=Math.max(1,box.clientHeight);
  camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(mobile?1.55:1.65,win.devicePixelRatio||1));renderer.setSize(w,h,false);
  if(ready)paint(reduced?4.7:elapsed);
 }
 function frame(now){
  if(dead||!playing||!ready||!box.isConnected||doc.hidden){raf=0;previous=null;return;}
  if(previous===null)previous=now;
  if(now-last>=(elapsed>11?39:mobile?31:14)){
   // Keep the flame beat visible even when the device misses frames.
   elapsed=Math.min(end,elapsed+Math.min(.10,(now-previous)/1000));previous=now;
   paint(elapsed);last=now;
  }
  if(elapsed<end)raf=win.requestAnimationFrame(frame);else raf=0;
 }
 function onVisibility(){if(doc.hidden){win.cancelAnimationFrame(raf);raf=0;previous=null;}else if(ready&&playing&&!reduced&&!raf&&elapsed<end)raf=win.requestAnimationFrame(frame);}
 doc.addEventListener('visibilitychange',onVisibility);
 stage.addEventListener('webglcontextlost',event=>{event.preventDefault();if(!dead){ready=false;win.cancelAnimationFrame(raf);stage.removeAttribute('data-ready');img.hidden=false;fallback();}},{once:true});
 ro=new win.ResizeObserver(measure);ro.observe(box);measure();
 const url=new URL(asset,doc.baseURI);
 waiting=win.setTimeout(()=>{request.abort();fallback();},7800);
 async function loadActor(){
  const data=await warmModels.get(url.href);
  if(dead||request.signal.aborted)return;
  const bytes=data||await fetch(url,{signal:request.signal}).then(response=>{
   if(!response.ok)throw Error(name+' asset unavailable');
   return response.arrayBuffer();
  });
  if(dead||request.signal.aborted)return;
  return new GLTFLoader().parseAsync(bytes,new URL('.',url).href);
 }
 loadActor().then(gltf=>{
  if(!gltf)return;
  if(dead||request.signal.aborted){disposeModel(gltf.scene);return;}
  // GLTFLoader can return a scene when an image fails. Do not reveal a white coat.
  let hasCoat=false;
  gltf.scene.traverse(mesh=>{
   for(const material of [].concat(mesh.material||[])){
    const tex=material.map?.image;
    if((wick||/painted mackerel tabby/i.test(material.name||''))&&tex?.width>0&&tex?.height>0)hasCoat=true;
   }
  });
  if(!hasCoat){disposeModel(gltf.scene);fallback();return;}
  model=gltf.scene;actor.add(model);ready=true;
  if(reduced)paint(4.7);else{paint(entry);if(playing&&!doc.hidden&&!raf)raf=win.requestAnimationFrame(frame);}
 }).catch(error=>{if(!dead){console.warn('Afterglow model did not load',error);ready=false;stage.removeAttribute('data-ready');img.hidden=false;fallback();}});
 return cleanup;
}

import {a as GLTFLoader} from './chunk-4SYN6LW5.js';
import {a as RoundedBoxGeometry} from './chunk-ZREVBUII.js';
import './chunk-PG3KV7LE.js';
import {e as ACESFilmicToneMapping,Ga as HemisphereLight,H as Color,Ia as PointLight,J as MeshBasicMaterial,Ja as DirectionalLight,N as Mesh,O as BoxGeometry,Q as PerspectiveCamera,V as Group,S as PlaneGeometry,W as WebGLRenderer,Y as Fog,Z as Scene,aa as SpriteMaterial,ba as Sprite,w as MathUtils,na as CanvasTexture,pa as CylinderGeometry,ta as SphereGeometry,u as SRGBColorSpace,B as Vector3,wa as MeshStandardMaterial} from './chunk-YRQ7GFU4.js';
const T={ACESFilmicToneMapping,HemisphereLight,Color,PointLight,MeshBasicMaterial,DirectionalLight,Mesh,BoxGeometry,PerspectiveCamera,Group,PlaneGeometry,WebGLRenderer,Fog,Scene,SpriteMaterial,Sprite,MathUtils,CanvasTexture,CylinderGeometry,SphereGeometry,SRGBColorSpace,Vector3,MeshStandardMaterial};
const css=`.afterglow{position:relative;aspect-ratio:1.75;min-height:230px;isolation:isolate;overflow:hidden;border:1px solid #987b50;border-radius:6px;background:#100e10;color:#ffeece;margin-bottom:12px}.afterglow img,.afterglow canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.afterglow img{object-position:center 42%;filter:brightness(.85)}.afterglow canvas{opacity:0;pointer-events:none}.afterglow canvas[data-ready]{opacity:1}.afterglow::after{content:'';position:absolute;inset:0;box-shadow:inset 0 0 80px 8px #1108058f;background:linear-gradient(180deg,#100c0ca8,transparent 30%,transparent 57%,#110905bf);pointer-events:none}.afterglow .ag-top,.afterglow .ag-note{position:absolute;z-index:2;left:12px;right:12px;display:flex;align-items:center;justify-content:space-between;gap:8px}.afterglow .ag-top{top:8px}.afterglow .ag-note{bottom:9px;justify-content:flex-start}.afterglow .ag-meta{display:block;color:#ecd1a3;font:700 9px/1.26 ui-monospace,monospace;letter-spacing:.13em}.afterglow .ag-title{font:500 clamp(20px,4vw,36px)/.95 Georgia,serif;text-shadow:0 2px 6px #000}.afterglow button{flex:none;color:#fff4df;background:#251710;text-shadow:none;border:1px solid #ad8b60;min-height:44px;padding:4px 10px;border-radius:3px}.afterglow button:focus-visible{outline:2px solid #ffe6b5;outline-offset:3px}@media(max-width:520px){.afterglow{aspect-ratio:1.25}}@media(prefers-reduced-motion:reduce){.afterglow canvas{transition:none}}`;
export function mountAfterglow(container,{kind='cigar',onClose,onReady,deferStart=false,asset='./afterglow-byte-coated.glb',poster='./afterglow-byte-poster.webp'}={}){
 const doc=container.ownerDocument,win=doc.defaultView;
 const propName=kind==='blunt'?'BLUNT':kind==='joint'?'JOINT':'CIGAR';
 const box=doc.createElement('section');box.className='afterglow';box.dataset.kind=propName.toLowerCase();box.setAttribute('aria-label','Afterglow cinematic: Byte and his '+propName.toLowerCase());
 box.innerHTML='<style>'+css+'</style><img alt="Byte, the lavender HISSWIRE cat in the Afterglow lounge"><div class="ag-top"><span class="ag-meta">H. / AFTERGLOW &nbsp;·&nbsp; '+propName+'</span><button type="button">Back to tray</button></div><div class="ag-note"><div><strong class="ag-title">Byte</strong><span class="ag-meta">PROTOCOL CORRESPONDENT / OFF THE CLOCK</span></div></div>';
 const img=box.querySelector('img');img.src=new URL(poster,doc.baseURI).href;
 box.querySelector('button').onclick=()=>onClose?.();container.prepend(box);
 const reduced=win.matchMedia('(prefers-reduced-motion: reduce)').matches,mobile=win.matchMedia('(pointer:coarse)').matches;
 let dead=false,raf=0,ro=null,renderer,model,waiting=0,signalled=false;
 const request=new AbortController();
 function reveal(mode){if(dead||signalled)return;signalled=true;box.dataset.ready=mode;win.clearTimeout(waiting);onReady?.({mode});}
 function fallback(){if(dead)return;box.dataset.shot='still';if(img.complete){reveal('poster');return;}img.addEventListener('load',()=>reveal('poster'),{once:true});waiting=win.setTimeout(()=>reveal('poster'),650);}
 function cleanup(){request.abort();doc.removeEventListener('visibilitychange',onVisibility);clean();}
 const alloc=new Set();const own=x=>(alloc.add(x),x);
 function disposeModel(obj){const released=new Set();const dispose=x=>{if(x&&!released.has(x)){released.add(x);x.dispose();}};obj.traverse(o=>{dispose(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){for(const x of Object.values(m))if(x?.isTexture)dispose(x);dispose(m);}});}
 function clean(){if(dead)return;dead=true;win.clearTimeout(waiting);win.cancelAnimationFrame(raf);ro?.disconnect();if(model)disposeModel(model);for(const x of alloc)x.dispose?.();renderer?.dispose();renderer?.forceContextLoss?.();box.remove();}
 try{renderer=new T.WebGLRenderer({antialias:!mobile,alpha:false,powerPreference:'default'});}catch{fallback();return cleanup;}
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
 for(const side of [-1,1]){b(upholstery,side*1.08,.835,.022,.46,.78,1.71);b(seam,side*1.09,1.18,.05,.51,.28,1.74);for(let n=0;n<12;n++)s(brass,side*1.1,.69+n*.027,.89,.014,.014,.014);}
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
 const smokeMouth=new T.Vector3(-.055,.905,-.686);
 const axis=new T.Vector3(),Y=new T.Vector3(0,1,0);
 const fiber=mat(propName==='JOINT'?0xe8dbc4:propName==='BLUNT'?0x986346:0x754a31,.68);
 const length=isCigar?.49:isJoint?.34:.395,radius=isCigar?.041:isJoint?.019:.029;
 const prop=new T.Group();bite.add(prop);
 mesh(own(new T.CylinderGeometry(radius*(isJoint?1.13:.99),radius*(isJoint?.83:1),length,24)),fiber,0,length/2,0,1,1,1,prop);
 if(isJoint){
   const paperLip=mat(0xc9bca1,.84);
   l(paperLip,0,.074,0,radius*.92,.012,radius*.92,prop);
 }
 if(propName==='CIGAR')l(brass,0,.143,0,radius*1.03,.049,radius*1.03,prop);
 const ash=mat(0x8c8172,.98),live=mat(0xff8543,.65);live.emissive=new T.Color(0xff4b0d);live.emissiveIntensity=1.85;
 l(ash,0,length-.026,0,radius,.032,radius,prop);const ember=s(live,0,length,0,radius*.92,.012,radius*.92,prop);
 const emberLight=new T.PointLight(0xff5d20,.055,.55,2);prop.add(emberLight);emberLight.position.y=length;
 const tip=new T.Vector3(),mouth=new T.Vector3();
 // The film stages an original animated close-up of the approved model.
 const lighter=new T.Group();scene.add(lighter);
 const lighterMetal=mat(0x775633,.29,.72),lighterTrim=mat(0xb39465,.32,.6),lighterBlack=mat(0x282525,.49,.35),pawMat=mat(0xa778cf,.84),pawPad=mat(0xd7b5ee,.78);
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
 const plumes=Array.from({length:mobile?8:12},(_,i)=>{const a=own(new T.SpriteMaterial({map:smokeTex,transparent:true,opacity:.08,depthWrite:false}));const o=new T.Sprite(a);o.renderOrder=2;scene.add(o);return {o,i};});
 let previous=null,last=0,elapsed=0,ready=false,playing=!deferStart;
 cleanup.start=()=>{playing=true;if(ready&&!reduced&&!raf&&!doc.hidden&&elapsed<9.4)raf=win.requestAnimationFrame(frame);};
 function paint(t){
  const range=camera.aspect<1.46?1.13:1;
  const wide=smooth(t,2.63,4.39), orbit=smooth(t,.04,1.26);
  const ignition=smooth(t,.66,.82)*(1-smooth(t,2.28,2.70));
  const lit=smooth(t,1.65,2.15),breath=Math.pow(Math.max(0,Math.sin((t-3.1)*1.7)),5)*wide;
  actor.rotation.y=Math.PI+.055*Math.sin(t*.50)*wide;actor.rotation.z=.013*Math.sin(t*.85)*wide;actor.scale.y=.85+.006*Math.sin(t*1.35);
  // Rotate around the fixed bite point, not through the cheek. The roll
  // projects forward as well as laterally so the first profile shows length.
  const draw=breath,release=smooth(t,2.1,3.8)*(1-wide);
  axis.set((isCigar?.62:.54)-.025*draw,.112+.075*draw-.035*release,-.81).normalize();
  prop.quaternion.setFromUnitVectors(Y,axis);
  actor.updateMatrixWorld(true);
  prop.localToWorld(tip.set(0,length-.005,0));actor.localToWorld(mouth.copy(smokeMouth));
  const approach=smooth(t,.09,.78),retract=smooth(t,2.30,3.18);
  lighter.position.copy(tip).add(burnerPoint.set(.17*(1-approach)+.17*retract,-.18-(1-approach)*.25-.35*retract,.008+.10*(1-approach)));
  lighter.rotation.set(.05,.46+.32*orbit,-.23+.07*orbit);
  lighter.visible=t<3.20;
  const flicker=.84+.11*Math.sin(t*38.3)+.09*Math.sin(t*58.1);
  fire.visible=ignition>.001;fireMat.opacity=ignition;
  fire.position.copy(lighter.position);fire.position.y+=.117;fire.position.x+=.014*Math.sin(t*25);
  fire.scale.set(.145+.026*flicker,.248+.055*flicker,1);fireMat.rotation=.04*Math.sin(t*31);
  flare.position.copy(tip).add(burnerPoint.set(.015,-.03,.095));flare.intensity=ignition*(.23+.39*flicker);
  // Start just past Byte's shoulder and move around to reveal the lit cheek.
  const yaw=T.MathUtils.lerp(-1.58,.11,orbit),distance=T.MathUtils.lerp(2.46,2.07,orbit)*(camera.aspect<1.46?1.13:1);
  shotFace.copy(mouth).lerp(tip,.42);shotFace.y+=.115;
  shotTarget.copy(shotFace).lerp(heroTarget,wide);
  camera.position.set(shotFace.x+Math.sin(yaw)*distance,shotFace.y+.176+orbit*.041,shotFace.z+Math.cos(yaw)*distance);
  heroEye.set((.38+.10*(1-smooth(t,4.4,9.4)))*range,2.14,(5.16+.10*(1-smooth(t,4.4,9.4)))*range);
  camera.position.lerp(heroEye,wide);camera.fov=T.MathUtils.lerp(27.5,36,wide);camera.updateProjectionMatrix();camera.lookAt(shotTarget);
  ember.visible=lit>.001;ember.material.emissiveIntensity=lit*(1.35+1.65*breath);emberLight.intensity=lit*(.036+.085*breath);
  box.dataset.shot=t<2.55?'ignition':t<4.35?'pullback':'lounge';
  for(const {o,i} of plumes){
   const span=2.5,phase=((t+i*.255)%span)/span,atMouth=i>=plumes.length-3,origin=atMouth?mouth:tip;
   const drift=Math.sin(i*1.3+phase*6+t*.36),power=atMouth?.95+.50*Math.sin(t*1.5):1;
   o.position.copy(origin);o.position.y+=phase*(atMouth?.62:1.04);o.position.x+=(-.31+drift*.25)*phase+(atMouth?.15:0)*phase;o.position.z+=phase*(atMouth?.54:.17);
   const size=.11 + phase*(atMouth?.39:.44);o.scale.set(size*(.88+.20*drift),size*1.24,1);o.material.rotation=drift*.48;o.material.opacity=power*(atMouth?.62:.87)*Math.sin(Math.PI*phase)*lit*(atMouth?wide:1);
  }
  renderer.render(scene,camera);stage.setAttribute('data-ready','');img.hidden=true;reveal('3d');
 }
 function measure(){
  if(dead)return;const w=Math.max(1,box.clientWidth),h=Math.max(1,box.clientHeight);
  camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(mobile?1.20:1.55,win.devicePixelRatio||1));renderer.setSize(w,h,false);
  if(ready)paint(reduced?4.7:elapsed);
 }
 function frame(now){
  if(dead||!ready||!box.isConnected||doc.hidden){raf=0;previous=null;return;}
  if(previous===null)previous=now;
  if(now-last>=(mobile?32:15)){
   // Keep the flame beat visible even when the device misses frames.
   elapsed=Math.min(9.4,elapsed+Math.min(elapsed<3?.265:.5,(now-previous)/1000));previous=now;
   paint(elapsed);last=now;
  }
  if(elapsed<9.4)raf=win.requestAnimationFrame(frame);else raf=0;
 }
 function onVisibility(){if(doc.hidden){win.cancelAnimationFrame(raf);raf=0;previous=null;}else if(ready&&playing&&!reduced&&!raf&&elapsed<9.4)raf=win.requestAnimationFrame(frame);}
 doc.addEventListener('visibilitychange',onVisibility);
 stage.addEventListener('webglcontextlost',event=>{event.preventDefault();if(!dead){ready=false;win.cancelAnimationFrame(raf);stage.removeAttribute('data-ready');img.hidden=false;fallback();}},{once:true});
 ro=new win.ResizeObserver(measure);ro.observe(box);measure();
 const url=new URL(asset,doc.baseURI);
 waiting=win.setTimeout(()=>{request.abort();fallback();},5000);
 fetch(url,{signal:request.signal}).then(response=>{if(!response.ok)throw Error('Byte asset unavailable');return response.arrayBuffer();}).then(bytes=>new GLTFLoader().parseAsync(bytes,new URL('.',url).href)).then(gltf=>{
  if(dead||request.signal.aborted){disposeModel(gltf.scene);return;}
  // GLTFLoader can return a scene when an image fails. Do not reveal a white coat.
  let hasCoat=false;
  gltf.scene.traverse(mesh=>{
   for(const material of [].concat(mesh.material||[])){
    const tex=material.map?.image;
    if(/painted mackerel tabby/i.test(material.name||'')&&tex?.width>0&&tex?.height>0)hasCoat=true;
   }
  });
  if(!hasCoat){disposeModel(gltf.scene);fallback();return;}
  model=gltf.scene;actor.add(model);ready=true;
  if(reduced)paint(4.7);else{paint(0);if(playing&&!doc.hidden&&!raf)raf=win.requestAnimationFrame(frame);}
 }).catch(error=>{if(!dead){console.warn('Afterglow model did not load',error);ready=false;stage.removeAttribute('data-ready');img.hidden=false;fallback();}});
 return cleanup;
}

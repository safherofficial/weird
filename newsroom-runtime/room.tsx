import {fitNewsroomFinish} from './newsroom-finish';
import {configureNightGeometry,NightLighting,prefersLightweightNight} from './night-lighting';
import homeFraming from './home-camera.json';
import brand from './brand.json';
import {chairNotice} from './newsroom-signs';
import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { OrbitControls, useAnimations, useCursor, useGLTF } from '@react-three/drei';
import { DRACOLoader, type OrbitControls as Controls } from 'three-stdlib';
import * as THREE from 'three';
import gsap from 'gsap';

import config from './sections.json';
const departments = config.sections;
type Route = keyof typeof departments;
import { cats, portals, portalAt, isRecruitmentHit, type Portal } from './interactions';
import { createEncounter, type CatId } from './encounter';
import {hoverCues, type Hotspot} from './hotspot-cues';
const catIds = Object.keys(cats) as CatId[];
const configuredX:unknown=config.socialXUrl;
function socialURL():string|null {
  if(typeof configuredX!=='string')return null;
  try{
    const url=new URL(configuredX);
    if(url.protocol==='https:' && url.hostname==='x.com' && !url.username && !url.password && !url.port && /^\/[A-Za-z0-9_]{1,15}\/?$/.test(url.pathname) && !url.search && !url.hash)return url.href;
  }catch{}
  return null;
}
const el = (id:string) => document.getElementById(id)!;
const routeURL = (id:Route) => new URL('./'+id+'/', location.href).href;
// Static directory remains available before WebGL or JavaScript loads.
for (const [id,label] of Object.entries(departments)) {
  const link=el('routes').querySelector<HTMLAnchorElement>('a[href="./'+id+'/"]');
  if(link) { link.href=routeURL(id as Route); link.textContent=label; }
}
const xUrl=socialURL();
const pumpLink=document.querySelector<HTMLAnchorElement>('#pump-fun');
function activateSocial(){
  if(xUrl){window.open(xUrl,'_blank','noopener,noreferrer');return}
  el('social-status').textContent='Official X profile coming soon.';
  el('hint').textContent='X — official profile coming soon.';
}
const audioButton = el('audio-toggle');
let roomAudio: AudioContext | undefined;
audioButton.hidden = !window.AudioContext;
audioButton.onclick = async () => {
  const enabled = audioButton.getAttribute('aria-pressed') !== 'true';
  if (enabled) {
    try { roomAudio ??= new AudioContext(); await roomAudio.resume(); }
    catch { return; }
  } else { await roomAudio?.suspend(); }
  audioButton.setAttribute('aria-pressed', String(enabled));
  audioButton.textContent = 'Room sound: ' + (enabled ? 'on' : 'off');
};

declare const NATIVE_DRACO: boolean;
const fallbackDecoder = NATIVE_DRACO ? undefined : new DRACOLoader()
  .setDecoderPath('./assets/draco/').setDecoderConfig({type:'js'});
// Calibrated against the approved wide newsroom reference.
const homePosition = new THREE.Vector3().fromArray(homeFraming.position);
const homeTarget = new THREE.Vector3().fromArray(homeFraming.target);
const homeOffset = homePosition.clone().sub(homeTarget);
const mobileView=matchMedia('(max-width:760px), (pointer:coarse) and (max-width:1024px)');
const minHomeZoom=.76,maxAbsoluteZoom=1.06,zoomStep=1.14;
const litterPortal=portals['rug-report'];
const litterCorners:THREE.Vector3[]=[];
for(const dx of [-.5,.5])for(const dy of [-.5,.5])for(const dz of [-.5,.5]){
  const [x,y,z]=litterPortal.center,[w,h,d]=litterPortal.size;
  litterCorners.push(new THREE.Vector3(x+dx*w,y+dy*h,z+dz*d));
}
const framingProbe = new THREE.PerspectiveCamera(homeFraming.fov,1,.05,100);
const projected = new THREE.Vector3();
type HomeView={position:THREE.Vector3,target:THREE.Vector3,zoom:number,shift:number};
let cachedView:{key:string,view:HomeView}|undefined;
function openingView():HomeView{
  const {clientWidth:w,clientHeight:h}=el('stage');
  const mobile=mobileView.matches;
  const key=`${w}:${h}:${mobile}`;
  if(cachedView?.key===key)return cachedView.view;
  // Make a little space for the front-left portal without rotating the newsroom.
  const shift=mobile&&h>w?-2.4:0;
  const position=homePosition.clone();position.x+=shift;
  const target=homeTarget.clone();target.x+=shift;
  let zoom=1;
  if(mobile&&w>0&&h>0){
    framingProbe.aspect=w/h;
    framingProbe.position.copy(position);framingProbe.lookAt(target);
    framingProbe.updateProjectionMatrix();framingProbe.updateMatrixWorld(true);
    let extent=0,lowest=0;
    for(const corner of litterCorners){
      projected.copy(corner).project(framingProbe);
      extent=Math.max(extent,Math.abs(projected.x));
      lowest=Math.max(lowest,-projected.y);
    }
    // Fit the whole litter box, not merely its centre. Respect the footer on short screens.
    const inset=Math.min(18,w*.08);
    zoom=Math.min(h>w?.78:.90,(1-2*inset/w)/Math.max(extent,.01),.49/Math.max(lowest,.01));
  }
  const view={position,target,zoom,shift};
  cachedView={key,view};
  return view;
}
function openingZoom(){return openingView().zoom}
function zoomLimit(){return maxAbsoluteZoom/openingZoom()}

const motion = matchMedia('(prefers-reduced-motion: reduce)');
const locationOf = (o:THREE.Object3D) => new THREE.Box3().setFromObject(o);

// Wall-mounted sign. The Blender upper inset occupies y=2.55..6.55,
 // with its front face at glTF z=-4.41. The gap beside the masthead
 // and above the right bulletin board is clear in the source scene.
export function makeSocialSign(){
  const group=new THREE.Group();
  group.name='WEIRD_X_WALL_SIGN';
  group.position.set(4.90,5.63,-4.35);
  const plate=new THREE.Mesh(
    new THREE.BoxGeometry(.94,.94,.12),
    new THREE.MeshStandardMaterial({color:0xb49360,roughness:.40,metalness:.55})
  );
  plate.name='WEIRD_X_MOUNT';group.add(plate);
  const enamel=new THREE.Mesh(
    new THREE.PlaneGeometry(.88,.88),
    new THREE.MeshBasicMaterial({color:0x10201b,toneMapped:false}),
  );
  enamel.position.z=.066;
  group.add(enamel);
  const outline=new THREE.Shape();
  const hole=new THREE.Path();
  const point=(path:THREE.Path,coords:number[][])=>{
    coords.forEach(([x,y],i)=>{
      const px=(x-12)*.030,py=(12-y)*.030;
      if(i===0)path.moveTo(px,py);else path.lineTo(px,py);
    });
    path.closePath();
  };
  point(outline,[[18.901,1.153],[22.581,1.153],[14.541,10.343],[24,22.846],[16.594,22.846],[10.794,15.262],[4.154,22.846],[.47,22.846],[9.07,13.011],[0,1.154],[7.594,1.154],[12.837,8.086]]);
  point(hole,[[17.611,20.645],[19.65,20.645],[6.488,3.24],[4.3,3.24]]);
  outline.holes.push(hole);
  const mark=new THREE.Mesh(new THREE.ExtrudeGeometry(outline,{depth:.035,bevelEnabled:false}),
    new THREE.MeshStandardMaterial({color:0xfff8e6,roughness:.32,metalness:.22,emissive:0x494134}));
  mark.name='WEIRD_X_EXTRUDED_MARK';mark.position.z=.072;group.add(mark);
  group.traverse(o=>{o.userData.socialX=true});
  return group;
}
// Dexscreener is decorative; Pump.fun uses the accessible directory link.
const platformPlacards = [
  { id:'DEXSCREENER', texture:'dexscreener.svg', color:0x111b19, z:-2.52 },
  { id:'PUMPFUN', texture:'pump-fun.png', color:0x10221c, z:-.24 },
] as const;
function makePlatformPlacards(redraw:()=>void){
  const group=new THREE.Group();
  group.name='WEIRD_PLATFORM_PLACEHOLDERS';
  const loader=new THREE.TextureLoader();
  for(const {id,texture,color,z} of platformPlacards){
    const mount=new THREE.Group();
    mount.name='WEIRD_'+id+'_PLACEHOLDER';
    // Inside face of the room's right side wall is at x=9.28.
    mount.position.set(9.21,5.11,z);
    mount.rotation.y=-Math.PI/2;
    const plate=new THREE.Mesh(
      new THREE.BoxGeometry(1.59,1.18,.14),
      new THREE.MeshStandardMaterial({color:0xb49360,roughness:.40,metalness:.55}),
    );
    if(id==='PUMPFUN' && pumpLink)plate.userData.pumpFun=true;
    else plate.raycast=()=>{};
    mount.add(plate);

    const inset=new THREE.Mesh(
      new THREE.PlaneGeometry(1.49,1.08),
      new THREE.MeshBasicMaterial({color,toneMapped:false}),
    );
    inset.position.z=.077;inset.raycast=()=>{};mount.add(inset);
    // Serve both marks with the site. No external requests or runtime tracing.
    const map=loader.load('./assets/platform-brands/'+texture,()=>redraw());
    map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
    const mark=new THREE.Mesh(
      new THREE.PlaneGeometry(.88,.88),
      new THREE.MeshBasicMaterial({map,transparent:true,alphaTest:.02,toneMapped:false}),
    );
    mark.position.z=.087;mark.raycast=()=>{};mount.add(mark);
    group.add(mount);
  }
  return group;
}

// Hang the notice on the camera-facing side of the empty chair's backrest.
function makeEmptyChairNotice(){
  const sign=new THREE.Group();
  sign.name='WEIRD_04_EMPTY_CHAIR_NOTICE';
  sign.userData.recruitment=true;
  sign.position.set(-4.51,1.04,6.14);
  sign.rotation.set(-.05,-.1745,-.035);
  const wood = new THREE.MeshStandardMaterial({color:0x49351e,roughness:.72});
  const board=new THREE.Mesh(new THREE.BoxGeometry(1.38,.60,.044),wood);
  sign.add(board);
  const cords=new THREE.MeshStandardMaterial({color:0x99805b,roughness:.8});
  for(const x of [-.49,.49]){
    const loop=new THREE.Mesh(new THREE.BoxGeometry(.045,.15,.084),cords);
    loop.position.set(x,.31,-.04);sign.add(loop);
  }
  const face=new THREE.Mesh(
    new THREE.PlaneGeometry(1.37,.59),
    new THREE.MeshBasicMaterial({map:chairNotice(brand.name),toneMapped:false}),
  );
  face.name='WEIRD_04_NOTICE_FACE';
  face.position.z=.024;
  sign.add(face);
  return sign;
}
function prepareCat(scene: THREE.Object3D, id: CatId) {
  const parts = scene.children.filter(node => node.name.startsWith(cats[id].prefix));
  const body = id === 'boss' ? parts.find(node => node.name.includes('_Body_')) : parts[0];
  if (!body) throw new Error('Missing newsroom cat: ' + id);

  const bounds = locationOf(body);
  const focus = bounds.getCenter(new THREE.Vector3());
  const cat = new THREE.Group();
  const breath = new THREE.Group();
  // The merged correspondent mesh bounds include the tail. Swivel around the seat.
  cat.name='SeatPivot_'+id;
  cat.position.copy(id==='boss'?focus:body.getWorldPosition(new THREE.Vector3()));
  const eyes = cat.position.clone();
  eyes.y = bounds.min.y+(bounds.max.y-bounds.min.y)*.65;
  // Pivot beneath the planted paw so the turn clears the edge of the desk.
  cat.position.x+=cats[id].pivotX;
  cat.position.z+=cats[id].pivotZ;
  const pose=new THREE.Group();
  pose.name='Signature_'+id;
  cat.position.y = bounds.min.y;
  scene.add(cat);
  cat.add(pose); pose.add(breath);
  const accents: THREE.Group[] = [];
  let tail: THREE.Group | undefined;
  const materials = new Map<THREE.Material, THREE.MeshStandardMaterial>();

  function tune(material: THREE.Material) {
    if (!(material instanceof THREE.MeshStandardMaterial)) return material;
    const existing = materials.get(material);
    if (existing) return existing;
    const copy = material.clone();
    if (/Vinyl/i.test(copy.name)) { copy.roughness = .49; copy.metalness = .025; }
    if (/smoke graphite/i.test(copy.name)) { copy.roughness = .22; copy.metalness = .15; }
    copy.userData.restGlow = copy.emissive.clone();
    materials.set(material, copy);
    return copy;
  }
  for (const part of parts) {
    part.traverse(node => {
      if (!(node instanceof THREE.Mesh)) return;
      node.userData.catId = id;
      node.material = Array.isArray(node.material) ? node.material.map(tune) : tune(node.material);
    });
    if (part === body) {
      breath.attach(part);
      continue;
    }
    const box = locationOf(part);
    const pivot = box.getCenter(new THREE.Vector3());
    const isTail = part.name.includes('_Tail_');
    if (isTail) pivot.lerp(focus, .5).clamp(box.min, box.max);
    const wrapper = new THREE.Group();
    wrapper.position.copy(breath.worldToLocal(pivot));
    breath.add(wrapper);
    wrapper.attach(part);
    if (isTail) tail = wrapper;
    else accents.push(wrapper);
  }
  return {cat,pose,breath,focus:eyes,glasses:accents[0],tail,materials};
}

function prepare(source: THREE.Object3D, redraw:()=>void) {
  const scene = source.clone(true);
  const characters = {
    boss: prepareCat(scene, 'boss'),
    wick: prepareCat(scene, 'wick'),
    byte: prepareCat(scene, 'byte'),
  };
  const social = makeSocialSign();
  const recruitment=makeEmptyChairNotice();
  const platformSigns=makePlatformPlacards(redraw);
  scene.add(social,recruitment,platformSigns);
  const restoreNight=configureNightGeometry(scene);
  const removeFinish=fitNewsroomFinish(scene);
  const disposeNight=()=>{removeFinish();restoreNight();};
  return { scene, characters, social, recruitment, platformSigns, disposeNight };
}

// Two stacked ink layers, no depth-writing glass and no raycast targets.
function cornerInk(width:number,height:number,stroke:number){
  const vertices:number[]=[];
  const rect=(x0:number,y0:number,x1:number,y1:number)=>{
    vertices.push(x0,y0,0,x1,y0,0,x1,y1,0,x0,y0,0,x1,y1,0,x0,y1,0);
  };
  const rectFrom=(x0:number,y0:number,x1:number,y1:number)=>rect(Math.min(x0,x1),Math.min(y0,y1),Math.max(x0,x1),Math.max(y0,y1));
  const length=Math.min(.48,height*.27,width*.22);
  for(const xSign of [-1,1])for(const ySign of [-1,1]){
    const x=xSign*width/2,y=ySign*height/2;
    rectFrom(x,y,x-xSign*length,y-ySign*stroke);
    rectFrom(x,y-ySign*stroke,x-xSign*stroke,y-ySign*length);
    const tick=x-xSign*(length+.07);
    rectFrom(tick,y,tick-xSign*.058,y-ySign*stroke);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  return geo;
}
function HotspotFrame({id}:{id:Hotspot}){
  const cfg=hoverCues[id];
  const [width,height,depth]=cfg.size;
  const [shadow,accent]=useMemo(()=>[
    cornerInk(width+.18,height+.18,.063),
    cornerInk(width+.14,height+.14,.023)
  ],[width,height]);
  useEffect(()=>()=>{shadow.dispose();accent.dispose()},[shadow,accent]);
  const wall=id==='pump-fun';
  return <group name="WEIRD_HOTSPOT_FRAME"
    position={wall?[cfg.center[0]-depth/2-.065,cfg.center[1],cfg.center[2]]:[cfg.center[0],cfg.center[1],cfg.center[2]+depth/2+.065]}
    rotation-y={wall?-Math.PI/2:0}>
    <mesh geometry={shadow} raycast={()=>{}} renderOrder={4}>
      <meshBasicMaterial color="#060d0a" opacity={.88} transparent depthWrite={false} toneMapped={false}/>
    </mesh>
    <mesh geometry={accent} position-z={.006} raycast={()=>{}} renderOrder={5}>
      <meshBasicMaterial color={cfg.color} transparent opacity={.97} depthWrite={false} toneMapped={false}/>
    </mesh>
  </group>;
}

function Room(){
  const gltf=useGLTF('./assets/newsroom-with-chief.glb', NATIVE_DRACO ? './assets/draco/' : false, true, loader => { if(fallbackDecoder)loader.setDRACOLoader(fallbackDecoder) });
  const invalidate=useThree(s=>s.invalidate);
  const model=useMemo(()=>prepare(gltf.scene,invalidate),[gltf.scene,invalidate]);
  const {actions}=useAnimations(gltf.animations,model.scene);
  const camera=useThree(s=>s.camera) as THREE.PerspectiveCamera;
  const setDpr=useThree(s=>s.setDpr);
  const setFrameloop=useThree(s=>s.setFrameloop);
  const controls=useRef<Controls>(null);
  const firstView=useRef(openingView()).current;
  const encounter=useRef<ReturnType<typeof createEncounter>|null>(null);
  const cameraAnim=useRef<gsap.core.Timeline|null>(null);
  const portalTimeout=useRef<number|undefined>(undefined);
  const awaitFirstFrame=useRef(false);
  const readyFrame=useRef<number | undefined>(undefined);
  const tracking=useRef({elapsed:0,frames:0,slow:0}),clickStart=useRef([0,0]);
  const [hover,setHover]=useState<Hotspot|null>(null);
  const navigating=useRef(false);
  const pinchBlock=useRef(0);
  function move(focus:THREE.Vector3, position:THREE.Vector3, duration:number, done?:()=>void){
    const control=controls.current!;
    cameraAnim.current?.kill();
    const stage=el('stage');
    function settled(){
      camera.updateMatrixWorld();
      stage.dataset.camera='ready';
      done?.();
    }
    if(motion.matches){
      control.target.copy(focus);camera.position.copy(position);control.update();settled();
      return;
    }
    stage.dataset.camera='moving';
    cameraAnim.current=gsap.timeline({defaults:{duration,ease:'power2.inOut'},onUpdate:()=>control.update(),onComplete:settled,onInterrupt:()=>{stage.dataset.camera='ready'}})
      .to(control.target,{x:focus.x,y:focus.y,z:focus.z},0)
      .to(camera.position,{x:position.x,y:position.y,z:position.z},0);
  }
  function navigate(id:Portal){
    if(navigating.current)return;
    navigating.current=true;controls.current!.enabled=false;el('tooltip').hidden=true;
    const cfg=portals[id],focus=new THREE.Vector3(...cfg.center);
    setHover(id);el('world').dataset.effect=cfg.effect;
    el('hint').textContent=cfg.label;
    const href=routeURL(id);let committed=false;
    const commit=()=>{
      if(committed||!navigating.current)return;
      committed=true;window.clearTimeout(portalTimeout.current);portalTimeout.current=undefined;
      location.assign(href);
    };
    // A heavily throttled WebGL frame must not trap a visitor in the portal animation.
    portalTimeout.current=window.setTimeout(commit,760);
    move(focus,focus.clone().add(new THREE.Vector3(-focus.x*.1,1.45,7)),.48,commit);
  }
  useCursor(Boolean(hover),'pointer','grab',el('stage'));
  useEffect(()=>{
    const control=controls.current!;
    const meeting=createEncounter(camera,control,model.characters,invalidate);
    encounter.current=meeting;
    const stage=el('stage');
    const zoomOut=el('home-zoom-out') as HTMLButtonElement,zoomIn=el('home-zoom-in') as HTMLButtonElement;
    let relativeZoom=1,zoomTween:gsap.core.Tween|null=null,appliedShift=firstView.shift;
    const project=()=>{camera.updateProjectionMatrix();camera.updateMatrixWorld();invalidate()};
    const zoomStatus=()=>{
      zoomOut.disabled=relativeZoom<=minHomeZoom+1e-4;
      zoomIn.disabled=relativeZoom>=zoomLimit()-1e-4;
      stage.dataset.viewZoom=relativeZoom.toFixed(4);
      stage.dataset.openingZoom=openingZoom().toFixed(4);
    };
    const setZoom=(value:number,smooth=false)=>{
      zoomTween?.kill();
      relativeZoom=THREE.MathUtils.clamp(value,minHomeZoom,zoomLimit());
      const zoom=openingZoom()*relativeZoom;
      zoomStatus();
      if(smooth&&!motion.matches){
        zoomTween=gsap.to(camera,{zoom,duration:.22,ease:'power2.out',onUpdate:project});
      }else{
        camera.zoom=zoom;project();
      }
    };
    const canZoom=()=>mobileView.matches && !navigating.current && !meeting.active;
    zoomOut.onclick=()=>{if(canZoom())setZoom(relativeZoom/zoomStep,true)};
    zoomIn.onclick=()=>{if(canZoom())setZoom(relativeZoom*zoomStep,true)};
    const layout=()=>{
      const view=openingView();
      if(view.shift!==appliedShift&&!meeting.active&&!navigating.current){
        const delta=view.shift-appliedShift;
        camera.position.x+=delta;control.target.x+=delta;control.update();
        appliedShift=view.shift;
      }
      setZoom(mobileView.matches?relativeZoom:1);
    };
    const resize=new ResizeObserver(layout);
    resize.observe(stage);
    mobileView.addEventListener('change',layout);
    window.addEventListener('weird:restored',zoomStatus);

    // Keep gestures independent of orbit damping and never treat a pinch as a hotspot tap.
    const touches=new Map<number,[number,number]>();
    let span=0,pinchZoom=1;
    const separation=()=>{
      const [a,b]=[...touches.values()];
      return a&&b?Math.hypot(a[0]-b[0],a[1]-b[1]):0;
    };
    const pinchStart=(e:PointerEvent)=>{
      if(e.pointerType!=='touch'||!canZoom())return;
      touches.set(e.pointerId,[e.clientX,e.clientY]);
      if(touches.size===2){
        span=Math.max(1,separation());pinchZoom=relativeZoom;
        pinchBlock.current=Infinity;el('tooltip').hidden=true;setHover(null);
      }
    };
    const pinchMove=(e:PointerEvent)=>{
      if(!touches.has(e.pointerId))return;
      touches.set(e.pointerId,[e.clientX,e.clientY]);
      if(span&&canZoom())setZoom(pinchZoom*separation()/span);
    };
    const pinchEnd=(e:PointerEvent)=>{
      if(!touches.delete(e.pointerId))return;
      if(touches.size<2)span=0;
      if(!touches.size&&pinchBlock.current===Infinity)pinchBlock.current=performance.now()+350;
    };
    const clearPinch=()=>{touches.clear();span=0;pinchBlock.current=0};
    stage.addEventListener('pointerdown',pinchStart,true);
    window.addEventListener('pointermove',pinchMove,{passive:true});
    window.addEventListener('pointerup',pinchEnd);
    window.addEventListener('pointercancel',pinchEnd);
    window.addEventListener('blur',clearPinch);

    const setAngle=(d:number)=>{if(navigating.current || encounter.current?.active)return;cameraAnim.current?.kill();control.setAzimuthalAngle(THREE.MathUtils.clamp(control.getAzimuthalAngle()+d,-.48,.48));control.update()};
    el('left').onclick=()=>setAngle(-.16);el('right').onclick=()=>setAngle(.16);
    el('reset').onclick=()=>{
      if(meeting.active){meeting.dismiss();return;}
      window.clearTimeout(portalTimeout.current);portalTimeout.current=undefined;
      navigating.current=false;control.enabled=true;delete el('world').dataset.effect;setHover(null);
      cameraAnim.current?.kill();
      // Consume in-flight drag inertia before returning to the exact opening shot.
      const damping=control.enableDamping;
      control.enableDamping=false;
      control.update();
      const view=openingView();
      camera.position.copy(view.position);
      control.target.copy(view.target);
      appliedShift=view.shift;
      setZoom(1);
      control.update();
      control.enableDamping=damping;
      camera.updateMatrixWorld();
      invalidate();
    };
    const roster = el('cat-picker');
    const choose = (event: MouseEvent) => {
      if (!(event.target instanceof HTMLButtonElement)) return;
      const id = event.target.dataset.cat;
      if (id && catIds.includes(id as CatId)) selectCat(id as CatId);
    };
    roster.addEventListener('click', choose);
    const directoryButton=el('directory-toggle');
    directoryButton.addEventListener('click',meeting.dismiss);

    const returned=(event:PageTransitionEvent)=>{
      if(!event.persisted)return;
      window.clearTimeout(portalTimeout.current);portalTimeout.current=undefined;
      navigating.current=false;delete el('world').dataset.effect;
      meeting.reset();control.enabled=true;setHover(null);
      if(cameraAnim.current){el('reset').click();cameraAnim.current=null;}
    };
    window.addEventListener('pageshow',returned);
    const stop=()=>{if(!navigating.current && !encounter.current?.active)cameraAnim.current?.kill()};control.addEventListener('start',stop);
    if(!motion.matches)for(const action of Object.values(actions))action?.play();
    control.update();camera.updateMatrixWorld();
    layout();
    awaitFirstFrame.current=true;
    invalidate();
    const visibility=()=>{tracking.current={elapsed:0,frames:0,slow:0};setFrameloop(document.hidden?'never':motion.matches?'demand':'always')};
    const motionChanged=()=>{meeting.reset();visibility();invalidate();};
    motion.addEventListener('change',motionChanged);
    document.addEventListener('visibilitychange',visibility);visibility();
    return ()=>{motion.removeEventListener('change',motionChanged);document.removeEventListener('visibilitychange',visibility);control.removeEventListener('start',stop);
      window.clearTimeout(portalTimeout.current);portalTimeout.current=undefined;
      awaitFirstFrame.current=false;
      if(readyFrame.current!==undefined)cancelAnimationFrame(readyFrame.current);
      window.removeEventListener('pageshow',returned);meeting.destroy();encounter.current=null;
      roster.removeEventListener('click',choose);directoryButton.removeEventListener('click',meeting.dismiss);
      cameraAnim.current?.kill();
      for(const action of Object.values(actions))action?.stop();
      el('left').onclick=el('right').onclick=el('reset').onclick=null;
      zoomOut.onclick=zoomIn.onclick=null;
      zoomTween?.kill();resize.disconnect();
      mobileView.removeEventListener('change',layout);
      window.removeEventListener('weird:restored',zoomStatus);
      stage.removeEventListener('pointerdown',pinchStart,true);
      window.removeEventListener('pointermove',pinchMove);
      window.removeEventListener('pointerup',pinchEnd);
      window.removeEventListener('pointercancel',pinchEnd);
      window.removeEventListener('blur',clearPinch);
      clearPinch();

      catIds.forEach(id=>model.characters[id].materials.forEach(m=>m.dispose()));
      model.disposeNight();
      model.social.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();(o.material as THREE.Material).dispose()}});
      const signMaterials=new Set<THREE.Material>();
      for(const props of [model.recruitment,model.platformSigns])props.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();signMaterials.add(o.material as THREE.Material)}});
      for(const mat of signMaterials){if(mat instanceof THREE.MeshBasicMaterial)mat.map?.dispose();mat.dispose()}
    };
  },[model,actions,camera,setFrameloop,invalidate,firstView]);
  useEffect(()=>{
    if (!hover || hover === 'social-x' || hover === 'pump-fun' || hover === 'recruitment' || hover in portals) return;
    const { materials } = model.characters[hover as CatId];
    const tint = new THREE.Color(0x5d7141);
    materials.forEach(m => m.emissive.lerp(tint, .36));
    return () => { materials.forEach(m => m.emissive.copy(m.userData.restGlow)); };
  },[hover,model]);
  useFrame(({clock,gl},dt)=>{
    // useFrame runs before Three draws. Reveal only after a frame with the room and its camera.
    if(awaitFirstFrame.current&&!document.hidden&&!gl.getContext().isContextLost()){
      awaitFirstFrame.current=false;
      readyFrame.current=requestAnimationFrame(()=>{
        if(gl.getContext().isContextLost())awaitFirstFrame.current=true;
        else window.dispatchEvent(new Event('weird:ready'));
      });
    }
    encounter.current?.tick();
    if(!motion.matches){
      const t=clock.elapsedTime;
      catIds.forEach((id, i) => {
        if(encounter.current?.active===id)return;
        const { breath, tail } = model.characters[id];
        breath.scale.y = 1 + .009 * Math.sin(t * 2 + i);
        breath.rotation.x = .012*Math.sin(t*(.88+i*.13)+i);
        if (tail) tail.rotation.y = .065 * Math.sin(t * 1.35);
      });
    }
    if(document.hidden)return;
    const m=tracking.current;m.elapsed+=Math.min(dt,.1);m.frames++;
    if(m.elapsed>=2){const avg=m.elapsed/m.frames;m.slow=avg>.021?m.slow+1:0;
      if(m.slow>=2 && gl.getPixelRatio()>1){setDpr(Math.max(1,gl.getPixelRatio()-.25));m.slow=0}
      m.elapsed=0;m.frames=0;
    }
  });
  function selectCat(id: CatId) {
    if(navigating.current)return;
    el('tooltip').hidden=true;
    if(encounter.current?.active===id && el('stage').dataset.phase==='PROFILE_OPEN')return;
    setHover(null);
    if (roomAudio?.state === 'running' && audioButton.getAttribute('aria-pressed') === 'true') {
      const tone = roomAudio.createOscillator(), volume = roomAudio.createGain();
      const now = roomAudio.currentTime;
      tone.frequency.value = { boss: 196, wick: 294, byte: 392 }[id];
      volume.gain.setValueAtTime(.035, now);
      volume.gain.exponentialRampToValueAtTime(.0001, now + .12);
      tone.connect(volume).connect(roomAudio.destination);
      tone.onended = () => { tone.disconnect(); volume.disconnect(); };
      tone.start(); tone.stop(now + .12);
    }
    encounter.current?.select(id);
  }
  function hotspotAt(e:ThreeEvent<PointerEvent>):Hotspot|null {
    const cat=e.object.userData.catId as CatId|undefined;
    return cat ?? portalAt(e.object,e.point) ?? (isRecruitmentHit(e.object,e.point) ? 'recruitment' : e.object.userData.socialX && xUrl ? 'social-x' : e.object.userData.pumpFun && pumpLink ? 'pump-fun' : null);
  }
  const click=(e:ThreeEvent<MouseEvent>)=>{
    e.stopPropagation();
    if(performance.now()<pinchBlock.current)return;
    if(e.delta>5 || Math.hypot(e.clientX-clickStart.current[0],e.clientY-clickStart.current[1])>5)return;
    if(navigating.current)return;
    const id=e.object.userData.catId as CatId|undefined;
    if(id){selectCat(id);return}
    if(encounter.current?.active)return;
    const portal=portalAt(e.object,e.point);if(portal){navigate(portal);return}
    if(isRecruitmentHit(e.object,e.point)){location.assign(new URL('./recruitment/',location.href));return}
    if(e.object.userData.socialX){activateSocial();return}
    if(e.object.userData.pumpFun) pumpLink?.click();
  };
  return <><NightLighting/>
    <primitive object={model.scene} dispose={null} onClick={click}
      onPointerDown={(e:ThreeEvent<PointerEvent>)=>{
        e.stopPropagation();clickStart.current[0]=e.clientX;clickStart.current[1]=e.clientY;
        if(e.pointerType==='touch' && performance.now()>=pinchBlock.current && !navigating.current && !encounter.current?.active)setHover(hotspotAt(e));
      }}
      onPointerMove={(e:ThreeEvent<PointerEvent>)=>{
        e.stopPropagation();if(navigating.current || encounter.current?.active || e.pointerType==='touch')return;
        const id=hotspotAt(e);
        setHover(id);
        const tip=el('tooltip');
        tip.hidden=!id;
        if(!id)return;
        if(tip.dataset.hotspot!==id){
          const cfg=hoverCues[id];
          tip.dataset.hotspot=id;
          tip.style.setProperty('--cue',cfg.color);
          el('tooltip-index').textContent=cfg.stamp;
          el('tooltip-label').textContent=cfg.label;
          el('tooltip-action').textContent=cfg.action;
        }
        const w=Math.min(220,innerWidth-24), h=83;
        const left=e.clientX+w+18<innerWidth ? e.clientX+16 : e.clientX-w-16;
        const top=e.clientY+h+20<innerHeight ? e.clientY+16 : e.clientY-h-16;
        tip.style.left=Math.max(12,left)+'px';
        tip.style.top=Math.max(12,top)+'px';
      }}
      onPointerOut={()=>{el('tooltip').hidden=true;if(!navigating.current)setHover(null)}}/>
    {hover && <HotspotFrame id={hover}/>}
    <OrbitControls ref={controls} makeDefault target={firstView.target} enableDamping dampingFactor={.09} enablePan={false} enableZoom={false}
      minDistance={5} maxDistance={homeOffset.length()+.01} minPolarAngle={1.24} maxPolarAngle={1.51} minAzimuthAngle={-.48} maxAzimuthAngle={.48}/>
  </>;
}
class Fallback extends React.Component<React.PropsWithChildren,{failed:boolean}> {
  state={failed:false};static getDerivedStateFromError(){return {failed:true}}
  componentDidCatch(){window.dispatchEvent(new Event('weird:unavailable'))}
  render(){return this.state.failed?null:this.props.children}
}
const mobile=matchMedia('(max-width: 760px), (pointer: coarse)').matches;
const maxDpr=mobile?1.5:1.75;
createRoot(el('stage')).render(<Fallback><Canvas shadows="soft" dpr={[1,maxDpr]} gl={{alpha:true,antialias:true,powerPreference:mobile?'default':'high-performance'}} camera={{position:openingView().position.toArray(),near:.05,far:100,fov:homeFraming.fov,zoom:openingZoom()}}
  onCreated={({gl,setDpr,invalidate})=>{
    if(prefersLightweightNight(gl))setDpr(1);
    gl.toneMapping=THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure=1.08;
    gl.domElement.addEventListener('webglcontextlost',()=>window.dispatchEvent(new Event('weird:unavailable')));
    gl.domElement.addEventListener('webglcontextrestored',()=>{
      requestAnimationFrame(()=>requestAnimationFrame(()=>{
        if(gl.getContext().isContextLost())return;
        invalidate();
        window.dispatchEvent(new Event('weird:restored'));
      }));
    });
  }}>
  <Suspense fallback={null}><Room/></Suspense></Canvas></Fallback>);

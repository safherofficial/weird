import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { OrbitControls, useAnimations, useCursor, useGLTF } from '@react-three/drei';
import { DRACOLoader, type OrbitControls as Controls } from 'three-stdlib';
import * as THREE from 'three';
import gsap from 'gsap';

import config from './sections.json';
const departments = config.sections;
const aliases = config.sceneAliases as Record<string, Route>;
type Route = keyof typeof departments;
type Hotspot = Route | 'social-x';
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
const panel = el('directory'), menu = el('directory-toggle');
function directory(open:boolean) {
  panel.hidden = !open; menu.setAttribute('aria-expanded', String(open));
  if(open) el('close-directory').focus(); else menu.focus();
}
// Static directory remains available before WebGL or JavaScript loads.
for (const [id,label] of Object.entries(departments)) {
  const link=el('routes').querySelector<HTMLAnchorElement>('a[href="./'+id+'/"]');
  if(link) { link.href=routeURL(id as Route); link.textContent=label; }
}
const socialButton=el('social-x');
const xUrl=socialURL();
socialButton.textContent=xUrl?'X / OFFICIAL PROFILE':'X / COMING SOON';
function activateSocial(){
  if(xUrl){window.open(xUrl,'_blank','noopener,noreferrer');return}
  el('social-status').textContent='Official X profile coming soon.';
  el('hint').textContent='X — official profile coming soon.';
}
socialButton.onclick=activateSocial;

declare const NATIVE_DRACO: boolean;
const fallbackDecoder = NATIVE_DRACO ? undefined : new DRACOLoader()
  .setDecoderPath('./assets/draco/').setDecoderConfig({type:'js'});
const homePosition = new THREE.Vector3(0,5.65,16.8);
const homeTarget = new THREE.Vector3(0,2.52,-.17);
const homeOffset = homePosition.clone().sub(homeTarget);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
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
    new THREE.MeshStandardMaterial({color:0x111311,roughness:.48,metalness:.48})
  );
  plate.name='WEIRD_X_MOUNT';group.add(plate);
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
    new THREE.MeshStandardMaterial({color:0xf0f0eb,roughness:.32,metalness:.22,emissive:0x151815}));
  mark.name='WEIRD_X_EXTRUDED_MARK';mark.position.z=.061;group.add(mark);
  group.traverse(o=>{o.userData.socialX=true});
  return group;
}
function prepare(source:THREE.Object3D) {
  const scene=source.clone(true);
  const parts:Record<string,THREE.Object3D>={};
  const owned=new Map<string,THREE.MeshStandardMaterial>();
  const byRoute=new Map<Route,Set<THREE.MeshStandardMaterial>>();
  for(const node of [...scene.children]) if(node.name.startsWith('CHIEF_EDITOR_')){
    const name=node.name.toLowerCase();
    parts[/glasses/.test(name)?'glasses':/hat|cap/.test(name)?'hat':/tail/.test(name)?'tail':'body']=node;
  }
  scene.traverse(node=>{
    if(!(node instanceof THREE.Mesh))return;
    let parent:THREE.Object3D|null=node,route:Route|undefined,boss=false;
    while(parent){const raw=parent.userData.web_route?.replace(/\/$/,'');if(typeof raw==='string'){const target=aliases[raw]??raw;if(Object.hasOwnProperty.call(departments,target))route ||= target as Route;}boss ||= parent.name.startsWith('CHIEF_EDITOR_');parent=parent.parent}
    if(!route || !(route in departments))return;
    node.userData.route=route;node.userData.boss=boss;
    const mats=byRoute.get(route)??new Set();byRoute.set(route,mats);
    function tune(m:THREE.Material){
      if(!(m instanceof THREE.MeshStandardMaterial))return m;
      const key=route+'-'+m.uuid;let clone=owned.get(key);
      if(!clone){clone=m.clone();owned.set(key,clone);
        if(/Vinyl/i.test(m.name)){clone.roughness=.49;clone.metalness=.025}
        if(/smoke graphite/i.test(m.name)){clone.roughness=.22;clone.metalness=.15}
        clone.userData.restGlow=clone.emissive.clone();
      }mats.add(clone);return clone;
    }
    node.material=Array.isArray(node.material)?node.material.map(tune):tune(node.material);
  });
  const boss=new THREE.Group(),breath=new THREE.Group();scene.add(boss);boss.add(breath);
  const box=locationOf(parts.body),focus=box.getCenter(new THREE.Vector3());
  boss.position.set(focus.x,box.min.y,focus.z);scene.updateMatrixWorld(true);
  function pivot(o:THREE.Object3D,point:THREE.Vector3){
    const wrapper=new THREE.Group();wrapper.position.copy(breath.worldToLocal(point));breath.add(wrapper);wrapper.attach(o);return wrapper;
  }
  breath.attach(parts.body);
  const accents=[parts.glasses,parts.hat].filter(Boolean).map(o=>pivot(o,locationOf(o).getCenter(new THREE.Vector3())));
  let tail:THREE.Group|undefined;
  if(parts.tail){const bounds=locationOf(parts.tail),p=bounds.getCenter(new THREE.Vector3());p.lerp(focus,.5);p.clamp(bounds.min,bounds.max);tail=pivot(parts.tail,p)}
  const social=makeSocialSign();scene.add(social);
  return {scene,boss,breath,accents,tail,focus,owned,byRoute,social};
}

function Room(){
  const gltf=useGLTF('./assets/newsroom-with-chief.glb', NATIVE_DRACO ? './assets/draco/' : false, true, loader => { if(fallbackDecoder)loader.setDRACOLoader(fallbackDecoder) });
  const model=useMemo(()=>prepare(gltf.scene),[gltf.scene]);
  const {actions}=useAnimations(gltf.animations,model.scene);
  const camera=useThree(s=>s.camera) as THREE.PerspectiveCamera;
  const setDpr=useThree(s=>s.setDpr);
  const setFrameloop=useThree(s=>s.setFrameloop);
  const controls=useRef<Controls>(null),context=useRef<gsap.Context|null>(null);
  const timeline=useRef<gsap.core.Timeline|null>(null),cameraAnim=useRef<gsap.core.Timeline|null>(null);
  const tracking=useRef({elapsed:0,frames:0,slow:0}),clickStart=useRef([0,0]);
  const [hover,setHover]=useState<Hotspot|null>(null);
  useCursor(Boolean(hover),'pointer','grab',el('stage'));
  useEffect(()=>{
    const ctx=gsap.context(()=>{});context.current=ctx;
    const control=controls.current!;
    const setAngle=(d:number)=>{cameraAnim.current?.kill();control.setAzimuthalAngle(THREE.MathUtils.clamp(control.getAzimuthalAngle()+d,-.48,.48));control.update()};
    el('left').onclick=()=>setAngle(-.16);el('right').onclick=()=>setAngle(.16);
    el('reset').onclick=()=>{cameraAnim.current?.kill();camera.position.copy(homePosition);control.target.copy(homeTarget);control.update();el('enter-editorial').hidden=true};
    const stop=()=>cameraAnim.current?.kill();control.addEventListener('start',stop);
    if(!reduced)for(const action of Object.values(actions))action?.play();
    el('loader').hidden=true;
    window.dispatchEvent(new Event('weird:ready'));
    const visibility=()=>{tracking.current={elapsed:0,frames:0,slow:0};setFrameloop(document.hidden?'never':'always')};
    document.addEventListener('visibilitychange',visibility);visibility();
    return ()=>{document.removeEventListener('visibilitychange',visibility);ctx.revert();context.current=null;control.removeEventListener('start',stop);
      for(const action of Object.values(actions))action?.stop();
      el('left').onclick=el('right').onclick=el('reset').onclick=null;
      model.owned.forEach(m=>m.dispose());
      model.social.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();(o.material as THREE.Material).dispose()}});
    };
  },[model,actions,camera,setFrameloop]);
  useEffect(()=>{
    const materials=hover&&hover!=='social-x'&&model.byRoute.get(hover);if(!materials)return;
    const tint=new THREE.Color(0x5d7141);materials.forEach(m=>m.emissive.lerp(tint,.22));
    return ()=>{materials.forEach(m=>m.emissive.copy(m.userData.restGlow))};
  },[hover,model]);
  useFrame(({clock,gl},dt)=>{
    if(!reduced){const t=clock.elapsedTime;model.breath.scale.y=1+.009*Math.sin(t*2);if(model.tail)model.tail.rotation.y=.065*Math.sin(t*1.35)}
    if(document.hidden)return;
    const m=tracking.current;m.elapsed+=Math.min(dt,.1);m.frames++;
    if(m.elapsed>=2){const avg=m.elapsed/m.frames;m.slow=avg>.021?m.slow+1:0;
      if(m.slow>=2 && gl.getPixelRatio()>1){setDpr(Math.max(1,gl.getPixelRatio()-.25));m.slow=0}
      m.elapsed=0;m.frames=0;
    }
  });
  const click=(e:ThreeEvent<MouseEvent>)=>{
    e.stopPropagation();
    if(e.delta>5 || Math.hypot(e.clientX-clickStart.current[0],e.clientY-clickStart.current[1])>5)return;
    if(e.object.userData.socialX){activateSocial();return}
    const {route,boss}=e.object.userData;if(!route)return;
    if(!boss){location.assign(routeURL(route));return}
    const control=controls.current!;el('enter-editorial').hidden=false;
    context.current?.kill(false);
    context.current?.add(()=>{
      timeline.current?.kill();cameraAnim.current?.kill();
      if(!reduced){
        const t=gsap.timeline();timeline.current=t;
        t.to(model.boss.scale,{x:1.04,y:.94,z:1.04,duration:.10}).to(model.boss.scale,{x:1,y:1,z:1,duration:.85,ease:'elastic.out(1, 0.3)'});
        model.accents.forEach((g,i)=>{const rest=g.userData.restY??(g.userData.restY=g.position.y);const at=.09+i*.055;
          t.to(g.position,{y:rest+.105,duration:.13},at).to(g.position,{y:rest,duration:.65,ease:'elastic.out(1, 0.3)'},at+.13);
          t.to(g.rotation,{z:-.045,duration:.13},at).to(g.rotation,{z:0,duration:.65,ease:'elastic.out(1, 0.3)'},at+.13);
        });
      }
      const focus=model.focus,duration=reduced?0:.85;
      cameraAnim.current=gsap.timeline({defaults:{duration,ease:'power2.inOut'},onUpdate:()=>control.update()})
        .to(control.target,{x:focus.x,y:focus.y,z:focus.z},0)
        .to(camera.position,{x:focus.x+.25,y:focus.y+1.12,z:focus.z+6.6},0);
    });
  };
  return <><hemisphereLight args={[0xfff0d7,0x59665d,1.52]}/><directionalLight color="#dceaff" intensity={2.25} position={[-6,8,5]}/>
    <primitive object={model.scene} dispose={null} onClick={click}
      onPointerDown={(e:ThreeEvent<PointerEvent>)=>{clickStart.current[0]=e.clientX;clickStart.current[1]=e.clientY}}
      onPointerMove={(e:ThreeEvent<PointerEvent>)=>{e.stopPropagation();setHover(e.object.userData.socialX?'social-x':e.object.userData.route??null)}}
      onPointerOut={()=>setHover(null)}/>
    <OrbitControls ref={controls} makeDefault target={homeTarget} enableDamping dampingFactor={.09} enablePan={false} enableZoom={false}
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
createRoot(el('stage')).render(<Fallback><Canvas dpr={[1,maxDpr]} gl={{alpha:true,antialias:true,powerPreference:mobile?'default':'high-performance'}} camera={{position:homePosition.toArray(),near:.05,far:100,fov:44.5793}}
  onCreated={({gl})=>{gl.toneMapping=THREE.ACESFilmicToneMapping;gl.toneMappingExposure=1.08;gl.domElement.addEventListener('webglcontextlost',()=>window.dispatchEvent(new Event('weird:unavailable')),{once:true})}}>
  <Suspense fallback={null}><Room/></Suspense></Canvas></Fallback>);

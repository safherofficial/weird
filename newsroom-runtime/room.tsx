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
import { cats, portals, portalAt, type Portal } from './interactions';
type CatId = keyof typeof cats;
type Hotspot = CatId | Portal | 'social-x';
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
const socialButton=el('social-x');
const xUrl=socialURL();
socialButton.textContent=xUrl?'X / OFFICIAL PROFILE':'X / COMING SOON';
function activateSocial(){
  if(xUrl){window.open(xUrl,'_blank','noopener,noreferrer');return}
  el('social-status').textContent='Official X profile coming soon.';
  el('hint').textContent='X — official profile coming soon.';
}
socialButton.onclick=activateSocial;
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
function prepareCat(scene: THREE.Object3D, id: CatId) {
  const parts = scene.children.filter(node => node.name.startsWith(cats[id].prefix));
  const body = id === 'boss' ? parts.find(node => node.name.includes('_Body_')) : parts[0];
  if (!body) throw new Error('Missing newsroom cat: ' + id);

  const bounds = locationOf(body);
  const focus = bounds.getCenter(new THREE.Vector3());
  const cat = new THREE.Group();
  const breath = new THREE.Group();
  cat.position.copy(focus);
  cat.position.y = bounds.min.y;
  scene.add(cat);
  cat.add(breath);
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
  return { cat, breath, focus, accents, tail, materials };
}

function prepare(source: THREE.Object3D) {
  const scene = source.clone(true);
  const characters = {
    boss: prepareCat(scene, 'boss'),
    wick: prepareCat(scene, 'wick'),
    byte: prepareCat(scene, 'byte'),
  };
  const social = makeSocialSign();
  scene.add(social);
  return { scene, characters, social };
}

function reactToClick(id: CatId, character: ReturnType<typeof prepareCat>) {
  const { cat, accents } = character;
  const reaction = gsap.timeline();
  if (id === 'boss') {
    reaction.to(cat.scale, { x: 1.04, y: .94, z: 1.04, duration: .10 })
      .to(cat.scale, { x: 1, y: 1, z: 1, duration: .85, ease: 'elastic.out(1, 0.3)' });
    accents.forEach((accent, i) => {
      const restY = accent.position.y;
      const at = .09 + i * .055;
      reaction.to(accent.position, { y: restY + .105, duration: .13 }, at)
        .to(accent.position, { y: restY, duration: .65, ease: 'elastic.out(1, 0.3)' }, at + .13)
        .to(accent.rotation, { z: -.045, duration: .13 }, at)
        .to(accent.rotation, { z: 0, duration: .65, ease: 'elastic.out(1, 0.3)' }, at + .13);
    });
  } else if (id === 'wick') {
    // A quick hop and two staggered landings, like a volatile candle.
    reaction.to(cat.scale, { x: 1.08, y: .88, z: 1.08, duration: .12 })
      .to(cat.position, { y: cat.position.y + .31, duration: .18, ease: 'power2.out' })
      .to(cat.scale, { x: .96, y: 1.08, z: .96, duration: .16 }, '<')
      .to(cat.position, { y: cat.position.y, duration: .32, ease: 'bounce.out' }, .30)
      .to(cat.scale, { x: 1, y: 1, z: 1, duration: .40, ease: 'elastic.out(1, 0.5)' }, .43);
  } else {
    // A sideways study of the visitor, followed by two short nods.
    reaction.to(cat.rotation, { y: -.22, z: .15, duration: .23, ease: 'power2.out' })
      .to(cat.rotation, { x: .14, duration: .12, repeat: 3, yoyo: true }, .22)
      .to(cat.rotation, { y: 0, z: 0, duration: .30, ease: 'power2.inOut' }, .66);
  }
  return reaction;
}

function PortalFrame({id}:{id:Portal}){
  const cfg=portals[id];
  const edges=useMemo(()=>{
    const box=new THREE.BoxGeometry(...cfg.size);
    const geometry=new THREE.EdgesGeometry(box);box.dispose();return geometry;
  },[cfg]);
  useEffect(()=>()=>edges.dispose(),[edges]);
  const steam=useRef<THREE.Group>(null);
  const mist=useMemo(()=>{
    if(id!=='community' || reduced)return null;
    const canvas=document.createElement('canvas');canvas.width=canvas.height=32;
    const ctx=canvas.getContext('2d')!;
    const fade=ctx.createRadialGradient(16,16,0,16,16,16);
    fade.addColorStop(0,'white');fade.addColorStop(1,'transparent');
    ctx.fillStyle=fade;ctx.fillRect(0,0,32,32);
    return new THREE.CanvasTexture(canvas);
  },[id]);
  useEffect(()=>()=>mist?.dispose(),[mist]);
  useFrame(({clock})=>{
    if(!steam.current)return;
    steam.current.children.forEach((sprite,i)=>{
      const phase=(clock.elapsedTime*1.35+i/3)%1;
      sprite.position.set(Math.sin(phase*3+i)*.12,.52+phase*.66,.32);
      sprite.scale.set(.09+phase*.14,.12+phase*.22,1);
      ((sprite as THREE.Sprite).material).opacity=.19*Math.sin(Math.PI*phase);
    });
  });
  return <><lineSegments position={new THREE.Vector3(...cfg.center)} geometry={edges} raycast={()=>{}}>
    <lineBasicMaterial color={cfg.color} transparent opacity={.55}/>
  </lineSegments>
  {id==='community' && !reduced && <group ref={steam} position={new THREE.Vector3(...cfg.center)}>
    {[0,1,2].map(i=><sprite key={i} raycast={()=>{}}><spriteMaterial map={mist} color="#eddfce" transparent depthWrite={false} opacity={0}/></sprite>)}
  </group>}</>;
}

function Room(){
  const gltf=useGLTF('./assets/newsroom-with-chief.glb', NATIVE_DRACO ? './assets/draco/' : false, true, loader => { if(fallbackDecoder)loader.setDRACOLoader(fallbackDecoder) });
  const model=useMemo(()=>prepare(gltf.scene),[gltf.scene]);
  const {actions}=useAnimations(gltf.animations,model.scene);
  const camera=useThree(s=>s.camera) as THREE.PerspectiveCamera;
  const setDpr=useThree(s=>s.setDpr);
  const setFrameloop=useThree(s=>s.setFrameloop);
  const controls=useRef<Controls>(null);
  const timeline=useRef<gsap.core.Timeline|null>(null),cameraAnim=useRef<gsap.core.Timeline|null>(null);
  const tracking=useRef({elapsed:0,frames:0,slow:0}),clickStart=useRef([0,0]);
  const [hover,setHover]=useState<Hotspot|null>(null);
  const [selected,setSelected]=useState<CatId|null>(null);
  const [replay,setReplay]=useState(0);
  const navigating=useRef(false);
  const previous=useRef<{position:THREE.Vector3,target:THREE.Vector3}|null>(null);
  const dialog=el('profile-card') as HTMLDialogElement;
  function move(focus:THREE.Vector3, position:THREE.Vector3, duration:number, done?:()=>void){
    const control=controls.current!;
    cameraAnim.current?.kill();
    const stage=el('stage');
    function settled(){
      camera.updateMatrixWorld();
      stage.dataset.camera='ready';
      done?.();
    }
    if(reduced){
      control.target.copy(focus);camera.position.copy(position);control.update();settled();
      return;
    }
    stage.dataset.camera='moving';
    cameraAnim.current=gsap.timeline({defaults:{duration,ease:'power2.inOut'},onUpdate:()=>control.update(),onComplete:settled,onInterrupt:()=>{stage.dataset.camera='ready'}})
      .to(control.target,{x:focus.x,y:focus.y,z:focus.z},0)
      .to(camera.position,{x:position.x,y:position.y,z:position.z},0);
  }
  function restore(){
    const saved=previous.current;previous.current=null;
    setSelected(null);timeline.current?.revert();timeline.current=null;
    if(saved)move(saved.target,saved.position,.42);
  }
  function navigate(id:Portal){
    if(navigating.current)return;
    navigating.current=true;controls.current!.enabled=false;el('tooltip').hidden=true;
    const cfg=portals[id],focus=new THREE.Vector3(...cfg.center);
    setHover(id);el('world').dataset.effect=cfg.effect;
    el('hint').textContent=cfg.label;
    move(focus,focus.clone().add(new THREE.Vector3(-focus.x*.1,1.45,7)),.48,()=>location.assign(routeURL(id)));
  }
  useCursor(Boolean(hover),'pointer','grab',el('stage'));
  useEffect(()=>{
    const control=controls.current!;
    const setAngle=(d:number)=>{if(navigating.current || previous.current)return;cameraAnim.current?.kill();control.setAzimuthalAngle(THREE.MathUtils.clamp(control.getAzimuthalAngle()+d,-.48,.48));control.update()};
    el('left').onclick=()=>setAngle(-.16);el('right').onclick=()=>setAngle(.16);
    el('reset').onclick=()=>{
      previous.current=null;navigating.current=false;control.enabled=true;delete el('world').dataset.effect;setHover(null);
      cameraAnim.current?.kill();
      timeline.current?.revert();
      timeline.current = null;
      camera.position.copy(homePosition);
      control.target.copy(homeTarget);
      control.update();
      camera.updateMatrixWorld();
      setSelected(null);
    };
    const roster = el('cat-picker');
    const choose = (event: MouseEvent) => {
      if (!(event.target instanceof HTMLButtonElement)) return;
      const id = event.target.dataset.cat;
      if (id && catIds.includes(id as CatId)) selectCat(id as CatId);
    };
    roster.addEventListener('click', choose);
    dialog.addEventListener('close',restore);
    const returned=(event:PageTransitionEvent)=>{
      if(!event.persisted)return;
      navigating.current=false;delete el('world').dataset.effect;
      if(dialog.open)dialog.close();
      el('reset').click();setHover(null);
    };
    window.addEventListener('pageshow',returned);
    const stop=()=>{if(!navigating.current && !previous.current)cameraAnim.current?.kill()};control.addEventListener('start',stop);
    if(!reduced)for(const action of Object.values(actions))action?.play();
    control.update();camera.updateMatrixWorld();
    el('loader').hidden=true;
    window.dispatchEvent(new Event('weird:ready'));
    const visibility=()=>{tracking.current={elapsed:0,frames:0,slow:0};setFrameloop(document.hidden?'never':reduced?'demand':'always')};
    document.addEventListener('visibilitychange',visibility);visibility();
    return ()=>{document.removeEventListener('visibilitychange',visibility);control.removeEventListener('start',stop);
      window.removeEventListener('pageshow',returned);dialog.removeEventListener('close',restore);
      roster.removeEventListener('click',choose);
      timeline.current?.revert();
      cameraAnim.current?.kill();
      for(const action of Object.values(actions))action?.stop();
      el('left').onclick=el('right').onclick=el('reset').onclick=null;
      catIds.forEach(id=>model.characters[id].materials.forEach(m=>m.dispose()));
      model.social.traverse(o=>{if(o instanceof THREE.Mesh){o.geometry.dispose();(o.material as THREE.Material).dispose()}});
    };
  },[model,actions,camera,setFrameloop]);
  useEffect(()=>{
    if (!hover || hover === 'social-x' || hover in portals) return;
    const { materials } = model.characters[hover as CatId];
    const tint = new THREE.Color(0x5d7141);
    materials.forEach(m => m.emissive.lerp(tint, .36));
    return () => { materials.forEach(m => m.emissive.copy(m.userData.restGlow)); };
  },[hover,model]);
  useEffect(() => {

    const hint = el('hint');

    el('cat-picker').querySelectorAll('button').forEach(button => {
      if (button.dataset.cat === selected) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
    if (!selected) {
      hint.textContent = 'Meet the cats or explore the sign, litter tray, coffee machine and policy board.';
      return;
    }

    const profile=cats[selected];
    hint.textContent=profile.name;
    dialog.querySelectorAll<HTMLElement>('.cat-profile').forEach(card=>{card.hidden=card.id!=='author-'+selected});
    dialog.setAttribute('aria-label',profile.name+' · Newsroom profile');
    timeline.current?.revert();
    cameraAnim.current?.kill();
    const character = model.characters[selected];
    timeline.current = reduced ? null : reactToClick(selected, character);

    const focus = character.focus.clone();
    const narrow = camera.aspect < .75;
    // The correspondent bounds include a tail to the left of the face.
    if (selected !== 'boss') focus.x += selected === 'byte' ? .43 : .30;
    const position=focus.clone().add(new THREE.Vector3(profile.offset,1.12,profile.distance+(narrow?1.4:0)));
    move(focus,position,.65);
    if(!dialog.open)dialog.showModal();
  }, [selected,replay,model,camera]);
  useFrame(({clock,gl},dt)=>{
    if(!reduced){
      const t=clock.elapsedTime;
      catIds.forEach((id, i) => {
        const { breath, tail } = model.characters[id];
        breath.scale.y = 1 + .009 * Math.sin(t * 2 + i);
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
    previous.current ??= {position:camera.position.clone(),target:controls.current!.target.clone()};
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
    setSelected(id);
    setReplay(count => count + 1);
  }
  const click=(e:ThreeEvent<MouseEvent>)=>{
    e.stopPropagation();
    if(e.delta>5 || Math.hypot(e.clientX-clickStart.current[0],e.clientY-clickStart.current[1])>5)return;
    if(navigating.current || previous.current)return;
    const portal=portalAt(e.object,e.point);if(portal){navigate(portal);return}
    if(e.object.userData.socialX){activateSocial();return}
    const id = e.object.userData.catId as CatId | undefined;
    if (id) selectCat(id);
  };
  return <><hemisphereLight args={[0xfff0d7,0x59665d,1.52]}/><directionalLight color="#dceaff" intensity={2.25} position={[-6,8,5]}/>
    <primitive object={model.scene} dispose={null} onClick={click}
      onPointerDown={(e:ThreeEvent<PointerEvent>)=>{e.stopPropagation();clickStart.current[0]=e.clientX;clickStart.current[1]=e.clientY}}
      onPointerMove={(e:ThreeEvent<PointerEvent>)=>{e.stopPropagation();if(navigating.current || previous.current)return;
        const portal=portalAt(e.object,e.point);
        setHover(portal??(e.object.userData.socialX?'social-x':e.object.userData.catId??null));
        const tip=el('tooltip');tip.hidden=!portal;
        if(portal){tip.textContent=portals[portal].label;tip.style.left=Math.max(8,Math.min(innerWidth-168,e.clientX+12))+'px';tip.style.top=Math.min(innerHeight-46,e.clientY+14)+'px';tip.dataset.effect=portals[portal].effect}
      }}
      onPointerOut={()=>{el('tooltip').hidden=true;if(!navigating.current)setHover(null)}}/>
    {hover && hover in portals && <PortalFrame id={hover as Portal}/>}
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

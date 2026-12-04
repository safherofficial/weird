import gsap from 'gsap';
import {Color, Group, MathUtils, PerspectiveCamera, Quaternion, Vector3} from 'three';
import type {MeshStandardMaterial} from 'three';
import type {OrbitControls} from 'three-stdlib';
import {cats} from './interactions';

export type CatId = keyof typeof cats;
type Phase = 'WORKING' | 'AWARENESS' | 'TURNING' | 'FOCUSING' | 'INTRO_ANIMATION' |
  'PROFILE_OPEN' | 'PROFILE_CLOSING' | 'RETURNING';
type Timeline = gsap.core.Timeline;
export type Rig = {
  cat: Group;
  pose: Group;
  focus: Vector3;
  glasses?: Group;
  materials: Map<unknown, MeshStandardMaterial>;
};

// The authored face axes are measured from the torso to the lenses/eyes in the GLB.
// A second, local pivot carries the signature so a tilt never changes the seat anchor.
const performances = {
  boss: {front: -.68, side: -.46, turn: .54, tint: 0xe7be77,
    sign(t: Timeline, rig: Rig) {
      t.to(rig.pose.rotation,{z:-.047,x:-.037,duration:.20},0);
      if (rig.glasses) t.to(rig.glasses.rotation,{x:-.085,duration:.11},.02)
        .to(rig.glasses.rotation,{x:-.025,duration:.13},.13);
    }},
  wick: {front: .61, side: .92, turn: .41, tint: 0xe89dcf,
    sign(t: Timeline, rig: Rig) {
      t.to(rig.pose.rotation,{z:.072,x:-.045,duration:.13},0)
        .to(rig.pose.rotation,{z:.039,x:.012,duration:.17},.13);
    }},
  byte: {front: -.61, side: -.86, turn: .37, tint: 0x66e6d9,
    sign(t: Timeline, rig: Rig) {
      t.to(rig.pose.rotation,{z:-.075,x:.058,duration:.13},0)
        .to(rig.pose.rotation,{x:-.028,duration:.14},.13);
    }},
} satisfies Record<CatId,{front:number;side:number;turn:number;tint:number;sign(t:Timeline,r:Rig):void}>;

type Shot = {position:Vector3; target:Vector3; rotation:Quaternion; view:PerspectiveCamera['view']; enabled:boolean};
const axis = new Vector3(0,1,0);
const identity = new Quaternion();
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function createEncounter(camera:PerspectiveCamera, control:OrbitControls, rigs:Record<CatId,Rig>, invalidate:()=>void) {
  const stage = document.getElementById('stage')!;
  const dialog = document.getElementById('profile-card') as HTMLDialogElement;
  const picker = document.getElementById('cat-picker')!;
  const hint = document.getElementById('hint')!;
  const defaultHint = 'Meet the cats or explore the sign, litter tray, coffee machine and policy board.';
  let phase:Phase='WORKING', active:CatId|null=null, queued:CatId|null=null;
  let saved:Shot|null=null, trigger:HTMLElement|null=null, animation:Timeline|undefined;
  let started=0;
  const frame={focus:0,turn:0,light:0};
  const aim=new Vector3(), eye=new Vector3(), facing=new Quaternion(), tint=new Color();

  function state(next:Phase) {
    phase=next;
    stage.dataset.phase=next;
    stage.dataset.camera=next==='WORKING'||next==='PROFILE_OPEN'?'ready':'moving';
  }
  function draw() {
    if (!active||!saved) return;
    const rig=rigs[active], perf=performances[active];
    const {clientWidth:w,clientHeight:h}=stage;
    if (!w||!h) return;
    const sheet=w<=700 && h>w;
    // Keep the face in the open part of the canvas beside the file (above it on phones).
    const offsetX=sheet?0:Math.min(.24,190/w);
    const offsetY=sheet ? .235 : 0;
    const distance=sheet?Math.max(7.5,4.35/(w/h)):cats[active].distance;
    aim.copy(rig.focus);
    eye.copy(aim);
    eye.x+=perf.side;
    eye.y+=1.08;
    eye.z+=distance;
    camera.position.lerpVectors(saved.position,eye,frame.focus);
    control.target.lerpVectors(saved.target,aim,frame.focus);
    camera.lookAt(control.target);
    camera.setViewOffset(w,h,w*offsetX*frame.focus,h*offsetY*frame.focus,w,h);
    camera.updateMatrixWorld();
    const dx=camera.position.x-rig.cat.position.x, dz=camera.position.z-rig.cat.position.z;
    // Looking from an off-centre seat pivot: correct the bearing to the actual face axis.
    const lateral=(rig.focus.x-rig.cat.position.x)*Math.cos(perf.front)
      -(rig.focus.z-rig.cat.position.z)*Math.sin(perf.front);
    const yaw=Math.atan2(dx,dz)-Math.asin(MathUtils.clamp(lateral/Math.hypot(dx,dz),-1,1));
    facing.setFromAxisAngle(axis,MathUtils.euclideanModulo(yaw-perf.front+Math.PI,Math.PI*2)-Math.PI);
    rig.cat.quaternion.slerpQuaternions(identity,facing,frame.turn);
    tint.setHex(perf.tint);
    rig.materials.forEach(m=>m.emissive.copy(m.userData.restGlow).lerp(tint,frame.light*.065));
    invalidate();
  }
  function resetRig(id:CatId) {
    const rig=rigs[id];
    rig.cat.quaternion.identity();
    rig.pose.quaternion.identity();
    rig.glasses?.quaternion.identity();
    rig.materials.forEach(m=>m.emissive.copy(m.userData.restGlow));
  }
  function restoreCamera() {
    if (!saved) return;
    camera.position.copy(saved.position);
    camera.quaternion.copy(saved.rotation);
    control.target.copy(saved.target);
    camera.view=saved.view;
    camera.aspect=stage.clientWidth/stage.clientHeight;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    control.enabled=saved.enabled;
    invalidate();
  }
  function finish(refocus:boolean) {
    animation?.kill();
    animation=undefined;
    if(dialog.open) dialog.close();
    if(active) resetRig(active);
    restoreCamera();
    const next=queued, previousTrigger=trigger;
    active=null; queued=null; saved=null; trigger=null;
    Object.assign(frame,{focus:0,turn:0,light:0});
    delete dialog.dataset.closing;
    delete stage.dataset.character;
    picker.querySelector('[aria-current]')?.removeAttribute('aria-current');
    state('WORKING');
    hint.textContent=defaultHint;
    if(next) select(next);
    else if(refocus) previousTrigger?.focus({preventScroll:true});
  }
  function reveal(id:CatId) {
    state('PROFILE_OPEN');
    dialog.dataset.cat=id;
    dialog.setAttribute('aria-label',cats[id].name+' · Personnel file');
    dialog.querySelectorAll<HTMLElement>('.cat-profile').forEach(p=>p.hidden=p.id!=='author-'+id);
    dialog.scrollTop=0;
    dialog.show();
    dialog.querySelector<HTMLButtonElement>('.file-close')!.focus({preventScroll:true});
  }
  function select(id:CatId) {
    if(active) {
      if(phase==='PROFILE_CLOSING'||phase==='RETURNING') queued=id;
      else if(id!==active) {queued=id; close();}
      return;
    }
    active=id;
    saved={position:camera.position.clone(),target:control.target.clone(),rotation:camera.quaternion.clone(),
      view:camera.view?{...camera.view}:null,enabled:control.enabled};
    // Drain any last drag damping delta, then restore the exact sampled shot.
    const damping=control.enableDamping;
    control.enableDamping=false; control.update(); control.enableDamping=damping;
    control.enabled=false;
    trigger=document.activeElement instanceof HTMLElement && document.activeElement!==document.body
      ? document.activeElement : picker.querySelector('[data-cat="'+id+'"]');
    stage.dataset.character=id;
    picker.querySelector('[data-cat="'+id+'"]')?.setAttribute('aria-current','true');
    hint.textContent=cats[id].name;
    state('AWARENESS');
    const rig=rigs[id], perf=performances[id];
    if(reduced()) {
      Object.assign(frame,{focus:1,turn:1,light:1});
      draw(); reveal(id); return;
    }
    started=performance.now();
    const t=animation=gsap.timeline({paused:true,defaults:{ease:'sine.inOut'},onUpdate:draw});
    t.to(rig.pose.rotation,{x:-.028,duration:.10},0)
      .call(()=>state('TURNING'),[],.10)
      .to(frame,{turn:1,duration:perf.turn},.10)
      .call(()=>state('FOCUSING'),[],.13)
      .to(frame,{focus:1,light:1,duration:perf.turn+.02},.12);
    const signature=gsap.timeline();
    perf.sign(signature,rig);
    t.call(()=>state('INTRO_ANIMATION'),[],.14+perf.turn)
      .add(signature,.14+perf.turn)
      .call(()=>reveal(id));
    draw();
  }
  function close() {
    if(!active||phase==='RETURNING'||phase==='PROFILE_CLOSING') return;
    animation?.kill();
    const rig=rigs[active];
    state('PROFILE_CLOSING');
    dialog.dataset.closing='true';
    if(reduced()) {finish(true);return;}
    started=performance.now();
    const t=animation=gsap.timeline({paused:true,defaults:{ease:'sine.inOut'},onUpdate:draw,onComplete:()=>finish(true)});
    const start=dialog.open ? .09 : 0;
    t.call(()=>{if(dialog.open) dialog.close(); state('RETURNING');},[],start)
      .to(frame,{focus:0,turn:0,light:0,duration:.36},start)
      .to(rig.pose.rotation,{x:0,y:0,z:0,duration:.25},start);
    if(rig.glasses)t.to(rig.glasses.rotation,{x:0,y:0,z:0,duration:.17},start);
  }
  // Drive GSAP from the existing render loop. A dropped GPU frame must not extend
  // the interaction through GSAP's global lag smoothing.
  function tick() {
    if(animation && phase!=='PROFILE_OPEN') animation.totalTime((performance.now()-started)/1000,false);
  }
  function dismiss() {queued=null;close();}
  function reset() {queued=null; if(active)finish(false);}
  function key(e:KeyboardEvent) {
    if(active && e.key==='Escape'){e.preventDefault();dismiss();}
  }
  const button=dialog.querySelector<HTMLButtonElement>('.file-close')!;
  button.addEventListener('click',dismiss);
  window.addEventListener('keydown',key);
  window.addEventListener('resize',draw);
  window.addEventListener('pagehide',reset);
  state('WORKING');
  return {select,dismiss,reset,tick,get active(){return active;},destroy(){
    reset();button.removeEventListener('click',dismiss);window.removeEventListener('keydown',key);
    window.removeEventListener('resize',draw);window.removeEventListener('pagehide',reset);
  }};
}

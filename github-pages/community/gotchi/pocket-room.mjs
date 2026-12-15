import {stages,aimPoint,startRun,tickRun} from './laser-arcade.mjs';
const clamp = (n, low, high) => Math.min(high, Math.max(low,n));
const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
const home={x:.49,y:.63};
const ink=['#dfbc61','#a4bc83','#f08d69','#b0c9d6'];
const temperaments=[
  {name:'Grumblepaw',pet:'A very reluctant purr.',mood:'huff',meal:'Inspects the bowl like a suspicious receipt.'},
  {name:'Velvet Gremlin',pet:'Head bump. You’ve been claimed.',mood:'purr',meal:'A polite sniff, then absolute demolition.'},
  {name:'Candle Chaser',pet:'Zoomies. Zero explanation.',mood:'zoom',meal:'The bowl is a market order.'},
  {name:'Midnight Auditor',pet:'One slow blink. Review complete.',mood:'purr',meal:'Counts the kibble. Twice.'},
];
const icons={
 food:'<svg viewBox="0 0 64 48"><path d="M12 19h40l7 18c0 8-54 8-54 0z" fill="#515d39" stroke="#262c23" stroke-width="2"/><ellipse cx="32" cy="21" rx="22" ry="9" fill="#b9c68a" stroke="#222c1c" stroke-width="2"/><ellipse cx="32" cy="22" rx="17" ry="6" fill="#775331"/><path d="m19 21 5-2 2 3m5-4 4 4 4-2m4 1 4 1" stroke="#e5b16b" stroke-width="3" stroke-linecap="round"/><path d="M13 34q19 9 38 0" fill="none" stroke="#dae2ad" opacity=".7" stroke-width="2"/></svg>',
 water:'<svg viewBox="0 0 64 48"><path d="M12 20h40l7 17c0 8-54 8-54 0z" fill="#4a6966" stroke="#28352e" stroke-width="2"/><ellipse cx="32" cy="21" rx="22" ry="9" fill="#96b9ac" stroke="#263b31" stroke-width="2"/><ellipse cx="32" cy="23" rx="19" ry="6" fill="#71bac2"/><path d="M17 23q6 4 18 2m4-8 8 3" fill="none" stroke="#e2f5e1" stroke-width="2" stroke-linecap="round"/></svg>',
 clean:'<svg viewBox="0 0 64 48"><g transform="rotate(-27 32 22)"><path d="M9 29v-7m7 7v-7m7 7v-8m7 8v-8m7 8v-9" stroke="#372f29" stroke-width="3" stroke-linecap="round"/><path d="M9 8h29v5h17q5 0 5 5t-5 5H8q-5 0-5-7t6-8" fill="#ae6042" stroke="#4b352d" stroke-width="2"/><path d="M9 11h20" stroke="#f1bc8a" stroke-width="2" stroke-linecap="round"/></g></svg>',
 play:'<svg viewBox="0 0 64 48"><g transform="rotate(-24 32 22)"><rect x="7" y="16" width="38" height="14" rx="5" fill="#653b44" stroke="#332c30" stroke-width="2"/><path d="M38 16h10v14H38zm-24 3h18v7H14z" fill="#b5846c"/><circle cx="23" cy="22.5" r="2" fill="#ffd7a3"/><path d="m52 20 9-4m-9 10 9 4m-9-7h11" stroke="#ff9b84" stroke-linecap="round" stroke-width="2"/></g></svg>',
};
const label={food:'Kibble bowl',water:'Water bowl',clean:'Brass brush',play:'Laser pen'};
function el(tag,cls){const node=document.createElement(tag);node.className=cls;return node;}
function ornament(cls){const node=el('span',cls);node.setAttribute('aria-hidden','true');return node;}

export function installRoom({screen,actor,scene,tray,launcher,onCare,onBegin,onEnd,onMessage,onRelease,onHit,onTick}){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const carpet=ornament('room-carpet'), casement=ornament('room-casement'), dresser=ornament('room-dresser');
 const shadow=ornament('actor-shadow'), effect=ornament('room-flare'), pennant=ornament('room-pennant'), lamp=ornament('room-arcade-lamp');
 const shopWall=ornament('shop-decor-wall'),shopLight=ornament('shop-decor-light');
 const bug=ornament('candle-bug'), dot=ornament('laser-dot'), placed=ornament('placed-tool');
 const dropReticle=ornament('drop-reticle'), dragPulse=ornament('drag-pulse');
 const pet=el('button','pet-touch');pet.type='button';pet.setAttribute('aria-label','Pet your cat');
 pet.title='Pet your cat';
 screen.classList.add('playable-room');
 scene.prepend(casement,dresser,carpet,shadow,pennant,lamp,shopWall,shopLight);
 scene.append(dropReticle,dragPulse,placed,bug,dot,effect,pet);
 screen.tabIndex=-1;
 const buttons=new Map();
 for(const kind of Object.keys(icons)){
   const b=el('button','tactile-tool');b.type='button';b.dataset.tool=kind;
   const graphic=ornament('tool-graphic');graphic.innerHTML=icons[kind];
   const caption=el('span','tool-caption');caption.textContent=label[kind];b.append(graphic,caption);
   const desc=kind==='play'?'Pick up the laser pen or press to start Laser Chase.':('Drag '+label[kind].toLowerCase()+' to your cat, or press to use.');
   b.title=desc;tray.append(b);buttons.set(kind,b);
 }
 const ghost=ornament('tool-ghost');document.body.append(ghost);
 let profile=null, condition={asleep:false,dead:true}, current={...home}, laser=null, drag=null;
 let menuPaused=false,chosenLevel=0,playSeed=0,raf=0,tickAt=0,work=null,fxTimer=0,actionTimer=0,muteClick=0,lastPet=-Infinity,clippedMove=-Infinity;
 const kindFor=()=>temperaments[parseInt(profile?.id?.slice(0,2)||'0',16)%temperaments.length]||temperaments[0];
 function writePos(node,p){node.style.setProperty('--pos-x',p.x*100+'%');node.style.setProperty('--pos-y',p.y*100+'%');}
 function setCat(p){current=p;writePos(actor,p);writePos(shadow,{x:p.x,y:p.y+.223});writePos(pet,p);}
 function point(x,y){const r=scene.getBoundingClientRect();return {x:(x-r.left)/Math.max(1,r.width),y:(y-r.top)/Math.max(1,r.height)};}
 function inside(p){return p.x>.035&&p.x<.965&&p.y>.045&&p.y<.965;}
 function lockTools(){
  const blocked=!profile||condition.dead;
  for(const [name,b] of buttons)b.disabled=blocked||!!work||(!!laser&&name!=='play')||(name==='play'&&condition.asleep);
  pet.hidden=blocked||!!work||!!laser;
 }
 function motion(kind){
  clearTimeout(actionTimer);delete scene.dataset.action;void actor.offsetWidth;scene.dataset.action=kind;
  actionTimer=setTimeout(()=>delete scene.dataset.action,1150);
 }
 function effectAt(kind,p=current){
   writePos(effect,{x:p.x,y:p.y-.17});
   delete effect.dataset.effect;void effect.offsetWidth;effect.dataset.effect=kind;
   clearTimeout(fxTimer);fxTimer=setTimeout(()=>delete effect.dataset.effect,900);
 }
 function pose(p){return {x:clamp(p.x,.24,.77),y:clamp(p.y,.49,.73)};}
 function endWork(){if(!work)return;clearTimeout(work.timer);work=null;delete scene.dataset.busy;scene.removeAttribute('data-placement');lockTools();}
 function releaseDrag(restore=true){
   const held=drag;if(!held)return;
   drag=null;
   if(held.button?.hasPointerCapture(held.id))held.button.releasePointerCapture(held.id);
   delete held.button.dataset.lifted;ghost.hidden=true;ghost.replaceChildren();onRelease?.();
   delete scene.dataset.drop;delete scene.dataset.stroke;delete scene.dataset.target;
   if(restore&&held.moved)setCat(held.origin);
 }
 function useSpot(kind,from){
   if(kind==='clean')return {x:from.x,y:from.y-.055};
   const left=from.x>=.63;
   return {x:clamp(from.x+(left?-.20:.20),.24,.78),y:.82};
 }
 function eligible(kind,p,slot){
   if(!inside(p))return false;
   if(kind==='play')return true;
   const scale=kind==='clean'?{x:.135,y:.285}:{x:.235,y:.235};
   return Math.hypot((p.x-slot.x)/scale.x,(p.y-slot.y)/scale.y)<=1;
 }
 function petCat(){
  if(!profile||condition.dead||work||laser)return;
  if(performance.now()-lastPet<650)return;
  lastPet=performance.now();
  const t=kindFor();
  if(condition.asleep){effectAt('sleep');onMessage('A sleepy ear twitch.');return;}
  motion(t.mood);effectAt(t.mood);onMessage(t.pet);
 }
 pet.onclick=petCat;
 function placeTool(kind,p){placed.innerHTML=icons[kind];writePos(placed,p);scene.dataset.placement=kind;}
 function use(kind,drop=null){
  if(!profile||condition.dead||work)return false;
  if(kind==='play'){
   if(laser){stop(false);return true;}
   if(condition.asleep){onMessage('Let the cat finish its nap.');return false;}
   const opened=begin();if(opened&&drop)aim(drop);return opened;
  }
  if(laser)return false;
  const target=drop??useSpot(kind,current);
  const identity=profile.id;
  const side=current.x>target.x?1:-1;
  const end=kind==='clean'?{...current}:pose({x:target.x+side*.115,y:target.y-.17});
  placeTool(kind,target);scene.dataset.busy=kind;
  const duration=reduced.matches?160:kind==='clean'?1100:900;
  work={id:identity,timer:0};lockTools();
  if(kind!=='clean')setCat(end);
  motion(kind);
  effectAt(kind,kind==='clean'?current:end);
  onMessage(kind==='food'?kindFor().meal:kind==='water'?'The water ripples as the cat leans in.':'The cat leans into the brush.');
  work.timer=setTimeout(()=>{
   if(!work||profile?.id!==identity)return;
   endWork();onCare(kind);motion(kind==='clean'?'purr':kind==='food'?'munch':'drink');effectAt(kind);
  },duration);
  return true;
 }
 function moveGhost(event){
   ghost.style.setProperty('--ghost-x',event.clientX+'px');ghost.style.setProperty('--ghost-y',(event.clientY-(event.pointerType==='touch'?25:4))+'px');
 }
 for(const [kind,b] of buttons){
  b.addEventListener('pointerdown',e=>{
   if(e.button!==0||!e.isPrimary||drag||b.disabled||laser||work)return;
   const origin={...current};
   drag={kind,button:b,id:e.pointerId,x:e.clientX,y:e.clientY,last:null,moved:false,strokes:0,origin,slot:useSpot(kind,origin),ready:null};
   b.setPointerCapture(e.pointerId);
  });
  b.addEventListener('pointermove',e=>{
   if(drag?.id!==e.pointerId)return;
   const p=point(e.clientX,e.clientY);
   if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
   if(!drag.moved){
    drag.moved=true;ghost.innerHTML=icons[kind];ghost.hidden=false;b.dataset.lifted='true';
    scene.dataset.target=kind==='clean'?'fur':kind==='play'?'beam':'floor';
   }
   moveGhost(e);
   const target=kind==='play'?{x:clamp(p.x,.07,.93),y:clamp(p.y,.1,.9)}:drag.slot;
   writePos(dropReticle,target);if(kind==='play')writePos(dragPulse,target);
   const ready=eligible(kind,p,target);
   scene.dataset.drop=ready?'ready':'aim';
   if(ready!==drag.ready){drag.ready=ready;
    onMessage(ready ? ({food:'Release to set down the kibble.',water:'Release to set down the water.',clean:'Brush back and forth, or release for a quick groom.',play:'Release to start the chase.'}[kind])
     :({food:'Bring the bowl to the ring on the floor.',water:'Bring the bowl to the ring on the floor.',clean:'Move the brush over your cat.',play:'Bring the laser into the display.'}[kind]));}
   if(kind==='clean'&&ready){
    if(drag.last)drag.strokes+=Math.min(.15,distance(drag.last,p));
    if(drag.strokes>.07&&performance.now()-clippedMove>370){clippedMove=performance.now();motion('brush');effectAt('clean',p);}
    scene.dataset.stroke=String(drag.strokes>.19);
   }
   if((kind==='food'||kind==='water')&&inside(p)&&!condition.asleep){
    setCat(pose({x:drag.origin.x+clamp(p.x-drag.origin.x,-.19,.19)*.40,y:drag.origin.y}));
   }
   drag.last=ready?p:null;
  });
  b.addEventListener('pointerup',e=>{
   if(drag?.id!==e.pointerId)return;
   const held=drag,p=point(e.clientX,e.clientY),target=kind==='play'?p:held.slot;
   const ok=held.moved&&eligible(kind,p,target);
   releaseDrag(!ok);
   if(!held.moved)return;
   muteClick=performance.now()+360;
   if(!ok){
    onMessage(kind==='clean'?'Brush returned to the tray. Aim over your cat.':'Prop returned to the tray. Aim for the lit spot.');return;
   }
   use(kind,kind==='clean'?p:target);
  });
  b.addEventListener('pointercancel',()=>releaseDrag());
  b.addEventListener('lostpointercapture',()=>{if(drag?.button===b)releaseDrag();});
  b.addEventListener('click',()=>{if(performance.now()>muteClick)use(kind);});
 }
 function begin(){
   const level=chosenLevel;
   if(laser||condition.asleep||condition.dead||!profile||onBegin(level)===false)return false;
   const offset=parseInt(profile.id.slice(2,4),16)+playSeed++;
   laser={run:startRun(level,offset),light:{x:.5,y:.62},lit:false,shown:-1};
   tickRun(laser.run,0,{focused:false,assisted:reduced.matches});
   writePos(bug,laser.run.target);writePos(dot,laser.light);
   scene.dataset.laser='true';scene.dataset.arcadeStage=String(level);delete scene.dataset.flare;
   launcher.textContent='0 / '+stages[level].count;
   screen.tabIndex=0;
   screen.focus({preventScroll:true});screen.scrollIntoView({block:'nearest',behavior:'instant'});
   onMessage('Guide your cat. Keep the light on the bug until it pounces.');
   queueMicrotask(()=>{if(laser)document.dispatchEvent(new Event('gotchi:room-state'));});
   tickAt=0;if(!menuPaused)raf=requestAnimationFrame(step);
   lockTools();
   return true;
 }
 function stop(result=null,notify=true){
   if(!laser)return;
   laser=null;cancelAnimationFrame(raf);raf=0;tickAt=0;
   delete scene.dataset.laser;delete scene.dataset.lit;delete scene.dataset.arcadeStage;delete scene.dataset.heading;
   setCat({...home});screen.tabIndex=-1;lockTools();
   if(notify)onEnd(result);
   document.dispatchEvent(new Event('gotchi:room-state'));
 }
 function step(now){
   const s=laser;if(!s||menuPaused)return;
   const elapsed=tickAt?Math.max(0,now-tickAt):0;
   const dt=Math.min(45,elapsed);tickAt=now;
   if(document.hidden||!screen.getClientRects().length){stop();return;}
   if(s.lit){
    const goal=s.light,rate=reduced.matches?1:1-Math.exp(-dt/132);
    const dx=goal.x-current.x;
    if(Math.abs(dx)>.016)scene.dataset.heading=dx<0?'left':'right';
    if(Math.abs(dx)>.001||Math.abs(goal.y-current.y)>.001)
      setCat({x:current.x+dx*rate,y:current.y+(goal.y-current.y)*rate});
   }
   const caught=tickRun(s.run,elapsed,{focused:s.lit,assisted:reduced.matches,light:s.light,cat:current});
   if(caught&&!s.run.finished)tickRun(s.run,0,{focused:false,assisted:reduced.matches});
   writePos(bug,s.run.target);
   const tenth=Math.floor(s.run.elapsed/100);
   if(tenth!==s.shown){s.shown=tenth;onTick?.(s.run.elapsed);}
   if(caught){
    launcher.textContent=s.run.hits+' / '+stages[s.run.level].count;
    motion('pounce');effectAt('catch',current);
    onHit?.(s.run.hits,stages[s.run.level].count);
    if(s.run.finished){stop({level:s.run.level,elapsed:s.run.elapsed});return;}
   }
   raf=requestAnimationFrame(step);
 }
 function aim(p){
   if(!laser)return;
   laser.lit=true;laser.light=aimPoint(p);scene.dataset.lit='true';writePos(dot,laser.light);
 }
 screen.addEventListener('pointerdown',e=>{
   if(!laser||e.button!==0)return;e.preventDefault();screen.setPointerCapture(e.pointerId);aim(point(e.clientX,e.clientY));
 });
 screen.addEventListener('pointermove',e=>{if(laser&&(e.pointerType==='mouse'||screen.hasPointerCapture(e.pointerId)))aim(point(e.clientX,e.clientY));});
 screen.addEventListener('pointercancel',()=>{if(laser){laser.lit=false;delete scene.dataset.lit;}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stop(false);releaseDrag();}});
 screen.addEventListener('keydown',e=>{
  if(!laser||e.altKey||e.ctrlKey||e.metaKey)return;
  const dirs={ArrowLeft:[-.075,0],ArrowRight:[.075,0],ArrowUp:[0,-.055],ArrowDown:[0,.055],a:[-.075,0],d:[.075,0],w:[0,-.055],s:[0,.055]};
  const delta=dirs[e.key];
  if(delta){e.preventDefault();aim({x:laser.light.x+delta[0],y:laser.light.y+delta[1]});}
  else if(e.key===' '||e.key==='Enter'){e.preventDefault();aim(laser.light);}
 });
 setCat({...home});ghost.hidden=true;
 return {
  update(entry,status,unlocked=false,decor=0){
   if(entry?.id!==profile?.id){
    stop(false,false);endWork();releaseDrag();clearTimeout(actionTimer);clearTimeout(fxTimer);
    delete scene.dataset.action;delete effect.dataset.effect;setCat({...home});
   }
   profile=entry;condition=status||{asleep:false,dead:true};
   if((condition.dead||condition.asleep)&&laser)stop(false);
   const index=profile?temperaments.indexOf(kindFor()):0;
   scene.style.setProperty('--house-ink',ink[index]);
   scene.dataset.trinket=unlocked?'receipt':'none';
   scene.dataset.arcadeDecor=String(decor);
   scene.dataset.temper=profile?kindFor().mood:'none';
   tray.hidden=!profile||condition.dead;
   lockTools();
  },
  use,stop,pauseForMenu(paused){
   if(paused===menuPaused)return;menuPaused=paused;
   cancelAnimationFrame(raf);raf=0;tickAt=0;
   if(!paused&&laser)raf=requestAnimationFrame(step);
  },setLevel(n){chosenLevel=n;},suspend(){releaseDrag();stop(false);},get running(){return !!laser;},
  get temperament(){return kindFor().name;},
 };
}

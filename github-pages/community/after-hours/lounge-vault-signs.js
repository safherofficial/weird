var a=t=>document.getElementById(t),E=a("stage"),O=a("pins"),o=a("station"),r=a("station-content"),v=a("scene-status"),s,h,d,y,g=0,C=!1,u=0,N={billiards:["01 / GAMES ROOM","Billiards",async()=>(await import("./chunks/billiards-52DBKQAF.js")).mountBilliards],water:["02 / PRIVATE WELLNESS","Private spa",async()=>(await import("./chunks/spa-fill-boss.js")).mountSpaFill],cigar:["03 / HUMIDOR","Cigar Room",async()=>(await import("./chunks/cigar-3d-pickup.js?v=match-2")).mountCigar3D],catnip:["04 / GREEN ROOM","CATNIP",async()=>(await import("./chunks/cigar-3d-pickup.js?v=match-2")).mountCatnip3D]};function R(){d?.(!1),++u;let t=h;h=null;try{typeof t=="function"&&t()}finally{r.replaceChildren()}}function L(t,e){let n=document.createElement("p");n.setAttribute("role",e),n.className="vault-copy",n.textContent=t,r.replaceChildren(n)}const deadline=(operation,ms)=>new Promise((resolve,reject)=>{
 const timer=setTimeout(()=>reject(new Error("Loading timed out")),ms);
 Promise.resolve(operation).then(resolve,reject).finally(()=>clearTimeout(timer));
});
let roomOnScreen=true;
const syncRoomPause=()=>s?.pause(o.open||!roomOnScreen||E.dataset.sceneMode==="flat");
if("IntersectionObserver" in window){
 const visibility=new IntersectionObserver(([entry])=>{if(roomOnScreen===entry.isIntersecting)return;roomOnScreen=entry.isIntersecting;syncRoomPause()});
 visibility.observe(E);
}
async function A(t,e){if(t==='vault'){openVault(e);return}let n=N[t];if(!n||o.open||vaultVisit)return;let c=++g;R(),y=e,o.classList.toggle("cigar-view",t==="cigar"||t==="catnip"),a("station-code").textContent=n[0],a("station-title").textContent=n[1],o.showModal(),C=!0,s?.pause(!0),a("close-station").focus({preventScroll:!0});L("Preparing station\u2026","status");try{let i=await deadline(n[2](),8500);if(c!==g||!o.open)return;r.replaceChildren(),h=i(r,t==="water"&&s?.inspect&&E.dataset.statue==="wick-gold"?{onInspect:()=>{b();s.inspect();v.textContent="Sculpture close-up · Center view returns to the club";}}:undefined)}catch(i){if(c!==g||!o.open)return;console.warn("Station unavailable",i),L("This station did not load. Close it and choose another station, or refresh the club to try again.","alert")}}for(let t of document.querySelectorAll("button[data-station],button[data-room-station]"))t.addEventListener("click",()=>A(t.dataset.station??t.dataset.roomStation,t));function k(){
 if(C){C=false;++g;try{R()}finally{
  syncRoomPause();
  if(vaultVisit)closeVault();else y?.isConnected&&y.focus({preventScroll:true});
 }}
}
const approach=a('vault-approach'),vaultCancel=a('vault-cancel'),dock=E.querySelector('.dock');
let vaultVisit=null;
function closeVault(){
 const visit=vaultVisit;
 if(!visit)return;
 clearTimeout(visit.timer);clearTimeout(visit.returnTimer);vaultVisit=null;approach.hidden=true;
 o.classList.remove('vault-view','vault-screening','vault-spatial');
 delete E.dataset.vaultVisit;
 dock.inert=false;
 syncRoomPause();
 const restore=()=>{
  const origin=visit.trigger;
  (origin?.isConnected&&origin.getClientRects().length?origin:E.querySelector('[data-station="vault"]'))?.focus({preventScroll:true});
 };
 if(visit.spatial&&s?.vaultAvailable?.())s.leaveVault(restore);else{s?.leaveVault?.();restore();}
}
vaultCancel.addEventListener('click',closeVault);
addEventListener('keydown',event=>{
 if(event.key==='Escape'&&vaultVisit&&!o.open){event.preventDefault();closeVault();}
});
async function openVault(trigger){
 if(vaultVisit||o.open)return;
 const generation=++g;
 const visit={trigger,spatial:Boolean(s?.vaultAvailable?.()),opened:false,timer:0,returnTimer:0};
 vaultVisit=visit;E.dataset.vaultVisit='approach';dock.inert=true;
 const present=(fitted)=>{
  if(vaultVisit!==visit||visit.opened)return;
  visit.opened=true;clearTimeout(visit.timer);approach.hidden=true;
  E.dataset.vaultVisit='ready';
  R();y=trigger;a('station-code').textContent='05 / ACCESS CONTROL';a('station-title').textContent='The Vault';
  o.classList.remove('cigar-view','screening-view');o.classList.add('vault-view');
  o.showModal();C=true;syncRoomPause();
  a('close-station').focus({preventScroll:true});
  L('Checking the seal…','status');
  deck.then(m=>{
    if(vaultVisit!==visit||generation!==g||!o.open)return;
    const spatial=Boolean(fitted&&s?.vaultHandleRect?.());
    o.classList.toggle('vault-spatial',spatial);
    h=m.mountVault(r,{spatial,stage:E,getHandle:()=>s?.vaultHandleRect?.(),onClose:b,onAttempt:()=>o.classList.add('vault-screening')});
  },()=>{
    if(vaultVisit!==visit||generation!==g||!o.open)return;
    L('ACCESS DENIED. The door has nine lives. Your clearance has none.','alert');
  });
 };
 const deck=deadline(import('./chunks/vault-handle.js?v=vault-continuous-1'),6500);
 deck.catch(()=>{});
 if(visit.spatial){
  approach.hidden=false;vaultCancel.focus({preventScroll:true});
  visit.timer=setTimeout(()=>present(Boolean(s?.settleVault?.())),3000);
  s.focusVault(()=>present(true));
 }else present(false);
}
async function showStationFilm(event){
 const spa=event.type==="club:spa-full";
 const tray=event.target,{kind,pause,session,hold}=event.detail??{};
 if(!o.open||(!spa&&!["cigar","joint","blunt"].includes(kind))||!tray.isConnected||d)return;
 const matchCut=!spa&&typeof hold==="function"&&!matchMedia("(prefers-reduced-motion: reduce)").matches;
 const generation=++u,priorFocus=document.activeElement,oldScroll=o.scrollTop;
 const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
 const film=document.createElement("section");
 film.className="screening";film.setAttribute("aria-label",spa?"Private spa screening":"Afterglow screening");
 film.inert=true;film.setAttribute("aria-hidden","true");film.dataset.phase="preparing";
 const loading=document.createElement("p");loading.className="screening-wait";
 loading.setAttribute("role","status");loading.textContent=spa?"Preparing BOSS’s soak…":"Preparing Afterglow…";
 r.append(film,loading);r.classList.add("screening-stack");
 let resize;
 function fit(next,duration){
  if(!matchCut||!r.animate)return;
  const from=r.getBoundingClientRect().height;
  resize?.cancel();
  const to=next.getBoundingClientRect().height;
  if(to<1||Math.abs(to-from)<1)return;
  resize=r.animate([{height:from+"px"},{height:to+"px"}],
    {duration,easing:"cubic-bezier(.36,0,.2,1)",fill:"forwards"});
 }
 let cleanup=null,visible=false,returning=false,timer=0,reserve=0;
 const valid=()=>generation===u&&o.open&&tray.isConnected;
 function restoreFocus(){
  if(!o.open)return;
  const target=priorFocus?.isConnected&&tray.contains(priorFocus)&&!priorFocus.disabled?priorFocus:tray.querySelector(spa?".spa-tap:not(:disabled)":".cg-out:not(:disabled), .cg-view canvas, button:not(:disabled)");
  target?.focus({preventScroll:true});
 }
 function dispose(focus=false){
  if(generation!==u)return;
  ++u;d=null;clearTimeout(timer);clearTimeout(reserve);
  try{cleanup?.();}finally{
   resize?.cancel();r.classList.remove("ember-cut");film.remove();loading.remove();
   tray.hidden=false;tray.inert=false;tray.classList.remove("screening-outgoing");
   r.classList.remove("screening-stack");o.classList.remove("screening-view");
   pause?.(false);
   if(focus){o.scrollTop=oldScroll;restoreFocus();}
  }
 }
 function returnToTray(focus=true){
  if(generation!==u)return;
  if(!focus||!visible||reduced){dispose(focus);return;}
  if(returning)return;
  returning=true;clearTimeout(timer);film.inert=true;film.setAttribute("aria-hidden","true");
  cleanup?.freeze?.();
  const before=r.getBoundingClientRect().height;
  tray.hidden=false;tray.classList.add("screening-outgoing");tray.inert=true;
  if(matchCut){r.style.height=before+"px";fit(tray,420);r.style.removeProperty("height")}
  if(!spa)pause?.(false);
  requestAnimationFrame(()=>{
    if(!valid())return;
    tray.classList.remove("screening-outgoing");film.dataset.phase="leaving";
    timer=setTimeout(()=>dispose(true),matchCut?430:310);
  });
 }
 // Existing dialog close always disposes immediately; Escape returns to the tray.
 d=returnToTray;
 if(matchCut){r.classList.add("ember-cut");hold()}
 else pause?.(true);
 tray.inert=true;
 function present(){
  if(!valid()||visible||returning)return;
  clearTimeout(reserve);visible=true;loading.remove();tray.inert=true;if(!matchCut)pause?.(true);
  o.classList.add("screening-view");o.scrollTo({top:0,behavior:reduced?"instant":"smooth"});
  requestAnimationFrame(()=>{
   if(!valid()||returning)return;
   film.inert=false;film.removeAttribute("aria-hidden");
   if(matchCut){
    // Play immediately behind the live flame. Do not dissolve both layers into black.
    fit(film,780);cleanup?.start?.();
   }
   film.dataset.phase="showing";tray.classList.add("screening-outgoing");
   const settle=()=>{if(!valid()||returning)return;if(matchCut)pause?.(true);tray.hidden=true;resize?.cancel();film.dataset.phase="shown";film.querySelector("button")?.focus({preventScroll:true});if(!matchCut)cleanup?.start?.();};
   if(reduced)settle();else timer=setTimeout(settle,matchCut?800:340);
  });
 }
 try{
  const mount=spa?(await deadline(import("./chunks/spa-boss.js"),8500)).mountSpaFilm:(await deadline(kind==="cigar"?import("./chunks/afterglow-cigar-byte-coated.js?v=match-2"):import("./chunks/afterglow-mouth-fit.js?v=match-2"),8500)).mountAfterglow;
  if(!valid()||returning)return;
  cleanup=mount(film,{kind,session,matchCut,onClose:()=>returnToTray(),onReady:present,deferStart:true});
  if(!visible)reserve=setTimeout(()=>{if(matchCut)dispose(true);else present()},9000);
 }catch(error){
  if(generation===u){console.warn("Afterglow unavailable",error);dispose(true);}
 }
}
r.addEventListener("club:lit",showStationFilm);
r.addEventListener("club:spa-full",showStationFilm);
function b(){o.open&&o.close(),k()}a("close-station").onclick=b;o.addEventListener("cancel",t=>{t.preventDefault(),d?d():b()});o.addEventListener("close",()=>{o.open||k()});o.addEventListener("click",t=>{if(t.target===o&&(!o.classList.contains("vault-spatial")||o.classList.contains("vault-screening"))){let e=o.getBoundingClientRect();(t.clientX<e.left||t.clientX>e.right||t.clientY<e.top||t.clientY>e.bottom)&&b()}});const query=new URLSearchParams(location.search);
E.dataset.clubBoot='started';
function showStill(){
 const source=a('still-template');
 if(source)source.replaceWith(source.content);
}
if(self===top)showStill();
else{
 document.documentElement.classList.add('embedded');
 E.addEventListener('webglcontextlost',showStill,{capture:true,once:true});
}
const saveData=Boolean(navigator.connection?.saveData)||['slow-2g','2g'].includes(navigator.connection?.effectiveType)||matchMedia('(prefers-reduced-data: reduce)').matches;
const flat=query.has("flat")||(saveData&&query.get("force3d")!=="1");
let ready=false;
const modeLink=a("club-mode");
modeLink.target="_top";
if(self!==top)modeLink.href="./?flat";
function flatNavigation(){
 modeLink.href="../#after-hours";
 modeLink.textContent="3D";
 modeLink.setAttribute("aria-label","3D club view");
}
modeLink.setAttribute("aria-label","2D club view");
function announceFlat(){
 if(ready)return;
 showStill();ready=true;E.dataset.sceneMode="flat";
 s?.pause(true);a("camera-tools").hidden=true;flatNavigation();
 v.textContent="Room still · all stations remain available";
 window.parent.postMessage("hisswire:club-ready",location.origin);
}
function preloadRoom(){
 for(const file of (document.querySelector('meta[name="room-modulepreloads"]')?.content??"").trim().split(" ")){
   if(!file.startsWith("./chunks/")||!file.split("?")[0].endsWith(".js"))continue;
   const link=document.createElement("link");
   link.rel="modulepreload";link.href=file;document.head.append(link);
 }
}
function fetchStatue(){
 // The reveal deadline is independent of this request, including on slow GPUs.
 return fetch("./wick-gold-statue.glb",{cache:"force-cache",priority:"low"})
   .then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
}
async function startRoom(){
 try{
   if(typeof WebGL2RenderingContext==="undefined"){announceFlat();return}
   preloadRoom();
   // Overlap the optional statue with the renderer on normal connections.
   const enabled=E.dataset.statueAsset==="yes";
   const early=enabled&&!saveData&&navigator.connection?.effectiveType!=='3g'?fetchStatue():null;
   if(early){
     for(const href of ['./chunks/GLTFLoader-JN4DY6ID.js','./chunks/chunk-4SYN6LW5.js']){
       const hint=document.createElement('link');
       hint.rel='modulepreload';hint.href=href;hint.fetchPriority='low';document.head.append(hint);
     }
   }
   const statue=enabled?()=>early||fetchStatue():null;
   const {renderLounge}=await import("./chunks/room-vault-signs.js?v=club-opening-1");
   E.addEventListener("club:rendered",()=>{
     if(ready)return;
     ready=true;E.dataset.sceneMode="three";a("camera-tools").hidden=false;
     v.textContent=matchMedia("(pointer:coarse)").matches?"Drag to explore":"Drag to look around · choose a station";
   },{once:true});
   s=renderLounge(E,O,A,statue);
   syncRoomPause();
   const plus=a("zoom-in"),minus=a("zoom-out");
   plus.onclick=()=>s.zoomBy(1.16);minus.onclick=()=>s.zoomBy(1/1.16);
   E.addEventListener("club:zoom",({detail:{zoom,min,max}})=>{plus.disabled=zoom>=max;minus.disabled=zoom<=min});
   a("reset-camera").onclick=()=>{s.center();v.textContent=matchMedia("(pointer:coarse)").matches?"Drag to explore":"Drag to look around · choose a station";};
 }catch(t){console.warn("Room view unavailable",t);announceFlat();}
}
flat?announceFlat():startRoom();

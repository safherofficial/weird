var a=t=>document.getElementById(t),E=a("stage"),O=a("pins"),o=a("station"),r=a("station-content"),v=a("scene-status"),s,h,d,y,g=0,C=!1,u=0,N={billiards:["01 / GAMES ROOM","Billiards",async()=>(await import("./chunks/billiards-52DBKQAF.js")).mountBilliards],water:["02 / PRIVATE WELLNESS","Private spa",t=>{if(t.innerHTML='<div class="water-copy"><div class="water-swatch" aria-hidden="true"></div><p>Warm jets, a travertine bench and amber light. At the far end, Wick lounges in gold, cigar in his left paw and cocktail in his right.</p></div>',s?.inspect){let e=document.createElement("button");e.type="button",e.className="station-action",e.textContent="Look closer at the sculpture",e.onclick=()=>{b(),s.inspect(),v.textContent="Sculpture close-up \xB7 Center view returns to the club"},t.append(e)}}],cigar:["03 / HUMIDOR","Cigar Room",async()=>(await import("./chunks/cigar-3d-Q7VVP4W2.js")).mountCigar3D],catnip:["04 / GREEN ROOM","CATNIP",async()=>(await import("./chunks/cigar-3d-Q7VVP4W2.js")).mountCatnip3D],vault:["05 / ACCESS CONTROL","Vault",t=>{t.innerHTML='<div class="vault-copy"><strong>SEALED FOR SECURITY REASON</strong><p>No access. No key. Even BOSS has stopped asking.</p></div>'}]};function R(){d?.(!1),++u;let t=h;h=null;try{typeof t=="function"&&t()}finally{r.replaceChildren()}}function L(t,e){let n=document.createElement("p");n.setAttribute("role",e),n.className="vault-copy",n.textContent=t,r.replaceChildren(n)}async function A(t,e){let n=N[t];if(!n||o.open)return;let c=++g;if(R(),y=e,o.classList.toggle("cigar-view",t==="cigar"||t==="catnip"),a("station-code").textContent=n[0],a("station-title").textContent=n[1],o.showModal(),C=!0,s?.pause(!0),a("close-station").focus({preventScroll:!0}),t==="water"||t==="vault"){h=n[2](r);return}L("Preparing station\u2026","status");try{let i=await n[2]();if(c!==g||!o.open)return;r.replaceChildren(),h=i(r)}catch(i){if(c!==g||!o.open)return;console.warn("Station unavailable",i),L("This station did not load. Close it and choose another station, or refresh the club to try again.","alert")}}for(let t of document.querySelectorAll("button[data-station],button[data-room-station]"))t.addEventListener("click",()=>A(t.dataset.station??t.dataset.roomStation,t));function k(){if(C){C=!1,++g;try{R()}finally{s?.pause(E.dataset.sceneMode==="flat"),y?.isConnected&&y.focus({preventScroll:!0})}}}r.addEventListener("club:lit",async t=>{let e=t.target,{kind:n,pause:c}=t.detail??{};if(!o.open||!["cigar","joint","blunt"].includes(n)||!e.isConnected||d)return;let i=++u,f,S=!1,l=document.createElement("section");l.className="screening",l.setAttribute("aria-label","Afterglow screening");let m=document.activeElement;function w(p=!0){if(i===u){++u,d=null;try{f?.()}finally{l.remove(),o.classList.remove("screening-view"),S&&(e.hidden=!1,e.inert=!1,c?.(!1)),p&&o.open&&(m?.isConnected&&e.contains(m)&&!m.disabled?m:e.querySelector(".cg-out:not(:disabled), .cg-view canvas, button:not(:disabled)"))?.focus({preventScroll:!0})}}}d=w;try{let{mountAfterglow:p}=await import("./chunks/afterglow-CH24YHKO.js");if(i!==u||!o.open||!e.isConnected)return;r.append(l),S=!0,e.hidden=!0,e.inert=!0,c?.(!0),o.classList.add("screening-view"),o.scrollTop=0,r.scrollTop=0,f=p(l,{kind:n,onClose:()=>w()}),l.querySelector("button")?.focus({preventScroll:!0})}catch(p){i===u&&(console.warn("Afterglow unavailable",p),w())}});function b(){o.open&&o.close(),k()}a("close-station").onclick=b;o.addEventListener("cancel",t=>{t.preventDefault(),d?d():b()});o.addEventListener("close",()=>{o.open||k()});o.addEventListener("click",t=>{if(t.target===o){let e=o.getBoundingClientRect();(t.clientX<e.left||t.clientX>e.right||t.clientY<e.top||t.clientY>e.bottom)&&b()}});const query=new URLSearchParams(location.search);
const saveData=Boolean(navigator.connection?.saveData)||matchMedia('(prefers-reduced-data: reduce)').matches;
const flat=query.has("flat")||(saveData&&query.get("force3d")!=="1");
let ready=false;
function announceFlat(){
 if(ready)return;
 ready=true;E.dataset.sceneMode="flat";
 s?.pause(true);a("camera-tools").hidden=true;
 v.textContent="Room still · all stations remain available";
 window.parent.postMessage("hisswire:club-ready",location.origin);
}
function preloadRoom(){
 for(const file of (document.querySelector('meta[name="room-modulepreloads"]')?.content??"").trim().split(" ")){
   if(!file.startsWith("./chunks/")||!file.endsWith(".js"))continue;
   const link=document.createElement("link");
   link.rel="modulepreload";link.href=file;document.head.append(link);
 }
}
function fetchStatue(){
 const controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),8500);
 return fetch("./wick-gold-statue.glb",{signal:controller.signal,cache:"force-cache",priority:"low"})
   .then(r=>r.ok?r.arrayBuffer():null).catch(()=>null).finally(()=>clearTimeout(timeout));
}
async function startRoom(){
 try{
   preloadRoom();
   // Fetch the statue while the room's module graph is downloading, never in 2D.
   const statue=E.dataset.statueAsset==="yes"?fetchStatue():null;
   const {renderLounge}=await import("./chunks/room-reference-frame-2.js");
   E.addEventListener("club:statue-unavailable",announceFlat,{once:true});
   E.addEventListener("club:rendered",()=>{
     if(ready)return;
     ready=true;E.dataset.sceneMode="three";a("camera-tools").hidden=false;
     v.textContent="Drag to look around · choose a station";
   },{once:true});
   s=renderLounge(E,O,A,statue);
   s.pause(o.open);
   const plus=a("zoom-in"),minus=a("zoom-out");
   plus.onclick=()=>s.zoomBy(1.16);minus.onclick=()=>s.zoomBy(1/1.16);
   E.addEventListener("club:zoom",({detail:{zoom,min,max}})=>{plus.disabled=zoom>=max;minus.disabled=zoom<=min});
   a("reset-camera").onclick=()=>{s.center();v.textContent="Drag to look around · choose a station";};
 }catch(t){console.warn("Room view unavailable",t);announceFlat();}
}
flat?announceFlat():startRoom();

(() => {
 'use strict';
 const entry=document.querySelector('.afterhours-entry');
 let frame=entry?.querySelector('iframe');
 const launch=entry?.querySelector('#club-launch'),status=entry?.querySelector('#club-status');
 if(!frame||!launch||!status)return;
 let state='idle', observer, timer, visible=false, manual=false;
 const source=frame.dataset.src;
 const dataSaver=Boolean(navigator.connection?.saveData)||matchMedia('(prefers-reduced-data: reduce)').matches;
 const setPhase=(phase,label)=>{
   entry.dataset.clubPhase=phase;
   status.textContent=label;
 };
 function stop(label){
   clearTimeout(timer);
   state='failed';
   const replacement=frame.cloneNode(false);
   replacement.removeAttribute('src');
   frame.replaceWith(replacement);
   frame=replacement;
   launch.removeAttribute("aria-disabled"); launch.hidden=false; launch.textContent='Retry 3D';
   setPhase('failed',label);
 }
 addEventListener('message',event=>{
   if(state!=='loading'||event.origin!==location.origin||event.source!==frame.contentWindow)return;
   if(event.data==='hisswire:club-fallback'){stop('3D is unavailable. Try the 2D room or retry.');return;}
   if(event.data!=='hisswire:club-ready')return;
   state='ready';clearTimeout(timer);
   const enteredByClick=manual&&document.activeElement===launch;
   setPhase('ready','Club ready.');
   entry.classList.add('club-shown');frame.inert=false;
   frame.removeAttribute('aria-hidden');frame.removeAttribute('tabindex');
   if(enteredByClick) frame.focus({preventScroll:true});
   const chrome=entry.querySelector('.club-start');
   if(chrome)chrome.inert=true;
   const desk=entry.querySelector('.reader-door');
   if(desk)desk.inert=true;
 });
 function start(userRequested=false){
   if(state!=='idle'&&state!=='failed')return;
   observer?.disconnect();
   state='loading'; manual=userRequested;
   launch.setAttribute("aria-disabled","true");
   setPhase('loading','Preparing the club…');
   const url=new URL(source,location.href);
   if(userRequested&&dataSaver)url.searchParams.set('force3d','1');
   frame.src=url.href;
   timer=setTimeout(()=>stop('3D didn’t finish loading. The 2D room is ready to open.'),15000);
 }
 launch.hidden=false;launch.addEventListener('click',()=>start(true));
 if(dataSaver){setPhase('idle','3D is paused to save data.');return;}
 const idleStart=()=>{
   const load=()=>{if(state==='idle'&&visible&&!document.hidden)start();};
   if('requestIdleCallback' in window)requestIdleCallback(load,{timeout:250});
   else setTimeout(load,32);
 };
 if('IntersectionObserver' in window){
   observer=new IntersectionObserver(([record])=>{visible=record.isIntersecting;if(visible)idleStart();},{threshold:.08});
   observer.observe(entry);
 }else if(!location.hash||location.hash==='#after-hours'){visible=true;idleStart();}
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&visible)idleStart();});
})();

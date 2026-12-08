(() => {
 'use strict';
 const entry=document.querySelector('.afterhours-entry'),frame=entry?.querySelector('iframe');
 const launch=entry?.querySelector('#club-launch'),status=entry?.querySelector('#club-status');
 if(!entry||!frame||!launch||!status)return;
 let started=false,settled=false,observer,timer;
 const dataSaver=Boolean(navigator.connection?.saveData)||matchMedia('(prefers-reduced-data: reduce)').matches;
 const setStatus=(label)=>{status.textContent=label;};
 const show=(event)=>{
   if(event.origin!==location.origin||event.source!==frame.contentWindow)return;
   if(event.data!=='hisswire:club-ready'&&event.data!=='hisswire:club-fallback')return;
   if(settled)return;
   settled=true;clearTimeout(timer);
   entry.classList.add('club-shown');frame.inert=false;
   frame.removeAttribute('aria-hidden');frame.removeAttribute('tabindex');
   setStatus(event.data==='hisswire:club-ready'?'3D club ready.':'3D unavailable. A text guide is available.');
 };
 const start=()=>{
   if(started)return;
   started=true;observer?.disconnect();
   launch.hidden=true;
   setStatus('Loading the 3D club…');
   addEventListener('message',show);
   if(!dataSaver){
     const preload=document.createElement('link');
     preload.rel='preload';preload.as='script';preload.href=new URL('./club-v2.js',new URL(frame.dataset.src,location.href)).href;
     document.head.append(preload);
   }
   frame.src=frame.dataset.src;
   timer=setTimeout(()=>{if(!settled)setStatus('Still loading. You can open Reader’s Desk now.');},9000);
 };
 launch.hidden=false;launch.addEventListener('click',start);
 if(dataSaver){setStatus('3D is paused to save data.');return;}
 const idleStart=()=>{
   if('requestIdleCallback' in window)requestIdleCallback(start,{timeout:360});
   else setTimeout(start,30);
 };
 if('IntersectionObserver' in window){
   observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting)idleStart();},{rootMargin:'110px 0px'});
   observer.observe(entry);
 }else if(!location.hash||location.hash==='#after-hours')idleStart();
})();

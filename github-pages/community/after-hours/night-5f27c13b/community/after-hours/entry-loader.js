(() => {
 'use strict';
 const entry=document.querySelector('.afterhours-entry');
 let frame=entry?.querySelector('iframe');
 const launch=entry?.querySelector('#club-launch'),status=entry?.querySelector('#club-status');
 if(!frame||!launch||!status)return;
 let state='idle', observer, timer;
 const source=frame.dataset.src;
 const dataSaver=Boolean(navigator.connection?.saveData)||matchMedia('(prefers-reduced-data: reduce)').matches;
 const setStatus=label=>{status.textContent=label;};
 function stop(label){
   clearTimeout(timer);
   state='failed';
   const replacement=frame.cloneNode(false);
   replacement.removeAttribute('src');
   frame.replaceWith(replacement);
   frame=replacement;
   launch.hidden=false;launch.textContent='Retry 3D';
   setStatus(label);
 }
 addEventListener('message',event=>{
   if(state!=='loading'||event.origin!==location.origin||event.source!==frame.contentWindow)return;
   if(event.data==='hisswire:club-fallback'){stop('3D is unavailable. GOTCHI and Reader’s Desk are still open.');return;}
   if(event.data!=='hisswire:club-ready')return;
   state='ready';clearTimeout(timer);
   entry.classList.add('club-shown');frame.inert=false;
   frame.removeAttribute('aria-hidden');frame.removeAttribute('tabindex');
   launch.hidden=true;
   setStatus('3D club ready.');
 });
 function start(){
   if(state!=='idle'&&state!=='failed')return;
   observer?.disconnect();
   state='loading';
   launch.hidden=true;
   setStatus('Loading the 3D club…');
   frame.src=source;
   timer=setTimeout(()=>stop('3D didn’t load. Open GOTCHI, visit Reader’s Desk, or retry.'),12000);
 }
 launch.hidden=false;launch.addEventListener('click',start);
 if(dataSaver){setStatus('3D is paused to save data.');return;}
 const idleStart=()=>{
   if('requestIdleCallback' in window)requestIdleCallback(()=>{if(state==='idle')start();},{timeout:360});
   else setTimeout(()=>{if(state==='idle')start();},30);
 };
 if('IntersectionObserver' in window){
   observer=new IntersectionObserver(([record])=>{if(record.isIntersecting)idleStart();},{rootMargin:'110px 0px'});
   observer.observe(entry);
 }else if(!location.hash||location.hash==='#after-hours')idleStart();
})();

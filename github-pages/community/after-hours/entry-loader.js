(() => {
 'use strict';
 const entry=document.querySelector('.afterhours-entry');
 let frame=entry?.querySelector('iframe');
 const launch=entry?.querySelector('#club-launch'),status=entry?.querySelector('#club-status');
 const cover=entry?.querySelector('.club-opening');
 if(!frame||!launch||!status||!cover)return;
 const connection=navigator.connection;
 const save=connection?.saveData||['slow-2g','2g'].includes(connection?.effectiveType)||matchMedia('(prefers-reduced-data: reduce)').matches;
 let state='idle', observer, timer, visible=false;
 const phase=(name,label)=>{
   state=entry.dataset.clubPhase=name;
   status.textContent=label;
 };
 function offerRetry(){
   launch.textContent='Retry 3D';
   launch.hidden=false;
 }
 function discard(){
   const fresh=frame.cloneNode(false);
   fresh.removeAttribute('src');
   frame.replaceWith(fresh);
   frame=fresh;
 }
 function fail(){
   if(state!=='loading')return;
   clearTimeout(timer);
   discard();
   phase('failed','3D unavailable. You can still enter in 2D.');
   offerRetry();
 }
 addEventListener('message',event=>{
   if(state!=='loading'||event.origin!==location.origin||event.source!==frame.contentWindow)return;
   if(event.data==='hisswire:club-fallback'){fail();return}
   if(event.data!=='hisswire:club-ready')return;
   clearTimeout(timer);
   const moveFocus=cover.contains(document.activeElement);
   phase('ready','Club ready.');
   entry.classList.add('club-shown');
   frame.inert=false;
   frame.removeAttribute('aria-hidden');
   frame.removeAttribute('tabindex');
   cover.inert=true;
   if(moveFocus)frame.focus({preventScroll:true});
 });
 function start(){
   if(state==='ready')return;
   observer?.disconnect();
   document.removeEventListener('visibilitychange',auto);
   if(state==='loading'){
     if(launch.hidden)return;
     clearTimeout(timer);
     discard();
   }
   if(document.activeElement===launch)entry.querySelector('.reader-door').focus({preventScroll:true});
   launch.hidden=true;
   phase('loading','Opening the club…');
   const url=new URL(frame.dataset.src,location.href);
   if(save)url.searchParams.set('force3d','1');
   frame.addEventListener('error',fail,{once:true});
   // A blocked module can still produce an iframe load event.
   const loadingFrame=frame;
   frame.addEventListener('load',()=>{
     if(frame!==loadingFrame||state!=='loading')return;
     const doc=frame.contentDocument;
     if(doc?.URL==='about:blank')return;
     if(!doc?.querySelector('[data-club-boot="started"]'))fail();
   });
   frame.src=url.href;
   // Do not destroy a working download on a slow connection.
   timer=setTimeout(()=>{
     status.textContent='Still loading… The 2D club is available.';
     timer=setTimeout(offerRetry,15000);
   },15000);
 }
 function auto(){
   if(state==='idle'&&visible&&!document.hidden)start();
 }
 launch.addEventListener('click',start);
 if(typeof WebGL2RenderingContext==='undefined'){
   phase('unsupported','Choose 2D to explore the club.');
   return;
 }
 if(save){
   phase('paused','3D paused to save data.');
   launch.hidden=false;
   return;
 }
 document.addEventListener('visibilitychange',auto);
 if('IntersectionObserver' in window){
   observer=new IntersectionObserver(([record])=>{visible=record.isIntersecting;auto()});
   observer.observe(entry);
 }else{
   visible=!location.hash||location.hash==='#after-hours';
   auto();
   if(!visible){launch.hidden=false;addEventListener('hashchange',()=>{visible=location.hash==='#after-hours';auto()})}
 }
})();
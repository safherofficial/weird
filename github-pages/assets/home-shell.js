/* Independent lightweight shell: navigation works if the 3D module fails. */
(function(){
  'use strict';
  const byId=id=>document.getElementById(id);
  const panel=byId('directory'),toggle=byId('directory-toggle');
  const fallback=byId('directory-fallback');
  const controls=['left','reset','right','home-zoom-out','home-zoom-in'].map(byId);
  const picker=byId('cat-picker');
  let ready=false, initialized=false, started=false, timer;
  const loadRoom=byId('load-room');
  function show(open,focus=true){
    panel.hidden=!open;toggle.setAttribute('aria-expanded',String(open));
    if(focus)(open?byId('close-directory'):toggle).focus();
  }
  toggle.addEventListener('click',()=>show(panel.hidden));
  byId('close-directory').addEventListener('click',()=>show(false));
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)show(false)});
  const status=byId('load-status');
  const fail=()=>{
    if(ready)return;
    status.textContent='3D unavailable or still loading. You can enter any desk directly.';
    show(true,false);
  };
  function sceneReady(){
    byId('world').dataset.sceneState='ready';
    ready=true;byId('loader').hidden=true;picker.hidden=false;
    controls.forEach(b=>b.disabled=false);clearTimeout(timer);
  }
  window.addEventListener('weird:ready',()=>{initialized=true;sceneReady()});
  window.addEventListener('weird:restored',()=>{if(initialized)sceneReady()});
  window.addEventListener('weird:unavailable',()=>{
    ready=false;picker.hidden=true;controls.forEach(b=>b.disabled=true);byId('loader').hidden=false;fail();
  });

  // Only replace the native menu once this enhancement is operational.
  toggle.hidden=false;
  const previous=document.activeElement, hadFocus=fallback.contains(previous);
  if(fallback.open)show(true,false);
  fallback.hidden=true;
  if(hadFocus){
    const corresponding=previous instanceof HTMLAnchorElement&&Array.from(panel.querySelectorAll('a')).find(a=>a.href===previous.href);
    (corresponding||(!panel.hidden?byId('close-directory'):toggle)).focus();
  }
  // On desktop, fetch the unchanged scene in parallel with module startup.
  // Leave touch/mobile, data-saving and the existing import/fallback unchanged.
  function warmDesktopScene(){
    if(!matchMedia('(hover: hover) and (pointer: fine) and (min-width: 900px)').matches||
       matchMedia('(any-pointer: coarse)').matches||navigator.userAgentData?.mobile||
       typeof WebGL2RenderingContext === 'undefined'||document.hidden)return;
    const hint=(href,rel,as,priority)=>{
      const link=document.createElement('link');
      link.rel=rel;link.href=new URL(href,location.href).href;link.crossOrigin='anonymous';
      if(as)link.as=as;
      if(priority)link.fetchPriority=priority;
      document.head.append(link);
    };
    hint('./assets/newsroom.js?v=mobile-frame-3','modulepreload');
    hint('./assets/newsroom-with-chief.glb','preload','fetch');
    if(typeof WebAssembly!=='undefined'){
      hint('./assets/draco/draco_wasm_wrapper.js','preload','fetch','low');
      hint('./assets/draco/draco_decoder.wasm','preload','fetch','low');
    }
  }
  function startScene(){
    if(started)return;
    started=true;byId('world').dataset.sceneState='loading';
    const wasFocused=document.activeElement===loadRoom;
    loadRoom.hidden=true;
    if(wasFocused)toggle.focus({preventScroll:true});
    status.textContent='Opening the HISSWIRE Newsroom…';
    timer=setTimeout(fail,15000);
    // Let the directory, room cover and title paint first.
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      import('./newsroom.js?v=mobile-frame-3').catch(fail);
    }));
  }
  loadRoom.addEventListener('click',startScene);
  const connection=navigator.connection;
  if(connection?.saveData || ['slow-2g','2g'].includes(connection?.effectiveType) || matchMedia('(prefers-reduced-data: reduce)').matches){
    byId('world').dataset.sceneState='paused';
    status.textContent='3D is paused to save data. You can still visit every desk.';
    loadRoom.hidden=false;
  }else {
    warmDesktopScene();
    startScene();
  }
})();

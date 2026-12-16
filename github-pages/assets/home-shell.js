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
  const world=byId('world'),status=byId('load-status');
  const stage=byId('stage'),loader=byId('loader');
  const fail=()=>{
    if(ready)return;
    clearTimeout(timer);
    stage.removeAttribute('aria-busy');
    world.dataset.sceneState='unavailable';
    status.textContent='3D unavailable. Choose a desk from the menu.';
    show(true,false);
  };
  function sceneReady(){
    world.dataset.sceneState='ready';
    if(loader.contains(document.activeElement))toggle.focus({preventScroll:true});
    stage.removeAttribute('aria-busy');
    ready=true;loader.hidden=true;picker.hidden=false;
    controls.forEach(b=>b.disabled=false);clearTimeout(timer);
  }
  window.addEventListener('weird:ready',()=>{initialized=true;sceneReady()});
  window.addEventListener('weird:restored',()=>{if(initialized)sceneReady()});
  window.addEventListener('weird:unavailable',()=>{
    ready=false;picker.hidden=true;controls.forEach(b=>b.disabled=true);loader.hidden=false;fail();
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
  // Start the GLB alongside the module once automatic 3D loading is allowed.
  function mobileConnection(){
    return matchMedia('(any-pointer:coarse)').matches || navigator.connection?.effectiveType==='3g';
  }
  function warmScene(){
    if(typeof WebGL2RenderingContext==='undefined'||document.hidden)return;
    const hint=(href,rel,as,priority)=>{
      const link=document.createElement('link');
      link.rel=rel;link.href=new URL(href,location.href).href;link.crossOrigin='anonymous';
      if(as)link.as=as;
      if(priority)link.fetchPriority=priority;
      document.head.append(link);
    };
    hint('./assets/newsroom.js?v=pump-link-1','modulepreload');
    hint('./assets/newsroom-with-chief.glb','preload','fetch');
    if(typeof WebAssembly!=='undefined' && !mobileConnection()){
      hint('./assets/draco/draco_wasm_wrapper.js','preload','fetch','low');
      hint('./assets/draco/draco_decoder.wasm','preload','fetch','low');
    }
  }
  function startScene(){
    if(started)return;
    started=true;
    world.dataset.sceneState='loading';
    stage.setAttribute('aria-busy','true');
    const wasFocused=document.activeElement===loadRoom;
    loadRoom.hidden=true;
    if(wasFocused)toggle.focus({preventScroll:true});
    if(typeof WebGL2RenderingContext==='undefined'){fail();return}
    status.textContent='Opening the newsroom…';
    timer=setTimeout(()=>{
      status.textContent='Still loading… You can read the edition now.';
    },15000);
    // Let the directory, room cover and title paint first.
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      import('./newsroom.js?v=pump-link-1').catch(fail);
    }));
  }
  loadRoom.addEventListener('click',startScene);
  const connection=navigator.connection;
  if(connection?.saveData || ['slow-2g','2g'].includes(connection?.effectiveType) || matchMedia('(prefers-reduced-data: reduce)').matches){
    world.dataset.sceneState='paused';
    status.textContent='3D paused to save data.';
    loadRoom.hidden=false;
  }else {
    warmScene();
    startScene();
  }
})();

/* Independent lightweight shell: navigation works if the 3D module fails. */
(function(){
  'use strict';
  const byId=id=>document.getElementById(id);
  const panel=byId('directory'),toggle=byId('directory-toggle');
  const controls=['left','reset','right'].map(byId);
  const picker=byId('cat-picker');
  let ready=false;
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
  window.addEventListener('weird:ready',()=>{
    ready=true;picker.hidden=false;controls.forEach(b=>b.disabled=false);clearTimeout(timer);
  });
  window.addEventListener('weird:unavailable',()=>{
    ready=false;picker.hidden=true;byId('enter-editorial').hidden=true;controls.forEach(b=>b.disabled=true);byId('loader').hidden=false;fail();
  });
  const timer=setTimeout(fail,15000);
  // Let the directory, room poster and title paint before initializing WebGL.
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    import('./newsroom.js').catch(fail);
  }));
})();

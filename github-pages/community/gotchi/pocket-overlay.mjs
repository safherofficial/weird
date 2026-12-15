export function installPocketOverlay({dialog,screen,buttons,closeButton,returnButton,pause,shouldFocusRoom,hasCat}){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const mobile=matchMedia('(max-width: 760px) and (orientation: portrait), (max-width: 560px)');
 const page=document.documentElement;
 const content=dialog.querySelector('.menu-content');
 const claim=dialog.querySelector('#idle-claim');
 const footer=dialog.querySelector('.overlay-foot');
 const tabs=[...dialog.querySelectorAll('[role=tab]')];
 const focus=(node)=>node?.focus({preventScroll:true});
 let opener=null,closeTimer=0,frame=0,closing=false,backdropPress=false,selected=0;
 function choose(index,focusTab=false){
  if(tabs[index].disabled)index=0;
  selected=index;
  claim.hidden=index!==0||!hasCat();
  footer.dataset.claim=String(!claim.hidden);
  for(const [i,tab] of tabs.entries()){
   tab.setAttribute('aria-selected',String(index===i));tab.tabIndex=index===i?0:-1;
   document.getElementById(tab.getAttribute('aria-controls')).hidden=index!==i;
  }
  content.scrollTop=0;
  if(focusTab)focus(tabs[index]);
 }
 tabs.forEach((tab,i)=>{
  tab.addEventListener('click',()=>choose(i));
  tab.addEventListener('keydown',e=>{
   const live=tabs.flatMap((t,j)=>t.disabled?[]:[j]),n=live.indexOf(i),len=live.length;
   const dest={ArrowLeft:live[(n+len-1)%len],ArrowRight:live[(n+1)%len],Home:live[0],End:live[len-1]}[e.key];
   if(dest===undefined)return;e.preventDefault();choose(dest,true);
  });
 });
 function screenInView(){
  const view=screen.getBoundingClientRect();
  const space=mobile.matches?innerHeight*.51:innerHeight;
  const ideal=mobile.matches?Math.max(8,Math.min(105,(space-view.height)/2)):Math.max(14,Math.min(140,(space-view.height)*.24));
  if(view.top<8||view.bottom>space-5)
    window.scrollBy({top:view.top-ideal,behavior:'instant'});
 }
 function launch(event){
  if(dialog.open||!dialog.showModal)return;
  opener=event.currentTarget;closing=false;backdropPress=false;
  screenInView();
  page.classList.add('pocket-overlay-open');
  try{dialog.showModal();}catch{page.classList.remove('pocket-overlay-open');return;}
  for(const button of buttons)button.setAttribute('aria-expanded','true');
  pause(true);
  choose(0,true);
  if(reduced.matches)dialog.dataset.visible='true';
  else frame=requestAnimationFrame(()=>{frame=requestAnimationFrame(()=>{if(dialog.open&&!closing)dialog.dataset.visible='true';});});
 }
 function enforceFocus(wantRoom){
   if(wantRoom||shouldFocusRoom?.()){
     focus(screen);screenInView();return;
   }
   const rect=opener?.getBoundingClientRect();
   const visible=rect&&rect.height>0&&rect.top>=0&&rect.bottom<=innerHeight;
   const dest=visible?opener:buttons[0];
   if(dest?.getClientRects().length)focus(dest);
 }
 function cleanup(){
   page.classList.remove('pocket-overlay-open');
   for(const button of buttons)button.setAttribute('aria-expanded','false');
   pause(false);closing=false;
 }
 function close(wantRoom=false,afterClose){
  if(!dialog.open||closing)return;
  closing=true;cancelAnimationFrame(frame);
  const wasVisible=dialog.dataset.visible==='true';
  delete dialog.dataset.visible;
  function finish(){
    clearTimeout(closeTimer);
    if(dialog.open)dialog.close();
    cleanup();
    if(afterClose)afterClose();else enforceFocus(wantRoom);
  }
  if(reduced.matches||!wasVisible)finish();
  else closeTimer=setTimeout(finish,230);
 }
 for(const button of buttons)button.addEventListener('click',launch);
 closeButton.addEventListener('click',()=>close());
 returnButton.addEventListener('click',()=>close(true));
 dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
 function outside(event){
  if(event.target!==dialog)return false;
  const r=dialog.getBoundingClientRect();
  return event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom;
 }
 dialog.addEventListener('pointerdown',event=>{backdropPress=outside(event);});
 dialog.addEventListener('pointercancel',()=>{backdropPress=false;});
 dialog.addEventListener('click',event=>{if(backdropPress&&outside(event))close();backdropPress=false;});
 dialog.addEventListener('close',()=>{if(!dialog.open){delete dialog.dataset.visible;cleanup();}});
 return {close,refresh(){if(dialog.open){if(selected!==0&&!hasCat())choose(0,true);else{claim.hidden=selected!==0||!hasCat();footer.dataset.claim=String(!claim.hidden);}}}};
}

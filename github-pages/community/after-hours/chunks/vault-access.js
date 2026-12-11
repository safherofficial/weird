const warning = "The door has nine lives. Your clearance has none.";
const poster = './vault-cinema-poster.webp';
const asset = './vault-cinema.mp4';

export function mountVault(host, {spatial=false,onAttempt,onClose}={}){
 const doc=host.ownerDocument,win=doc.defaultView;
 const section=doc.createElement('section');
 section.className='vault-console';
 section.dataset.stage='sealed';
 if(!spatial)section.dataset.stillView='true';
 section.innerHTML=`
  <figure class="vault-still" ${spatial?'hidden':''}>
    <img src="${poster}" width="960" height="540" alt="The vault’s round steel door, sealed with evidence tape" decoding="async">
  </figure>
  <div class="vault-locked">
    <p class="vault-stamp"><i aria-hidden="true"></i> SEAL ACTIVE · H-009</p>
    <p>One handle. No key. Even BOSS has stopped asking.</p>
    <div class="vault-actions">
      <button type="button" class="vault-attempt">Try the handle</button>
      <button type="button" class="vault-back">Back to club</button>
    </div>
  </div>
  <div class="vault-result" hidden>
    <figure class="vault-record">
      <video playsinline muted preload="none" poster="${poster}" width="960" height="540" aria-label="Security recording: the sealed vault refuses to open"></video>
      <div class="vault-curtain" aria-hidden="true"></div>
    </figure>
    <div class="vault-alert" aria-live="polite" aria-atomic="true"></div>
    <p class="vault-load" role="status"></p>
    <div class="vault-actions">
      <button type="button" class="vault-replay">Replay clip</button>
      <button type="button" class="vault-skip" hidden>Skip clip</button>
      <button type="button" class="vault-sound" aria-pressed="false">Sound off</button>
      <button type="button" class="vault-back">Back to club</button>
    </div>
  </div>`;
 host.replaceChildren(section);
 const q=s=>section.querySelector(s), video=q('video'),attempt=q('.vault-attempt'),replay=q('.vault-replay'),skip=q('.vault-skip');
 const alert=q('.vault-alert'),load=q('.vault-load'),sound=q('.vault-sound');
 let withSound=false;
 video.volume=.75;
 sound.addEventListener('click',()=>{
  withSound=!withSound;video.muted=!withSound;
  sound.setAttribute('aria-pressed',String(withSound));
  sound.textContent=withSound?'Sound on':'Sound off';
 });
 const reduced=win.matchMedia('(prefers-reduced-motion: reduce)').matches;
 let disposed=false,request=0,cleanup=()=>{},since=0;
 function message(){
  if(!alert.childElementCount){
   const code=doc.createElement('strong');code.textContent='ACCESS DENIED';
   const copy=doc.createElement('p');copy.textContent=warning;
   alert.append(code,copy);
  }
 }
 function stopClip(){
  request++;
  cleanup();
  cleanup=()=>{};
  video.pause();
  video.removeAttribute('src');
  video.load();
 }
 function finish(state){
  if(disposed)return;
  cleanup();cleanup=()=>{};
  if(state==='still')video.poster='./vault-cinema-still.webp';
  message();
  section.dataset.stage=state;
  load.textContent='';
  const refocus=skip===doc.activeElement;
  skip.hidden=true;
  replay.hidden=false;
  if(refocus)replay.focus({preventScroll:true});
 }
 function play(){
  if(disposed)return;
  stopClip();
  const ticket=request;
  const valid=()=>!disposed&&ticket===request;
  since=win.performance.now();
  section.dataset.stage='loading';
  load.textContent='Opening security feed…';
  replay.hidden=true;skip.hidden=false;
  skip.focus({preventScroll:true});
  const ready=()=>{
   if(!valid())return;
   win.clearTimeout(firstFrame);
   section.dataset.stage='playing';
   load.textContent='';
  };
  const failed=()=>{
   if(!valid())return;
   stopClip();finish('still');
  };
  const ended=()=>{if(valid())finish('denied')};
  const caption=()=>{
   if(valid()&&video.currentTime>=4.82)message();
  };
  const firstFrame=win.setTimeout(failed,4500);
  const overall=win.setTimeout(()=>{if(valid()&&win.performance.now()-since>=14000)failed()},14500);
  video.addEventListener('playing',ready);
  video.addEventListener('error',failed);
  video.addEventListener('ended',ended);
  video.addEventListener('timeupdate',caption);
  cleanup=()=>{
   win.clearTimeout(firstFrame);win.clearTimeout(overall);
   video.removeEventListener('playing',ready);video.removeEventListener('error',failed);
   video.removeEventListener('ended',ended);video.removeEventListener('timeupdate',caption);
  };
  video.poster=poster;
  video.muted=!withSound;
  video.src=video.canPlayType('video/mp4; codecs="avc1.4D401F"')?asset:'./vault-cinema.webm';
  const result=video.play();
  result?.catch(failed);
 }
 attempt.addEventListener('click',()=>{
  q('.vault-locked').hidden=true;q('.vault-still').hidden=true;q('.vault-result').hidden=false;
  onAttempt?.();
  if(reduced){replay.textContent='Play clip';finish('still');replay.focus({preventScroll:true});}
  else play();
 });
 replay.addEventListener('click',play);
 skip.addEventListener('click',()=>{stopClip();finish('still');replay.focus({preventScroll:true})});
 for(const button of section.querySelectorAll('.vault-back'))button.addEventListener('click',()=>onClose?.());
 return ()=>{disposed=true;stopClip()};
}

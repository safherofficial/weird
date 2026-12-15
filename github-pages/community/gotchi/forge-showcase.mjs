import {createStudio} from './forge-showcase-view.mjs';
import {backArt} from './forge-card-art.mjs';
import {fileStem} from './forge-downloads.mjs';

const $=id=>document.getElementById(id);
const DURATION=5000,FPS=24;
const avc=['video/mp4;codecs=avc1.42001f','video/mp4;codecs=avc1','video/mp4;codecs=avc3'];
const formats=[...avc,'video/webm;codecs=vp8','video/webm'];
function sharePayload(file,e,kind){return {files:[file],title:e.name+' · HISSWIRE',text:e.name+' / '+(kind==='card'?'Collector Edition':'Character Forge')+' · @hisswire'};}
function canShare(payload){
 try{return typeof navigator.share==='function'&&Boolean(navigator.canShare?.(payload));}catch{return false;}
}
export function installShowcase(rootFactory,readEdition){
 const panel=$('showcase-view'),host=$('showcase-canvas'),clip=$('showcase-clip'),video=$('showcase-video');
 const notice=$('showcase-status'),progress=$('showcase-progress'),record=$('showcase-record'),share=$('showcase-share'),download=$('showcase-download');
 const toggles=[$('showcase-card'),$('showcase-cat')],toggle=$('showcase-open'),turn=$('showcase-turn'),front=$('showcase-front'),cancel=$('showcase-cancel');
 const x=$('showcase-x'),zoomIn=$('showcase-zoom-in'),zoomOut=$('showcase-zoom-out'),reset=$('showcase-reset'),full=$('showcase-full');
 let rig=null,e=null,kind='card',take=null,url=null,payload=null;
 const unsupported=new Set();
 const nativeCapture=()=>typeof MediaRecorder!=='undefined'&&typeof HTMLCanvasElement.prototype.captureStream==='function';
 const canCapture=()=>nativeCapture()||(typeof VideoEncoder!=='undefined'&&typeof VideoFrame!=='undefined');
 const tell=text=>{notice.textContent=text;};
 function releaseClip(){
  clip.hidden=true;payload=null;
  video.pause();video.removeAttribute('src');video.load();
  download.removeAttribute('href');x.removeAttribute('href');
  if(url){URL.revokeObjectURL(url);url=null;}
 }
 function controls(recording=false){
  for(const node of [...toggles,front,turn,reset,zoomIn,zoomOut])node.disabled=recording;
  record.disabled=recording||!canCapture();
  cancel.hidden=!recording;progress.hidden=!recording;
  if(rig)rig.canvas.dataset.recording=String(recording);
 }
 function load(next){
  const edition=readEdition();
  if(!edition)return;
  if(e?.id!==edition.id||kind!==next)releaseClip();
  e=edition;kind=next;
  if(!rig){
   const api=rootFactory();
   if(!api?.showcaseTypes)throw Error('Interactive 3D is unavailable in this browser.');
   rig=createStudio(api.showcaseTypes,host,()=>close('The 3D view was interrupted. Open it again to retry.'));
  }
  const api=rootFactory(),model=kind==='card'?api.makeCard(e.root,e.card,backArt(e.rank,e.name,e.code),e.rank):e.root.clone(true);
  rig.load(model,kind,e);
  toggles[0].setAttribute('aria-pressed',String(kind==='card'));
  toggles[1].setAttribute('aria-pressed',String(kind==='cat'));
  turn.textContent=kind==='card'?'Show reverse':'Show side';
  controls();
  tell(canCapture()?'Drag to turn. Pinch or use + and − to zoom.':'Drag to turn and zoom. This browser cannot make a video clip.');
 }
 function change(next){if(!take)try{load(next);}catch(error){close(error.message);}}
 function close(message=''){
  if(take)stop(false);
  if(document.fullscreenElement===panel)void document.exitFullscreen().catch(()=>{});
  releaseClip();rig?.dispose();rig=null;e=null;
  panel.hidden=true;toggle.setAttribute('aria-expanded','false');
  if(message){notice.hidden=false;tell(message);}else{tell('');notice.hidden=true;}
 }
 toggle.onclick=()=>{
  if(!panel.hidden){close();return;}
  panel.hidden=false;notice.hidden=false;toggle.setAttribute('aria-expanded','true');change('card');
 };
 toggles[0].onclick=()=>change('card');toggles[1].onclick=()=>change('cat');
 front.onclick=()=>rig?.angle('front');turn.onclick=()=>rig?.angle(kind==='card'?'reverse':'side');
 zoomIn.onclick=()=>rig?.zoom(1.18);zoomOut.onclick=()=>rig?.zoom(1/1.18);reset.onclick=()=>rig?.reset();
 full.hidden=!(document.fullscreenEnabled&&panel.requestFullscreen);
 full.onclick=async()=>{
  try{if(document.fullscreenElement===panel)await document.exitFullscreen();else await panel.requestFullscreen();}
  catch{tell('Full screen is unavailable here. You can still use the viewer and download clips.');}
 };
 document.addEventListener('fullscreenchange',()=>{full.textContent=document.fullscreenElement===panel?'Exit full screen':'Full screen';});
 cancel.onclick=()=>stop(false);
 $('showcase-close').onclick=()=>{close();toggle.focus();};
 function stop(complete){
  if(!take)return;
  const t=take;take=null;
  if(!complete)t.abort.abort();
  cancelAnimationFrame(t.raf);clearTimeout(t.timeout);
  t.complete=complete;controls();
  if(t.recorder&&t.recorder.state!=='inactive')t.recorder.stop();
  else t.stream?.getTracks().forEach(track=>track.stop());
  if(!complete){rig?.recordingScale(false);rig?.reset();tell('Clip cancelled. You can try again.');}
  else{tell('Preparing your clip…');record.disabled=true;}
 }
 function present(blob,t){
  if(!t.complete||t.rig!==rig||t.edition!==e||t.kind!==kind||panel.hidden)return;
  rig.recordingScale(false);rig.reset();
  const mime=blob.type;
  const file=new File([blob],fileStem(e.name,e.id)+'-'+kind+'.'+(mime==='video/mp4'?'mp4':'webm'),{type:mime});
  if(file.size<1100){tell('This clip could not be saved. Try again with the page visible.');controls();return;}
  releaseClip();
  url=URL.createObjectURL(file);video.src=url;download.href=url;download.download=file.name;
  payload=sharePayload(file,e,kind);share.hidden=!canShare(payload);
  const post=e.name+' · '+(kind==='card'?'HISSWIRE Collector Edition':'My HISSWIRE cat')+' @hisswire';
  x.href='https://x.com/intent/post?'+new URLSearchParams({text:post,url:'https://hisswire.xyz/community/gotchi/'}).toString();
  x.hidden=mime!=='video/mp4';
  clip.hidden=false;
  tell(mime==='video/mp4'?'MP4 ready. For X, download the clip and attach it to your post.':'WebM ready. Download the clip or share it on a device that accepts WebM.');
  controls();
 }
 function recordNative(t){
  if(!nativeCapture())throw Error('This browser does not support a compatible video format.');
  rig.pose(0);const stream=rig.canvas.captureStream(FPS);t.stream=stream;
  let recorder=null,last=null;
  for(const mimeType of formats){
   if(unsupported.has(mimeType)||!MediaRecorder.isTypeSupported?.(mimeType))continue;
   try{
    const candidate=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:4_000_000});
    candidate.start();recorder=candidate;last=mimeType;break;
   }catch{unsupported.add(mimeType);}
  }
  if(!recorder)throw Error('This browser does not support a compatible video format.');
  t.recorder=recorder;const chunks=[];progress.value=0;
  tell('Recording… keep this view open.');
  recorder.ondataavailable=event=>{if(event.data.size)chunks.push(event.data);};
  recorder.onstop=()=>{
   stream.getTracks().forEach(track=>track.stop());
   const type=(recorder.mimeType||last).split(';')[0];
   present(new Blob(chunks,{type}),t);
  };
  recorder.onerror=()=>{unsupported.add(last);stop(false);tell('Video encoding stopped. Try again to use another supported format.');};
  const start=performance.now();
  function step(now){
   if(take!==t)return;
   const value=Math.min(1,(now-start)/DURATION);
   rig.pose(value);progress.value=value;
   if(value>=1){stop(true);return;}
   t.raf=requestAnimationFrame(step);
  }
  clearTimeout(t.timeout);
  t.timeout=setTimeout(()=>{if(take===t)stop(false);},DURATION+3500);
  t.raf=requestAnimationFrame(step);
 }
 record.onclick=async()=>{
  if(!rig||!e||take||!canCapture())return;
  releaseClip();rig.recordingScale(true);rig.pose(0);
  const t={rig,edition:e,kind,complete:false,raf:0,timeout:0,abort:new AbortController()};
  take=t;controls(true);progress.value=0;
  tell('Building your 5-second clip… keep this view open.');
  t.timeout=setTimeout(()=>{if(take===t){stop(false);tell('Video took too long to render. Try again with fewer tabs open.');}},150_000);
  let clipData=null;
  try{
   if(typeof VideoEncoder!=='undefined'&&typeof VideoFrame!=='undefined'){
    const {preciseClip}=await import('./forge-showcase-encode.mjs');
    clipData=await preciseClip(rig,{frames:FPS*5,fps:FPS,signal:t.abort.signal,onProgress:fraction=>{progress.value=fraction;},nativeH264:nativeCapture()&&avc.some(format=>MediaRecorder.isTypeSupported?.(format))});
   }
  }catch{if(take===t)tell('Switching to this browser’s recording mode…');}
  if(take!==t)return;
  if(clipData){stop(true);present(clipData,t);return;}
  try{recordNative(t);}
  catch(error){stop(false);tell(error.message||'Recording is not available in this browser.');}
 };
 share.onclick=async()=>{
  if(!payload)return;
  try{await navigator.share(payload);tell('Clip handed to your device’s sharing menu.');}
  catch(error){if(error.name!=='AbortError')tell('This device could not share the file directly. Use Download clip instead.');}
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&take)stop(false);});
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{if(take&&!host.clientWidth)stop(false);}).observe(host);
 addEventListener('pagehide',()=>close());
 return {close};
}

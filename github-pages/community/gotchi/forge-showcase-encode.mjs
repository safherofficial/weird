const nextFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
const codecs=[
 {codec:'avc1.42001f', ext:'mp4', track:'avc', options:{avc:{format:'avc'}}},
 {codec:'avc1.4d001f', ext:'mp4', track:'avc', options:{avc:{format:'avc'}}},
 {codec:'vp8', ext:'webm', track:'V_VP8', options:{}}
];
const supported=()=>typeof VideoEncoder!=='undefined'&&typeof VideoFrame!=='undefined';
export async function preciseClip(rig,{frames,fps,signal,onProgress,nativeH264=false}){
 if(!supported())return null;
 const {width,height}=rig.canvas;
 let picked=null;
 for(const entry of codecs){
  if(signal.aborted)return null;
  if(entry.ext==='webm'&&nativeH264)break;
  const config={codec:entry.codec,width,height,bitrate:3_200_000,framerate:fps,latencyMode:'quality',...entry.options};
  try{
   const result=await VideoEncoder.isConfigSupported(config);
   if(result.supported){picked={entry,config};break;}
  }catch{}
 }
 if(!picked||signal.aborted)return null;
 const {entry,config}=picked;
 const module=entry.ext==='mp4'?await import('./video-mux/mp4.mjs'):await import('./video-mux/webm.mjs');
 if(signal.aborted)return null;
 const target=new module.ArrayBufferTarget();
 const video={codec:entry.track,width,height,frameRate:fps};
 const muxer=new module.Muxer(entry.ext==='mp4'?{target,video,fastStart:'in-memory'}:{target,video});
 let failed=null;
 const encoder=new VideoEncoder({output:(chunk,meta)=>{
  try{muxer.addVideoChunk(chunk,meta);}catch(error){failed=error;}
 },error:error=>{failed=error;}});
 const close=()=>{if(encoder.state!=='closed')encoder.close();};
 signal.addEventListener('abort',close,{once:true});
 try{
  encoder.configure(config);
  for(let i=0;i<frames;i++){
   await nextFrame();
   if(signal.aborted)return null;
   if(failed)throw failed;
   if(encoder.encodeQueueSize>5)await encoder.flush();
   if(signal.aborted)return null;
   rig.pose(i/(frames-1));
   const timestamp=Math.round(i*1_000_000/fps), end=Math.round((i+1)*1_000_000/fps);
   const frame=new VideoFrame(rig.canvas,{timestamp,duration:end-timestamp,alpha:'discard'});
   try{encoder.encode(frame,{keyFrame:i%fps===0});}finally{frame.close();}
   onProgress((i+1)/frames);
  }
  await encoder.flush();
  if(signal.aborted)return null;
  if(failed)throw failed;
  muxer.finalize();
  return new Blob([target.buffer],{type:'video/'+entry.ext});
 }finally{signal.removeEventListener('abort',close);close();}
}

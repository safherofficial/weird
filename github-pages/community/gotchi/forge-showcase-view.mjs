const SIZE=[720,900], clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
function mix(a,b,x){return a+(b-a)*x;}
function eased(x){return .5-.5*Math.cos(Math.PI*clamp(x,0,1));}
function cardTurn(t){
 if(t<.12)return mix(.18,.27,t/.12);
 if(t<.48)return mix(.27,Math.PI+.20,eased((t-.12)/.36));
 if(t<.62)return mix(Math.PI+.20,Math.PI+.30,(t-.48)/.14);
 return mix(Math.PI+.30,2*Math.PI+.18,eased((t-.62)/.38));
}
export function disposeCardFrame(root){
 const materials=new Set(),geometries=new Set(),maps=new Set();
 for(const child of root?.children??[])if(child.isMesh){
  geometries.add(child.geometry);
  for(const mat of [child.material].flat()){materials.add(mat);if(mat.map)maps.add(mat.map);}
 }
 for(const map of maps)map.dispose();
 for(const mat of materials)mat.dispose();
 for(const g of geometries)g.dispose();
}
export function createStudio(types,host,onLost){
 const {Renderer,Scene,PerspectiveCamera,Group,Box3,Vector3,HemisphereLight,DirectionalLight,toneMapping}=types;
 const [w,h]=SIZE;
 const canvas=document.createElement('canvas');
 canvas.width=w;canvas.height=h;canvas.setAttribute('role','img');canvas.tabIndex=0;
 canvas.setAttribute('aria-label','3D viewer. Drag or use arrow keys to turn, and use plus or minus to zoom.');
 const ink=canvas.getContext('2d',{alpha:false});
 if(!ink)throw Error('This browser could not open the 3D showcase.');
 const renderer=new Renderer({alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(1);renderer.setSize(576,720,false);
 renderer.setClearColor(0,0);renderer.toneMapping=toneMapping;renderer.toneMappingExposure=1.05;
 renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();onLost();});
 const scene=new Scene(), pivot=new Group(), camera=new PerspectiveCamera(35,w/h,.05,30);
 scene.add(pivot);
 scene.add(new HemisphereLight(0xfff0d7,0x597661,1.58));
 for(const [color,power,pos] of [[0xffe6bb,2.25,[3,5,4]],[0xbad8ff,1.8,[-4,3,-4]],[0xffffff,.82,[-3,1,1]]]){
  const l=new DirectionalLight(color,power);l.position.fromArray(pos);scene.add(l);
 }
 const background=document.createElement('canvas');background.width=w;background.height=h;
 const bg=background.getContext('2d',{alpha:false});
 let root=null,kind='card',edition=null,frame=0,dead=false,yaw=.2,pitch=.06,zoom=1,grab=null;
 const pointers=new Map();
 function backgroundArt(){
  const accent=edition.rank.ink;
  const g=bg.createLinearGradient(0,0,w,h);g.addColorStop(0,'#0b1410');g.addColorStop(.52,'#090d10');g.addColorStop(1,edition.rank.deep);
  bg.fillStyle=g;bg.fillRect(0,0,w,h);
  const a=bg.createRadialGradient(360,430,10,360,430,415);a.addColorStop(0,edition.rank.mid+'9f');a.addColorStop(1,'#0b0d1200');bg.fillStyle=a;bg.fillRect(0,100,w,630);
  bg.strokeStyle=accent+'40';bg.lineWidth=1;bg.strokeRect(17.5,17.5,685,865);
  bg.lineWidth=1.25;bg.strokeStyle=accent+'38';
  for(let i=0;i<5;i++){bg.beginPath();bg.arc(360,440,133+i*28,0,Math.PI*2);bg.stroke();}
  bg.fillStyle=accent;bg.font='900 57px Georgia';bg.fillText('H.',42,87);
  bg.fillStyle='#fff3db';bg.font='850 25px system-ui';bg.fillText('HISSWIRE',104,65);
  bg.fillStyle=accent;bg.font='700 14px monospace';bg.fillText(kind==='card'?'COLLECTOR EDITION':'CHARACTER FORGE',105,88);
  bg.textAlign='right';bg.fillText('ID / '+edition.code,673,74);bg.textAlign='left';
  bg.strokeStyle=accent+'92';bg.beginPath();bg.moveTo(41,733);bg.lineTo(678,733);bg.stroke();
  bg.fillStyle=accent;bg.font='750 17px monospace';bg.fillText(edition.rarity.toUpperCase()+' / '+(kind==='card'?'3D CARD':'3D CAT'),45,775);
  bg.fillStyle='#fff3db';bg.font='850 47px system-ui';bg.fillText(edition.name,43,827,632);
  bg.fillStyle=accent;bg.font='700 13px monospace';bg.fillText('THE TRENCHES GAZETTE',45,854);
  bg.textAlign='right';bg.fillText('HISSWIRE.XYZ',674,854);bg.textAlign='left';
 }
 function render(){
  if(!root||dead)return;
  pivot.rotation.set(pitch,yaw,0,'YXZ');
  renderer.render(scene,camera);
  ink.drawImage(background,0,0);
  ink.drawImage(renderer.domElement,0,0,w,h);
 }
 function flush(){
  if(frame){cancelAnimationFrame(frame);frame=0;}
  render();
 }
 function queue(){
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;render();});
 }
 function load(model,type,e){
  if(root){pivot.remove(root);if(kind==='card')disposeCardFrame(root);}
  root=model;kind=type;edition=e;
  const max=new Box3().setFromObject(root,true);
  const size=max.getSize(new Vector3()),center=max.getCenter(new Vector3());
  root.position.sub(center);
  const factor=kind==='card'?1.56:1.48;
  const span=Math.max(size.y,Math.hypot(size.x,size.z)/(w/h)*.93);
  const z=(span*factor)/(2*Math.tan(35*Math.PI/360));
  camera.position.set(0,0,z);camera.lookAt(0,0,0);
  // Place the model in the artwork window, above the specimen title.
  camera.setViewOffset(w,h,0,11,w,h);camera.updateProjectionMatrix();
  pivot.add(root);setZoom(1);yaw=kind==='card'?.22:.32;pitch=kind==='card'?.07:.105;
  backgroundArt();flush();
 }
 function angle(which){
  yaw=which==='reverse'?Math.PI+.30:which==='side'?Math.PI*.53:.20;pitch=.075;queue();
 }
 function setZoom(value){
  zoom=clamp(value,.75,1.42);camera.zoom=zoom;camera.updateProjectionMatrix();queue();
 }
 function stepZoom(factor){if(canvas.dataset.recording!=='true')setZoom(zoom*factor);}
 function measure(){
  const [a,b]=pointers.values();
  return b?Math.hypot(a.x-b.x,a.y-b.y):0;
 }
 canvas.addEventListener('pointerdown',event=>{
  if(canvas.dataset.recording==='true')return;
  pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
  if(pointers.size===2)grab={distance:measure(),zoom};
  canvas.setPointerCapture(event.pointerId);
 });
 canvas.addEventListener('pointermove',event=>{
  if(!pointers.has(event.pointerId)||canvas.dataset.recording==='true')return;
  const before=pointers.get(event.pointerId);
  pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
  if(grab&&pointers.size===2){if(grab.distance>0)setZoom(grab.zoom*measure()/grab.distance);return;}
  if(pointers.size!==1)return;
  yaw+=(event.clientX-before.x)*.012;pitch=clamp(pitch+(event.clientY-before.y)*.009,-.65,.65);queue();
 });
 for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>{pointers.delete(e.pointerId);if(pointers.size<2)grab=null;});
 canvas.addEventListener('wheel',event=>{if(canvas.dataset.recording==='true'||event.ctrlKey||event.metaKey)return;event.preventDefault();stepZoom(Math.exp(-event.deltaY*.0012));},{passive:false});
 canvas.addEventListener('keydown',event=>{
  if(canvas.dataset.recording==='true')return;
  const {key}=event;
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','Home'].includes(key))return;
  event.preventDefault();
  if(key==='+'||key==='=')stepZoom(1.13);
  else if(key==='-')stepZoom(1/1.13);
  else if(key==='Home'){setZoom(1);angle('front');}
  else if(key==='ArrowLeft'||key==='ArrowRight'){yaw+=key==='ArrowLeft'?-.20:.20;queue();}
  else{pitch=clamp(pitch+(key==='ArrowUp'?-.15:.15),-.65,.65);queue();}
 });
 host.replaceChildren(canvas);
 return {canvas,load,angle,zoom:stepZoom,reset(){setZoom(1);angle('front');},
  recordingScale(active){
   if(active){pointers.clear();grab=null;camera.zoom=1;renderer.setSize(w,h,false);}
   else{camera.zoom=zoom;renderer.setSize(576,720,false);}
   camera.updateProjectionMatrix();
  },
  pose(t){yaw=kind==='card'?cardTurn(t):.22+2*Math.PI*t;pitch=.075+.065*Math.sin(t*2*Math.PI);flush();},
  dispose(){
   dead=true;if(frame)cancelAnimationFrame(frame);
   if(root&&kind==='card')disposeCardFrame(root);pivot.clear();scene.clear();renderer.dispose();canvas.remove();
  }
 };
}

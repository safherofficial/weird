const tub=`
<svg class="spa-vessel" viewBox="0 0 760 366" aria-hidden="true" focusable="false">
<defs>
 <linearGradient id="sp-walls" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#161714"/><stop offset="1" stop-color="#233930"/></linearGradient>
 <linearGradient id="sp-coping" x1="0" x2="1" y1="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#c5a479"/><stop offset=".35" stop-color="#dfc5a2"/><stop offset=".74" stop-color="#a98a64"/><stop offset="1" stop-color="#efd6ac"/></linearGradient>
 <linearGradient id="sp-stone" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#a48763"/><stop offset=".24" stop-color="#624c35"/><stop offset="1" stop-color="#30251b"/></linearGradient>
 <linearGradient id="sp-metal" x2="1" y2="0" gradientUnits="objectBoundingBox"><stop stop-color="#554027"/><stop offset=".28" stop-color="#b58a54"/><stop offset=".48" stop-color="#f6ce8e"/><stop offset=".75" stop-color="#9c7139"/><stop offset="1" stop-color="#50391d"/></linearGradient>
 <linearGradient id="sp-water" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#9be5d2"/><stop offset=".12" stop-color="#4faaa3"/><stop offset=".55" stop-color="#246f72"/><stop offset="1" stop-color="#173d4d"/></linearGradient>
 <radialGradient id="sp-lamp"><stop stop-color="#e7ac68" stop-opacity=".48"/><stop offset="1" stop-color="#dfaa62" stop-opacity="0"/></radialGradient>
 <pattern id="sp-slats" width="31" height="180" patternUnits="userSpaceOnUse"><rect width="31" height="180" fill="#222720"/><rect width="3" height="180" fill="#111814"/><rect x="4" width="1" height="180" fill="#a48358" opacity=".23"/><rect x="22" width="1" height="180" fill="#c19d77" opacity=".08"/></pattern>
 <pattern id="sp-tile" width="38" height="26" patternUnits="userSpaceOnUse"><rect width="38" height="26" fill="#344c44"/><path d="M0 0h38v26H0Z" fill="none" stroke="#688076" stroke-opacity=".4"/></pattern>
 <clipPath id="sp-interior"><path d="M198 124h364l108 152q7 17-28 19H113q-34-1-26-16z"/></clipPath>
</defs>
<rect width="760" height="366" fill="url(#sp-walls)"/>
<path d="M0 0h760v171H0z" fill="url(#sp-slats)"/>
<path d="M0 171h760v195H0z" fill="#2c251d"/>
<path d="M0 173h760M0 213h760M0 277h760M0 350h760M316 171 64 366m365-195 249 195M371 171l-25 195" stroke="#b09b78" opacity=".14" fill="none"/>
<ellipse cx="176" cy="111" rx="190" ry="152" fill="url(#sp-lamp)"/><ellipse cx="632" cy="117" rx="165" ry="150" fill="url(#sp-lamp)"/>
<path d="M98 64h21v54H98zm546 0h21v54h-21z" fill="url(#sp-metal)"/><path d="M105 69h7v43h-7zm546 0h7v43h-7z" fill="#ffd7a4"/>
<ellipse cx="380" cy="334" rx="332" ry="22" fill="#101613" opacity=".66"/>
<path d="M49 288h661l-18 37q-8 12-29 12H91q-19-1-25-10z" fill="url(#sp-stone)" stroke="#b59672" stroke-opacity=".44"/>
<path d="M75 310h611M83 325h595" stroke="#ccb089" stroke-opacity=".34"/>
<path d="M183 112h393l132 164q16 26-23 27H72q-39-1-23-27z" fill="url(#sp-coping)" stroke="#f8d7a9" stroke-width="2"/>
<path d="M195 120h370l108 156q9 20-30 22H111q-43-3-31-19z" fill="#211e18" stroke="#5d4a36" stroke-width="4"/>
<g clip-path="url(#sp-interior)">
 <path d="M64 113h644v190H64z" fill="url(#sp-tile)"/>
 <path d="M200 128h359l66 101q5 14-16 14H152q-23-2-12-17z" fill="#2b433d" stroke="#7b9b8d" stroke-opacity=".45"/>
 <path d="M215 142h329l48 74H166z" fill="#45675b"/>
 <path d="M210 155h340m-347 13h356m-370 15h379m-389 16h396" stroke="#9bb6a5" stroke-opacity=".28"/>
 <g class="spa-liquid" transform="translate(0 169)">
  <path d="M52 145q68 5 143-2t154 0 150-2 143 5l130-1v206H16V146z" fill="url(#sp-water)" opacity=".93"/>
  <path d="M52 146q68 5 143-2t154 0 150-2 143 5l130-1" stroke="#ccf8e6" stroke-width="4" opacity=".72" fill="none"/>
  <path d="M118 192q100-16 224-3t287-12M108 216q134-21 260-8t276-11M92 251q138-14 283 2t288-10" fill="none" stroke="#d3fff2" opacity=".37" stroke-width="3" stroke-linecap="round"/>
  <g class="spa-rings" fill="none" stroke="#d3fff3" opacity=".62"><ellipse cx="311" cy="186" rx="29" ry="8"/><ellipse cx="311" cy="186" rx="46" ry="15"/><ellipse cx="484" cy="201" rx="34" ry="11"/><ellipse cx="484" cy="201" rx="58" ry="18"/></g>
  <g class="spa-pearl" fill="#dcfff2" opacity=".68"><circle cx="244" cy="181" r="4"/><circle cx="271" cy="191" r="6"/><circle cx="289" cy="174" r="3"/><circle cx="408" cy="194" r="6"/><circle cx="452" cy="177" r="5"/><circle cx="507" cy="165" r="4"/><circle cx="531" cy="213" r="6"/><circle cx="192" cy="215" r="5"/><circle cx="382" cy="223" r="4"/></g>
 </g>
</g>
<path d="M204 118h354M77 292h607" stroke="#faf0d3" opacity=".53" fill="none"/>
<path d="M350 124v-26q0-30 29-30 31 0 32 30v7" fill="none" stroke="#3b2b1d" stroke-width="19" stroke-linecap="round"/>
<path d="M350 124v-26q0-30 29-30 31 0 32 30v7" fill="none" stroke="url(#sp-metal)" stroke-width="14" stroke-linecap="round"/>
<path d="M350 118v-20q0-28 29-28 27 0 30 25" fill="none" stroke="#f7d8a4" stroke-width="2" opacity=".71"/>
<ellipse cx="350" cy="123" rx="15" ry="5" fill="#9d7646"/><path d="M402 105h18l-3 6h-12z" fill="#d0a76e"/>
<g class="spa-stream" visibility="hidden" fill="none" stroke-linecap="round"><path class="spa-stream-path" d="M411 111 Q407 174 416 259" stroke="#a8e9de" stroke-width="8" opacity=".65"/><path class="spa-stream-shine" d="M411 111 Q407 174 416 259" stroke="#f1fff8" stroke-width="2" opacity=".75"/></g>
<g class="spa-steam" visibility="hidden" fill="none" stroke="#d5efdc" stroke-opacity=".35" stroke-width="11" stroke-linecap="round"><path d="M217 230c-40-28 32-35 6-84"/><path d="M550 227c34-20-26-42 6-76"/><path d="M509 231c-34-21 22-38 7-63"/></g>
</svg>`;
const TAP_MS=4900;
export function mountSpaFill(container,{onInspect}={}){
 const doc=container.ownerDocument,win=doc.defaultView;
 const view=doc.createElement('section');view.className='spa-fill';view.dataset.phase='empty';
 view.innerHTML=`
 <div class="spa-scene">${tub}<div class="spa-plate"><span>H. CLUB / 02</span><strong>THE HOT SOAK</strong></div><div class="spa-level-label"><span>WATER LEVEL</span><strong data-spa-level>0%</strong></div></div>
 <div class="spa-console">
  <div class="spa-meter"><label for="spa-meter">Fill level</label><progress id="spa-meter" max="100" value="0">0%</progress><p data-spa-status role="status">Open the hot tap. After the bath fills, BOSS takes over.</p></div>
  <div class="spa-controls"><button type="button" class="spa-tap">Open hot tap</button><button type="button" class="spa-drain" disabled>Drain</button><button type="button" class="spa-inspect" ${onInspect?'':'hidden'}>Look closer at the sculpture</button></div>
 </div>`;
 container.append(view);
 const q=s=>view.querySelector(s), tap=q('.spa-tap'),drain=q('.spa-drain'),inspect=q('.spa-inspect'), meter=q('progress'), level=q('[data-spa-level]'),status=q('[data-spa-status]'), liq=q('.spa-liquid'), steam=q('.spa-steam'),stream=q('.spa-stream'),streams=[...stream.children];
 let accumulated=0,start=null,raf=0,dead=false,cinemaPaused=false;
 const cancel=()=>{win.cancelAnimationFrame(raf);raf=0;};
 const paint=ms=>{
  const pct=Math.min(100,Math.max(0,ms/TAP_MS*100)),rounded=Math.floor(pct),height=163-pct*1.63;
  if(meter.value!==rounded){meter.value=rounded;meter.textContent=rounded+'%';level.textContent=rounded+'%';}
  liq.setAttribute('transform','translate(0 '+height.toFixed(2)+')');
  steam.setAttribute('visibility',pct>50?'visible':'hidden');
  const end=Math.min(291,145+height);
  for(const path of streams)path.setAttribute('d','M411 111 Q407 '+((end+111)/2).toFixed(1)+' 416 '+end.toFixed(1));
 };
 function set(phase,text){
  view.dataset.phase=phase;status.textContent=text;
  tap.textContent=({empty:'Open hot tap',filling:'Pause water',paused:'Resume filling',full:'Replay BOSS’s soak'})[phase];
  stream.setAttribute('visibility',phase==='filling'?'visible':'hidden');drain.disabled=phase==='empty';tap.disabled=false;
 }
 function screening(){
  if(!dead&&!cinemaPaused&&view.isConnected)view.dispatchEvent(new CustomEvent('club:spa-full',{bubbles:true,detail:{pause(next){
   cinemaPaused=next;tap.disabled=next;drain.disabled=next||view.dataset.phase==='empty';inspect.disabled=next;
   if(!next&&view.dataset.phase==='full')status.textContent='Bath is full. Replay the soak or drain it.';
  }}}));
 }
 function frame(now){
  raf=0;if(dead||start===null||doc.hidden)return;
  const ms=accumulated+Math.max(0,now-start);paint(ms);
  if(ms>=TAP_MS){
   start=null;accumulated=TAP_MS;set('full','Bath ready. BOSS is taking over.');screening();
  }else raf=win.requestAnimationFrame(frame);
 }
 function suspend(){if(start!==null){accumulated=Math.min(TAP_MS,accumulated+Math.max(0,win.performance.now()-start));start=null;cancel();}}
 function show(){if(doc.hidden)suspend();else if(view.dataset.phase==='filling'&&start===null&&!dead){start=win.performance.now();raf=win.requestAnimationFrame(frame);}}
 function toggle(){
  if(dead||cinemaPaused)return;
  const phase=view.dataset.phase;
  if(phase==='full'){screening();return;}
  if(phase==='filling'){suspend();paint(accumulated);set('paused','Water paused. Resume when you’re ready.');return;}
  set('filling','Hot water is running.');show();
 }
 tap.addEventListener('click',toggle);
 drain.addEventListener('click',()=>{suspend();accumulated=0;paint(0);set('empty','Bath emptied. Open the hot tap to start again.');tap.focus({preventScroll:true});});
 inspect.addEventListener('click',()=>onInspect?.());
 doc.addEventListener('visibilitychange',show);paint(0);
 return ()=>{dead=true;cancel();doc.removeEventListener('visibilitychange',show);view.remove();};
}

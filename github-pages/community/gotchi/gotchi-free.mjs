import {readCats,collectionKey,selectedCat,selectCat} from './cat-save.mjs?v=backup-1';
import {makeCat,readCat,care,rates} from './care-engine.mjs';
import {installRoom} from './pocket-room.mjs?v=colony-1';

import {stages,readArcade,finishRun,formatRun} from './laser-arcade.mjs';

import {installFurnishings,bankBirth} from './pocket-furnishings.mjs?v=backup-1';

import {installPocketOverlay} from './pocket-overlay.mjs?v=2';
import {installBackup} from './gotchi-backup.mjs?v=1';

const $ = id => document.getElementById(id);
const play = $('play-panel'), portrait = $('portrait'), display=$('cat-view');
const fields = {food:['Food','Feed','Bowl refilled.'],water:['Water','Give water','Fresh water served.'],
 clean:['Coat','Groom','Coat brushed.'],play:['Play','Play','Shift clear. Play restored.']};
const needs={};
const economy=installFurnishings(display, lifeDeadline, (cat,stamp,since)=>lifeDeadline(cat,stamp,since)>stamp);
let active=null, life=null, trinket=false, progress=readArcade(), picked=0;
const clock=()=>Math.floor(Date.now()/1000)/3600;
const key=id=>collectionKey+':life:'+id;
function loadLife(id,created=active?.id===id?active.createdAt:null,stamp=Date.now()){
 try{const x=JSON.parse(localStorage.getItem(key(id)));if(x&&Number.isFinite(x.born)&&x.born>=0&&Object.keys(rates).every(k=>Number.isFinite(x.last?.[k])&&x.last[k]>=x.born))return x;}catch{}
 const local=Number.isSafeInteger(created)&&created>=0?created:bankBirth(id);
 const born=Number.isSafeInteger(local)&&local>=0?Math.min(stamp,local):stamp;
 return makeCat(born/3_600_000);
}
function lifeDeadline(cat,stamp,since){
 const saved=loadLife(cat.id,cat.createdAt??since,stamp);
 const time=Math.max(stamp/3_600_000,saved.born,...Object.values(saved.last));
 return Math.floor(readCat(saved,time).deadline*3_600_000);
}
function writeLife(){try{localStorage.setItem(key(active.id),JSON.stringify(life));}catch{$('care-status').textContent='Care could not be saved in this browser.';}}
function now(){return Math.max(clock(),life.born,...Object.values(life.last));}
function state(){return readCat(life,now());}
for(const [id,[label,action]] of Object.entries(fields)){
 const node=document.createElement('div'), head=document.createElement('div'), title=document.createElement('b');
 const percent=document.createElement('small'), bar=document.createElement('progress'), button=document.createElement('button');
 node.className='need';title.textContent=label;bar.max=100;bar.setAttribute('aria-label',label);
 button.type='button';button.textContent=action;button.dataset.need=id;button.onclick=()=>room.use(id);
 head.append(title,bar,percent);node.append(head,button);$('needs').append(node);needs[id]={node,bar,percent,button};
}
const rugKey=id=>collectionKey+':receipt-rug:'+id;
function hasRug(id){try{return localStorage.getItem(rugKey(id))==='1';}catch{return false;}}
const arcadeKey=id=>collectionKey+':laser-arcade:'+id;
function loadArcade(id,rug){
 try{return readArcade(localStorage.getItem(arcadeKey(id)),rug);}catch{return readArcade('',rug);}
}
function choices(){return stages.slice(0,progress.unlocked+1).map((s,i)=>new Option(s.name+' · '+s.count+' bugs',String(i)));}
function choose(level){picked=level;room.setLevel(level);$('default-shift').value=String(level);}
function arcadeSummary(){
 const panel=$('arcade-progress');panel.hidden=!active;
 if(panel.hidden)return;
 const picker=$('default-shift');
 if(picker.options.length!==progress.unlocked+1)picker.replaceChildren(...choices());
 picker.value=String(picked);
 const best=progress.best[picked];$('personal-records').textContent=best==null?'No personal best yet.':'Personal best: '+formatRun(best);
}
function closeArcade(){
 play.hidden=true;$('play-status').textContent='';$('arcade-finish').hidden=true;$('arcade-run').hidden=false;
 paint();
 if(!document.hidden&&!$('gotchi-play-panel').hidden&&!needs.play.button.disabled)needs.play.button.focus({preventScroll:true});
}
const room=installRoom({
 screen:$('pocket-screen'),actor:$('pet-stage'),scene:display,tray:$('prop-tray'),launcher:$('round'),
 onCare:perform,
 onBegin(level){
   if(!active)return false;
   $('arcade-title').textContent='Laser Chase';
   play.hidden=false;$('arcade-run').hidden=false;$('arcade-finish').hidden=true;
   $('play-status').textContent='';$('run-lap').textContent=stages[level].name;
   $('run-clock').textContent='0.0s';$('run-best').textContent=formatRun(progress.best[level]);return true;
 },
 onHit(current,total){$('play-status').textContent=current+' of '+total+' candle bugs caught.';},
 onTick(ms){$('run-clock').textContent=formatRun(ms);},
 onEnd(result){
   if(!result||!active){closeArcade();return;}
   trinket=trinket||hasRug(active.id);
   const fromStorage=loadArcade(active.id,trinket);
   const merged=readArcade(JSON.stringify({best:progress.best.map((b,i)=>Math.min(b??Infinity,fromStorage.best[i]??Infinity)),runs:Math.max(progress.runs,fromStorage.runs)}),trinket);
   const first=result.level===0?!trinket:merged.best[result.level]==null;
   const update=finishRun(merged,result);progress=update.progress;trinket=true;
   let saved=true;try{localStorage.setItem(arcadeKey(active.id),JSON.stringify(progress));localStorage.setItem(rugKey(active.id),'1');}catch{saved=false;}
   const cat=active.id,deadline=state().deadline*3_600_000;
   perform('play');
   void economy.reward(cat,deadline,'shift'+result.level).then(n=>{
    if(n&&active?.id===cat&&!$('arcade-finish').hidden&&$('arcade-title').textContent===stages[result.level].name+' cleared')
     $('run-result').textContent+=' +'+n+' Pawprints to claim.';
   });
   const prize=['Receipt Rug','After Hours pennant','Wick Season neon lamp'][result.level];
   $('arcade-title').textContent=stages[result.level].name+' cleared';
   $('run-result').textContent=formatRun(result.elapsed)+(update.record?' · Personal best.':'.')+
    (first?' '+prize+' unlocked!':'')+(saved?'':' Progress could not be saved in this browser.');
   const picker=$('shift-picker');
   picker.replaceChildren(...choices());
   picker.value=String(Math.min(progress.unlocked,result.level+1));choose(Number(picker.value));arcadeSummary();
   $('arcade-run').hidden=true;$('arcade-finish').hidden=false;$('replay-shift').focus();
 },
 onMessage(line){(play.hidden?($('prop-tray').querySelector('[data-lifted=true]')?$('room-guide').firstElementChild:$('care-status')):$('play-status')).textContent=line??'Drag to the lit spot, or tap to use.';},
 onRelease(){$('room-guide').firstElementChild.textContent='Drag to the lit spot, or tap to use.';},
});
function refresh(){
 const all=readCats();const id=selectedCat();
 const next=all.find(x=>x.id===id)??all[0]??null;
 $('roster-panel').hidden=all.length===0;
 $('cat-select').replaceChildren(...all.map(x=>new Option(x.name,x.id)));
 if(next){$('cat-select').value=next.id;$('roster-count').textContent=all.length+' / '+Math.max(3,all.length)+' saved';}
 if(next?.id!==active?.id||active===null){
  room.stop(false,false);play.hidden=true;$('arcade-finish').hidden=true;$('arcade-run').hidden=false;active=next;life=active?loadLife(active.id):null;
  trinket=active?hasRug(active.id):false;
  progress=active?loadArcade(active.id,trinket):readArcade();choose(progress.unlocked);
  if(active){portrait.src=active.portrait;portrait.alt=active.name;writeLife();}
  else portrait.removeAttribute('src');
  $('care-status').textContent='';delete display.dataset.action;
 }
 paint();
}
function paint(){
 const open=!!active;arcadeSummary();
 $('pocket-empty').hidden=open;
 for(const id of ['decor-tab','cats-tab'])$(id).disabled=!open;
 overlay?.refresh();
 $('first-cat').hidden=open;
 $('locked').hidden=open;display.hidden=!open;$('needs-panel').hidden=!open;
 $('sound').disabled=!open;$('room-guide').hidden=!open;
 if(!open){economy.update(null);room.update(null,null);return;}
 const r=state(),dead=r.state==='dead';
 economy.update(active);
 room.update(active,{dead,asleep:r.asleep},trinket,progress.best[2]!=null?3:progress.best[1]!=null?2:trinket?1:0);
 $('replay-shift').disabled=dead||r.asleep;
 portrait.hidden=dead;$('cat-mark').hidden=true;$('pet-skeleton').hidden=!dead;
 display.dataset.health=r.state;display.dataset.asleep=String(r.asleep);
 $('cat-name').textContent=active.name;$('cat-mood').textContent=active.rarity+' · '+room.temperament;
 $('stage-status').textContent=dead?'AT REST':r.asleep?'ASLEEP':'AWAKE';
 $('life-state').textContent={well:'Steady',warning:'Needs attention',critical:'Refill food and water',dead:'A new life is available'}[r.state];
 $('restart-life').hidden=!dead;
 for(const [id,n] of Object.entries(needs)){
  const value=Math.ceil(r.needs[id]);n.bar.value=value;n.percent.textContent=value+'%';
  n.node.dataset.low=String(value<35);n.button.disabled=dead||room.running||(id==='play'&&r.asleep);
 }

}
function perform(id){
 if(!active)return;
 const before=state(),cat=active.id;
 const result=care(life,id,now());
 if(!result.ok){$('care-status').textContent=result.reason==='asleep'?'Your cat is taking a nap.':'Bring your cat back to start caring again.';return;}
 life=result.cat;
 $('care-status').textContent=fields[id][2];writeLife();paint();
 if(id!=='play')void economy.reward(cat,Math.floor(before.deadline*3_600_000),id,100-before.needs[id]).then(n=>{
  if(n&&active?.id===cat&&$('care-status').textContent===fields[id][2])$('care-status').textContent+=' +'+n+' Pawprints to claim.';
 });
}
$('end-play').onclick=()=>room.stop();
$('exit-shift').onclick=closeArcade;
$('shift-picker').onchange=event=>{choose(Number(event.target.value));arcadeSummary();};
$('default-shift').onchange=event=>{choose(Number(event.target.value));arcadeSummary();};
$('replay-shift').onclick=()=>room.use('play');
document.addEventListener('keydown',event=>{if(event.key!=='Escape'||$('pocket-menu').open||$('backup-dialog').open)return;if(room.running)room.stop();else if(!play.hidden)closeArcade();});
for(const button of document.querySelectorAll('[data-steer]'))button.onclick=()=>{
 $('pocket-screen').dispatchEvent(new KeyboardEvent('keydown',{key:button.dataset.steer}));
};
document.addEventListener('gotchi:tab',event=>{if(event.detail===1){room.suspend();if(!play.hidden)closeArcade();}});
$('restart-life').onclick=()=>{if(!active||state().state!=='dead')return;void economy.settle(active.id,Math.floor(state().deadline*3_600_000));life=makeCat(now());$('care-status').textContent='Back on their paws.';writeLife();paint();needs.food.button.focus();};
$('cat-select').onchange=event=>{selectCat(event.target.value);refresh();};
addEventListener('storage',event=>{if(event.key===collectionKey||event.key===collectionKey+':selected')refresh();else if(active&&event.key===key(active.id)){life=loadLife(active.id);paint();}else if(active&&(event.key===arcadeKey(active.id)||event.key===rugKey(active.id))){trinket=hasRug(active.id);progress=loadArcade(active.id,trinket);if(!room.running&&play.hidden)choose(Math.min(picked,progress.unlocked));paint();}});
addEventListener('message',event=>{if(event.origin===location.origin&&event.source===$('character-forge').contentWindow&&['hisswire-cat-saved','hisswire-open-gotchi'].includes(event.data?.type))refresh();});
const overlay=installPocketOverlay({
 dialog:$('pocket-menu'),screen:$('pocket-screen'),
 buttons:[$('device-menu'),$('pocket-menu-toggle')],closeButton:$('pocket-menu-close'),returnButton:$('see-room'),
 pause(paused){room.pauseForMenu(paused);},shouldFocusRoom:()=>room.running,
 hasCat:()=>!!active,
});
document.addEventListener('gotchi:tab',event=>{if(event.detail===1)overlay.close();});
$('menu-create').onclick=()=>overlay.close(false,()=>$('open-create').click());
installBackup({pause:paused=>room.pauseForMenu(paused)});
$('open-backup').disabled=false;
addEventListener('focus',refresh);
document.addEventListener('gotchi:room-state',paint);
setInterval(()=>{if(!document.hidden)paint();},15e3);
refresh();

import {items,slots} from './pawprints.mjs';
import {readCats,collectionKey,locked} from './cat-save.mjs?v=backup-1';
import {blank,loadColony,settleColony,due,claimColony,queueReward,changeRoom} from './colony-ledger.mjs?v=backup-1';
export const colonyKey=collectionKey+':pawprints-colony:2';
export function bankBirth(id){
 try{const row=JSON.parse(localStorage.getItem(colonyKey))?.banks?.[id];return row?.since;}catch{return null;}
}
const legacyKey=id=>collectionKey+':pawprints:'+id;
export function installFurnishings(scene,lifeDeadline,catIsAlive){
 const $=id=>document.getElementById(id);
 const panel=$('pawprints-panel'),notify=$('points-feedback'),claimButton=$('idle-claim');
 const categories=[...document.querySelectorAll('input[name=shop-slot]')];
 let profile=null,current=blank(),stopped=false,slot='rug',ticket=0,claiming=false;
 const cards=new Map(),descState=new Map();
 const make=(tag,cls,label)=>{const e=document.createElement(tag);e.className=cls;if(label)e.textContent=label;return e;};
 for(const item of items){
  const card=make('li','shop-card');
  const swatch=make('span','decor-swatch');swatch.dataset.item=item.id;swatch.setAttribute('aria-hidden','true');
  const title=make('strong','shop-title',item.name),desc=make('small','shop-desc',item.desc),button=make('button','shop-buy');
  button.type='button';button.addEventListener('click',()=>act(item.id));
  const copy=make('span','shop-copy'),state=make('small','shop-state');copy.append(title,desc,state);descState.set(item.id,state);
  card.append(swatch,copy,button);$('shop-items').append(card);cards.set(item.id,{card,button});
 }
 const currency=n=>n.toLocaleString('en-US');
 function apply(){
  panel.hidden=!profile;
  const room=profile?current.banks[profile]:null;
  const digest=$('drawer-digest');digest.hidden=!profile;
  const cats=readCats(),pts=due(current,cats);
  $('reward-dot').hidden=!pts.total;
  if(profile)digest.textContent=pts.total?currency(pts.total)+' to claim':currency(current.balance)+' pts';
  for(const name of Object.keys(slots)){
   const attr='shop'+name[0].toUpperCase()+name.slice(1);
   if(room?.equipped[name])scene.dataset[attr]=room.equipped[name];else delete scene.dataset[attr];
  }
  if(!profile)return;
  $('paws-total').textContent=currency(current.balance);
  $('decor-balance').textContent=currency(current.balance);
  $('paws-ready').textContent=currency(pts.total);
  $('decor-cat').textContent=(cats.find(c=>c.id===profile)?.name??'Your cat')+'’s room';
  const stamp=Date.now(),living=cats.filter(c=>catIsAlive(c,stamp,current.banks[c.id]?.since)).length;
  $('rewards-detail').textContent=living?currency(living*4)+' idle pts/hr · '+living+(living===1?' living cat':' living cats'):'No idle points while all cats are at rest.';
  claimButton.textContent=claiming?'Claiming…':pts.total?'Claim all · '+currency(pts.total):'Nothing to claim';
  claimButton.setAttribute('aria-disabled',String(!pts.total||stopped||claiming));
  $('idle-banked').textContent=currency(pts.idle)+' idle + '+currency(pts.active)+' active';
  for(const item of items){
   const {card,button}=cards.get(item.id);
   const owned=room?.owned.includes(item.id),active=room?.equipped[item.slot]===item.id;
   card.hidden=item.slot!==slot;card.dataset.equipped=String(active);
   button.textContent=active?'Store':owned?'Place':'Buy · '+item.cost;
   button.title=!owned&&current.balance<item.cost?'Need '+(item.cost-current.balance)+' more Pawprints':'';
   const status=descState.get(item.id);
   status.textContent=active?'In room':owned?'In storage':current.balance<item.cost?'Need '+(item.cost-current.balance)+' more pts':'';
   status.hidden=!status.textContent;
   card.dataset.owned=String(!!owned);
   button.setAttribute('aria-label',(active?'Store ':owned?'Place ':'Buy ')+item.name+(owned?'':' for '+item.cost+' Pawprints'));
   button.disabled=stopped||!room||!owned&&current.balance<item.cost;
  }
 }
 function trigger(change,quiet=false,overrides={}){
  const turn=++ticket;
  return locked(colonyKey,()=>{
   const stamp=Date.now(),cats=readCats();
   const raw=localStorage.getItem(colonyKey);
   const root=loadColony(raw,stamp);
   if(!cats.length)return {wallet:root,n:0};
   const wallet=settleColony(root,cats,stamp,id=>localStorage.getItem(legacyKey(id)),
     (cat,now,since)=>Object.hasOwn(overrides,cat.id)?overrides[cat.id]:lifeDeadline(cat,now,since));
   const result=change(wallet,stamp,cats),encoded=JSON.stringify(result.wallet);
   if(raw!==encoded)localStorage.setItem(colonyKey,encoded);
   return result;
  }).then(result=>{
   if(turn===ticket){current=result.wallet;stopped=false;apply();if(!quiet&&result.message)notify.textContent=result.message;}
   return result.n??0;
  }).catch(()=>{
   if(turn===ticket){stopped=true;apply();notify.textContent='Saving is unavailable. No purchase or claim was applied.';}
   return 0;
  });
 }
 function sync(){return trigger(wallet=>({wallet}),true);}
 function act(id){
  if(!profile)return;
  const cat=profile,item=items.find(a=>a.id===id),room=current.banks[cat];
  if(!room)return;
  const type=room.equipped[item.slot]===id?'remove':room.owned.includes(id)?'equip':'buy';
  void trigger(wallet=>changeRoom(wallet,cat,{id,type}));
 }
 for(const input of categories)input.addEventListener('change',()=>{if(input.checked){slot=input.value;apply();}});
 claimButton.onclick=async()=>{
  if(claimButton.getAttribute('aria-disabled')==='true')return;
  claiming=true;apply();
  try{await trigger((wallet,stamp,cats)=>{
   const result=claimColony(wallet,cats);return {...result,message:result.n?'Claimed '+currency(result.n)+' Pawprints.':'Nothing new to claim yet.'};
  });}finally{claiming=false;apply();}
 };
 addEventListener('storage',e=>{
   if(e.key===colonyKey){try{current=loadColony(localStorage.getItem(colonyKey),Date.now());apply();}catch{}}
   else if(profile&&e.key===collectionKey)void sync();
 });
 addEventListener('pageshow',()=>{if(profile)void sync();});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&profile)void sync();});
 document.addEventListener('gotchi:tab',e=>{if(e.detail===0&&profile)void sync();});
 setInterval(()=>{if(!document.hidden&&profile)void sync();},20_000);
 return {
  update(entry){
   if(profile===(entry?.id??null))return;
   profile=entry?.id??null;
   notify.textContent='';stopped=false;
   apply();if(profile)void sync();
  },
  reward(id,deadline,type,deficit){
   return trigger((wallet,now)=>{
    const result=queueReward(wallet,id,type,now,deficit);
    return {...result,message:result.n?'+'+result.n+' Pawprints ready to claim.':''};
   },false,{[id]:deadline});
  },
  settle(id,deadline){return trigger(wallet=>({wallet}),true,{[id]:deadline});},
 };
}

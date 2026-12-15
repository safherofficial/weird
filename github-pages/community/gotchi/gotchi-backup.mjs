import {activeNamespace,baseCollectionKey,restorePointer,restoredNamespace,collectionKey,CAT_LIMIT,idOK,locked,storedCats} from './cat-save.mjs?v=backup-1';
import {loadColony,settleColony,due} from './colony-ledger.mjs?v=backup-1';
import {loadWallet} from './pawprints.mjs';
import {makeCat,readCat,rates} from './care-engine.mjs';
import {readArcade} from './laser-arcade.mjs';

export const backupFormat='hisswire-gotchi-backup';
export const maxBackupBytes=800_000;
const maxDate=Date.UTC(2200,0,1);
const statusKey=baseCollectionKey+':restore-message';
const failure=(msg)=>{throw Error(msg);};
const allowedRanks=['Common','Rare','Epic','Legendary','Mythic'];
const isoCode=new Intl.DateTimeFormat('en',{dateStyle:'medium',timeStyle:'short'});
const count=new Intl.NumberFormat('en');
const obj=(x)=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const timestamp=x=>Number.isSafeInteger(x)&&x>=0&&x<maxDate;
const bounded=(x,low,high)=>Number.isFinite(x)&&x>=low&&x<=high;
const hash=async x=>{
 if(!globalThis.crypto?.subtle)failure('This browser cannot verify backups here. Use an HTTPS page or the local preview launcher.');
 const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(x)));
 return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
};
const numberOption=(value,max)=>typeof value==='string'&&String(Number(value))===value&&Number.isInteger(Number(value))&&bounded(Number(value),1,max);
const color=x=>typeof x==='string'&&/^#[a-f0-9]{6}$/.test(x);
function validPortrait(src){
 if(typeof src!=='string'||src.length>=160000||!/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(src))return false;
 try{
  const sig=atob(src.slice(22,54));
  const uint=offset=>Array.from(sig.slice(offset,offset+4)).reduce((acc,b)=>acc*256+b.charCodeAt(0),0);
  return sig.startsWith('\x89PNG\r\n\x1a\n')&&sig.slice(12,16)==='IHDR'&&bounded(uint(16),1,512)&&bounded(uint(20),1,512);
 }catch{return false;}
}
function designFor(d,name){
 if(!obj(d)||d.name!==name||!numberOption(d.base,20)||!numberOption(d.eyeStyle,5)||!numberOption(d.mouthStyle,10)
  ||![d.fur,d.eye,d.accent].every(color)||d.body!==1.25||!bounded(d.ears,.70,1.20)||Math.round(d.ears*100)/100!==d.ears
  ||!['solid','tux','tabby','patch'].includes(d.pattern)||!['none','round','shades','visor','patch'].includes(d.accessory)
  ||!['none','tie','scarf','collar'].includes(d.neck)||(!['none','beanie'].includes(d.hat)&&!numberOption(d.hat,20)))failure('The backup contains an invalid cat design.');
 // Match the Forge's canonical key order for reopening download files.
 const {base,eyeStyle,mouthStyle,fur,eye,accent,body,ears,pattern,accessory,neck,hat}=d;
 return {name,base,eyeStyle,mouthStyle,fur,eye,accent,body,ears,pattern,accessory,neck,hat};
}
function lifeFor(raw,since){
 if(raw==null)return makeCat(since/3_600_000);
 if(!obj(raw)||!bounded(raw.born,0,maxDate/3_600_000)||!obj(raw.last)||Object.keys(rates).some(k=>!bounded(raw.last[k],raw.born,maxDate/3_600_000)))failure('The backup contains invalid cat-care progress.');
 return {born:raw.born,last:Object.fromEntries(Object.keys(rates).map(k=>[k,raw.last[k]]))};
}
function readLocal(storage,key){
 const raw=storage.getItem(key);
 if(raw==null)return null;
 try{return JSON.parse(raw);}catch{failure('A local save could not be read. Nothing was changed.');}
}
async function normalize(payload){
 if(!obj(payload)||!timestamp(payload.savedAt)||!Array.isArray(payload.cats)||payload.cats.length<1)failure('This file does not contain a valid GOTCHI save.');
 if(payload.cats.length>CAT_LIMIT)failure('A GOTCHI backup can contain up to '+CAT_LIMIT+' cats. No saves were changed.');
 const ids=new Set();
 const cats=await Promise.all(payload.cats.map(async cat=>{
  if(!obj(cat)||!idOK(cat.id)||ids.has(cat.id)||typeof cat.name!=='string'||!cat.name.trim()||cat.name.length>20||
     /[\p{Cc}\p{Cf}]/u.test(cat.name)||!validPortrait(cat.portrait)||!allowedRanks.includes(cat.rarity))failure('A cat or its portrait is missing or invalid.');
  ids.add(cat.id);
  if(cat.createdAt!=null&&!timestamp(cat.createdAt))failure('A cat has an invalid creation date.');
  // Early free previews could store a playable portrait without a Forge recipe.
  const design=cat.design==null?null:designFor(cat.design,cat.name);
  if(design&&await hash(design)!==cat.id)failure('A saved design does not match its cat.');
  return {id:cat.id,name:cat.name,portrait:cat.portrait,rarity:cat.rarity,createdAt:cat.createdAt??null,design};
 }));
 if(payload.selected!=null&&!ids.has(payload.selected))failure('The selected cat is not in this backup.');
 if(!obj(payload.life)||!obj(payload.arcade)||!Array.isArray(payload.rug)||payload.rug.some(id=>!ids.has(id)))failure('Some game progress is missing from this backup.');
 if(!obj(payload.pawprints)||payload.pawprints.v!==2||!obj(payload.pawprints.banks)||!Number.isSafeInteger(payload.pawprints.balance)||payload.pawprints.balance<0)failure('The Pawprints ledger is missing or invalid.');
 const life={},arcade={},banks={};
 for(const cat of cats){
  const id=cat.id,row=payload.pawprints.banks[id];
  if(!obj(row)||!timestamp(row.since)||!timestamp(row.cursor)||row.cursor<row.since||
     !Number.isSafeInteger(row.active)||row.active<0||
     !Number.isInteger(row.time)||row.time<0||row.time>48*900_000)failure('One cat has an invalid Pawprints record.');
  banks[id]={...loadWallet(JSON.stringify({...row,v:1,balance:0}),payload.savedAt),since:row.since,active:row.active};
  life[id]=lifeFor(payload.life[id],cat.createdAt??row.since);
  arcade[id]=readArcade(JSON.stringify(payload.arcade[id]??null),payload.rug.includes(id));
 }
 return {savedAt:payload.savedAt,cats,selected:payload.selected??cats[0].id,life,arcade,rug:[...new Set(payload.rug)],pawprints:{v:2,balance:payload.pawprints.balance,banks}};
}
export async function makeBackup(storage=localStorage){
 const snapshot=await locked(restorePointer,()=>locked(collectionKey,()=>locked(collectionKey+':pawprints-colony:2',()=>{
  if(activeNamespace(storage)!==collectionKey)failure('The active save changed in another tab. Reload and try again.');
  const cats=storedCats();if(!cats.length)failure('Create a cat before making a backup.');
  if(cats.length>CAT_LIMIT)failure('This older save exceeds the current '+CAT_LIMIT+'-cat limit and was not changed.');
  const savedAt=Date.now(),key=collectionKey,wallet=loadColony(storage.getItem(key+':pawprints-colony:2'),savedAt);
  const life={},arcade={},rug=[];
  for(const cat of cats){
   const id=cat.id,since=cat.createdAt??wallet.banks[id]?.since??savedAt;
   life[id]=lifeFor(readLocal(storage,key+':life:'+id),since);
   const unlocked=storage.getItem(key+':receipt-rug:'+id)==='1';
   if(unlocked)rug.push(id);
   arcade[id]=readArcade(storage.getItem(key+':laser-arcade:'+id),unlocked);
  }
  const pawprints=settleColony(wallet,cats,savedAt,id=>storage.getItem(key+':pawprints:'+id),(cat,stamp)=>{
   const l=life[cat.id];
   return Math.floor(readCat(l,Math.max(stamp/3_600_000,l.born,...Object.values(l.last))).deadline*3_600_000);
  });
  const selected=storage.getItem(key+':selected');
  return {savedAt,cats,selected:cats.some(x=>x.id===selected)?selected:null,life,arcade,rug,pawprints};
 })));
 const payload=await normalize(snapshot);
 return {format:backupFormat,version:1,payload,sha256:await hash(payload)};
}
export async function decodeBackup(text){
 if(typeof text!=='string'||new TextEncoder().encode(text).length>maxBackupBytes)failure('Choose a GOTCHI backup smaller than 800 KB.');
 let file;
 try{file=JSON.parse(text);}catch{failure('This file is not valid JSON. No saves were changed.');}
 if(file?.format!==backupFormat)failure('Choose a full GOTCHI backup, not a Forge design JSON.');
 if(file.version!==1)failure('This backup version is not supported by this build.');
 if(!obj(file.payload)||!idOK(file.sha256)||await hash(file.payload)!==file.sha256)failure('The backup file is damaged or was edited. No saves were changed.');
 return normalize(file.payload);
}
function storedKeys(storage,prefix){
 const keys=[];
 for(let i=0;i<storage.length;i++){
  const key=storage.key(i);if(key===prefix||key?.startsWith(prefix+':'))keys.push(key);
 }
 return keys;
}
export async function restoreBackup(payload,{storage=localStorage,previous=collectionKey}={}){
 const safe=await normalize(payload);
 await locked(restorePointer,()=>{
  if(activeNamespace(storage)!==previous)failure('Another tab changed the save. Reload before restoring.');
  const suffix=[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join('');
  const key=baseCollectionKey+':r:'+suffix;
  const rows=new Map([[key,JSON.stringify(safe.cats)],[key+':selected',safe.selected],[key+':pawprints-colony:2',JSON.stringify(safe.pawprints)]]);
  for(const {id} of safe.cats){
   rows.set(key+':life:'+id,JSON.stringify(safe.life[id]));
   rows.set(key+':laser-arcade:'+id,JSON.stringify(safe.arcade[id]));
   if(safe.rug.includes(id))rows.set(key+':receipt-rug:'+id,'1');
  }
  try{
   // Old saves stay live until the new namespace has been fully written and verified.
   for(const [k,v] of rows){storage.setItem(k,v);if(storage.getItem(k)!==v)throw Error('Storage write did not persist.');}
   if(activeNamespace(storage)!==previous)failure('Another tab changed the save. Reload before restoring.');
   storage.setItem(restorePointer,key);
  }catch(e){
   if(activeNamespace(storage)!==key)for(const k of rows.keys())try{storage.removeItem(k);}catch{}
   if(activeNamespace(storage)!==key)failure(e?.name==='QuotaExceededError'?'Not enough browser storage. The current save is unchanged.':e?.message||'The restore failed. The current save is unchanged.');
  }
  if(activeNamespace(storage)!==key)failure('The new save could not be activated. The current save is unchanged.');
  // Retain base/legacy keys. Discard only the previous restored generation to limit quota use.
  if(restoredNamespace.test(previous))try{for(const k of storedKeys(storage,previous))storage.removeItem(k);}catch{}
 });
}
export function installBackup({pause}){
 const $=id=>document.getElementById(id);
 const dialog=$('backup-dialog'),form=$('backup-form'),input=$('backup-file'),notice=$('backup-status');
 const confirm=$('backup-confirm'),gate=$('backup-overwrite'),summary=$('backup-summary'),warning=$('backup-warning');
 const download=$('backup-download');
 let candidate=null,busy=false,pick=0;
 function setBusy(value){
  busy=value;confirm.disabled=busy||!candidate||(!warning.hidden&&!gate.checked);
  input.disabled=busy;download.disabled=busy;
 }
 function status(msg){notice.textContent=msg;}
 function reset(){
  ++pick;candidate=null;form.reset();warning.hidden=true;summary.hidden=true;status('');setBusy(false);
 }
 $('open-backup').addEventListener('click',()=>{
  reset();dialog.showModal();pause(true);
 });
 dialog.addEventListener('close',()=>{reset();pause(false);$('open-backup').focus({preventScroll:true});});
 dialog.addEventListener('cancel',e=>{if(busy)e.preventDefault();});
 $('close-backup').addEventListener('click',()=>{if(!busy)dialog.close();});
 gate.addEventListener('change',()=>setBusy(busy));
 input.addEventListener('change',async()=>{
  const ticket=++pick;candidate=null;summary.hidden=true;warning.hidden=true;gate.checked=false;setBusy(false);
  const file=input.files?.[0];if(!file)return status('');
  status('Checking backup…');
  try{
   if(file.size>maxBackupBytes)failure('Choose a GOTCHI backup smaller than 800 KB.');
   const incoming=await decodeBackup(await file.text());
   if(ticket!==pick||!dialog.open)return;
   candidate=incoming;const queued=due(incoming.pawprints,incoming.cats);
   $('backup-file-info').textContent=isoCode.format(incoming.savedAt)+' · '+incoming.cats.length+' '+(incoming.cats.length===1?'cat':'cats');
   $('backup-points-info').textContent=count.format(incoming.pawprints.balance)+' Pawprints saved · '+count.format(queued.total)+' to claim at backup time';
   const list=$('backup-cat-list');
   list.replaceChildren(...incoming.cats.map(cat=>{const el=document.createElement('li');el.textContent=cat.name;return el;}));
   // A damaged or unrecognized nonempty stash is still existing data.
   const raw=localStorage.getItem(collectionKey);
   warning.hidden=!raw||raw==='[]';
   summary.hidden=false;setBusy(false);status('Backup verified. Nothing has been restored yet.');
  }catch(e){if(ticket===pick){candidate=null;summary.hidden=true;warning.hidden=true;setBusy(false);status(e.message);}}
 });
 download.addEventListener('click',async()=>{
  if(busy)return;setBusy(true);status('Packing your save…');
  try{
   const backup=await makeBackup();
   const blob=new Blob([JSON.stringify(backup,null,2)+'\n'],{type:'application/json'});
   const url=URL.createObjectURL(blob),a=document.createElement('a');
   a.href=url;a.download='HISSWIRE-GOTCHI-backup-'+new Date(backup.payload.savedAt).toISOString().replace(/[:.]/g,'-')+'.json';
   a.click();setTimeout(()=>URL.revokeObjectURL(url),30_000);
   status('Backup prepared. Check your downloads.');
  }catch(e){status(e.message);}finally{setBusy(false);}
 });
 form.addEventListener('submit',async e=>{
  e.preventDefault();
  if(!candidate||busy||(!warning.hidden&&!gate.checked))return;
  setBusy(true);status('Restoring this backup…');
  try{
   await restoreBackup(candidate);
   try{sessionStorage.setItem(statusKey,'Backup restored. Your cats are ready.');}catch{}
   location.reload();
  }catch(e){status(e.message);setBusy(false);}
 });
 try{
  const msg=sessionStorage.getItem(statusKey);
  if(msg){sessionStorage.removeItem(statusKey);$('backup-result').textContent=msg;}
 }catch{}
}

import {loadWallet,pending,INTERVAL,earnIdle,earnActive,furnish} from './pawprints.mjs';
import {idOK} from './cat-save.mjs?v=backup-1';
const safe=(number)=>Number.isSafeInteger(number)&&number>0?number:0;
const add=(a,b)=>Math.min(Number.MAX_SAFE_INTEGER,safe(a)+safe(b));
export const blank=()=>({v:2,balance:0,banks:{}});
export function loadColony(raw,now){
 if(!raw)return blank();
 const root=JSON.parse(raw);
 if(root?.v!==2||!root.banks||typeof root.banks!=='object'||Array.isArray(root.banks))throw Error('Invalid Pawprints ledger');
 return {v:2,balance:safe(root.balance),banks:Object.fromEntries(Object.entries(root.banks).filter(([id])=>idOK(id)).map(([id,row])=>[
   id,{...loadWallet(JSON.stringify({...row,v:1,balance:0}),now),active:safe(row?.active),since:Number.isSafeInteger(row?.since)&&row.since>=0?row.since:now},
 ]))};
}
export function settleColony(wallet,cats,stamp,legacy,deadline){
 for(const cat of cats){
  if(!idOK(cat.id))continue;
  if(!Object.hasOwn(wallet.banks,cat.id)){
   const joined=Number.isSafeInteger(cat.createdAt)&&cat.createdAt>=0?Math.min(stamp,cat.createdAt):stamp;
   const old=loadWallet(legacy(cat.id),joined);
   wallet.balance=add(wallet.balance,old.balance);
   wallet.banks[cat.id]={...old,balance:0,active:0,since:joined};
  }
  wallet.banks[cat.id]=earnIdle(wallet.banks[cat.id],stamp,deadline(cat,stamp,wallet.banks[cat.id].since));
 }
 return wallet;
}
export function due(wallet,cats){
 let idle=0,active=0;
 for(const {id} of cats){
  const bank=wallet.banks[id];if(!bank)continue;
  idle=add(idle,pending(bank));active=add(active,bank.active);
 }
 return {idle,active,total:add(idle,active)};
}
export function claimColony(wallet,cats){
 const toClaim=due(wallet,cats),n=Math.min(toClaim.total,Number.MAX_SAFE_INTEGER-wallet.balance);
 let remain=n;
 for(const {id} of cats){
  if(remain<=0)break;
  const bank=wallet.banks[id];if(!bank)continue;
  const idle=Math.min(pending(bank),remain);bank.time-=idle*INTERVAL;remain-=idle;
  const active=Math.min(bank.active,remain);bank.active-=active;remain-=active;
 }
 wallet.balance=add(wallet.balance,n-remain);
 return {wallet,n:n-remain,idle:toClaim.idle,active:toClaim.active};
}
export function queueReward(wallet,id,type,stamp,deficit){
 const row=wallet.banks[id];if(!row)return {wallet,n:0};
 const {wallet:w,n}=earnActive(row,type,stamp,deficit);
 wallet.banks[id]={...w,balance:0,active:add(row.active,n)};
 return {wallet,n};
}
export function changeRoom(wallet,id,request){
 const row=wallet.banks[id];
 if(!row)return {wallet,message:'No cat selected.'};
 // Reuse the single-room equipment rules but debit the shared balance.
 const check=furnish({...row,balance:wallet.balance},request);
 wallet.balance=check.wallet.balance;
 wallet.banks[id]={...check.wallet,balance:0};
 return {wallet,message:check.message};
}

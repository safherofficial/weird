export const INTERVAL=15*60*1000;
export const BANK_CAP=48;
const MAX_BALANCE=999999;
export const slots=Object.freeze({rug:'Rugs',light:'Lighting',wall:'Wall art'});
export const items=Object.freeze([
 {id:'moss',slot:'rug',name:'Moss Pit',desc:'Soft moss rings.',cost:12},
 {id:'check',slot:'rug',name:'Rekt Check',desc:'Violet checkerboard.',cost:20},
 {id:'bullion',slot:'rug',name:'Bullion',desc:'Black velvet, brass trim.',cost:32},
 {id:'amber',slot:'light',name:'Night Shift',desc:'Amber desk lamp.',cost:14},
 {id:'mint',slot:'light',name:'Green Candle',desc:'Neon candlestick.',cost:24},
 {id:'rose',slot:'light',name:'Pink Moon',desc:'Rose moon light.',cost:38},
 {id:'poster',slot:'wall',name:'Rug Witness',desc:'Newsroom print.',cost:16},
 {id:'moon',slot:'wall',name:'Bagholder Moon',desc:'Gilt crescent plaque.',cost:30},
 {id:'hiss',slot:'wall',name:'H. After Hours',desc:'Enamel sign.',cost:46},
].map(Object.freeze));
const catalog=new Map(items.map(item=>[item.id,item]));
export const reward=Object.freeze({food:3,water:3,clean:3,shift0:10,shift1:16,shift2:24});
const limit=(n,max)=>Number.isInteger(n)&&n>=0?Math.min(n,max):0;
export function loadWallet(raw,now){
 let x;try{x=JSON.parse(raw);}catch{}
 if(x?.v!==1)x=null;
 const cursor=Number.isSafeInteger(x?.cursor)&&x.cursor>=0?x.cursor:now;
 const owned=items.filter(o=>Array.isArray(x?.owned)&&x.owned.includes(o.id)).map(o=>o.id);
 const equipped=Object.fromEntries(Object.keys(slots).map(slot=>{
  const id=x?.equipped?.[slot];
  const ok=owned.includes(id)&&catalog.get(id)?.slot===slot;return [slot,ok?id:null];
 }));
 const last=Object.fromEntries(Object.keys(reward).flatMap(k=>Number.isSafeInteger(x?.last?.[k])&&x.last[k]>=0?[[k,x.last[k]]]:[]));
 return {v:1,cursor,balance:limit(x?.balance,MAX_BALANCE),time:limit(x?.time,BANK_CAP*INTERVAL),owned,equipped,last};
}
export function earnIdle(wallet,now,aliveUntil){
 if(now<=wallet.cursor)return wallet;
 const earned=Math.max(0,Math.min(now,aliveUntil)-wallet.cursor);
 return {...wallet,cursor:now,time:Math.min(BANK_CAP*INTERVAL,wallet.time+earned)};
}
export const pending=wallet=>Math.floor(wallet.time/INTERVAL);
export function claim(wallet){
 const n=Math.min(pending(wallet),MAX_BALANCE-wallet.balance);
 return {wallet:n?{...wallet,time:wallet.time-n*INTERVAL,balance:wallet.balance+n}:wallet,n};
}
export function earnActive(wallet,action,now,deficit=0){
 if(!Object.hasOwn(reward,action))return {wallet,n:0};
 const game=action.startsWith('shift'),cooldown=(game?2:10)*60*1000;
 if(wallet.last[action]!=null&&now-wallet.last[action]<cooldown)return {wallet,n:0};
 if(!game&&deficit<2)return {wallet,n:0};
 const n=Math.min(reward[action],MAX_BALANCE-wallet.balance);
 return {wallet:n?{...wallet,balance:wallet.balance+n,last:{...wallet.last,[action]:now}}:wallet,n};
}
export function furnish(wallet,request){
 const item=catalog.get(request.id);
 if(!item)return {wallet,message:'That item is not available.'};
 const owned=wallet.owned.includes(item.id);
 if(request.type==='remove'&&wallet.equipped[item.slot]===item.id)
  return {wallet:{...wallet,equipped:{...wallet.equipped,[item.slot]:null}},message:item.name+' stored.'};
 if(request.type==='equip'&&owned)
  return {wallet:{...wallet,equipped:{...wallet.equipped,[item.slot]:item.id}},message:item.name+' placed in the room.'};
 if(request.type!=='buy')return {wallet,message:'No change to the room.'};
 if(owned)return {wallet,message:'Already owned.'};
 if(wallet.balance<item.cost)return {wallet,message:'Not enough Pawprints.'};
 return {wallet:{...wallet,balance:wallet.balance-item.cost,owned:[...wallet.owned,item.id],equipped:{...wallet.equipped,[item.slot]:item.id}},message:item.name+' bought and placed.'};
}

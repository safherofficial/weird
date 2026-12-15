const grace=48;
export const rates={food:1.04,water:1.36,clean:0.66,play:0.56};
const vital=['food','water'];
export function makeCat(clock=0){return {born:clock,last:Object.fromEntries(Object.keys(rates).map(k=>[k,clock]))};}
export function readCat(cat,clock){
 if(!Number.isFinite(clock)||clock<Math.max(cat.born,...Object.values(cat.last)))throw Error('Invalid clock');
 const needs=Object.fromEntries(Object.entries(rates).map(([k,rate])=>[k,Math.max(0,100-(clock-cat.last[k])*rate)]));
 const stops=vital.map(k=>[k,cat.last[k]+100/rates[k]]);
 const [limiting,zero]=stops.reduce((a,b)=>a[1]<=b[1]?a:b);
 const deadline=zero+grace;
 const state=clock>=deadline?'dead':clock>=zero?'critical':clock>=zero-24?'warning':'well';
 const cycle=(clock-cat.born)%10;
 return {needs,limiting,deadline,zero,state,asleep:state!=='dead'&&cycle>=7};
}
export function care(cat,key,clock){
 if(!Object.hasOwn(rates,key))throw Error('Invalid care');
 const r=readCat(cat,clock);
 if(r.state==='dead')return {cat,ok:false,reason:'dead'};
 if(key==='play'&&r.asleep)return {cat,ok:false,reason:'asleep'};
 return {cat:{...cat,last:{...cat.last,[key]:clock}},ok:true};
}

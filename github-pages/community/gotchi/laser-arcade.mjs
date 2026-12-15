export const stages = Object.freeze([
  Object.freeze({name:'Kibble Shift',count:3,drift:0,tempo:0,window:.105}),
  Object.freeze({name:'After Hours',count:5,drift:.047,tempo:2.55,window:.087}),
  Object.freeze({name:'Wick Season',count:7,drift:.071,tempo:3.85,window:.077}),
]);
const points=[{x:.29,y:.53},{x:.71,y:.68},{x:.45,y:.63},{x:.68,y:.51},{x:.31,y:.68},{x:.52,y:.52},{x:.65,y:.61}];
const limit=(v,min,max)=>Math.max(min,Math.min(v,max));
export const aimPoint=p=>({x:limit(p.x,.20,.80),y:limit(p.y,.465,.705)});
export function startRun(level,seed){
 return {level,seed,hits:0,elapsed:0,targetAge:0,started:false,finished:false,target:null};
}
export function tickRun(run,dt,{focused,assisted,light,cat}){
 const stage=stages[run.level];
 if(focused)run.started=true;
 if(run.started){run.elapsed+=dt;run.targetAge+=dt;}
 const pathIndex=(Math.abs(run.seed)+run.hits*3+run.level*2)%points.length;
 const base=points[pathIndex];
 const time=run.targetAge/1000;
 const t=time*stage.tempo;
 const direction=pathIndex%2?-1:1;
 const drift=stage.drift;
 const ease=Math.min(1,time*3);
 run.target=assisted||!drift?base:aimPoint({x:base.x+direction*Math.sin(t)*drift*ease,y:base.y+Math.sin(t*.73)*drift*.52*ease});
 if(!focused||run.finished||run.targetAge<300)return false;
 const distance=(a,b)=>Math.hypot((a.x-b.x)*1.3,a.y-b.y);
 if(distance(light,run.target)>stage.window||distance(cat,run.target)>stage.window+.03)return false;
 run.hits++;run.targetAge=0;run.finished=run.hits>=stage.count;
 return true;
}
export function readArcade(raw='',rug=false){
 let data;try{data=JSON.parse(raw);}catch{}
 const best=stages.map((_,i)=>Number.isInteger(data?.best?.[i])&&data.best[i]>=600&&data.best[i]<=86_400_000?data.best[i]:null);
 const unlocked=best[1]||best[2]?2:best[0]||rug?1:0;
 const runs=Number.isSafeInteger(data?.runs)&&data.runs>=0?Math.min(data.runs,99999):0;
 return {best,unlocked,runs};
}
export function finishRun(progress,{level,elapsed}){
 const ms=Math.max(600, Math.min(86_400_000,Math.round(elapsed)));
 const record=progress.best[level]==null||ms<progress.best[level];
 const best=progress.best.slice();if(record)best[level]=ms;
 return {progress:{best,unlocked:Math.min(2,Math.max(progress.unlocked,level+1)),runs:Math.min(progress.runs+1,99999)},record};
}
export function formatRun(ms){
 if(ms==null)return '—';
 const tenths=Math.floor(ms/100);
 return tenths<600?(tenths/10).toFixed(1)+'s':Math.floor(tenths/600)+':'+((tenths%600)/10).toFixed(1).padStart(4,'0');
}

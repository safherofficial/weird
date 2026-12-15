const W=1200,H=1500;
export const levels=[
 {name:'Common', ink:'#afe889', mid:'#558e54', dark:'#0c281e', deep:'#091b14', pale:'#def1c9', metal:'#4f8653', emblem:'I', finish:'MOSS ENAMEL', type:0},
 {name:'Rare', ink:'#80cbff', mid:'#347edf', dark:'#112e56', deep:'#071625', pale:'#d6edff', metal:'#417bb1', emblem:'II', finish:'COBALT CHROME', type:1},
 {name:'Epic', ink:'#dfa6ff', mid:'#b260e0', dark:'#361c57', deep:'#150d25', pale:'#f5d9ff', metal:'#965bb7', emblem:'III', finish:'VIOLET REFRACTOR', type:2},
 {name:'Legendary', ink:'#ffda66', mid:'#c88b34', dark:'#51321b', deep:'#22160d', pale:'#fff0af', metal:'#bd8c3d', emblem:'IV', finish:'GOLD LEAF', type:3},
 {name:'Mythic', ink:'#fff5ed', mid:'#a8bad4', dark:'#3a4155', deep:'#1b1b2b', pale:'#fffdf4', metal:'#ddd9e4', emblem:'V', finish:'PEARL PRISM', type:4},
];
export const getRank=score=>levels.filter((_,n)=>score>=[0,4,7,10,14][n]).at(-1);
const SANS='system-ui, sans-serif',MONO='ui-monospace, monospace',PAPER='#fff4dc';

const seeded=(code,n)=>{
 let x=(Number.parseInt(code,16)>>>0)^Math.imul(n+1,0x9e3779b1);
 x^=x>>>16;x=Math.imul(x,0x21f0aaad);x^=x>>>15;x=Math.imul(x,0x735a2d97);x^=x>>>15;
 return (x>>>0)/4294967296;
};
function path(c,x,y,w,h,r=25){
 c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.lineTo(x+w,y+r);c.lineTo(x+w,y+h-r);
 c.lineTo(x+w-r,y+h);c.lineTo(x+r,y+h);c.lineTo(x,y+h-r);c.lineTo(x,y+r);c.closePath();
}
function label(c,value,x,y,options={}){
 const {size=24,weight=750,color=PAPER,align='left',font=MONO,max}=options;
 c.font=weight+' '+size+'px '+font;c.textAlign=align;c.fillStyle=color;
 if(max)for(let f=size;f>12&&c.measureText(value).width>max;f-=2)c.font=weight+' '+(f-2)+'px '+font;
 if(max)c.fillText(value,x,y,max);else c.fillText(value,x,y);
}
function segment(c,x,y,a,b){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();}
function diamond(c,x,y,r){
 c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x+r*.16,y-r*.16,x+r,y);c.quadraticCurveTo(x+r*.16,y+r*.16,x,y+r);c.quadraticCurveTo(x-r*.16,y+r*.16,x-r,y);c.quadraticCurveTo(x-r*.16,y-r*.16,x,y-r);c.closePath();
}
function foil(c,t){
 const g=c.createLinearGradient(10,65,W,1250);
 const stops=t.type===4?['#fff9e0','#aba5c1','#fff5ed','#9dc6d8','#edd5e8','#fffbe9','#859bb8']:
 [t.deep,t.mid,t.ink,t.pale,t.mid,t.ink,t.deep];
 stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));return g;
}
function pattern(c,t,code,panel){
 const {x,y,w,h}=panel,cx=x+w*.5,cy=y+h*.51;
 c.save();path(c,x,y,w,h,34);c.clip();
 const bg=c.createRadialGradient(cx,cy,45,cx,cy,w*.77);
 bg.addColorStop(0,t.mid);bg.addColorStop(.59,t.dark);bg.addColorStop(1,t.deep);c.fillStyle=bg;c.fillRect(x,y,w,h);
 c.strokeStyle=t.ink;c.fillStyle=t.ink;c.lineWidth=1.5;
 const style=t.type;
 if(style===0){
  c.globalAlpha=.27;
  for(let i=0;i<17;i++){c.beginPath();c.ellipse(cx,cy,130+i*28,49+i*26,-.67,0,Math.PI*2);c.stroke();}
 }else if(style===1){
  c.globalAlpha=.24;
  for(let i=0;i<13;i++){const a=x+i*w/12;segment(c,a,y,x+w/2+(a-cx)*2.8,y+h);}
  for(let i=0;i<16;i++){const b=y+h*(1-(1-i/16)**2);segment(c,x,b,x+w,b);}
 }else if(style===2){
  for(let i=0;i<42;i++){
   const a=2*Math.PI*i/42+.05,b=a+.035+seeded(code,i)*.065;
   c.beginPath();c.moveTo(cx+70*Math.cos(a),cy+70*Math.sin(a));c.lineTo(cx+840*Math.cos(a),cy+840*Math.sin(a));
   c.lineTo(cx+840*Math.cos(b),cy+840*Math.sin(b));c.closePath();
   c.globalAlpha=.05+seeded(code,75+i)*.22;c.fillStyle=i%4===0?'#84c0ff':t.ink;c.fill();
  }
 }else if(style===3){
  c.globalAlpha=.29;
  for(let i=0;i<72;i++){const a=i*Math.PI/36;segment(c,cx+260*Math.cos(a),cy+260*Math.sin(a),cx+620*Math.cos(a),cy+620*Math.sin(a));}
  for(const r of [232,252,304,346,390]){c.beginPath();c.arc(cx,cy,r,0,2*Math.PI);c.stroke();}
 }else{
  c.globalAlpha=.31;c.lineWidth=2;
  for(let i=0;i<25;i++){
   c.strokeStyle=['#a5e0ff','#ffe4f2','#faf0cb'][i%3];
   c.beginPath();c.moveTo(x-25,y+i*44-80);c.bezierCurveTo(x+w*.16,y+i*29+180,x+w*.58,y+i*45-240,x+w+25,y+i*36+65);c.stroke();
  }
 }
 for(let i=0;i<150;i++){
  const px=x+seeded(code,200+i)*w,py=y+seeded(code,420+i)*h;
  c.globalAlpha=.10+seeded(code,674+i)*.34;c.fillStyle=i%4===0?t.pale:t.ink;
  if(i<11&&style>=2){diamond(c,px,py,4+sed(i));c.fill();}
  else c.fillRect(px,py,i%6===0?2.5:1.3,i%6===0?2.5:1.3);
 }
 function sed(i){return seeded(code,898+i)*8;}
 c.restore();
}
function makeCanvas(){
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
 return [canvas,canvas.getContext('2d',{alpha:false})];
}
function frame(c,t){
 const gradient=c.createLinearGradient(0,0,W,H);gradient.addColorStop(0,t.deep);gradient.addColorStop(.54,'#0a0c12');gradient.addColorStop(1,t.dark);
 c.fillStyle=gradient;c.fillRect(0,0,W,H);
 c.strokeStyle=foil(c,t);c.lineWidth=12;path(c,24,24,1152,1452,36);c.stroke();
 c.globalAlpha=.55;c.lineWidth=2;path(c,44,44,1112,1412,27);c.stroke();c.globalAlpha=1;
 for(const [x,y,a,b] of [[69,72,1,1],[1131,72,-1,1],[69,1428,1,-1],[1131,1428,-1,-1]]){
  c.save();c.translate(x,y);c.scale(a,b);c.strokeStyle=t.ink;c.lineWidth=2;
  c.beginPath();c.moveTo(0,38);c.lineTo(0,11);c.lineTo(11,0);c.lineTo(97,0);c.stroke();c.restore();
 }
}
function stamp(c,t,x,y){
 c.save();c.translate(x,y);c.strokeStyle=foil(c,t);c.fillStyle=t.dark;c.lineWidth=4;
 const n=6+t.type;
 c.beginPath();
 for(let i=0;i<n;i++){const a=-Math.PI*.5+i*Math.PI*2/n;c[i?'lineTo':'moveTo'](45*Math.cos(a),45*Math.sin(a));}
 c.closePath();c.fill();c.stroke();
 label(c,t.emblem,0,12,{size:35,align:'center',color:t.pale});c.restore();
}
function trim(art){
 const w=art.width,h=art.height,data=art.getContext('2d').getImageData(0,0,w,h).data;
 let l=w,r=0,t=h,b=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  if(data[(y*w+x)*4+3]<8)continue;
  if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;if(y>b)b=y;
 }
 return r>l&&b>t?[l,t,r-l+1,b-t+1]:[0,0,w,h];
}
export function cardArt(art,rank,title,code,traits){
 const [canvas,c]=makeCanvas();
 frame(c,rank);
 label(c,'H.',77,155,{size:91,font:'Georgia, serif',weight:900,color:rank.pale});
 label(c,'HISSWIRE',171,119,{size:42,font:SANS,max:420,weight:925});
 label(c,'C H A R A C T E R   F O R G E',174,160,{size:22,color:rank.ink});
 stamp(c,rank,1071,125);
 label(c,'ID / '+code,1006,132,{size:22,align:'right',color:rank.pale});
 const panel={x:76,y:212,w:1048,h:837};pattern(c,rank,code,panel);
 const [l,t,w,h]=trim(art),s=Math.min(901/w,701/h),dw=w*s,dh=h*s;
 c.save();c.shadowColor='#080812e8';c.shadowBlur=41;c.shadowOffsetY=25;
 c.drawImage(art,l,t,w,h,600-dw/2,624-dh/2,dw,dh);c.restore();
 c.strokeStyle=foil(c,rank);c.lineWidth=3;path(c,panel.x,panel.y,panel.w,panel.h,34);c.stroke();
 for(const x of [105,1095])for(const y of [239,1022]){diamond(c,x,y,9);c.fillStyle=rank.pale;c.fill();}
 c.fillStyle=rank.deep;path(c,104,973,303,49,12);c.fill();
 label(c,'◆  '+rank.finish,119,1005,{size:19,color:rank.pale,max:270});
 c.strokeStyle=rank.mid;c.lineWidth=2;segment(c,83,1086,1117,1086);
 label(c,rank.name.toUpperCase()+'  /  PERSONAL EDITION',83,1133,{size:26,color:rank.ink,max:900});
 label(c,title,80,1238,{size:91,font:SANS,weight:930,max:1032});
 c.strokeStyle=rank.mid;segment(c,83,1275,1117,1275);
 ['HEADWEAR','FACE GEAR','NECK GEAR'].forEach((tag,i)=>{
  const x=83+i*351;if(i)segment(c,x-18,1300,x-18,1378);
  label(c,tag,x,1322,{size:18,color:rank.ink});
  label(c,traits[i]||'None',x,1364,{size:30,font:SANS,max:313});
 });
 label(c,'THE TRENCHES GAZETTE',83,1430,{size:20,color:rank.pale});
 label(c,'HISSWIRE.XYZ',1117,1430,{size:20,align:'right',color:rank.ink});
 return canvas;
}
export function backArt(rank,title,code){
 const [canvas,c]=makeCanvas();
 frame(c,rank);
 pattern(c,rank,code,{x:86,y:233,w:1028,h:890});
 c.fillStyle='#08091188';path(c,86,233,1028,890,30);c.fill();
 c.strokeStyle=foil(c,rank);c.lineWidth=3;path(c,86,233,1028,890,30);c.stroke();
 label(c,'H.',82,162,{size:96,font:'Georgia, serif',weight:900,color:rank.pale});
 label(c,'S C U L P T   E D I T I O N',184,111,{size:24,color:rank.ink,max:750});
 label(c,'HISSWIRE / '+code,184,157,{size:33,font:SANS,max:730});
 stamp(c,rank,1052,130);
 label(c,title,90,1287,{size:70,font:SANS,weight:930,max:1020});
 c.strokeStyle=rank.mid;segment(c,90,1336,1110,1336);
 label(c,rank.name.toUpperCase()+' / '+rank.finish,90,1387,{size:23,color:rank.ink,max:1020});
 label(c,'THE TRENCHES GAZETTE',90,1433,{size:19,color:rank.pale});
 return canvas;
}

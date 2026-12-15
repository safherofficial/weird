import {saveCat,readCats,CAT_LIMIT,collectionKey} from './cat-save.mjs?v=backup-1';

const $ = id => document.getElementById(id);
const levels = [
  {name:'Common', ink:'#9ee294', deep:'#132b21', emblem:'I'},
  {name:'Rare', ink:'#88bdff', deep:'#102540', emblem:'II'},
  {name:'Epic', ink:'#d2a7ff', deep:'#25163c', emblem:'III'},
  {name:'Legendary', ink:'#ffdb77', deep:'#362710', emblem:'IV'},
  {name:'Mythic', ink:'#fff7ed', deep:'#353746', emblem:'V'},
];
const getRank = score => levels.filter((_, n) => score >= [0,4,7,10,14][n]).at(-1);
let edition = null, busy = false;

function cardArt(art, rank, title, code, traits) {
  const canvas = document.createElement('canvas');
  canvas.width = 1200; canvas.height = 1500;
  const c = canvas.getContext('2d');
  const g = c.createLinearGradient(0,0,1200,1500);
  g.addColorStop(0, rank.deep);g.addColorStop(.53,'#0c1012');g.addColorStop(1,rank.deep);
  c.fillStyle=g;c.fillRect(0,0,1200,1500);
  const a = c.createRadialGradient(590,650,2,590,650,530);
  a.addColorStop(0,rank.ink+'70');a.addColorStop(.64,rank.deep+'89');a.addColorStop(1,rank.deep+'00');
  c.fillStyle=a;c.fillRect(42,160,1116,924);
  c.strokeStyle=rank.ink;c.globalAlpha=.22;c.lineWidth=2;
  for(let n=0;n<5;n++){c.beginPath();c.arc(600,638,159+n*71,0,Math.PI*2);c.stroke();}
  for(let n=0;n<14;n++){const x=75+n*81;c.beginPath();c.moveTo(x,205);c.lineTo(x,1000);c.stroke();}
  c.globalAlpha=1;
  c.lineWidth=6;c.strokeRect(25,25,1150,1450);
  c.globalAlpha=.4;c.lineWidth=2;c.strokeRect(42,42,1116,1416);c.globalAlpha=1;
  if(rank.emblem==='V'||rank.emblem==='IV'){
    for(let n=0;n<12;n++){const x=92+(n*137)%1002,y=280+(n*227)%710;c.beginPath();c.moveTo(x-7,y);c.lineTo(x+7,y);c.moveTo(x,y-7);c.lineTo(x,y+7);c.stroke();}
  }
  c.drawImage(art,22,95,1156,1156);
  c.fillStyle='#0a0f12';c.fillRect(45,1090,1110,362);
  c.strokeStyle=rank.ink;c.lineWidth=3;c.beginPath();c.moveTo(70,1094);c.lineTo(1130,1094);c.stroke();
  c.fillStyle=rank.ink;c.font='italic 900 78px Georgia';c.fillText('H.',74,132);
  c.font='900 33px system-ui';c.fillText('HISSWIRE',170,113);
  c.font='500 23px monospace';c.fillText('CHARACTER FORGE',170,149);
  c.textAlign='right';c.font='800 44px monospace';c.fillText(rank.emblem,1123,123);
  c.font='600 22px monospace';c.fillText('CAT / '+code,1123,156);
  c.textAlign='left';c.font='800 30px monospace';c.fillText(rank.name.toUpperCase()+' / PERSONAL EDITION',78,1153);
  c.fillStyle='#f6f2e7';c.font='900 94px system-ui';c.fillText(title,76,1270,1045);
  c.fillStyle='#c9cec8';c.font='500 28px system-ui';c.fillText(traits.join('   /   '),78,1342,1030);
  c.font='600 23px monospace';c.fillStyle=rank.ink;c.fillText('THE TRENCHES GAZETTE',78,1413);
  c.textAlign='right';c.fillText('HISSWIRE.XYZ',1120,1413);
  return canvas;
}
function asBlob(c) {return new Promise((ok,fail)=>c.toBlob(blob=>blob?ok(blob):fail(Error('Could not render the PNG.')),'image/png'));}
async function getId(config) {
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(config)));
  return [...new Uint8Array(bytes)].map(byte=>byte.toString(16).padStart(2,'0')).join('');
}
function slug(name) {return name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'cat';}
function status(text){$('status').textContent=text;}
function download(blob,name){const url=URL.createObjectURL(blob), a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30e3);}
function disposeEdition(root){const mats=new Set();root?.traverse(ob=>{if(ob.isMesh&&!mats.has(ob.material)){mats.add(ob.material);ob.material.dispose();}});}
function quota(){
  const cats=readCats(),availability=Math.max(0,CAT_LIMIT-cats.length),ready=Boolean(window.forgeEdition);
  $('create-cat').disabled=!ready||busy||!availability;
  $('cat-quota').textContent=!ready?'This 3D studio needs WebGL. Try a browser with hardware acceleration, or return to GOTCHI.':availability
    ?availability+' of '+CAT_LIMIT+' cat slots available in this browser.'
    :'Cat limit reached. Your '+cats.length+' saved cats are still playable and downloadable.';
  const stored=cats.filter(c=>c.design&&typeof c.design==='object');
  const menu=$('saved-edition'),chosen=menu.value;
  menu.replaceChildren(...stored.map(c=>new Option(c.name,c.id)));
  if(stored.some(c=>c.id===chosen))menu.value=chosen;
  $('saved-edition-tools').hidden=!stored.length;
  $('export-saved-cat').disabled=!ready||busy||!stored.length;
}
async function create(existing=null) {
  if(busy)return;
  if(!existing&&readCats().length>=CAT_LIMIT){quota();status('This browser already has its 3 cats.');return;}
  if(!window.forgeEdition){status('3D is not available in this browser.');return;}
  busy=true;quota();status(existing?'Opening your saved files…':'Finishing your cat and personal card…');
  let root;
  try {
    if(existing)window.forgeEdition.restore(existing.design);
    const shot=await window.forgeEdition.capture();root=shot.root;
    const {score,traits}=window.forgeEdition.rarity(), rank=getRank(score);
    const id=await getId(shot.design), code=id.slice(0,8).toUpperCase();
    if(existing&&existing.id!==id)throw Error('This saved design could not be reopened without changes.');
    const card=cardArt(shot.canvas,rank,shot.design.name,code,traits);
    const thumbnail=document.createElement('canvas');thumbnail.width=240;thumbnail.height=240;
    thumbnail.getContext('2d').drawImage(shot.canvas,0,0,240,240);
    const save={id,name:shot.design.name,rarity:rank.name,portrait:thumbnail.toDataURL(),design:shot.design};
    const stored=await saveCat(save);
    if(stored.status==='limit')throw Error('The last cat slot was filled in another tab. Your saved cats are unchanged.');
    if(stored.status!=='saved'&&stored.status!=='existing')throw Error('The cat could not be saved in this browser.');
    disposeEdition(edition?.root);
    edition={...save,code,rank,card,root};root=null;
    $('free-card-preview').src=card.toDataURL();$('free-card-preview').alt=rank.name+' HISSWIRE card for '+save.name;
    $('free-rank').textContent=rank.name+' · '+code;$('free-rank').style.color=rank.ink;
    $('collection-tab').disabled=false;$('play-cat').disabled=false;
    window.openForgePanel('cover',true);
    if(window.parent!==window)window.parent.postMessage({type:'hisswire-cat-saved'},location.origin);
    status(stored.status==='saved'?'Saved to this browser. Your files are ready.':'Saved cat reopened. Your files are ready.');
  } catch(e){disposeEdition(root);status(e.message||'Could not create your cat. Try again.');}
  finally{busy=false;quota();}
}
$('create-cat').onclick=()=>create();
$('export-saved-cat').onclick=()=>{
 const id=$('saved-edition').value;
 const cat=readCats().find(c=>c.id===id);if(cat?.design)void create(cat);
};
addEventListener('focus',quota);
addEventListener('storage',e=>{if(e.key===collectionKey)quota();});
quota();
$('card-png').onclick=async()=>{if(edition){const e=edition;try{download(await asBlob(e.card),slug(e.name)+'-hisswire-card.png');}catch(error){status(error.message);}}};
$('cat-json').onclick=()=>{if(edition){const {id,name,rarity,design}=edition;download(new Blob([JSON.stringify({schema:1,id,name,rarity,design},null,2)],{type:'application/json'}),slug(name)+'-hisswire-design.json');}};
for(const [id,isCard] of [['cat-glb',false],['card-glb',true]]) $(id).onclick=async()=>{
  if(!edition||busy)return;
  busy=true;const e=edition;$(id).disabled=true;quota();
  status('Packing textures and geometry…');
  let card=null;
  try{
    const {GLTFExporter}=await import('./forge-glb.mjs');
    const root=isCard?(card=window.forgeEdition.makeCard(e.root,e.card,e.rank.ink)):e.root;
    const data=await new GLTFExporter().parseAsync(root,{binary:true,onlyVisible:true,maxTextureSize:isCard?2048:1024});
    if(!(data instanceof ArrayBuffer))throw Error('The model could not be packed.');
    download(new Blob([data],{type:'model/gltf-binary'}),slug(e.name)+(isCard?'-hisswire-3d-card.glb':'-hisswire-cat.glb'));
    status('Download ready.');
  }catch(error){status(error.message||'Download failed. Try again.');}
  finally{if(card)for(const obj of card.children.filter(child=>child.isMesh)){for(const material of new Set([obj.material].flat())){material.map?.dispose();material.dispose();}obj.geometry.dispose();}
  $(id).disabled=false;busy=false;quota();}
};
$('play-cat').onclick=()=>{if(!edition)return;
 if(window.parent!==window)window.parent.postMessage({type:'hisswire-open-gotchi'},location.origin);
 else location.href='./';};

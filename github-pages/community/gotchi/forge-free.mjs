import {saveCat,readCats,CAT_LIMIT,collectionKey} from './cat-save.mjs?v=backup-1';
import {archive,fileStem} from './forge-downloads.mjs';
import {getRank,cardArt,backArt} from './forge-card-art.mjs';

const $ = id => document.getElementById(id);
let edition = null, busy = false;

function asBlob(c) {return new Promise((ok,fail)=>c.toBlob(blob=>blob?ok(blob):fail(Error('Could not render the PNG.')),'image/png'));}
async function getId(config) {
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(config)));
  return [...new Uint8Array(bytes)].map(byte=>byte.toString(16).padStart(2,'0')).join('');
}
function status(text){$('status').textContent=text;}
function download(blob,name){
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),30_000);
}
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
    edition={...save,code,rank,card,root,portraitCanvas:shot.canvas,files:new Map()};
    $('export-status').textContent='';
    root=null;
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
const outputs=[
 ['card-png','card.png','2D card'],
 ['cat-portrait','cutout.png','Transparent cutout'],
 ['cat-glb','cat.glb','3D cat'],
 ['card-glb','3d-card.glb','3D card'],
 ['cat-json','design.json','Design JSON']
];
const nextFrame=()=>new Promise(resolve=>requestAnimationFrame(()=>resolve()));
async function packGLB(e,isCard){
 let card=null;
 try{
  const {GLTFExporter}=await import('./forge-glb.mjs');
  const root=isCard?(card=window.forgeEdition.makeCard(e.root,e.card,backArt(e.rank,e.name,e.code),e.rank)):e.root;
  root.userData={...root.userData,hisswire:{schema:1,id:e.id,name:e.name,rarity:e.rarity,kind:isCard?'collector-card':'character'}};
  const data=await new GLTFExporter().parseAsync(root,{binary:true,onlyVisible:true,maxTextureSize:isCard?2048:1024});
  if(!(data instanceof ArrayBuffer)||data.byteLength<20||new DataView(data).getUint32(0,true)!==0x46546c67)throw Error('The model could not be packed.');
  return new Blob([data],{type:'model/gltf-binary'});
 }finally{
  if(card)for(const obj of card.children.filter(child=>child.isMesh)){
   for(const material of new Set([obj.material].flat())){material.map?.dispose();material.dispose();}
   obj.geometry.dispose();
  }
 }
}
async function exportFile(key,e){
 if(e.files.has(key))return e.files.get(key);
 let file;
 if(key==='card-png')file=await asBlob(e.card);
 else if(key==='cat-portrait')file=await asBlob(e.portraitCanvas);
 else if(key==='cat-json'){
  const {id,name,rarity,design}=e;
  file=new Blob([JSON.stringify({schema:1,id,name,rarity,design},null,2)+'\n'],{type:'application/json'});
 }else file=await packGLB(e,key==='card-glb');
 e.files.set(key,file);return file;
}
function packNotes(e){
 return new TextEncoder().encode([
  'HISSWIRE / CHARACTER FORGE',e.name+' / '+e.rarity+' / '+e.code,'',
  'card.png: full-resolution 1200 x 1500 share card.',
  'cutout.png: 1024 x 1024 PNG with a transparent background.',
  'cat.glb: static 3D character with embedded textures. No rig or animation.',
  '3d-card.glb: beveled two-sided collector slab, with foil artwork and a sculpted cat on the reverse.',
  'design.json: design data only. It does not contain GOTCHI progress.',
  '', 'To print: download the separate 3D printing kit on the Forge and open it with Blender.',
  'For a game save: use Backup / Restore in GOTCHI. This pack is not a game backup.',
  'https://hisswire.xyz/community/gotchi/',''
 ].join('\n'));
}
async function runExport(key){
 if(busy||!edition)return;
 busy=true;quota();
 const e=edition,stem=fileStem(e.name,e.id), controls=[$('cat-pack'),...outputs.map(([id])=>$(id))], message=$('export-status');
 for(const control of controls)control.disabled=true;
 try{
  if(key==='cat-pack'){
   const entries=[];
   for(const [id,suffix,label] of outputs){
    message.textContent='Packing '+label+' ('+(entries.length+1)+'/'+outputs.length+')…';
    await nextFrame();
    entries.push([suffix,new Uint8Array(await (await exportFile(id,e)).arrayBuffer())]);
   }
   entries.push(['README.txt',packNotes(e)]);
   download(archive(entries),stem+'-pack.zip');
  }else{
   const [,suffix,label]=outputs.find(([id])=>id===key);
   message.textContent='Preparing '+label+'…';await nextFrame();
   download(await exportFile(key,e),stem+'-'+suffix);
  }
  message.textContent='File ready. Check your downloads.';
 }catch(error){message.textContent=error.message||'Download failed. Try again.';}
 finally{for(const control of controls)control.disabled=false;busy=false;quota();}
}
$('cat-pack').onclick=()=>runExport('cat-pack');
for(const [id] of outputs)$(id).onclick=()=>runExport(id);
$('play-cat').onclick=()=>{if(!edition)return;
 if(window.parent!==window)window.parent.postMessage({type:'hisswire-open-gotchi'},location.origin);
 else location.href='./';};

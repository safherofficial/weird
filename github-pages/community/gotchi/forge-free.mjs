import {saveCat,readCats,selectedCat,selectCat,CAT_LIMIT,collectionKey} from './cat-save.mjs?v=backup-1';
import {archive,fileStem} from './forge-downloads.mjs';
import {getRank,cardArt,backArt} from './forge-card-art.mjs';
import {installShowcase} from './forge-showcase.mjs?v=cards-1';
import {disposeCardFrame} from './forge-showcase-view.mjs?v=cards-1';

const $ = id => document.getElementById(id);
let edition = null, busy = false, picked = null, draft = null;
const showcase=installShowcase(()=>window.forgeEdition,()=>edition);
const canReopen=cat=>cat?.design&&typeof cat.design==='object'&&!Array.isArray(cat.design);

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
function collection(){
 const cats=readCats();
 const want=picked??selectedCat();
 const cat=cats.find(x=>x.id===want)??cats.find(x=>x.id===selectedCat())??cats[0]??null;
 return {cats,cat};
}
function syncLibrary(){
 const {cats,cat}=collection();
 const picker=$('saved-edition');
 if(cats.map(x=>x.id+':'+x.name).join('|')!==picker.dataset.options){
  picker.replaceChildren(...cats.map(x=>new Option(x.name,x.id)));
  picker.dataset.options=cats.map(x=>x.id+':'+x.name).join('|');
 }
 if(cat){
  picker.value=cat.id;
  $('saved-cat-name').textContent=cat.name;
  if($('saved-cat-portrait').getAttribute('src')!==cat.portrait)$('saved-cat-portrait').src=cat.portrait;
 }else $('saved-cat-portrait').removeAttribute('src');
 $('saved-cat-picker').hidden=cats.length<2;
 $('saved-cat-line').hidden=!cat;
 $('saved-cat-line').querySelector('span').textContent=cat?.rarity?cat.rarity+' · Saved in this browser':'Saved in this browser';
 $('play-cat').hidden=!cat;$('play-cat').disabled=busy;
 picker.disabled=busy;
 $('cat-export-panel').hidden=!cat||edition?.id!==cat.id;
 $('saved-edition-tools').hidden=!cats.length;
 $('export-saved-cat').disabled=busy;
 $('collection-tab').disabled=busy;
 return cat;
}
function quota(){
 const {cats}=collection(),availability=Math.max(0,CAT_LIMIT-cats.length),ready=Boolean(window.forgeEdition);
 $('create-cat').disabled=!ready||busy||!availability;
 $('cat-quota').textContent=!ready?'This 3D studio needs WebGL. You can still open saved cats to play GOTCHI.':availability
  ?availability+' of '+CAT_LIMIT+' cat slots available in this browser.'
  :'All '+CAT_LIMIT+' slots are in use. Open Your cat for saved cats and downloads.';
 syncLibrary();
}
function libraryStatus(text){$('cat-library-status').textContent=text;}
function restoreDraft(){
 if(draft&&!busy){window.forgeEdition?.restore(draft);draft=null;}
}
async function create(existing=null){
 if(busy)return;
 if(!existing&&readCats().length>=CAT_LIMIT){quota();status('This browser already has its 3 cats.');return;}
 if(!window.forgeEdition){libraryStatus('This cat is saved and playable. WebGL is needed to rebuild its card and downloads.');return;}
 busy=true;quota();
 if(existing)libraryStatus('Rebuilding '+existing.name+'’s card and files…');
 else status('Finishing your cat and personal card…');
 let root;
 try{
  if(existing)window.forgeEdition.restore(existing.design);
  const shot=await window.forgeEdition.capture();root=shot.root;
  const {score,traits}=window.forgeEdition.rarity(), rank=getRank(score);
  const id=await getId(shot.design), code=id.slice(0,8).toUpperCase();
  if(existing&&existing.id!==id)throw Error('This saved design could not be rebuilt without changes. Your cat is unchanged and can still play GOTCHI.');
  const card=cardArt(shot.canvas,rank,shot.design.name,code,traits);
  let profile=existing;
  if(!profile){
   const thumbnail=document.createElement('canvas');thumbnail.width=240;thumbnail.height=240;
   thumbnail.getContext('2d').drawImage(shot.canvas,0,0,240,240);
   const save={id,name:shot.design.name,rarity:rank.name,portrait:thumbnail.toDataURL(),design:shot.design};
   const stored=await saveCat(save);
   if(stored.status==='limit')throw Error('The last cat slot was filled in another tab. Your saved cats are unchanged.');
   if(stored.status!=='saved'&&stored.status!=='existing')throw Error('The cat could not be saved in this browser.');
   profile=stored.cat;
  }
  showcase.close();
  disposeEdition(edition?.root);
  edition={...profile,code,rank,card,root,portraitCanvas:shot.canvas,files:new Map()};
  root=null;picked=id;
  $('export-status').textContent='';
  $('free-card-preview').src=card.toDataURL();$('free-card-preview').alt=rank.name+' HISSWIRE card for '+profile.name;
  $('free-rank').textContent=rank.name+' · '+code;$('free-rank').style.color=rank.ink;
  status('');libraryStatus('Your card and files are ready.');
  if(!existing){
   window.openForgePanel('cover',true);
   if(window.parent!==window)window.parent.postMessage({type:'hisswire-cat-saved'},location.origin);
  }
 }catch(e){
  disposeEdition(root);
  const message=e.message||'Could not open your cat. Try again.';
  if(existing)libraryStatus(message);else status(message);
 }finally{
  busy=false;quota();
  if(!$('panel-edit').hidden)restoreDraft();
 }
}
function openCat(){
 if(busy)return;
 const cat=syncLibrary();
 if(cat?.id!==edition?.id)showcase.close();
 if(!cat){libraryStatus('No cats are saved in this browser. Create one, or use Backup / Restore in GOTCHI to bring cats from another browser or preview.');return;}
 if(edition?.id===cat.id){
  if(window.forgeEdition&&canReopen(cat)){
   if(!draft)draft=window.forgeEdition.currentDesign();
   window.forgeEdition.restore(cat.design);
  }
  libraryStatus('Your card and files are ready.');return;
 }
 if(!canReopen(cat)){libraryStatus('This cat is available to play. Its saved record has no Forge design to rebuild the downloads.');return;}
 if(!window.forgeEdition){libraryStatus('This cat is available to play. WebGL is needed to rebuild its card and downloads.');return;}
 if(!draft)draft=window.forgeEdition.currentDesign();
 void create(cat);
}
function openLibrary(){
 window.openForgePanel('cover',true);
 openCat();
}
$('create-cat').onclick=()=>create();
$('collection-tab').onclick=openLibrary;
$('export-saved-cat').onclick=openLibrary;
$('saved-edition').onchange=event=>{picked=event.target.value;openCat();};
addEventListener('forge:panel',event=>{if(event.detail==='edit'){showcase.close();status('');restoreDraft();}});
function refreshLibrary(){
 const prior=$('saved-edition').value;
 quota();
 if(!$('panel-cover').hidden&&prior!==$('saved-edition').value)openCat();
}
addEventListener('focus',refreshLibrary);
addEventListener('pageshow',refreshLibrary);
addEventListener('storage',e=>{if(e.key===collectionKey||e.key===collectionKey+':selected')refreshLibrary();});
quota();
const outputs=[
 ['card-png','card.png','2D card'],
 ['cat-portrait','cutout.png','Transparent cutout'],
 ['cat-glb','cat.glb','3D cat',true],
 ['card-glb','3d-card.glb','3D card',true],
 ['cat-json','design.json','Design JSON']
];
const downloads=outputs.filter(([, , , packOnly])=>!packOnly);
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
  if(card)disposeCardFrame(card);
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
 const e=edition,stem=fileStem(e.name,e.id), controls=[$('cat-pack'),...downloads.map(([id])=>$(id))], message=$('export-status');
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
for(const [id] of downloads)$(id).onclick=()=>runExport(id);
$('play-cat').onclick=()=>{const cat=collection().cat;if(!cat)return;selectCat(cat.id);
 if(window.parent!==window)window.parent.postMessage({type:'hisswire-open-gotchi'},location.origin);
 else location.href='./';};

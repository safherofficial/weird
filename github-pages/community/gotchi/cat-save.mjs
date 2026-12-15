export const baseCollectionKey = 'hisswire:free-cats:1';
export const restorePointer = baseCollectionKey+':active-backup';
export const restoredNamespace = /^hisswire:free-cats:1:r:[a-f0-9]{32}$/;
export function activeNamespace(storage){
 try{
  const pointer=(storage??globalThis.localStorage).getItem(restorePointer);
  return restoredNamespace.test(pointer??'')?pointer:baseCollectionKey;
 }catch{return baseCollectionKey;}
}
export const collectionKey = activeNamespace();
if(typeof window!=='undefined'&&window.top===window){
 const reloadIfReplaced=()=>{if(activeNamespace()!==collectionKey)window.location.reload();};
 window.addEventListener('storage',e=>{if(e.key===restorePointer)reloadIfReplaced();});
 window.addEventListener('pageshow',reloadIfReplaced);
 window.addEventListener('focus',reloadIfReplaced);
}
export const selectionKey = collectionKey + ':selected';
export const CAT_LIMIT = 3;
export const idOK = id => typeof id === 'string' && /^[a-f0-9]{64}$/.test(id);
function validCat(cat){
 return idOK(cat?.id)&&typeof cat.name==='string'&&cat.name.length<=20&&
   typeof cat.portrait==='string'&&cat.portrait.length<160000&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(cat.portrait);
}
function storedCats(){
 const list=JSON.parse(localStorage.getItem(collectionKey)||'[]');
 if(!Array.isArray(list))throw Error('Invalid local collection');
 return Array.from(new Map(list.filter(validCat).map(cat=>[cat.id,cat])).values());
}
export function readCats(){try{return storedCats();}catch{return [];}}
export {storedCats};
export async function locked(key,fn){
 if(globalThis.navigator?.locks?.request)return globalThis.navigator.locks.request(key,fn);
 return fn();
}
export async function saveCat(cat) {
 if(!validCat(cat))return {status:'invalid'};
 try{
   return await locked(collectionKey,()=>{
    const cats=storedCats();const existing=cats.find(x=>x.id===cat.id);
    if(existing){selectCat(existing.id);return {status:'existing',cat:existing};}
    if(cats.length>=CAT_LIMIT)return {status:'limit'};
    const created={...cat,createdAt:Date.now()};
    localStorage.setItem(collectionKey,JSON.stringify([created,...cats]));
    selectCat(created.id);return {status:'saved',cat:created};
   });
 }catch{return {status:'storage'};}
}
export const selectedCat = () => { try { return localStorage.getItem(selectionKey); } catch { return null; } };
export function selectCat(id) { if (idOK(id)) try { localStorage.setItem(selectionKey,id); } catch {} }

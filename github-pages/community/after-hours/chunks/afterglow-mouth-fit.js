import {mountAfterglow as mount} from './afterglow.js?v=match-2';
export function mountAfterglow(container,options={}){
 const kind=options.kind==='blunt'?'blunt':'joint';
 return mount(container,{asset:'./afterglow-wick.glb',poster:'./afterglow-'+kind+'-mouth.webp',...options,kind});
}

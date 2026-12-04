import {Box3, Vector3, type Object3D} from 'three';

export const cats = {
  boss: {name:'Boss', prefix:'CHIEF_EDITOR_', distance:6.6, pivotX:-.60, pivotZ:-.30},
  wick: {name:'Wick', prefix:'WICK_Market_Correspondent_', distance:6.3, pivotX:.42, pivotZ:0},
  byte: {name:'Byte', prefix:'BYTE_Protocol_Correspondent_', distance:6.8, pivotX:-.54, pivotZ:.20},
} as const;

export const portals = {
  'breaking-trenches': {group:'STATIC_04_BRAND_GRAPHICS_WebMesh',label:'BREAKING TRENCHES', center:[0,5.54,-4.24], size:[8.34,1.52,.40], color:'#bedf88',effect:'transmission'},
  'rug-report': {group:'STATIC_08_CAT_LIFE_AND_TOYS_WebMesh',label:'RUG REPORT',center:[-7.62,.28,4.78],size:[2.02,.58,1.48],color:'#e4af72',effect:'scan'},
  community: {group:'STATIC_03_EDITORIAL_PROPS_WebMesh',label:'COMMUNITY',center:[7.95,1.99,1.06],size:[1.65,1.22,1.52],color:'#edb6ca',effect:'steam'},
  manifest: {group:'Bulletin_Right_WebMesh',label:'MANIFESTO',center:[4.65,3.92,-4.22],size:[2.52,1.68,.36],color:'#ecd4a0',effect:'type'},
} as const;
export type Portal = keyof typeof portals;
export const portalIds = Object.keys(portals) as Portal[];
const bounds = portalIds.map(id => ({
  id, group:portals[id].group,
  box:new Box3().setFromCenterAndSize(new Vector3(...portals[id].center),new Vector3(...portals[id].size)),
}));
export function portalAt(mesh:Object3D,point:Vector3) {
  for(let node:Object3D|null=mesh;node;node=node.parent){
    const hit=bounds.find(entry=>entry.group===node!.name && entry.box.containsPoint(point));
    if(hit)return hit.id;
  }
}

// The GLB batches all props at the unoccupied front-left workstation into
// one mesh. Native Blender bounds isolate the chair from the desk/drawers.
const emptyChairGroup = 'EMPLOYEE_LEFT_FRONT_WebMesh';
const emptyChairBounds = new Box3(new Vector3(-5.31,-.015,4.56),new Vector3(-3.54,1.37,6.14));
export function isRecruitmentHit(mesh:Object3D,point:Vector3) {
  for(let node:Object3D|null=mesh;node;node=node.parent) {
    if(node.userData.recruitment === true)return true;
    if(node.name === emptyChairGroup)return emptyChairBounds.containsPoint(point);
  }
  return false;
}

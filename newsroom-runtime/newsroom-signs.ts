import * as THREE from 'three';
import {portals} from './interactions';

const paper='#f3e7c9';
const ink='#152e25';
const red='#98372a';
const brass='#cda76d';
const serif='Georgia, "Times New Roman", serif';
const sans='"Arial Narrow", Arial, sans-serif';

export function chairNotice(brandName:string){
  const canvas=document.createElement('canvas');
  canvas.width=768;
  canvas.height=332;
  const ctx=canvas.getContext('2d',{alpha:false})!;
  ctx.fillStyle=ink;
  ctx.fillRect(0,0,768,332);
  ctx.strokeStyle=brass;
  ctx.lineWidth=4;
  ctx.strokeRect(10,10,748,312);
  ctx.fillStyle=paper;
  ctx.fillRect(18,68,732,190);
  ctx.font='bold 39px '+serif;
  ctx.fillText(brandName,39,53,445);
  ctx.textAlign='right';
  ctx.font='bold 35px monospace';
  ctx.fillText('DESK 04',729,52);
  ctx.textAlign='center';
  ctx.fillStyle=ink;
  ctx.font='bold 102px '+serif;
  ctx.fillText('SEAT EMPTY.',384,164,674);
  ctx.fillStyle=red;
  ctx.font='bold italic 76px '+serif;
  ctx.fillText('FOR NOW.',384,238,615);
  ctx.fillStyle=paper;
  ctx.font='bold 37px '+sans;
  ctx.fillText('READ THE NOTICE  →',384,303);
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;
  return map;
}

// One atlas for the fixed signs. The architectural pass batches these faces into one draw.
export function addSignage(model:THREE.Object3D,room:THREE.Group,backing:(face:THREE.Mesh<THREE.PlaneGeometry>,depth:number)=>void){
  const canvas=document.createElement('canvas');
  canvas.width=2048;
  canvas.height=1024;
  const ctx=canvas.getContext('2d',{alpha:false})!;
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=4;
  const material=new THREE.MeshBasicMaterial({map,toneMapped:false});
  const geometries:THREE.PlaneGeometry[]=[];

  // Keep the mip chain away from adjacent labels, including at the mobile opening zoom.
  function face(tile:[number,number,number,number],width:number,height:number,background:string){
    const [x,y,w,h]=tile;
    ctx.setTransform(1,0,0,1,x,y);
    ctx.fillStyle=background;
    ctx.fillRect(-8,-8,w+16,h+16);
    ctx.textAlign='center';
    ctx.textBaseline='alphabetic';
    const geometry=new THREE.PlaneGeometry(width,height);
    const uv=geometry.getAttribute('uv');
    for(let i=0;i<uv.count;i++){
      uv.setXY(i,(x+uv.getX(i)*w)/canvas.width,1-(y+(1-uv.getY(i))*h)/canvas.height);
    }
    const panel=new THREE.Mesh(geometry,material);
    panel.raycast=()=>{};
    room.add(panel);
    geometries.push(geometry);
    return panel;
  }

  function bulletin(x:number,wallX:number,title:string,lines:[string,string,string],accent:string){
    const panel=face([x,8,752,440],2.36,1.365,paper);
    ctx.strokeStyle=ink;
    ctx.lineWidth=4;
    ctx.strokeRect(13,13,726,414);
    ctx.fillStyle=ink;
    ctx.font='bold 78px '+serif;
    ctx.fillText(title,376,98,676);
    ctx.fillRect(37,121,678,6);
    ctx.fillRect(37,133,678,2);
    ctx.font='bold 55px '+sans;
    ctx.fillStyle=accent;
    ctx.fillText(lines[0],376,211,674);
    ctx.fillStyle=ink;
    ctx.fillText(lines[1],376,291,674);
    ctx.font='bold italic 51px '+serif;
    ctx.fillStyle=accent;
    ctx.fillText(lines[2],376,385,668);
    panel.position.set(wallX,3.92,-4.052);
    backing(panel,.085);
  }

  if(model.getObjectByName(portals['breaking-trenches'].group)){
    bulletin(8,-4.65,'DAILY DISPATCH',['VOLATILITY: HIGH','COMMON SENSE: MISSING','NO FREE ALPHA'],red);
    const live=face([1544,8,492,112],1.53,.29,'#992d20');
    live.position.set(-5.85,6.72,-4.098);
    backing(live,.05);
    ctx.fillStyle='#fffbde';
    ctx.font='900 96px '+sans;
    ctx.shadowColor='#ffad81';
    ctx.shadowBlur=6;
    ctx.fillText('ON AIR',265,91,367);
    ctx.beginPath();
    ctx.arc(53,56,17,0,Math.PI*2);
    ctx.fill();
    ctx.shadowBlur=0;

    // Pin the two lower notes to the front of the shelf at y=4.04.
    const notes=[
      ['CALL KOL',-7.65,6.05,-4.059,.10],
      ['URGENT',-6.55,3.86,-2.962,-.14],
      ['DRAFT',6.28,6.02,-4.059,-.10],
      ['CHECK FACTS',7.55,3.86,-2.962,.12],
    ] as const;
    notes.forEach(([label,x,y,z,tilt],i)=>{
      const note=face([8+i*304,608,288,216],.71,.535,'#e7d698');
      note.position.set(x,y,z);
      note.rotation.z=tilt;
      ctx.fillStyle='#9e3529';
      ctx.beginPath();
      ctx.arc(40,31,13,0,Math.PI*2);
      ctx.fill();
      ctx.fillStyle=ink;
      ctx.font='bold italic 51px '+sans;
      if(label==='CHECK FACTS'){
        ctx.fillText('CHECK',144,98,244);
        ctx.fillText('FACTS',144,151,244);
      }else{
        ctx.fillText(label,144,125,248);
      }
      ctx.fillStyle='#a74730';
      ctx.fillRect(67,label==='CHECK FACTS'?170:144,154,5);
    });
  }
  if(model.getObjectByName(portals.manifest.group)){
    bulletin(776,4.65,'EDITORIAL POLICY',['VERIFY BEFORE YOU SHILL','NO SCREENSHOT IS A SOURCE','FOLLOW THE EVIDENCE'],'#215542');
  }

  function plaque(x:number,y:number,width:number,height:number,label:string){
    const panel=face([x,y,480,104],width,height,ink);
    ctx.strokeStyle=brass;
    ctx.lineWidth=6;
    ctx.strokeRect(5,5,470,94);
    ctx.fillStyle=paper;
    ctx.font='bold 60px '+sans;
    ctx.fillText(label,240,74,431);
    return panel;
  }

  // Local coordinates follow each rotated workstation. Clear the drawers and the light strip.
  const desks=[
    ['EMPLOYEE_LEFT_FRONT','KOL WATCH'],
    ['EMPLOYEE_LEFT_REAR','BREAKING TRENCHES'],
    ['EMPLOYEE_RIGHT_REAR','INVESTIGATIONS'],
    ['DIRECTOR_EDITOR_IN_CHIEF','EDITOR IN CHIEF'],
  ] as const;
  desks.forEach(([id,label],i)=>{
    const desk=model.getObjectByName(id+'_WebMesh');
    if(!desk)return;
    const chief=id==='DIRECTOR_EDITOR_IN_CHIEF';
    const panel=plaque(8+i*504,474,chief?1.77:1.39,.27,label);
    panel.position.set(0,-.254,chief?1.069:.794);
    panel.applyMatrix4(desk.matrix);
    backing(panel,.13);
  });
  if(model.getObjectByName(portals.community.group)){
    const coffee=plaque(1248,608,1.28,.25,'DEADLINE FUEL');
    coffee.position.set(8.05,1.17,1.964);
    backing(coffee,.072);
  }
  return ()=>{
    for(const geometry of geometries)geometry.dispose();
    material.dispose();
    map.dispose();
  };
}

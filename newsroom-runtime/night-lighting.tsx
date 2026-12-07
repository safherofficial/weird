import {useLayoutEffect,useMemo} from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

type Wash={center:[number,number,number], angle:number, width:number, height:number, rgb:string, gain:number,
// start the falloff at the lower end of the panel instead of centering it
 anchor?:number};
const wallWashes:Wash[]=[
 {center:[-5.7,7.69,-.74],angle:0,width:3.52,height:.48,rgb:'#ffb26b',gain:.29,anchor:.54},
 {center:[0,7.69,-.74],angle:0,width:3.52,height:.48,rgb:'#ffc381',gain:.33,anchor:.54},
 {center:[5.7,7.69,-.74],angle:0,width:3.52,height:.48,rgb:'#ffc68a',gain:.26,anchor:.54},
 {center:[-3.90,6.70,-3.85],angle:0,width:.72,height:.75,rgb:'#ffa656',gain:.23,anchor:.50},
 {center:[3.90,6.70,-3.85],angle:0,width:.72,height:.75,rgb:'#ffa656',gain:.23,anchor:.50},

 {center:[0,4.23,-4.388],angle:0,width:8.6,height:1.55,rgb:'#42ef8b',gain:.49,anchor:.89},
 {center:[-.18,3.04,-4.388],angle:0,width:17.85,height:1.23,rgb:'#32bd70',gain:.28,anchor:.12},
 {center:[-9.17,2.77,1.8],angle:Math.PI/2,width:14,height:.88,rgb:'#25ae70',gain:.25,anchor:.12},
 {center:[9.17,2.77,1.8],angle:-Math.PI/2,width:14,height:.88,rgb:'#25ae70',gain:.30,anchor:.12},
 {center:[5.05,3.22,-4.37],angle:0,width:3.1,height:1.45,rgb:'#996ff4',gain:.32,anchor:.10},
 {center:[-4.1,.98,4.48],angle:-.175,width:1.72,height:.32,rgb:'#f5ab59',gain:.18,anchor:.7},
];

export function configureNightGeometry(model:THREE.Object3D) {
 const finish=new Map<THREE.Material,THREE.Material>();
 const walnutTint=new THREE.Color().setRGB(.82,.68,.53);
 const finishWood=(m:THREE.Material)=>{
   if(!(m instanceof THREE.MeshStandardMaterial))return m;
   if(!/^(MAT_(Walnut_Edge|Dark_Walnut)|Night \| Black walnut)$/.test(m.name))return m;
   const cached=finish.get(m);if(cached)return cached;
   const copy=m.clone();
   if(m.name.startsWith('MAT_'))copy.color.multiply(walnutTint);
   copy.roughness=Math.max(copy.roughness,.60);
   finish.set(m,copy);return copy;
 };
 model.traverse(o=>{
   if(!(o instanceof THREE.Mesh))return;
   const mats=Array.isArray(o.material)?o.material:[o.material];
   if(!o.userData.catId)o.material=Array.isArray(o.material)?mats.map(finishWood):finishWood(mats[0]);
   const alpha=mats.some(m=>m.transparent);
   const lineage=[];let cursor:THREE.Object3D|null=o;
   while(cursor&&cursor!==model){lineage.push(cursor.name);cursor=cursor.parent;}
   const name=lineage.join(' ');
   const architecture=/STATIC_01_ENVIRONMENT_ARCHITECTURE/.test(name);
   const floor=architecture&&mats.some(m=>/Charcoal floor|Ink green weave/.test(m.name));
   const prop=/STATIC_03_EDITORIAL_PROPS|STATIC_08_CAT_LIFE_AND_TOYS/.test(name);
   const desk=/EMPLOYEE|DIRECTOR_EDITOR|_Shelf/.test(name);
   o.castShadow=!alpha&&!architecture&&(desk||prop||Boolean(o.userData.catId));
   // Cast depth below the furniture but keep wall panels, lettering and faces
   // out of the shadow atlas to avoid self-shadowing and panel-edge artifacts.
   o.receiveShadow=!alpha&&!o.userData.catId&&(floor||desk||prop);
 });
 return ()=>finish.forEach(m=>m.dispose());
}

function WallGlow({center,angle,width,height,rgb,gain,anchor=.5}:Wash){
 const m=useMemo(()=>new THREE.ShaderMaterial({
  uniforms:{lightColor:{value:new THREE.Color(rgb)},gain:{value:gain},anchor:{value:anchor}},
  transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:true,
  vertexShader:`varying vec2 p;
    void main(){p=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 p;
    uniform vec3 lightColor; uniform float gain; uniform float anchor;
    void main(){
      float y=abs(p.y-anchor);
      float fade=exp(-y*7.6)*smoothstep(0.,.09,p.x)*smoothstep(0.,.09,1.-p.x)
         *smoothstep(0.,.07,p.y)*smoothstep(0.,.08,1.-p.y);
      gl_FragColor=vec4(lightColor,fade*gain);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
 }),[rgb,gain,anchor]);
 useLayoutEffect(()=>()=>m.dispose(),[m]);
 return <mesh position={center} rotation-y={angle} material={m} raycast={()=>{}} renderOrder={2}>
  <planeGeometry args={[width,height]}/>
 </mesh>;
}

export function prefersLightweightNight(gl:THREE.WebGLRenderer){
 const context=gl.getContext();
 const debug=context.getExtension('WEBGL_debug_renderer_info');
 const renderer=debug?String(context.getParameter(debug.UNMASKED_RENDERER_WEBGL)):'';
 return gl.capabilities.maxTextureSize<8192||/swiftshader|llvmpipe|software renderer|basic render driver/i.test(renderer);
}

export function NightLighting(){
 const gl=useThree(s=>s.gl);
 const scene=useThree(s=>s.scene);
 const invalidate=useThree(s=>s.invalidate);
 const lightMode=useMemo(()=>prefersLightweightNight(gl),[gl]);
 const lights=useMemo(()=>{
   const kit=new THREE.Group();kit.name='HISSWIRE | Night editorial light rig';
   const hemi=new THREE.HemisphereLight('#ffe8cd','#476155',.86);
   const key=new THREE.DirectionalLight('#ffe8ca',1.33);
   key.position.set(-5.4,8.0,5.1); key.target.position.set(.2,1.4,-1.7);
   key.castShadow=!lightMode;
   const small=matchMedia('(max-width:760px),(pointer:coarse)').matches;
   const size=small?768:1024;
   key.shadow.mapSize.set(size,size);
   key.shadow.camera.left=-9.2;key.shadow.camera.right=9.2;
   key.shadow.camera.top=8.2;key.shadow.camera.bottom=-7.4;
   key.shadow.camera.near=.5;key.shadow.camera.far=27;key.shadow.radius=4;key.shadow.blurSamples=8;
   key.shadow.normalBias=.055;key.shadow.bias=-.00027;
   key.shadow.camera.updateProjectionMatrix();
   const fill=new THREE.DirectionalLight('#deebeb',.92);fill.position.set(6,5,4);fill.target.position.set(0,1.2,-2.8);
   const rim=new THREE.DirectionalLight('#79bba6',.72);rim.position.set(1,5.4,-7);rim.target.position.set(0,2,1);
   kit.add(hemi,key,key.target,fill,fill.target,rim,rim.target);
   for(const [x,y,z,tx,ty,tz,color,energy,reach,cone] of [
      [-5.7,7.63,-1.0,-5.7,1.4,-1,'#ffd3a6',98,12,.52],
      [0,7.63,-1.0,0,1.3,1.0,'#ffdeae',125,13,.61],
      [5.7,7.63,-1.0,5.6,1.4,-1.1,'#e1edee',104,12,.53],
      [1.50,2.50,2.1,1.0,1.47,2.05,'#ffc079',8.5,3.2,.65],
   ] as const){
     const spot=new THREE.SpotLight(color,energy,reach,cone,1,2);
     if(lightMode&&x!==0&&x!==1.5)continue;
     spot.position.set(x,y,z);spot.target.position.set(tx,ty,tz);kit.add(spot,spot.target);
   }
   return {kit,key};
 },[lightMode]);
 useLayoutEffect(()=>{
   scene.add(lights.kit);
   const previous=scene.environment;
   const previousIntensity=scene.environmentIntensity;
   let reflection:THREE.WebGLRenderTarget|null=null;
   if(!lightMode){
     const generator=new THREE.PMREMGenerator(gl);
     const studio=new RoomEnvironment();
     try{reflection=generator.fromScene(studio,.08);scene.environment=reflection.texture;scene.environmentIntensity=.43;}
     catch{/* Reflection is optional on constrained graphics hardware. */}
     finally{studio.dispose();generator.dispose();}
   }
   gl.shadowMap.enabled=!lightMode;
   gl.shadowMap.autoUpdate=false;
   gl.shadowMap.needsUpdate=!lightMode;
   invalidate();
   return ()=>{scene.remove(lights.kit);lights.key.shadow.dispose();if(reflection){scene.environment=previous;scene.environmentIntensity=previousIntensity;reflection.dispose();}};
 },[gl,scene,lights,invalidate,lightMode]);
 return <>{wallWashes.map((w,i)=><WallGlow key={i} {...w}/>)}</>;
}

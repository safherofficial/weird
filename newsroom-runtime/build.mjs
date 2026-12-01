import * as esbuild from 'esbuild';
import {cp, mkdir, readFile} from 'node:fs/promises';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const here=dirname(fileURLToPath(import.meta.url));
const root=resolve(here,'..'), source=join(root,'github-pages'), out=resolve(process.argv[2]||'_site');
const assets=join(out,'assets');
await mkdir(assets,{recursive:true});
await cp(join(source,'assets'),assets,{recursive:true});
await cp(join(source,'index.html'),join(out,process.argv[3]==='next'?'newsroom-home.html':'index.html'));
for(const key of ['breaking-trenches','kol-watch','rug-report','investigations','archives','community','editorial']){
 await mkdir(join(out,key),{recursive:true});await cp(join(source,key,'index.html'),join(out,key,'index.html'));
}
await cp(join(here,'node_modules/three/examples/jsm/libs/draco/gltf'),join(assets,'draco'),{recursive:true});
await esbuild.build({entryPoints:[join(here,'room.tsx')],outfile:join(assets,'newsroom.js'),bundle:true,minify:true,format:'esm',target:'es2020',jsx:'automatic',define:{NATIVE_DRACO:String(process.argv[3]!=='next'),'process.env.NODE_ENV':'"production"'}});
const bytes=await readFile(join(assets,'newsroom-with-chief.glb'));
const gltf=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)).toString());
if(bytes.readUInt32LE(8)!==bytes.length || !gltf.cameras?.length || !gltf.extensionsUsed?.includes('KHR_draco_mesh_compression'))throw Error('Invalid compressed newsroom');
for(const part of ['Body','Glasses','Tail'])if(!gltf.nodes.some(n=>n.name==='CHIEF_EDITOR_'+part+'_WebMesh'))throw Error('Missing chief '+part);
for(const node of gltf.nodes){if(node.extras?.web_route)await readFile(join(out,node.extras.web_route,'index.html'))}

import * as esbuild from 'esbuild';
import {buildArtwork} from './artwork.mjs';
import {buildSocialCards} from './social.mjs';
import {polishReaderPages} from './responsive-reader.mjs';
import {execFileSync} from 'node:child_process';
import {cp, mkdir, readdir, readFile, rm, writeFile} from 'node:fs/promises';
import {resolve,dirname,join,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
const here=dirname(fileURLToPath(import.meta.url));
const root=resolve(here,'..'), source=join(root,'github-pages'), out=resolve(process.argv[2]||'_site');
if(out===root||out===source||out.startsWith(source+sep))throw Error('Site output must be outside the source tree');
const assets=join(out,'assets');
const {publicBase}=JSON.parse(await readFile(join(here,'brand.json'),'utf8'));
await mkdir(assets,{recursive:true});
const config=JSON.parse(await readFile(join(here,'sections.json'),'utf8'));
if(config.socialXUrl!==null){
 const u=new URL(config.socialXUrl);
 if(u.protocol!=='https:'||u.hostname!=='x.com'||u.username||u.password||u.port||!/^\/[A-Za-z0-9_]{1,15}\/?$/.test(u.pathname)||u.search||u.hash)throw Error('Invalid configured X profile URL');
}
for(const file of ['personnel.css','gazette-desks.css','newsroom-preview.jpg','room-wide.webp','room-portrait.webp','room-phone.webp','newsroom-preview-phone.webp','newsroom-preview-portrait-r2.webp','newsroom-preview-portrait-r3.webp','newsroom-with-chief.glb','share.js','archive.js','home-shell.js','favicon.svg','source-watch.js'])await cp(join(source,'assets',file),join(assets,file));
const renderSocial = async (file) => {
 const html=await readFile(join(source,file),'utf8');
 if(!config.socialXUrl || !html.includes('__OFFICIAL_X_PROFILE__'))throw Error('Missing official X profile for '+file);
 await writeFile(join(out,file),html.replace('__OFFICIAL_X_PROFILE__',config.socialXUrl));
};
await renderSocial('index.html');
await cp(join(source,'assets/portraits'),join(assets,'portraits'),{recursive:true});
await cp(join(source,'assets/editorial'),join(assets,'editorial'),{recursive:true});
await cp(join(source,'assets/platform-brands'),join(assets,'platform-brands'),{recursive:true});
await buildArtwork(root,source,assets);
for(const key of Object.keys(config.sections)){
 const page=await readFile(join(source,key,'index.html'),'utf8');
 const directory=page.match(/<nav class="directory-menu"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
 const links=[...(directory??'').matchAll(/href="\.\.\/([^/]+)\/"/g)].map(m=>m[1]);
 if(JSON.stringify(links)!==JSON.stringify(Object.keys(config.sections)))throw Error('Non-canonical directory: '+key);
 await mkdir(join(out,key),{recursive:true});await writeFile(join(out,key,'index.html'),page);
}
const legacyGameRoutes=[
 'night-5f27c13b/community/gotchi',
 'gilded-84ec37a1/gotchi',
];
const oldMint='forge-208986f3c13c44f7fc574be9';
const clubSource=join(source,'community','after-hours');
const clubOut=join(out,'community','after-hours');
// Keep older club previews but do not deploy their obsolete wallet-based game.
for(const route of legacyGameRoutes)await rm(join(clubOut,route),{recursive:true,force:true});
await cp(clubSource,clubOut,{recursive:true,filter:file=>!legacyGameRoutes.some(route=>file===join(clubSource,route))});
for(const route of legacyGameRoutes){
 const path=join(clubOut,route);
 await mkdir(path,{recursive:true});
 for(const [file,target] of [['index.html','community/gotchi/'],['character-forge.html','community/gotchi/character-forge.html']]){
  const url=publicBase+target;
  await writeFile(join(path,file),'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url='+url+'"><link rel="canonical" href="'+url+'"><title>GOTCHI moved</title></head><body><a href="'+url+'">Open free GOTCHI</a></body></html>');
 }
}
await rm(join(out,oldMint),{recursive:true,force:true});
await rm(join(out,'community','gotchi'),{recursive:true,force:true});
await cp(join(source,'community','gotchi'),join(out,'community','gotchi'),{recursive:true});
for(const key of ['privacy','terms']){await mkdir(join(out,key),{recursive:true});await cp(join(source,key,'index.html'),join(out,key,'index.html'))}
await mkdir(join(out,'recruitment'),{recursive:true});
for(const file of ['pitch-template.txt','recruitment.css','first-shift.js','guest-edition.js','writer-desk.js','pov-desk.css','pov-desk.js'])await cp(join(source,'recruitment',file),join(out,'recruitment',file));
await renderSocial('recruitment/index.html');
execFileSync('python3',[join(root,'ct/publish.py'),'--ledger',join(root,'ct/approved.json'),'--output',out],{stdio:'inherit'});
execFileSync('python3',[join(root,'ct/source_watch.py'),'--page',join(out,'breaking-trenches','index.html')],{stdio:'inherit'});
// Use the publication engine's canonical staff cards, including approved dispatch links.
const deskHTML=await readFile(join(out,'breaking-trenches/index.html'),'utf8');
const profiles=[...deskHTML.matchAll(/<article class="cat-profile" id="author-(?:boss|byte|wick)">[\s\S]*?<\/article>/g)];
if(profiles.length!==3)throw Error('Missing official newsroom profile');
// Home dialogs share the staff copy, but retain their original newsroom photographs.
const staff = JSON.parse(await readFile(join(root,'ct/authors.json'),'utf8'));
const cards = profiles.map(([html]) => {
  const author = staff.find(row => html.includes('id="author-'+row.id+'"'));
  const voice = author.voice.split('. ')[0].replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  return html
    .replace(/assets\/editorial\/(boss|byte|wick)-portrait\.webp/g, 'assets/portraits/$1.webp')
    .replace('<article ', '<article hidden ')
    .replace('<blockquote>', '<p class="cat-voice">Voice · '+voice.replace(/\.$/,'')+'.</p><blockquote>')
    .replaceAll('../assets/', './assets/')
    .replaceAll('href="articles/', 'href="./breaking-trenches/articles/');
}).join('');
const home=join(out,'index.html');
await writeFile(home,(await readFile(home,'utf8')).replace('<!--PROFILE_CARDS-->',()=>cards));
for(const [old,target] of Object.entries(config.redirects)){
 await mkdir(join(out,old),{recursive:true});
 await writeFile(join(out,old,'index.html'),'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=../'+target+'/"><link rel="canonical" href="'+publicBase+target+'/"><title>Desk moved</title><p>This desk has moved. <a href="../'+target+'/">Continue to the newsroom desk</a>.</p></html>');
}
const approved=JSON.parse(await readFile(join(root,'ct/approved.json'),'utf8'));
await buildSocialCards(assets,approved);
const articleRoutes=approved.filter(a=>a.section==='breaking-trenches' && a.updates?.at(-1)?.status!=='RETRACTED').map(a=>'breaking-trenches/articles/'+a.slug);
await polishReaderPages(out,[...Object.keys(config.sections),'breaking-trenches/archive','recruitment','privacy','terms',...articleRoutes]);
const crawlable=['',...Object.keys(config.sections),'community/gotchi','recruitment','privacy','terms',...(articleRoutes.length?['breaking-trenches/archive']:[]),...articleRoutes];
await writeFile(join(out,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+crawlable.map(key=>'<url><loc>'+publicBase+(key?key+'/':'')+'</loc></url>').join('')+'</urlset>');
// These are direct-link utilities, embeds or QA snapshots, not search landing pages.
async function excludeFromIndex(dir){
 for(const entry of await readdir(dir,{withFileTypes:true})){
  const file=join(dir,entry.name);
  if(entry.isDirectory())await excludeFromIndex(file);
  if(!entry.isFile()||!entry.name.endsWith('.html'))continue;
  const html=await readFile(file,'utf8');
  if(/<meta\s+name="robots"[^>]+\bnoindex\b/i.test(html))continue;
  if(!/<head(?:\s[^>]*)?>/i.test(html))throw Error('Missing head in auxiliary page: '+file);
  await writeFile(file,html.replace(/<head(?:\s[^>]*)?>/i,'$&<meta name="robots" content="noindex">'));
 }
}
await excludeFromIndex(clubOut);
await cp(join(source,'404.html'),join(out,'404.html'));
await writeFile(join(out,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: '+publicBase+'sitemap.xml\n');
await cp(join(here,'node_modules/three/examples/jsm/libs/draco/gltf'),join(assets,'draco'),{recursive:true});
await esbuild.build({entryPoints:[join(here,'room.tsx')],outfile:join(assets,'newsroom.js'),bundle:true,minify:true,format:'esm',target:'es2020',jsx:'automatic',define:{NATIVE_DRACO:'true','process.env.NODE_ENV':'"production"'}});
const bytes=await readFile(join(assets,'newsroom-with-chief.glb'));
const gltf=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)).toString());
if(bytes.readUInt32LE(8)!==bytes.length || !gltf.cameras?.length || !gltf.extensionsUsed?.includes('KHR_draco_mesh_compression'))throw Error('Invalid compressed newsroom');
for(const part of ['Body','Glasses','Tail'])if(!gltf.nodes.some(n=>n.name==='CHIEF_EDITOR_'+part+'_WebMesh'))throw Error('Missing chief '+part);
for(const node of gltf.nodes){if(node.extras?.web_route){const raw=node.extras.web_route.replace(/\/$/,'');const target=config.sceneAliases[raw]??raw;if(!(target in config.sections))throw Error('Unknown scene route: '+raw);await readFile(join(out,target,'index.html'))}}

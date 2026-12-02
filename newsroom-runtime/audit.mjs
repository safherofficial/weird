import {readFile,readdir,stat} from 'node:fs/promises';
import {join} from 'node:path';
import {gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const root=process.argv[2]||'_site';
const budget={'newsroom-with-chief.glb':6500000,'newsroom-preview.jpg':250000,'newsroom.js':2400000,'gazette-desks.css':45000,'home-shell.js':5000,'archive.js':10000,'share.js':5000,'source-watch.js':5000};
const measurements={};
for(const [file,max] of Object.entries(budget)){
  const bytes=await readFile(join(root,'assets',file));
  assert.ok(bytes.length<=max,file+' exceeds budget '+max);
  measurements[file]={bytes:bytes.length,gzip_bytes:gzipSync(bytes).length,budget:max};
}
const canonical='https://safherofficial.github.io/weird/';
const sitemap=await readFile(join(root,'sitemap.xml'),'utf8');
const urls=Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g),m=>m[1]);
assert.equal(new Set(urls).size,urls.length,'duplicate sitemap URL');
for(const url of urls){
  assert.ok(url.startsWith(canonical),'foreign sitemap URL');
  const path=url.slice(canonical.length);
  const text=await readFile(join(root,path,'index.html'),'utf8');
  assert.equal((text.match(/<h1(?:\s|>)/gi)||[]).length,1,'h1 count '+path);
  assert.ok(text.includes('rel="canonical" href="'+url+'"'),'canonical '+path);
  assert.match(text,/<meta name="description" content="[^"]+"/,'missing description '+path);
  assert.match(text,/<meta name="viewport"/);
  if(path)assert.ok(!text.includes('newsroom.js'),'3D bundle loaded on editorial route '+path);
  for(const match of text.matchAll(/<(?:script|img|link)\b[^>]*?(?:src|href)="([^"]+)"[^>]*>/gi)){
    const value=match[1];if(!value.startsWith('.')||!value.includes('/assets/'))continue;
    const target=new URL(value,url);assert.ok(target.href.startsWith(canonical));
    assert.ok((await stat(join(root,target.pathname.slice(new URL(canonical).pathname.length)))).isFile(),'asset missing '+value);
  }
}
console.log('P8 asset budgets and SEO routes:',JSON.stringify({measurements,canonical_routes:urls.length},null,2));

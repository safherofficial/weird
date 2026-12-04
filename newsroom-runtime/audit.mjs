import {readFile,readdir,stat} from 'node:fs/promises';
import {join} from 'node:path';
import {gzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
const root=process.argv[2]||'_site';
const brand=JSON.parse(await readFile(new URL('./brand.json',import.meta.url),'utf8'));
const budget={'newsroom-with-chief.glb':6500000,'newsroom-preview.jpg':250000,'newsroom.js':2400000,'gazette-desks.css':45000,'home-shell.js':5000,'archive.js':10000,'share.js':5000,'source-watch.js':5000};
const measurements={};
for(const [file,max] of Object.entries(budget)){
  const bytes=await readFile(join(root,'assets',file));
  assert.ok(bytes.length<=max,file+' exceeds budget '+max);
  measurements[file]={bytes:bytes.length,gzip_bytes:gzipSync(bytes).length,budget:max};
}
const canonical=brand.publicBase;
const sitemap=await readFile(join(root,'sitemap.xml'),'utf8');
const urls=Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g),m=>m[1]);
assert.equal(new Set(urls).size,urls.length,'duplicate sitemap URL');
for(const url of urls){
  assert.ok(url.startsWith(canonical),'foreign sitemap URL');
  const path=url.slice(canonical.length);
  const text=await readFile(join(root,path,'index.html'),'utf8');
  assert.equal((text.match(/<h1(?:\s|>)/gi)||[]).length,1,'h1 count '+path);
  assert.doesNotMatch(text,/safherofficial\.github\.io(?:\/|%2f)weird/i,'legacy public address '+path);
  assert.match(text,/<meta property="og:url" content="https:\/\/hisswire\.xyz\//,'social preview domain '+path);
  for(const [_,encoded] of text.matchAll(/href="(https:\/\/twitter\.com\/intent\/tweet\?[^"]+)"/g)){
    const dest=new URL(encoded.replaceAll('&amp;','&')).searchParams.get('url');
    assert.ok(dest?.startsWith(canonical),'old share destination '+path);
  }
  for(const [_,copy] of text.matchAll(/data-copy="([^"]+)"/g)){
    assert.ok(copy.includes(canonical),'old clipboard URL '+path);
  }
  assert.ok(text.includes('rel="canonical" href="'+url+'"'),'canonical '+path);
  assert.match(text,/<meta name="description" content="[^"]+"/,'missing description '+path);
  assert.match(text,/<meta name="viewport"/);
  assert.ok(text.match(/<title>(.*?)<\/title>/)?.[1].includes(brand.name),'unbranded title '+path);
  for(const [key,attr] of [['og:site_name','property'],['application-name','name']]){
    assert.ok(text.includes('<meta '+attr+'="'+key+'" content="'+brand.name+'">'),'brand metadata '+path);
  }
  if(text.includes('class="brand"')){
    const positioning=path ? '<br>'+brand.positioning : '';
    assert.ok(text.includes('<strong>'+brand.name+'</strong><small>'+brand.subtitle+positioning+'</small>'),'masthead identity '+path);
  }
  if(!path)assert.ok(!text.includes(brand.positioning),'positioning is reserved for internal sections');
  const imageURL=text.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
  assert.ok(imageURL?.startsWith(canonical+'assets/social/'),'social image URL '+path);
  assert.ok((await stat(join(root,imageURL.slice(canonical.length)))).isFile(),'missing social card '+path);
  if(path)assert.ok(!text.includes('newsroom.js'),'3D bundle loaded on editorial route '+path);
  for(const match of text.matchAll(/<(?:script|img|link)\b[^>]*?(?:src|href)="([^"]+)"[^>]*>/gi)){
    const value=match[1];if(!value.startsWith('.')||!value.includes('/assets/'))continue;
    const target=new URL(value,url);assert.ok(target.href.startsWith(canonical));
    assert.ok((await stat(join(root,target.pathname.slice(new URL(canonical).pathname.length)))).isFile(),'asset missing '+value);
  }
}
console.log('P8 asset budgets and SEO routes:',JSON.stringify({measurements,canonical_routes:urls.length},null,2));

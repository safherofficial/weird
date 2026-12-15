import { chromium } from 'playwright';
import { mkdir, readFile, rm, lstat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const brand = JSON.parse(await readFile(new URL('./brand.json', import.meta.url), 'utf8'));
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const slugOk=s=>typeof s==='string'&&/^[a-z0-9][a-z0-9-]{2,99}$/.test(s);
const deskCards = [
  {file:'newsroom', headline:brand.philosophy, topic:brand.name+' Newsroom', desk:'Newsroom', byline:'Breaking Trenches · Rug Report · Community · Manifest'},
  {cover:'byte', file:'desk', headline:'Breaking Trenches.', topic:'Solana / Memecoins', desk:'Breaking Trenches', byline:'Byte · Protocol Correspondent'},
  {cover:'dossier', file:'rug-report', headline:'Rug Report.', topic:'Incident register', desk:'Rug Report', byline:brand.name+' Editorial · Investigations'},
  {club:true, file:'community-club', headline:'H. Club.', topic:'HISSWIRE After Hours', desk:'Community', byline:'The trenches, after the velvet rope.'},
  {cover:'boss', file:'manifest', headline:'The '+brand.name+' Manifesto.', topic:'Editorial policy', desk:'Manifest', byline:'Boss · Editor in Chief'},
];
const template=(a,image,hasArt,review=false)=>`<!doctype html><html lang="en"><meta charset="utf-8"><style>
*{box-sizing:border-box}html,body{margin:0;width:1200px;height:630px;overflow:hidden}body{background:radial-gradient(ellipse at 86% 30%,#253b27 0,transparent 58%),#0a110e;color:#eef3e7;padding:34px 46px;display:grid;grid-template-rows:64px minmax(0,1fr) 46px;gap:15px;font-family:Arial,sans-serif}
header,footer{display:flex;align-items:center;justify-content:space-between;gap:20px;font:700 15px monospace;letter-spacing:1.6px;color:#b6ff65}header{border-bottom:1px solid #67805b;padding-bottom:14px}footer{border-top:1px solid #67805b;padding-top:12px;color:#c5d0be;font-size:13px}.brand{display:flex;align-items:center;gap:14px}.brand b{font:900 23px/1 Arial,sans-serif}.brand small{font-size:10px}.brand{line-height:1.05}.logo{font:900 38px Arial;color:#b6ff65;letter-spacing:-5px;padding:3px 13px 3px 8px;border:1px solid #b6ff65}
main{min-height:0;display:grid;grid-template-columns: minmax(0,1.36fr) minmax(0,1fr);gap:30px;align-items:center}.copy{min-width:0}.tag{font:700 14px monospace;letter-spacing:2px;color:#b6ff65;text-transform:uppercase;margin-bottom:15px}h1{font:900 65px/1.03 Arial,sans-serif;letter-spacing:-2px;max-height:300px;overflow:hidden;overflow-wrap:anywhere;margin:0;color:#f5f7ed}.byline{font:700 15px monospace;margin-top:18px;color:#a6c0a3;line-height:1.4}.art{margin:0;min-width:0}.art img{width:100%;height:auto;max-height:275px;object-fit:contain;display:block;border:1px solid #779b71}.art figcaption{font:12px monospace;color:#a6c0a3;margin:10px 0;text-transform:uppercase}.accent{color:#b6ff65}
.club main{grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr)}.club .art img{height:310px;max-height:none;object-fit:cover;object-position:center}
</style><body${a.club?' class="club"':''}><header><div class="brand"><span class="logo" aria-hidden="true">H.</span><span><b>${brand.name}</b><br>${brand.subtitle}${a.file==='newsroom'?'':'<br><small>'+brand.positioning+'</small>'}</span></div><span>${review?'DRAFT / EDITORIAL REVIEW':escape(a.desk?.toUpperCase() ?? 'BREAKING TRENCHES / DESK 01')}</span></header><main><div class="copy"><div class="tag">${escape(a.topic)}</div><h1>${escape(a.headline)}</h1><p class="byline">${escape(a.byline)}${a.published_at?' · '+escape(a.published_at.slice(0,10)):''}</p></div><figure class="art"><img src="${image}" alt=""><figcaption>${a.club?'H. CLUB / AFTER HOURS':hasArt?'EDITORIAL ILLUSTRATION / SATIRE':a.cover?brand.name+' / EDITORIAL STUDIO':'NEWSROOM / FILE IMAGE'}</figcaption></figure></main><footer><span>FACTS FIRST. FERAL SECOND.</span><span>${brand.name} <span class="accent">/</span> ${review?'NOT APPROVED · DO NOT POST':'THE TRENCHES GAZETTE.'}</span></footer></body></html>`;

async function renderCards(assets,rows,dest,existingBrowser=null,review=false){
  try{if((await lstat(dest)).isSymbolicLink())throw Error('Social output cannot be symlink')}catch(e){if(e.code!=='ENOENT')throw e}
  await rm(dest,{recursive:true,force:true});await mkdir(dest,{recursive:true});
  const browser=existingBrowser??await chromium.launch({channel:'chrome',headless:true,args:['--disable-gpu']});
  let page;
  try{
    page=await browser.newPage({viewport:{width:1200,height:630},deviceScaleFactor:1});
    await page.route('**/*',r=>r.abort());

    for(const a of rows){
      const desk = deskCards.includes(a);
      if(!desk&&!slugOk(a.slug))throw Error('Unsafe social card slug');
      const art=typeof a.artwork_id==='string'&&slugOk(a.artwork_id);
      const file=desk&&a.club?join(assets,'..','community','after-hours','club-desktop.webp'):desk&&a.cover?join(assets,'editorial',a.cover+'-desk.webp'):art?join(assets,'artwork',a.artwork_id+'.png'):join(assets,'newsroom-preview.jpg');
      const image='data:image/'+(desk&&(a.cover||a.club)?'webp':art?'png':'jpeg')+';base64,'+(await readFile(file)).toString('base64');
      await page.setContent(template(a,image,art,review),{waitUntil:'load'});
      await page.locator('.art img').evaluate(img=>img.decode());
      const fits=await page.locator('h1').evaluate(h=>{
        for(let size=65;size>=24;size--){h.style.fontSize=size+'px';if(h.scrollHeight<=h.clientHeight+1&&h.scrollWidth<=h.clientWidth+1)return true}
        return false
      });
      if(!fits)throw Error('Headline does not fit social card: '+a.slug);
      const name=desk?a.file+'.png':(review?'review-':'story-')+a.slug+'.png';
      const png=await page.screenshot({path:join(dest,name),type:'png'});
      if(a.club)await writeFile(join(dest,'community.png'),png);
      if(png.readUInt32BE(16)!==1200||png.readUInt32BE(20)!==630||png.length>1500000)throw Error('Invalid social card: '+name);
      console.log('Social card '+name+' / 1200x630 / '+png.length+' bytes');
    }
  }finally{if(page)await page.close();if(!existingBrowser)await browser.close()}
}

export async function buildSocialCards(assets,approved,existingBrowser=null){
  return renderCards(assets,[...deskCards,...approved.filter(a=>a.section==='breaking-trenches' && a.updates?.at(-1)?.status!=='RETRACTED')],join(assets,'social'),existingBrowser,false);
}
export async function buildReviewCards(assets,drafts,dest,existingBrowser=null){
  if(drafts.some(d=>d.status!=='DRAFT'||!slugOk(d.event_id)||!['boss','wick','byte','cope'].includes(d.author_id)||!slugOk(d.artwork_id)))throw Error('Invalid review draft');
  const rows=drafts.map(d=>({slug:d.event_id,topic:d.topic,headline:d.headline,byline:d.author_id[0].toUpperCase()+d.author_id.slice(1)+' · draft dated '+d.as_of,artwork_id:d.artwork_id}));
  return renderCards(assets,rows,dest,existingBrowser,true);
}

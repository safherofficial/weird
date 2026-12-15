import { mkdtemp, cp, rm, mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync, spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import {buildSocialCards} from './social.mjs';
import {readFile} from 'node:fs/promises';

// Browser fixtures are created in a temporary directory, never in _site.
export async function testEditorialPages(browser) {
  const temp=await mkdtemp(join(tmpdir(),'hisswire-wire-smoke-'));
  let server,page;
  try {
    for(const dir of ['breaking-trenches','rug-report','community','assets']){
      await mkdir(join(temp,dir),{recursive:true});
      if(dir!=='assets')await cp(join('_site',dir,'index.html'),join(temp,dir,'index.html'));
    }
    await cp('_site/assets/gazette-desks.css',join(temp,'assets','gazette-desks.css'));
    await cp('_site/assets/portraits',join(temp,'assets','portraits'),{recursive:true});
    await cp('_site/assets/editorial',join(temp,'assets','editorial'),{recursive:true});
    await cp('_site/assets/artwork',join(temp,'assets','artwork'),{recursive:true});
    await cp('_site/assets/share.js',join(temp,'assets','share.js'));
    await cp('_site/assets/archive.js',join(temp,'assets','archive.js'));
    await cp('_site/assets/newsroom-preview.jpg',join(temp,'assets','newsroom-preview.jpg'));
    await mkdir(join(temp,'community','after-hours'),{recursive:true});
    await cp('_site/community/after-hours/club-desktop.webp',join(temp,'community','after-hours','club-desktop.webp'));
    execFileSync('python3',['-c',`import json, sys
from pathlib import Path
from ct.test_publish import PublicationGateTests
from ct.publish import publish
root=Path(sys.argv[1])
t=PublicationGateTests()
t.setUp()
a=t.wire_fixture()
b=t.wire_fixture("second-dispatch","two")
b["published_at"]="2026-11-26T10:00:00Z"
ledger=root/"fixture.json"
ledger.write_text(json.dumps([a,b]))
publish(ledger,root)
`,temp],{stdio:'inherit'});
    const approved=JSON.parse(await readFile(join(temp,'fixture.json'),'utf8'));
    await buildSocialCards(join(temp,'assets'),approved,browser);
    await rm(join(temp,'fixture.json'));
    server=spawn('python3',['-m','http.server','4174','--bind','127.0.0.1','--directory',temp],{stdio:'ignore'});
    page=await browser.newPage({viewport:{width:1280,height:800}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    const base='http://127.0.0.1:4174/';
    for(let i=0;i<30;i++){
      try{await page.goto(base+'breaking-trenches/');break}catch(e){if(i===29)throw e;await new Promise(r=>setTimeout(r,100))}
    }
    for(const width of [320,390,768,1280,1920]){
      await page.setViewportSize({width,height:844});
      await page.goto(base+'breaking-trenches/');
      assert.equal(await page.locator('.wire-card-lead').count(),1);
      assert.equal(await page.locator('.cat-profile').count(),4);
      assert.equal(await page.locator('#author-byte .cat-stories li').count(),2);
      assert.equal(await page.locator('.wire-secondary .wire-card').count(),1);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'front page overflow '+width);
      await page.locator('.wire-card-lead .wire-read').click();
      await page.waitForURL('**/breaking-trenches/articles/second-dispatch/');
      assert.equal(await page.locator('h1').count(),1);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'article overflow '+width);
      assert.equal(await page.locator('.wire-receipts li').count(),2);
      const illustration=page.locator('.wire-illustration img');
      await illustration.scrollIntoViewIfNeeded();
      await illustration.evaluate(img=>img.decode());
      assert.equal(await illustration.evaluate(img=>img.naturalWidth),1200);
      assert.match(await page.locator('meta[property="og:image"]').getAttribute('content'),/assets\/social\/story-second-dispatch\.png$/);
      const share=new URL(await page.locator('.wire-article-byline a.control').getAttribute('href'));
      assert.equal(share.searchParams.get('url'),'https://hisswire.xyz/breaking-trenches/articles/second-dispatch/');
      const footerShare=new URL(await page.locator('#share-tools .share-primary').getAttribute('href'));
      assert.equal(footerShare.searchParams.get('url'),share.searchParams.get('url'));
      assert.equal(await page.locator('#share-tools button[data-copy]').getAttribute('data-copy'),share.searchParams.get('url'));
      const card=await page.request.get(base+'assets/social/story-second-dispatch.png');
      assert.equal(card.status(),200);
      const bytes=await card.body();assert.equal(bytes.readUInt32BE(16),1200);assert.equal(bytes.readUInt32BE(20),630);
      const quote=new URL(await page.locator('#chief-verdict a.control').getAttribute('href'));
      assert.equal(quote.searchParams.get('url'),share.searchParams.get('url')+'#chief-verdict');
      assert.match(quote.searchParams.get('text'),/Boss, HISSWIRE/);
      if(width===390){
        await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{throw Error('denied')}},configurable:true}));
        await page.locator('#share-tools button[data-copy]').click();
        assert.equal(await page.locator('#share-tools textarea').inputValue(),share.searchParams.get('url'));
      }
      await page.locator('.wire-citations a').first().click();
      assert.equal(new URL(page.url()).hash,'#source-1');
      await page.locator('.wire-related a').first().click();
      await page.waitForURL('**/articles/test-dispatch/');
      assert.equal(await page.locator('.wire-verdict').count(),1);
      assert.equal(await page.locator('.cat-author-bio').count(),1);
      await page.locator('.cat-author-bio a').click();
      await page.waitForURL('**/breaking-trenches/#author-byte');
      assert.equal(await page.locator('#author-byte:target').count(),1);
      await page.locator('.wire-card-lead .wire-read').click();
      await page.locator('.wire-breadcrumb a').last().click();
      await page.waitForURL('**/breaking-trenches/');
    }
    // Archive filtering, shareable URLs, reset and no-JS fallback.
    for(const width of [320,390,768,1280,1920]){
      await page.setViewportSize({width,height:844});
      await page.goto(base+'breaking-trenches/archive/');
      assert.equal(await page.locator('meta[name=robots][content=noindex]').count(),0);
      assert.equal(await page.locator('.archive-item:visible').count(),2);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'archive overflow '+width);
      await page.locator('[name=q]').fill('fixture one');
      assert.equal(await page.locator('.archive-item:visible').count(),1);
      assert.equal(new URL(page.url()).searchParams.get('q'),'fixture one');
      await page.reload();
      assert.equal(await page.locator('.archive-item:visible').count(),1);
      await page.locator('[name=author]').selectOption('wick');
      assert.equal(await page.locator('.archive-item:visible').count(),0);
      assert.equal(await page.locator('#archive-no-results').isVisible(),true);
      await page.locator('#archive-clear').click();
      await page.waitForFunction(()=>document.querySelectorAll('.archive-item:not([hidden])').length===2);
      await page.locator('[name=sort]').selectOption('oldest');
      assert.match(await page.locator('.archive-item:visible').first().textContent(),/fixture one/);
      await page.locator('[name=topic]').selectOption('Launchpads');
      await page.locator('[name=month]').selectOption('2026-11');
      assert.equal(await page.locator('.archive-item:visible').count(),2);
      await page.locator('.archive-item:visible h2 a').first().click();
      await page.waitForURL('**/articles/test-dispatch/');
    }
    const noJS=await browser.newContext({javaScriptEnabled:false});
    try{
      const p=await noJS.newPage();await p.goto(base+'breaking-trenches/archive/');
      assert.equal(await p.locator('.archive-item:visible').count(),2);
      assert.equal(await p.locator('#archive-filters').isVisible(),false);
    }finally{await noJS.close()}
    // Exercise both public protocols without contacting HISSWIRE or the X composer.
    const sharePath='/breaking-trenches/articles/second-dispatch/';
    const articleHTML=await readFile(join(temp,sharePath.slice(1),'index.html'),'utf8');
    const shareScript=await readFile(join(temp,'assets','share.js'),'utf8');
    await page.route(/https?:\/\/hisswire\.xyz\//, async(route)=>{
      const path=new URL(route.request().url()).pathname;
      if(path===sharePath)return route.fulfill({contentType:'text/html',body:articleHTML});
      if(path==='/assets/share.js')return route.fulfill({contentType:'text/javascript',body:shareScript});
      return route.fulfill({status:404});
    });
    for(const protocol of ['http','https']){
      await page.goto(protocol+'://hisswire.xyz'+sharePath);
      // A Chromium runner may upgrade HTTP navigations before fulfilling our fixture.
      const expected=new URL(page.url()).origin+sharePath;
      await page.locator('#share-tools button[data-copy]').waitFor();
      const links=await page.locator('.wire-article-byline a.control, #share-tools .share-primary').evaluateAll(nodes=>nodes.map(a=>new URL(a.href).searchParams.get('url')));
      assert.deepEqual(links,[expected,expected]);
      const quote=new URL(await page.locator('#chief-verdict a.control').getAttribute('href'));
      assert.equal(quote.searchParams.get('url'),expected+'#chief-verdict');
      await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{throw Error('denied')}},configurable:true}));
      await page.locator('#share-tools button[data-copy]').click();
      assert.equal(await page.locator('#share-tools textarea').inputValue(),expected);
    }
    assert.deepEqual(errors,[]);
    console.log('Verified lead cards, article routes, receipts, X sharing, related stories, navigation and five mobile/desktop widths in isolated fixtures.');
  }finally{if(page)await page.close();if(server)server.kill();await rm(temp,{recursive:true,force:true})}
}

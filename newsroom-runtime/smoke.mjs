import {readFile} from "node:fs/promises";
const framing=JSON.parse(await readFile(new URL('./home-camera.json',import.meta.url),'utf8'));
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { spawn } from 'node:child_process';
import {observeEncounter,sampleEncounter,checkEncounter,checkRestored,interruptedEncounter} from './encounter-smoke.mjs';
import { testEditorialPages } from './editorial-smoke.mjs';
import { testPocketControls } from './gotchi-smoke.mjs';
import { testResilience } from './resilience-smoke.mjs';
const server=spawn('python3',['-m','http.server','4173','--directory','_site'],{stdio:'ignore'});
const browser=await chromium.launch({channel:'chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1280,height:720}});
page.setDefaultTimeout(20000);
const officialX='https://x.com/hisswire';
const pumpURL='https://pump.fun/coin/HT4MKQ5XCX581oFySycoGa61oPMy4TQX8y3tBunjpump';
await page.context().route(pumpURL,route=>route.fulfill({contentType:'text/html',body:'<title>HISSWIRE Pump.fun link fixture</title>'}));
await page.context().route(officialX,route=>route.fulfill({contentType:'text/html',body:'<title>Official X link fixture</title>'}));
async function assertPumpPopup(activate) {
  const parentURL=page.url();
  const [popup]=await Promise.all([page.waitForEvent('popup'),activate()]);
  await popup.waitForURL(pumpURL);
  assert.equal(await popup.evaluate(()=>window.opener),null);
  assert.equal(page.url(),parentURL);
  await popup.close();
}
async function assertOfficialXPopup(activate) {
  const parentURL=page.url();
  const [popup]=await Promise.all([page.waitForEvent('popup'),activate()]);
  await popup.waitForURL(officialX);
  assert.equal(await popup.evaluate(()=>window.opener),null);
  assert.equal(page.url(),parentURL);
  await popup.close();
}

const errors=[];page.on('pageerror',err=>errors.push(err.message));
try {
  await observeEncounter(page);
  for(let attempt=0;;attempt++){
    try {await page.goto('http://127.0.0.1:4173/'); break;}
    catch(error){
      if(attempt>=25 || !String(error).includes('ERR_CONNECTION_REFUSED'))throw error;
      await new Promise(resolve=>setTimeout(resolve,100));
    }
  }
  await page.waitForFunction(()=>document.querySelector('#loader').hidden,{},{timeout:90000});
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const canvas=await page.locator('canvas').boundingBox();
  assert.equal(canvas.width,1280);assert.equal(canvas.height,720);
  const camera=new THREE.PerspectiveCamera(framing.fov,1280/720,.05,100);
  camera.position.fromArray(framing.position);camera.lookAt(...framing.target);camera.updateMatrixWorld(true);
  const sign=new THREE.Vector3(4.90,5.63,-4.24).project(camera);
  await assertOfficialXPopup(()=>page.mouse.click((sign.x+1)*640,(1-sign.y)*360));
  const pumpSign=new THREE.Vector3(9.14,5.11,-.24).project(camera);
  const px=(pumpSign.x+1)*640,py=(1-pumpSign.y)*360;
  await page.mouse.move(px,py);
  await page.waitForFunction(()=>document.querySelector('#tooltip-label')?.textContent==='HISSWIRE on Pump.fun'&&!document.querySelector('#tooltip').hidden);
  await assertPumpPopup(()=>page.mouse.click(px,py));
  assert.equal(page.url(),'http://127.0.0.1:4173/');
  const dialog=page.locator('#profile-card');
  for(const [id,x,y] of [['boss',638,340],['wick',314,372],['byte',872,355]]){
    const initial=await sampleEncounter(page,id);
    await page.mouse.click(x,y);
    await dialog.locator('#author-'+id+':visible').waitFor();
    await checkEncounter(page,id,initial);
    assert.equal(new URL(page.url()).pathname,'/');
    await page.keyboard.press('Escape');
    await dialog.waitFor({state:'hidden'});
    await checkRestored(page,id,initial);
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  }
  await interruptedEncounter(page);
  const opening=await sampleEncounter(page,'boss');
  assert.ok(opening.position.every((v,i)=>Math.abs(v-framing.position[i])<1e-6),'Opening and CENTER share the calibrated angle');
  await page.locator('#left').click();
  await page.locator('#reset').click();
  await checkRestored(page,'boss',opening);

  await page.mouse.click(565,540);
  await page.mouse.move(325,340);
  await page.mouse.down();await page.mouse.move(425,340,{steps:6});await page.mouse.up();
  assert.equal(await dialog.isVisible(),false);
  await page.locator('#reset').click();
  // Reload the entry point rather than reviving a stale WebGL history entry.
  // Reduced motion still exercises identical hit targets and dispatches.
  await page.emulateMedia({reducedMotion:'reduce'});
  for(const [route,x,y,label] of [
    ['breaking-trenches',583,200,'BREAKING TRENCHES'],['rug-report',101,604,'RUG REPORT'],
    ['community',1046,384,'COMMUNITY'],['manifest',775,275,'MANIFESTO'],
  ]){
    if(new URL(page.url()).pathname!=='/')await page.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});
    await page.locator('#cat-picker:visible').waitFor({timeout:90000});
    await page.mouse.move(x,y);
    await page.waitForFunction(label=>{const t=document.querySelector('#tooltip');return !t.hidden && t.querySelector("#tooltip-label")?.textContent===label},label);
    await Promise.all([page.waitForURL('**/'+route+'/',{waitUntil:'commit',timeout:45000}),page.mouse.click(x,y)]);
    assert.equal(new URL(page.url()).pathname,'/'+route+'/');
  }
  // The desktop assertions above already covered the full WebGL scene.
  // Unload it before opening the phone scene: CI uses software WebGL and
  // two simultaneous full scenes can starve the 320px readiness check.
  await page.goto('about:blank');
  const touch=await browser.newPage({viewport:{width:320,height:740},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  try{
    await observeEncounter(touch);
    await touch.goto('http://127.0.0.1:4173/');
    await touch.locator('[data-cat="byte"]').tap({timeout:90000});
    await touch.locator('#profile-card #author-byte:visible').waitFor();
    const shot=await sampleEncounter(touch,'byte');
    assert.ok(shot.dot>.999 && shot.clear,'Reduced-motion touch framing');
    await touch.getByRole('button',{name:'Close profile'}).tap();
    await touch.locator('#profile-card').waitFor({state:'hidden'});
  }finally{await touch.close()}
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto('http://127.0.0.1:4173/');
  await page.locator('#cat-picker:visible').waitFor({timeout:90000});
  await page.locator('[data-cat="boss"]').focus();await page.keyboard.press('Enter');
  await dialog.locator('#author-boss:visible').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('#directory-toggle').click();
  const links=await page.locator('#routes a').evaluateAll(nodes=>nodes.map(n=>n.href));
  assert.equal(links.length,4);
  await page.locator('#social-x').focus();
  await assertOfficialXPopup(()=>page.keyboard.press('Enter'));
  const pumpLink=page.locator('#pump-fun');
  assert.equal(await pumpLink.getAttribute('href'),pumpURL);
  await pumpLink.focus();
  await assertPumpPopup(()=>page.keyboard.press('Enter'));
  assert.match(await page.locator('#social-status').textContent(),/opens in a new tab/i);
  assert.deepEqual(links.map(url=>new URL(url).pathname),['/breaking-trenches/','/rug-report/','/community/','/manifest/']);
  for(const url of links)assert.equal((await page.request.get(url)).status(),200);
  const origin='http://127.0.0.1:4173/';
  await page.goto(origin+'recruitment/');
  assert.match(await page.locator('.apply-steps').innerText(),/Follow @hisswire[\s\S]*Publish a public post that tags @hisswire/);
  await assertOfficialXPopup(()=>page.getByRole('link',{name:/Open @hisswire on X/}).click());
  const pitch=await page.request.get(origin+'recruitment/pitch-template.txt');
  assert.equal(pitch.status(),200);
  assert.match(await pitch.text(),/publishing a public post with @hisswire/);
  const application=new URL(await page.locator('#apply-post').getAttribute('href'));
  assert.equal(application.pathname,'/intent/tweet');
  assert.match(application.searchParams.get('text'),/@hisswire/);
  await page.getByRole('link',{name:'Start your first shift ↓'}).click();
  assert.equal(new URL(page.url()).hash,'#first-shift');
  await page.locator('.case-file summary').click();
  assert.equal(await page.locator('.receipt:visible').count(),3);
  await page.getByRole('button',{name:/Patch live/}).click();
  assert.match(await page.getByRole('status').filter({hasText:'BOSS'}).innerText(),/HOLD THE PRESS/);
  const supported=page.getByRole('button',{name:/Patch staged/});
  await supported.focus();
  await page.keyboard.press('Enter');
  assert.equal(await supported.getAttribute('aria-pressed'),'true');
  assert.match(await page.getByRole('status').filter({hasText:'BOSS'}).innerText(),/PRINT IT/);
  assert.equal(await page.locator('textarea:visible').count(),0);
  assert.equal(await page.locator('#writer-dialog form.edition-form').count(),1);
  await page.getByRole('link',{name:'Take the newsroom desk',exact:true}).click();
  assert.equal(new URL(page.url()).hash,'#guest-edition');
  await page.locator('#writer-dialog').waitFor({state:'visible'});
  assert.equal(await page.locator('#writer-dialog .pov-paw:visible').count(),2);
  assert.ok(await page.locator('#writer-dialog .pov-key:visible').count()>30);
  await page.getByLabel('Your article',{exact:true}).focus();
  await page.keyboard.press('a');
  assert.equal(await page.getByLabel('Your article',{exact:true}).inputValue(),'a');

  await page.getByLabel('Headline',{exact:true}).fill('The press test');
  await page.getByLabel('Byline',{exact:true}).fill('A reader');
  await page.getByLabel('Your article',{exact:true}).fill('First paragraph.\n\nSecond paragraph.');
  assert.equal(await page.locator('#writer-count').innerText(),'4 words');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#writer-dialog').isVisible(),false);
  assert.equal(await page.locator('textarea:visible').count(),0);
  await page.getByRole('button',{name:'Enter POV'}).click();
  assert.match(await page.getByLabel('Your article',{exact:true}).inputValue(),/Second paragraph/);
  await page.getByRole('button',{name:'Print proof'}).click();
  await page.getByRole('link',{name:'Download PNG'}).waitFor();
  assert.match(await page.getByRole('link',{name:'Download full article'}).getAttribute('href'),/^blob:/);
  const xDraft=new URL(await page.getByRole('link',{name:/Apply with this card on X/}).getAttribute('href'));
  assert.equal(xDraft.pathname,'/intent/tweet');
  assert.match(xDraft.searchParams.get('text'),/applying for Desk 04 at @hisswire/);
  assert.equal(xDraft.searchParams.get('url'),'https://hisswire.xyz/recruitment/');



  for(const width of [320,390,768,1024,1440,1920]){
    await page.setViewportSize({width,height:844});
    for(const route of ['breaking-trenches','rug-report','community','manifest']){
      await page.goto(origin+route+'/');
      assert.equal(await page.locator('h1').count(),1);
      assert.equal(await page.locator('.directory-menu a').count(),4);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),route+' overflow at '+width);
      assert.equal(await page.locator('canvas').count(),0);
      assert.equal(await page.locator('link[rel=canonical]').count(),1);
      await page.locator('.directory summary').focus();
      await page.keyboard.press('Enter');
      assert.equal(await page.locator('.directory').getAttribute('open'),'');
    }
  }
  await page.goto(origin+'breaking-trenches/');
  assert.equal(await page.locator('.wire-masthead h1').count(),1);
  const watchCount=await page.locator('.watch-card').count();
  assert.ok(watchCount>0);
  assert.equal(await page.locator('.watch-card [data-watch-state]').count(),watchCount);
  assert.match(await page.locator('.watch-summary').textContent(),/NO LIVE ENGAGEMENT DATA/);
  assert.equal(await page.locator('.watch-card .watch-sources summary').count(),watchCount);
  await page.locator('.watch-card .watch-sources summary').first().click();
  assert.equal(await page.locator('.watch-card .watch-sources[open]').count(),1);
  await page.locator('.watch-card .watch-sources summary').first().click();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.equal(await page.locator('.cat-profile').count(),4);
  assert.equal(await page.locator('.cat-profile .cat-avatar').count(),4);
  assert.equal(await page.locator('#author-boss').count(),1);
  for (const id of ['boss','wick','byte']) {
    assert.equal(await page.locator('#author-'+id+' img').getAttribute('src'), '../assets/editorial/'+id+'-portrait.webp');
  }
  assert.equal(await page.locator('#author-cope img').count(),0);
  assert.equal(await page.locator('#author-cope .cat-seat').textContent(),'?');
  assert.equal(await page.locator('#author-cope a').getAttribute('href'),'../recruitment/');
  for(const id of ['boss','wick','byte'])assert.equal(await page.locator('#author-'+id+' .cat-beat').count(),1);
  const homeSource = await (await page.request.get(origin)).text();
  assert.ok(!homeSource.includes('assets/editorial/'), 'Editorial renders leaked into the homepage');
  for (const id of ['boss','wick','byte']) assert.ok(homeSource.includes('./assets/portraits/'+id+'.webp'));
  assert.equal(await page.locator('#market-confidence, #early-entry').count(),0);
  assert.ok(await page.locator('.wire-leads a[href^="https://x.com/"]').count()>=1);
  assert.equal((await page.request.get(origin+'ct/source-watch.json')).status(),404);
  assert.equal((await page.request.get(origin+'.ct-cache/narratives.json')).status(),404);
  // Advance the browser clock, not the public snapshot date.
  const dated=await browser.newPage({viewport:{width:320,height:844}});
  try{await dated.addInitScript(()=>{const RealDate=Date;window.Date=class extends RealDate{constructor(...a){super(...(a.length?a:['2099-01-01T00:00:00Z']))}}});await dated.goto(origin+'breaking-trenches/');assert.equal(await dated.locator('.watch-card [data-watch-refresh]:visible').count(),watchCount);assert.ok(await dated.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));}finally{await dated.close()}
  assert.equal((await page.request.get(origin+'ct/review/breaking-trenches-2026-12-02.md')).status(),404);
  for(const route of ['privacy','terms','sitemap.xml','robots.txt'])assert.equal((await page.request.get(origin+route)).status(),200);
  for(const id of ['block0-toll','orderbook-circus','etf-green-arrow','plato-three-doors','wet-calendar-desk']){
    const png=await page.request.get(origin+'assets/artwork/'+id+'.png');
    assert.equal(png.status(),200);
    const bytes=await png.body();
    assert.equal(bytes.readUInt32BE(16),1200);assert.equal(bytes.readUInt32BE(20),630);
    assert.equal((await page.request.get(origin+'assets/artwork/'+id+'.svg')).status(),200);
  }
  await page.goto(origin+'breaking-trenches/');
  assert.equal((await page.request.get(origin+'assets/social/review-sol-etf-split-2026-12-01.png')).status(),404);
  const deskCard=await page.request.get(origin+'assets/social/desk.png');
  assert.equal(deskCard.status(),200);
  const deskBytes=await deskCard.body();assert.equal(deskBytes.readUInt32BE(16),1200);assert.equal(deskBytes.readUInt32BE(20),630);
  assert.equal(await page.locator('.desk-share a.share-primary').count(),1);
  assert.equal(await page.locator('.desk-share button[data-copy]').isVisible(),true);
  await page.goto(origin+'breaking-trenches/archive/');
  assert.equal(await page.locator('h1').count(),1);
  const wireRecords = JSON.parse(await readFile('ct/approved.json','utf8')).filter(a => a.section === 'breaking-trenches');
  const released = wireRecords.filter(a => a.updates?.at(-1)?.status !== 'RETRACTED');
  for (const article of wireRecords.filter(a => !released.includes(a))) {
    const notice = await page.request.get(origin + 'breaking-trenches/articles/' + article.slug + '/');
    assert.equal(notice.status(), 200);
    assert.match(await notice.text(), /Article withdrawn/);
    assert.equal(await page.locator('.archive-item a[href*="/' + article.slug + '/"]').count(), 0);
  }
  assert.equal(await page.locator('.archive-empty:visible').count(), released.length ? 0 : 1);
  assert.match(await page.locator('#archive-count').textContent(), new RegExp(released.length + ' published'));
  for (const article of released) {
    const route = 'breaking-trenches/articles/' + article.slug + '/';
    assert.equal((await page.request.get(origin + route)).status(), 200);
    assert.equal((await page.request.get(origin + 'assets/social/story-' + article.slug + '.png')).status(), 200);
  }
  const archiveSitemap=await (await page.request.get(origin+'sitemap.xml')).text();
  assert.equal(archiveSitemap.includes('breaking-trenches/archive/'),Boolean(released.length));
  assert.equal(await page.locator('meta[name=robots][content=noindex]').count(),released.length?0:1);
  // A failed 3D module must not block the ordinary links.
  const failed=await browser.newPage({viewport:{width:390,height:844}});
  try{
    await failed.route(/\/assets\/newsroom\.js(?:\?|$)/,r=>r.abort());
    await failed.goto(origin);
    await failed.locator('#directory-toggle').click();
    // Error handling may have opened the panel already, so reopen if needed.
    if(!await failed.locator('#directory').isVisible())await failed.locator('#directory-toggle').click();
    assert.equal(await failed.locator('#routes a').count(),4);
    await failed.locator('#routes a').first().click();await failed.waitForURL('**/breaking-trenches/');
  }finally{await failed.close()}
  await testPocketControls(browser,origin);
  await testResilience(browser,origin);
  await testEditorialPages(browser);
  assert.deepEqual(errors,[],'Browser page errors');
  console.log('Verified character mesh selection, profile links, touch and keyboard controls, drag and reset, X placeholder, four routes and editorial responsiveness at six viewports.');
} finally {await browser.close();server.kill()}

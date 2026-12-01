import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
const server=spawn('python3',['-m','http.server','4173','--directory','_site'],{stdio:'ignore'});
const browser=await chromium.launch({channel:'chrome', args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1280,height:720}});
page.setDefaultTimeout(20000);
page.on('pageerror',err=>console.error('Browser error:',err.message));
try {
  await page.goto('http://127.0.0.1:4173/');
  await page.waitForFunction(()=>document.querySelector('#loader').hidden,{},{timeout:90000});
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const canvas=await page.locator('canvas').boundingBox();
  assert.equal(canvas.width,1280);assert.equal(canvas.height,720);
  await page.mouse.click(670,345);
  await page.locator('#enter-editorial:visible').waitFor();
  await page.waitForTimeout(1000);
  await page.locator('#reset').click();
  assert.equal(await page.locator('#enter-editorial').isVisible(),false);
  await page.mouse.click(376,431);
  await page.waitForURL('**/kol-watch/');
  await page.goto('http://127.0.0.1:4173/');
  await page.setViewportSize({width:390,height:844});
  await page.locator('#directory-toggle').click();
  const links=await page.locator('#routes a').evaluateAll(nodes=>nodes.map(n=>n.href));
  assert.equal(links.length,7);
  for(const url of links)assert.equal((await page.request.get(url)).status(),200);
  console.log('Verified full viewport, chief click, camera reset, mesh navigation and seven routes.');
} finally {await browser.close();server.kill()}

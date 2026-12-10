import assert from 'node:assert/strict';

export async function testResilience(browser, origin) {
  // A blocked shell script is not the same failure mode as JavaScript disabled.
  for (const js of [true,false]) {
    const page=await browser.newPage({javaScriptEnabled:js,viewport:{width:320,height:540}});
    try {
      if(js)await page.route(/\/assets\/home-shell\.js(?:\?|$)/,route=>route.abort());
      await page.goto(origin);
      const native=page.locator('#directory-fallback');
      assert.equal(await page.locator('#directory-toggle').isVisible(),false);
      await native.locator('summary').focus();
      await page.keyboard.press('Enter');
      const nav=native.getByRole('navigation');
      assert.equal(await nav.getByRole('link').count(),5);
      await nav.getByRole('link',{name:'Community',exact:true}).click();
      await page.waitForURL('**/community/');
    } finally { await page.close(); }
  }

  const dataSaver=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  try {
    await dataSaver.addInitScript(()=>Object.defineProperty(navigator,'connection',{get:()=>({saveData:true})}));
    const requested=[];
    dataSaver.on('request',r=>requested.push(r.url()));
    await dataSaver.goto(origin);
    await dataSaver.getByRole('button',{name:'Load 3D newsroom'}).waitFor();
    assert.equal(requested.some(u=>/newsroom\.js|newsroom-with-chief\.glb/.test(u)),false);
    await dataSaver.getByRole('button',{name:'Load 3D newsroom'}).tap();
    const stage=dataSaver.locator('#stage');
    await dataSaver.locator('#loader').waitFor({state:'hidden',timeout:45000});
    assert.ok(+(await stage.getAttribute('data-opening-zoom'))<.85);
    await dataSaver.getByRole('button',{name:'Zoom in'}).tap();
    assert.ok(+(await stage.getAttribute('data-view-zoom'))>1);
    await dataSaver.getByRole('button',{name:'Zoom out'}).tap();
    assert.equal(+(await stage.getAttribute('data-view-zoom')),1);
    await dataSaver.getByRole('button',{name:'Zoom out'}).tap();
    assert.ok(+(await stage.getAttribute('data-view-zoom'))<1);
    await dataSaver.getByRole('button',{name:'Center camera'}).tap();
    assert.equal(+(await stage.getAttribute('data-view-zoom')),1);
    await dataSaver.locator('#directory-toggle').click();
    await dataSaver.getByRole('link',{name:'Community',exact:true}).click();
    await dataSaver.waitForURL('**/community/');
  } finally { await dataSaver.close(); }

  const page=await browser.newPage({viewport:{width:1024,height:690},reducedMotion:'reduce'});
  try {
    await page.goto(origin);
    await page.locator('#cat-picker').waitFor({state:'visible',timeout:45000});
    assert.equal(await page.locator('#directory-fallback').isVisible(),false);
    for(let i=0;i<2;i++){
      const supported=await page.evaluate(()=>{
        const gl=document.querySelector('canvas').getContext('webgl2');
        const ext=gl.getExtension('WEBGL_lose_context');
        if(!ext)return false;
        window.__testWebGL=ext;ext.loseContext();return true;
      });
      assert.equal(supported,true,'Software WebGL must support context-loss testing');
      await page.locator('#cat-picker').waitFor({state:'hidden',timeout:15000});
      assert.equal(await page.locator('#directory').isVisible(),true);
      assert.equal(await page.locator('#reset').isDisabled(),true);
      await page.evaluate(()=>window.__testWebGL.restoreContext());
      await page.locator('#cat-picker').waitFor({state:'visible',timeout:18000});
      assert.equal(await page.locator('#reset').isEnabled(),true);
      assert.equal(await page.locator('#loader').isVisible(),false);
    }
    await page.locator('#close-directory').click();
    await page.getByRole('button',{name:'Boss',exact:true}).click();
    await page.locator('#profile-card #author-boss:visible').waitFor();
  } finally { await page.close(); }

  const archive=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
  try {
    await archive.goto(origin+'breaking-trenches/archive/');
    const query=archive.locator('input[name="q"]');
    if(await query.count()){
      await query.fill('no-matching-dispatch-resilience-fixture');
      await archive.locator('#archive-clear').focus();
      await archive.keyboard.press('Enter');
      assert.equal(await archive.evaluate(()=>document.activeElement?.name),'q');
      const next=archive.locator('#archive-next');
      if(await next.isVisible()&&await next.isEnabled()){
        await next.focus();
        await archive.keyboard.press('Enter');
        assert.equal(await archive.evaluate(()=>document.activeElement?.id),'archive-results');
        const y=await archive.locator('.archive-item:visible').first().evaluate(e=>e.getBoundingClientRect().top);
        assert.ok(y>=-2&&y<844,'First result should be visible after changing pages');
      }
    }
  } finally { await archive.close(); }
  console.log('Resilience: native menu without shell or JS, two WebGL recoveries + BOSS profile, archive keyboard focus.');
}

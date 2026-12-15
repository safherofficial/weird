import assert from 'node:assert/strict';

// Isolated browser fixtures stand in for the wallet extension and network.
// The page still uses its ordinary roster, ownership and care handlers.
export async function testPocketControls(browser, origin) {
  const page = await browser.newPage({viewport:{width:320,height:740}, reducedMotion:'reduce'});
  const owner = '1'.repeat(31) + '4';
  const collection = '1'.repeat(31) + '2';
  const mint = '1'.repeat(31) + '3';
  const core = 'CoREENxT6tW1HoK8ypY1SxRMZTcVPm7R94rH4PZNhX7d';
  function account(bytes) {
    return {owner:core, executable:false, data:[bytes.toString('base64'),'base64']};
  }
  const collectionBytes = Buffer.alloc(49);
  collectionBytes[0] = 5;
  const name = Buffer.from('Pocket cat');
  const asset = Buffer.alloc(66 + 4 + name.length + 4 + 1);
  asset[0] = 1; asset[32] = 3; asset[33] = 2; asset[65] = 1;
  asset.writeUInt32LE(name.length,66); name.copy(asset,70);
  try {
    await page.route('**/gotchi-collection.json', route => route.fulfill({json:{schema:1,chain:'solana:mainnet',collection,mints:[mint]}}));
    await page.route('https://api.mainnet-beta.solana.com/**', route => {
      const request = route.request().postDataJSON();
      const result = request.method === 'getGenesisHash' ? '5eykt4UsFv8P8NJdTREpY1vzqKqZKvdpKuc147dw2N9d' :
        {context:{slot:1},value:[account(collectionBytes),account(asset)]};
      return route.fulfill({json:{jsonrpc:'2.0',id:request.id,result}});
    });
    await page.addInitScript(address => {
      const chains = ['solana:mainnet'];
      const accounts = [{address, chains}];
      addEventListener('wallet-standard:app-ready', event => event.detail.register({
        name:'UI fixture',version:'1.0.0',chains,accounts,
        features:{'standard:connect':{connect:async()=>({accounts})},'standard:events':{on:()=>()=>{}}}
      }));
    }, owner);
    const requests = [];
    const record = request => requests.push(request.url());
    page.on('request', record);
    for (const width of [1280,320]) {
      await page.setViewportSize({width,height:760});
      await page.goto(new URL('community/gotchi/', origin).href);
      const play = page.getByRole('tab',{name:/Play Coming soon/});
      await play.waitFor();
      assert.equal(await play.getAttribute('aria-selected'),'true');
      assert.equal(await page.getByRole('heading',{name:'Play is coming soon.'}).isVisible(),true);
      assert.equal(await page.locator('#gotchi-connect').count(),0);
      assert.equal(await page.locator('#pad-confirm').isDisabled(),true);
      await page.getByRole('tab',{name:/Create & Mint/}).click();
      assert.equal(await page.getByText('MINT NOT OPEN',{exact:true}).isVisible(),true);
      const forge = page.frameLocator('#character-forge');
      await forge.locator('[data-panel=mint]').click();
      assert.equal(await forge.getByRole('button',{name:'Public mint is not open',exact:true}).isDisabled(),true);
      await play.click();
      assert.equal(await page.getByRole('heading',{name:'Play is coming soon.'}).isVisible(),true);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1));
    }
    page.off('request', record);
    assert.ok(!requests.some(url=>/gotchi-collection\.json|solana\.com|\/gotchi\.js/.test(url)),
      'Closed public Play must not initialize wallet or issue ownership requests');
    for (const [path,width] of [['community/after-hours/night-5f27c13b/community/gotchi/',1280],['community/after-hours/night-5f27c13b/community/gotchi/',320]]) {
      await page.setViewportSize({width,height:760});
      await page.goto(new URL(path, origin).href);
      await page.waitForFunction(()=>!document.getElementById('gotchi-connect').disabled);
      assert.equal(await page.locator('#cat-view').isVisible(),false);
      assert.equal(await page.locator('#pad-prev').isDisabled(),true);
      const header = await page.locator('.mast').boundingBox();
      const subtitle = await page.locator('.wordmark small').boundingBox();
      assert.ok(subtitle.y >= header.y && subtitle.y + subtitle.height <= header.y + header.height);
      assert.ok((await page.locator('.back').boundingBox()).height >= 44);
      await page.locator('#pad-confirm').click();
      assert.equal(await page.evaluate(()=>document.activeElement.id),'gotchi-wallet-provider');
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1));
    }
    await page.locator('#gotchi-connect').click();
    await page.locator('#needs-panel').waitFor();
    assert.equal(await page.locator('#cat-name').textContent(),'Pocket cat');
    assert.equal(await page.locator('.view').innerText(),'');
    await page.locator('#pad-next').click();
    assert.equal(await page.locator('#pad-label').textContent(),'Give water');
    await page.locator('#pad-confirm').click();
    await page.waitForFunction(()=>document.getElementById('care-status').textContent === 'Fresh water served.');
    await page.locator('#needs button[data-need=play]').click();
    await page.locator('#play-panel').waitFor();
    await page.locator('#pad-next').click();
    assert.equal(await page.locator('#tiles button').nth(1).getAttribute('data-selected'),'true');
    await page.locator('#end-play').click();
    await page.locator('#sound').click();
    assert.equal(await page.locator('#sound').getAttribute('aria-pressed'),'true');
    await page.locator('#gotchi-disconnect').click();
    await page.locator('#locked').waitFor();
    assert.equal(await page.locator('#needs-panel').isVisible(),false);
    assert.equal(await page.locator('#pad-next').isDisabled(),true);
  } finally { await page.close(); }
  await testForgeFace(browser,origin);
}

async function testForgeFace(browser, origin) {
  const page = await browser.newPage({viewport:{width:1100,height:840},reducedMotion:'reduce'});
  const faults = [];
  page.on('pageerror', err => faults.push(err.message));
  try {
    await page.addInitScript(() => {
      const src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');
      window.__mouthTestMode = 'delay';
      Object.defineProperty(HTMLImageElement.prototype,'src',{
        configurable:true, get:src.get, set(value) {
          if (typeof value !== 'string' || !value.startsWith('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAdYAAAFACAY')) {
            return src.set.call(this,value);
          }
          if (window.__mouthTestMode === 'fail') {
            queueMicrotask(() => this.dispatchEvent(new Event('error')));
            return;
          }
          if (window.__mouthTestMode === 'delay') {
            window.__releaseMouth = () => src.set.call(this,value);
            return;
          }
          return src.set.call(this,value);
        }
      });
    });
    await page.goto(new URL('community/gotchi/character-forge.html',origin).href);
    const view = page.locator('#view');
    await view.locator('canvas').waitFor();
    await page.waitForFunction(() => window.__releaseMouth && document.querySelector('#view').dataset.mouthState === 'loading');
    const before = await view.screenshot();
    await page.evaluate(() => { window.__mouthTestMode = 'pass'; window.__releaseMouth(); });
    await page.waitForFunction(() => document.querySelector('#view').dataset.mouthState === 'ready');
    const after = await view.screenshot();
    assert.notDeepEqual(before,after,'The decoded mouth must render without a camera move');
    await page.locator('#your-design summary').click();
    await page.evaluate(() => { window.__mouthTestMode = 'fail'; });
    await page.locator('#mouthStyle').selectOption('2');
    await page.waitForFunction(() => { const p = document.querySelector('#view').dataset;return p.mouthStyle==='2'&&p.mouthState==='fallback'; });
    assert.match(await page.locator('#status').innerText(),/classic mouth/i);
    await page.evaluate(() => { window.__mouthTestMode = 'pass'; });
    for (const style of ['1','2','3','4','5','6','7','8','9','10']) {
      await page.locator('#mouthStyle').selectOption(style);
      await page.waitForFunction(expected => { const p = document.querySelector('#view').dataset;return p.mouthStyle===expected&&p.mouthState==='ready'; },style);
    }
    await page.locator('#accessory').selectOption('visor');
    for (const style of ['1','2','3','4','5']) {
      await page.locator('#eyeStyle').selectOption(style);
      const c = await page.evaluate(() => window.forgeConfig());
      assert.equal(c.eyeStyle,style);
      assert.equal(c.accessory,'visor','Changing eyes must not change cosmetic gear');
      assert.equal(c.mouthStyle,'10');
    }
    const remixes=await page.evaluate(() => {
      const button = document.querySelector('#remix-proxy');
      return Array.from({length:250},() => {button.click(); return window.forgeConfig();});
    });
    assert.ok(remixes.every(c => /^[1-5]$/.test(c.eyeStyle) && /^(?:[1-9]|10)$/.test(c.mouthStyle) && c.body===1.25));
    assert.deepEqual(faults,[]);
    console.log('Verified Forge redraw on texture load, fallback and retry, all 10 mouths, eye independence and 250 remixes.');
  } finally { await page.close(); }
}

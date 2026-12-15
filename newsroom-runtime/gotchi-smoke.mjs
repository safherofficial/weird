import assert from 'node:assert/strict';

export async function testPocketControls(browser, origin) {
  const page = await browser.newPage({viewport:{width:320,height:740}, reducedMotion:'reduce'});
  page.setDefaultTimeout(12_000);
  const errors=[], outbound=[];
  page.on('pageerror', e=>errors.push(String(e)));
  page.on('request',req=>{if(/^https?:/.test(req.url())&&new URL(req.url()).origin!==new URL(origin).origin)outbound.push(req.url());});
  // Control the browser capability, without mocking the application's UI.
  await page.addInitScript(()=>{
    const context=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(type,...args){
      return type.startsWith('webgl')?null:Reflect.apply(context,this,[type,...args]);
    };
  });
  const url = new URL('community/gotchi/', origin).href;
  try {
    await page.goto(url);
    assert.ok(await page.getByText('The room is empty.',{exact:true}).isVisible());
    assert.equal(await page.locator('#gotchi-connect').count(),0);
    await page.locator('#device-menu').click();
    assert.ok(await page.getByText('No cats yet',{exact:true}).isVisible());
    await page.locator('#menu-create').click();
    const forge=page.frameLocator('#character-forge');
    await forge.locator('#cat-quota').filter({hasText:'needs WebGL'}).waitFor();
    assert.ok(await forge.locator('#create-cat').isDisabled());
    await forge.locator('#collection-tab').click();
    await forge.locator('#cat-library-status').filter({hasText:'No cats are saved in this browser'}).waitFor();
    assert.ok(!(await forge.locator('#play-cat').isVisible()));
    await page.locator('#gotchi-tab-play').click();

    // Seed saved designs exactly as a successful Forge creation does.
    await page.evaluate(()=>{
      const stamp=Date.now()-3_601_000,key='hisswire:free-cats:1';
      const png='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP49eXrfwAI0QPdgx0RfQAAAABJRU5ErkJggg==';
      const cats=['Midnight Munchkin','Wick','Receipt Inspector'].map((name,i)=>({name,id:String(i+1).repeat(64),portrait:png,createdAt:stamp,rarity:'Common'}));
      localStorage.setItem(key,JSON.stringify(cats));
      localStorage.setItem(key+':pawprints-colony:2',JSON.stringify({v:2,balance:0,banks:Object.fromEntries(cats.map((c,i)=>[c.id,{since:stamp,cursor:stamp,active:i===0?9:0}]))}));
    });
    const text=async (id, value)=> {
      await page.waitForFunction(([id,value])=>document.getElementById(id).textContent.trim()===value,[id,value]);
    };
    for(const width of [320,1280]){
      await page.setViewportSize({width,height:760});
      await page.goto(url);
      await page.locator('#cat-view').waitFor();
      await page.locator('#device-menu').click();
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      assert.ok(await page.locator('#pocket-menu').evaluate(el=>el.clientWidth+1>=el.scrollWidth));
      if(width===320){
        await text('idle-banked','12 idle + 9 active');
        await page.locator('#idle-claim').click();
        await text('paws-total','21');await text('paws-ready','0');
        await page.locator('#decor-tab').click();
        await page.getByRole('button',{name:'Buy Moss Pit for 12 Pawprints'}).click();
        await text('decor-balance','9');
        await page.waitForFunction(()=>document.querySelector('#cat-view').dataset.shopRug==='moss');
        await page.locator('#cats-tab').click();
        await page.locator('#cat-select').selectOption('2'.repeat(64));
        await text('cat-name','Wick');
        assert.equal(await page.locator('#cat-view').getAttribute('data-shop-rug'),null);
      }else{
        await text('paws-total','9');await text('paws-ready','0');
        await text('cat-name','Wick');
      }
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('#pocket-menu').evaluate(el=>el.open),false);
    }
    const result=await page.evaluate(async ()=>{
      const x=await import('./cat-save.mjs');
      return x.saveCat({id:'4'.repeat(64),name:'Fourth',portrait:x.readCats()[0].portrait});
    });
    assert.equal(result.status,'limit');
    await page.locator('#open-backup').click();
    const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#backup-download').click()]);
    const {readFile}=await import('node:fs/promises');
    const data=await readFile(await download.path());
    const backup=JSON.parse(data.toString('utf8'));
    assert.equal(backup.format,'hisswire-gotchi-backup');
    assert.equal(backup.payload.cats.length,3);
    assert.equal(backup.payload.pawprints.balance,9);
    await page.locator('#backup-file').setInputFiles({name:'gotchi-save.json',mimeType:'application/json',buffer:data});
    await page.locator('#backup-status').filter({hasText:'Backup verified'}).waitFor();
    assert.ok(await page.locator('#backup-confirm').isDisabled());
    await page.locator('#backup-overwrite').check();
    await page.locator('#backup-confirm').click();
    await page.locator('#backup-result').filter({hasText:'Backup restored.'}).waitFor();
    await text('cat-name','Wick');
    await page.locator('#gotchi-tab-forge').click();
    await forge.locator('#collection-tab').click();
    await forge.locator('#saved-cat-name').filter({hasText:'Wick'}).waitFor();
    assert.ok(await forge.locator('#saved-cat-portrait').isVisible());
    await forge.locator('#saved-edition').selectOption('3'.repeat(64));
    await forge.locator('#saved-cat-name').filter({hasText:'Receipt Inspector'}).waitFor();
    assert.ok(!(await forge.locator('#cat-export-panel').isVisible()));
    await forge.locator('#play-cat').click();
    await text('cat-name','Receipt Inspector');

    assert.deepEqual(outbound,[],'GOTCHI and Forge must not make off-site network requests');
    assert.deepEqual(errors,[]);
  } finally {await page.close();}
}

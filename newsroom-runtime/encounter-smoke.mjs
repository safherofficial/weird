import assert from 'node:assert/strict';

// Three's DevTools event is installed only by Playwright, before the page loads.
export async function observeEncounter(page) {
  await page.addInitScript(()=>{
    window.__THREE_DEVTOOLS__=new EventTarget();
    window.__THREE_DEVTOOLS__.addEventListener('observe',({detail:renderer})=>{
      if(!renderer.isWebGLRenderer)return;
      const render=renderer.render;
      renderer.render=function(scene,camera) {
        window.encounterFrame={scene,camera,renderer};
        return render.call(this,scene,camera);
      };
    });
  });
}

export async function sampleEncounter(page,id) {
  return page.evaluate(id=>{
    const {scene,camera}=window.encounterFrame;
    const node=scene.getObjectByName('SeatPivot_'+id);
    const front={boss:-.68,wick:.61,byte:-.61}[id];
    const center=node.position.clone().set(...{
      boss:[.143,2.93,-.529],wick:[-6.229,2.25,-2.46],byte:[6.229,2.25,-2.46]
    }[id]);
    const face=center.sub(node.position).applyQuaternion(node.quaternion).add(node.position);
    const dir=node.position.clone().set(Math.sin(front),0,Math.cos(front)).applyQuaternion(node.quaternion);
    const sight=camera.position.clone().sub(face);sight.y=0;sight.normalize();
    const screen=face.project(camera);
    const x=(screen.x+1)*innerWidth/2, y=(1-screen.y)*innerHeight/2;
    const card=document.querySelector('#profile-card').getBoundingClientRect();
    return {position:camera.position.toArray(),quaternion:camera.quaternion.toArray(),
      projection:camera.projectionMatrix.toArray(),pose:node.quaternion.toArray(),anchor:node.position.toArray(),
      dot:dir.dot(sight),clear:x>0 && x<innerWidth && y>0 && y<innerHeight &&
        (x<card.left||x>card.right||y<card.top||y>card.bottom)};
  },id);
}

export async function checkEncounter(page,id,initial) {
  const shot=await sampleEncounter(page,id);
  assert.ok(shot.dot>.999,'Face points at visitor: '+id);
  assert.ok(shot.clear,'Dossier does not cover the face: '+id);
  assert.deepEqual(shot.anchor,initial.anchor);
  assert.ok(Math.abs(shot.pose[1])>.10,'Character turned: '+id);
}

export async function waitForWork(page) {
  await page.waitForFunction(()=>document.querySelector('#stage').dataset.phase==='WORKING');
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
}

export async function checkRestored(page,id,initial) {
  await waitForWork(page);
  const rest=await sampleEncounter(page,id);
  for (const key of ['position','quaternion','projection','pose','anchor']) {
    assert.ok(rest[key].every((v,i)=>Math.abs(v-initial[key][i])<1e-7),'Restored '+key+' for '+id);
  }
}

export async function interruptedEncounter(page) {
  // Start from a user-selected orbit, then interrupt an in-flight close with a newer selection.
  await page.locator('#right').click();
  await page.waitForTimeout(120);
  const initial=await page.evaluate(()=>{
    document.querySelector('#cat-picker [data-cat=boss]').click();
    const camera=window.encounterFrame.camera;
    const position=camera.position.toArray();
    document.querySelector('#cat-picker [data-cat=boss]').click();
    document.querySelector('#cat-picker [data-cat=wick]').click();
    document.querySelector('#cat-picker [data-cat=byte]').click();
    return position;
  });
  await page.locator('#profile-card #author-byte:visible').waitFor();
  assert.equal(await page.locator('.cat-profile:visible').count(),1);
  await page.keyboard.press('Escape');
  await waitForWork(page);
  const rest=await sampleEncounter(page,'byte');
  assert.ok(rest.position.every((v,i)=>Math.abs(v-initial[i])<1e-6),'Interrupted selection preserved orbit');
  await page.evaluate(()=>{
    document.querySelector('#cat-picker [data-cat=wick]').click();
    window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));
  });
  await waitForWork(page);
  assert.equal(await page.locator('#profile-card').isVisible(),false);
  assert.equal(await page.locator('canvas').count(),1);
  assert.equal(await page.evaluate(()=>performance.getEntriesByType('resource').filter(e=>e.name.endsWith('newsroom-with-chief.glb')).length),1);
  await page.locator('#reset').click();
}

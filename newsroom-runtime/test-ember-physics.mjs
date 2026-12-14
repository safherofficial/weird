import test from 'node:test';
import assert from 'node:assert/strict';
import {V as Group,B as Vector3} from '../github-pages/community/after-hours/chunks/chunk-YRQ7GFU4.js';
import {makeAsh,smokeTrail,life,burnAt} from '../github-pages/community/after-hours/chunks/ember-physics.js';

for(const film of [true,false]){
 test((film?'Afterglow':'Tray')+' accumulates ash, releases in world space and keeps settled pieces',()=>{
   const scene=new Group(),tip=new Group(),element={dataset:{}};
   scene.add(tip);
   tip.position.set(0,film?1.58:.9,.95);
   const ash=makeAsh(scene,element,film),r=film?.036:.143;
   const step=(t,dt=.016)=>ash.update(tip,r,t,dt);
   step(0);assert.equal(element.dataset.ashLength,'0');
   step(3.3);assert.ok(+element.dataset.ashLength>95);
   assert.equal(step(3.36),true);
   assert.equal(element.dataset.ashDrops,'1');
   const pieces=scene.children[1],first=pieces.children[0].children[0];
   const start=first.position.clone();
   tip.rotation.z=1.5;tip.position.x=2;
   step(3.46,.1);
   assert.ok(first.position.y<start.y);
   assert.ok(Math.abs(first.position.x-start.x)<.4);
   for(let i=0;i<60;i++)step(3.46);
   const landed=first.position.clone();
   assert.equal(element.dataset.ashMotion,'still');
   assert.ok(Math.abs(landed.y-first.scale.y*.5-(film?1.074:.286))<1e-6);
   for(const dt of [.01,.1,.017,.041])step(5,dt);
   assert.deepEqual(first.position,landed);
   step(life);
   for(let i=0;i<90;i++)step(life);
   assert.equal(element.dataset.ashDrops,'9');
   assert.equal(pieces.children.length,9);
   assert.equal(element.dataset.ashMotion,'still');
   assert.equal(burnAt(life+1).remaining,0);
   ash.reset();assert.equal(pieces.children.length,0);
   ash.dispose();assert.equal(tip.children.length,0);
   assert.equal(scene.children.length,1);
 });
}
test('Returning to the tray reconciles missed breaks once, including reduced motion',()=>{
 const scene=new Group(),tip=new Group(),el={dataset:{}};
 const ash=makeAsh(scene,el);
 for(let i=0;i<4;i++)assert.equal(ash.update(tip,.13,16,.0,true),false);
 assert.equal(el.dataset.ashDrops,'3');
 ash.dispose();
});
test('Smoke drifts independently and clears after extinguishing',()=>{
 const cloud={position:new Vector3(),material:{},scale:new Vector3()};
 const source=new Vector3(1,.4,.7),smoke=smokeTrail([cloud]);
 smoke(.02,source,1,1);
 source.x=20;smoke(.1,source,0,1);
 assert.ok(cloud.position.x<2);
 assert.ok(cloud.position.y>.4);
 assert.equal(smoke(3,source,0,1),false);
 assert.equal(cloud.visible,false);
});

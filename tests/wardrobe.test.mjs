import test from 'node:test';
import assert from 'node:assert/strict';
import {outfit,changeLook,layers,frames,categories,dressingRoom,limits} from '../web/wardrobe.mjs';

test('all four old avatars retain their name, style and original art after migration',()=>{
 for(let preset=0;preset<4;preset++){
  const a=outfit({preset,name:'Nose'});
  assert.equal(a.name,'Nose');assert.equal(a.hair,preset);
  assert.equal(layers(a)+frames(a),'');
  assert.deepEqual(outfit(a),a);
 }
 const a=outfit({preset:2,hair:12,name:4,neck:-1,dye:1.3,shirt:'hello',fabric:null,glasses:99});
 assert.deepEqual(a,outfit({preset:2}));
 assert.deepEqual(outfit(null),outfit());
});
test('face, hair, fabrics and accessories are independent and reset retains the face and name',()=>{
 const draft=Object.freeze(outfit({preset:1,name:'Nose'}));
 let next=changeLook(draft,'avatar-preset',{index:'3'});
 assert.equal(next.hair,1);
 for(const [key,count] of Object.entries(limits)){
  if(key==='preset')continue;
  next=changeLook(next,'avatar-option',{key,index:String(count-1)});
  assert.equal(next[key],count-1);
 }
 assert.equal(changeLook(next,'avatar-cycle',{dir:'1'},'apron').apron,0);
 assert.equal(changeLook(next,'avatar-shuffle',{}).preset,3);
 assert.deepEqual(changeLook(next,'avatar-reset',{}),outfit({preset:3,name:'Nose'}));
 assert.deepEqual(changeLook(next,'avatar-option',{key:'__proto__',index:1}),next);
 assert.deepEqual(changeLook(next,'avatar-option',{key:'shirt',index:10}),next);
 assert.equal(draft.preset,1);
});
test('every hair and face pairing keeps unique SVG references and valid swatches',()=>{
 const ids=new Set();
 for(let preset=0;preset<4;preset++)for(let hair=0;hair<4;hair++)for(let n=0;n<6;n++){
  const a=outfit({preset,hair,dye:n,shirt:n%4,apron:(n+1)%4,neck:n%4,cloth:n,fabric:5-n,glasses:n%4});
  const art=layers(a)+frames(a);
  assert.doesNotMatch(art,/undefined|NaN|Infinity|<script/);
  const refs=new Set();
  for(const [,id] of art.matchAll(/ id="([^"]+)"/g)){assert.ok(!ids.has(id));ids.add(id);refs.add(id);}
  for(const [,ref] of art.matchAll(/(?:url\(#|href="#)([\w-]+)/g))assert.ok(refs.has(ref));
 }
});
test('every editor section has one preview, selection, cancel and explicit save',()=>{
 for(const key of Object.keys(categories)){
  const ui=dressingRoom(outfit(),key,'Test',()=>'<span/>');
  assert.match(ui,/aria-modal="true"/);assert.match(ui,/class="portrait-stage"/);
  for(const action of ['avatar-close','avatar-reset','avatar-save','avatar-shuffle'])assert.equal(ui.split('data-action="'+action+'"').length,2);
  assert.doesNotMatch(ui,/undefined|NaN/);
 }
});

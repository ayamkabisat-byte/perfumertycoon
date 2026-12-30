import {test} from 'node:test';
import assert from 'node:assert/strict';
import {impression,gesture,duration,expression,testScene,smell} from '../web/blotter.mjs';

test('six impressions use the actual reaction, harmony and originality without changing scores',()=>{
 const set=new Set();
 for(const [reaction,harmony,originality,expected] of [
  ['Unpleasant',42,65,'recoil'],['Meh',49,42,'puzzled'],['Meh',51,34,'think'],
  ['Satisfied',70,45,'smile'],['Heavenly',70,60,'delight'],['Satisfied',62,62,'curious']
 ]){
  const mood=impression(Object.freeze({reaction}),Object.freeze({harmony,originality}));
  assert.equal(mood,expected);set.add(mood);
  for(let i=0;i<4;i++)assert.doesNotMatch(expression(i,mood),/NaN|undefined/);
 }
 assert.equal(set.size,6);
});
test('blotter dips after mixing, clears the rim and comes to each nose',()=>{
 for(let i=0;i<4;i++){
  const tip=ms=>{const {x,y,angle}=gesture(ms,i);return [x+126*Math.cos(angle*Math.PI/180),y+126*Math.sin(angle*Math.PI/180)];};
  assert.equal(gesture(1300,i).wet,false);
  assert.equal(gesture(1700,i).wet,true);
  const [x,y]=tip(1700);
  assert.ok(x>378&&x<444&&y>298&&y<359);
  assert.ok(tip(2040)[1]<270);
  for(let ms=1000;ms<=2400;ms+=10){
   const [tx,ty]=tip(ms);
   if(ty>270)assert.ok(tx>376&&tx<445);
   const {x,y}=gesture(ms,i);
   assert.ok(y>=205||x>=299);
  }
  const [nx,ny]=tip(3500);
  assert.ok(Math.abs(nx-261)<4&&Math.abs(ny-[170,181,157,178][i]-12)<3);
  assert.equal(gesture(duration,i).reveal,1);
 }
});
test('motion off keeps the illustration and impression, with no replay',()=>{
 const scene=testScene({motion:false,mood:'curious',room:'studio',portrait:'',index:3,mixer:'',color:'orange'});
 assert.match(scene,/data-pose="paper"/);assert.match(scene,/Unik/);
 assert.doesNotMatch(scene,/nose-replay|undefined/);
 smell({dataset:{motion:'off'}});
});
test('replay cancels older frames and a disconnected scene stops immediately',t=>{
 const frames=[],nodes=new Map();
 const stage={dataset:{motion:'on',index:'0',mood:'think'},isConnected:true,querySelector(k){
  if(!nodes.has(k))nodes.set(k,{style:{},setAttribute(x,y){this[x]=y;}});
  return nodes.get(k);
 }};
 t.after(()=>{delete globalThis.window;delete globalThis.requestAnimationFrame;});
 globalThis.window={matchMedia:()=>({matches:false})};
 globalThis.requestAnimationFrame=fn=>frames.push(fn);
 smell(stage);smell(stage);
 frames.shift()(performance.now()+1000);assert.equal(frames.length,1);
 frames.shift()(performance.now()+3500);assert.equal(nodes.get('.eye-blink').style.opacity,'1');
 frames.shift()(performance.now()+4500);assert.equal(nodes.get('.expression').style.opacity,1);
 assert.equal(frames.length,0);
 smell(stage);stage.isConnected=false;frames.shift()(performance.now()+20);
 assert.equal(frames.length,0);
});

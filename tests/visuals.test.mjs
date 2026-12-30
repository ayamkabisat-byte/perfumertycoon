import test from 'node:test';
import assert from 'node:assert/strict';
import {cp,mkdtemp,rm,symlink} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
import {INGREDIENTS} from '../src/config.mjs';
import {materialIcon,menuIcon} from '../web/illustrations.mjs';

test('all 44 ingredients and six game menus have distinct inline art',()=>{
 const materials=Object.values(INGREDIENTS).map(materialIcon);
 const menus=['lab','shop','production','catalog','market','research'].map(menuIcon);
 assert.equal(new Set(materials).size,44);
 assert.equal(new Set(menus).size,6);
 for(const body of [...materials,...menus]){
  assert.match(body,/^<svg .*viewBox="0 0 64 64"/);
  assert.doesNotMatch(body,/undefined|NaN|Infinity|<image|<script/);
 }
});

test('the stirrer uses formula proportions and handles quick replays, tiny doses and reduced motion',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'perfume-art-'));
 t.after(()=>rm(dir,{recursive:true,force:true}));
 await symlink(resolve('src'),join(dir,'src'),'dir');
 await cp(resolve('web/stirrer.mjs'),join(dir,'stirrer.mjs'));
 const {solution,surface,stirrer,moveMixer}=await import(pathToFileURL(join(dir,'stirrer.mjs')));
 const draft=[{id:'lemon',ul:5000},{id:'lavender',ul:15000}];
 const original=structuredClone(draft);
 assert.equal(solution([]).fraction,0);
 assert.equal(solution(draft).fraction,1);
 assert.deepEqual(solution(draft),solution(draft.slice().reverse()));
 assert.notEqual(solution(draft).color,solution(draft.slice(0,1)).color);
 for(let n=0;n<=40;n++){
  const s=surface(n/40,1);
  assert.ok(s.edge>15 && s.edge+s.dip<=111);
  assert.doesNotMatch(s.body,/NaN|undefined/);
 }
 const markup=stirrer('bench',draft)+stirrer('test',draft);
 const ids=Array.from(markup.matchAll(/ id="([^"]+)"/g),m=>m[1]);
 assert.equal(ids.length,new Set(ids).size);
 for(const ref of markup.matchAll(/url\(#([^)]+)\)/g))assert.ok(ids.includes(ref[1]));
 const frames=[];
 let reduce=false;
 const parts=Object.fromEntries([...stirrer('bench',draft).matchAll(/data-part="(\w+)"/g)].map(([,part])=>[part,{dataset:{part},setAttribute(key,value){this[key]=value;}}]));
 const svg={isConnected:true,dataset:{fill:'1',color:solution(draft).color},querySelectorAll:()=>Object.values(parts)};
 t.after(()=>{delete globalThis.window;delete globalThis.requestAnimationFrame;});
 globalThis.window={matchMedia:()=>({matches:reduce})};
 globalThis.requestAnimationFrame=fn=>frames.push(fn);
 moveMixer(svg);
 moveMixer(svg);
 const now=performance.now();
 frames.shift()(now+10);assert.equal(frames.length,1);
 frames.shift()(now+1500);assert.equal(parts.lamp.fill,'#a2ff6c');
 assert.ok(parts.eddy.opacity>0);assert.notEqual(parts.fluid.d,surface(1).body);
 frames.shift()(now+4000);assert.equal(parts.eddy.opacity,0);assert.equal(parts.fluid.d,surface(1).body);
 moveMixer(svg,'pour',.25,{id:'lavender',before:solution(draft.slice(0,1)).color});
 frames.shift()(performance.now()+30);assert.equal(parts.drop.opacity,1);
 assert.ok(parts.pipette.opacity>0);assert.equal(parts.sample.fill,solution(draft.slice(1)).color);
 assert.equal(parts.juice.fill,solution(draft.slice(0,1)).color);
 frames.shift()(performance.now()+480);assert.ok(parts.ripple.opacity>0);assert.notEqual(parts.juice.fill,solution(draft).color);
 frames.shift()(performance.now()+800);assert.equal(parts.drop.opacity,0);assert.equal(parts.fluid.d,surface(1).body);
 assert.equal(parts.pipette.opacity,0);assert.equal(parts.ripple.opacity,0);assert.equal(parts.juice.fill,solution(draft).color);
 reduce=true;moveMixer(svg);assert.equal(frames.length,0);
 assert.deepEqual(draft,original);
});

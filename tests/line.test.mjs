import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,cp,rm,symlink} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {PACKAGING} from '../src/config.mjs';
import {PACKAGING_ART} from '../src/packaging-art.mjs';

const root=await mkdtemp(join(tmpdir(),'line-'));
await symlink(resolve('src'),join(root,'src'),'dir');
for(const file of ['line.mjs','stirrer.mjs'])await cp(resolve('web',file),join(root,file));
const {batchPlan,lineArt,pose,linePlayer}=await import(pathToFileURL(join(root,'line.mjs')));
await rm(root,{recursive:true,force:true});
const product={name:'Lotus',stock:37,volume:100,formula:[{id:'lemon',ul:20000}],
 components:{bottles:'basic50',caps:'plastic',labels:'paper',sprayers:'fine',boxes:'paper'}};
test('30 bottle and 15 cap designs line up with the bench and filling head',()=>{
 for(const bottles of Object.keys(PACKAGING.bottles))for(const caps of Object.keys(PACKAGING.caps)){
  const p=batchPlan({...product,components:{...product.components,bottles,caps}},1,'Studio');
  assert.equal(p.body,PACKAGING.bottles[bottles].asset);
  assert.equal(p.cap,PACKAGING.caps[caps].asset);
  assert.ok(Math.abs(310+(p.mouth-p.bottom)*p.scale-164)<1e-6);
  assert.ok(p.capY>50&&p.capY<155);
  assert.ok(p.mouth<=PACKAGING_ART[p.cap].bounds[3]);
 }
});
test('all five machines share the chosen package, tint, volume and optional steps',()=>{
 const before=structuredClone(product),art=new Set();
 for(let i=1;i<=5;i++){
  const plan=batchPlan(product,i,'<Brand & Co>');
  assert.equal(plan.tier,i);
  assert.equal(plan.quantity,37);
  assert.equal(plan.tint,'rgb(249,178,31)');
  assert.equal(plan.fine,true);
  assert.ok(plan.stages.some(([,s])=>s.includes('100 ml')));
  assert.ok(plan.stages.some(([,s])=>s.includes('label')));
  assert.ok(plan.stages.some(([,s])=>s.includes('Mengemas')));
  const svg=lineArt(plan);art.add(svg);
  assert.doesNotMatch(svg,/undefined|NaN|Infinity|<Brand/);
  assert.match(svg,/&lt;Brand &amp; Co&gt;/);
  assert.match(svg,/Label.webp/);
  const ids=[...svg.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length);
  for(const [,ref] of svg.matchAll(/(?:url\(#|href="#)([\w-]+)/g))assert.ok(ids.includes(ref));
 }
 assert.equal(art.size,5);assert.deepEqual(product,before);
 const plain=batchPlan({...product,volume:50,components:{...product.components,labels:'none',boxes:'none'}},2,'Brand');
 assert.doesNotMatch(lineArt(plain),/Label.webp/);
 assert.doesNotMatch(JSON.stringify(plain.stages),/label|Mengemas/);
 assert.match(JSON.stringify(plain.stages),/50 ml/);
 assert.equal(pose(plain,plain.duration).pack,0);
});
test('bottle stops before filling and the sprayer, cap, name and carton follow in order',()=>{
 const p=batchPlan(product,4,'Brand');
 assert.equal(pose(p,0).enter,0);
 for(let n=0;n<p.duration;n+=13){
  const f=pose(p,n);
  assert.ok(Object.values(f).every(Number.isFinite));
  if(f.fill)assert.equal(f.enter,1);
  if(f.spray)assert.equal(f.fill,1);
  if(f.cap)assert.equal(f.spray,1);
  if(f.label)assert.equal(f.cap,1);
  if(f.pack)assert.equal(f.label,1);
 }
 const end=pose(p,p.duration);
 for(const key of ['progress','enter','fill','cap','spray','label','pack','finish'])assert.equal(end[key],1);
 assert.equal(end.stage,p.stages.length-1);assert.equal(end.ram,0);
});
test('preview, tier changes, replay, skip and auto completion never modify the product',t=>{
 const prior=structuredClone(product),frames=new Map();
 let dialog,id=0,closed=0,reduce=false;
 const create=()=>{
  const nodes=new Map(),arrows=[{dataset:{shift:'-1'}},{dataset:{shift:'1'}}];
  return {open:false,querySelector(s){
   if(!nodes.has(s))nodes.set(s,{style:{},dataset:{}});
   return nodes.get(s);
  },querySelectorAll:s=>s==='[data-shift]'?arrows:[],
  addEventListener(k,fn){if(k==='close')this.finish=fn;},
  setAttribute(){},remove(){},showModal(){this.open=true;},close(){this.open=false;this.finish();}};
 };
 globalThis.document={body:{append(d){dialog=d;}},createElement:create};
 globalThis.window={matchMedia:()=>({matches:reduce}),requestAnimationFrame(fn){frames.set(++id,fn);return id;},cancelAnimationFrame(id){frames.delete(id);}};
 t.after(()=>{delete globalThis.document;delete globalThis.window;});
 const driver=linePlayer(),options={mode:'launch',tier:1,brand:'Studio',motion:true,onClose:()=>closed++};
 driver.open(product,{...options,motion:false});assert.equal(driver.active,false);
 reduce=true;driver.open(product,options);assert.equal(driver.active,false);
 driver.open(product,{...options,mode:'preview'});
 assert.equal(dialog.querySelector('.line-repeat').hidden,true);assert.equal(frames.size,0);dialog.close();
 reduce=false;driver.open(product,{...options,mode:'preview'});
 dialog.querySelectorAll('[data-shift]')[0].onclick();
 assert.equal(dialog.querySelector('.line-stage').dataset.room,'advanced');
 dialog.querySelector('.line-repeat').onclick();assert.equal(frames.size,1);
 dialog.querySelector('.line-done').onclick();assert.equal(frames.size,0);
 driver.open(product,options);dialog.querySelector('.line-done').onclick();assert.equal(driver.active,false);
 driver.open(product,options);
 const tick=n=>{const fn=frames.get(id);frames.delete(id);fn(n);};
 document.hidden=true;for(let i=0;i<65;i++)tick(i*100);
 assert.equal(driver.active,true);
 document.hidden=false;for(let i=65;i<130&&frames.size;i++)tick(i*100);
 assert.equal(driver.active,false);assert.equal(frames.size,0);assert.equal(closed,4);
 assert.deepEqual(product,prior);
});

import {setupCareerFixture} from "../src/dev-scenarios.mjs";
import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,packagingAccess,validateFormula,evaluate,materialRequirements,runTrial,quoteProduction,launch,advanceWeek,calendar} from '../src/engine.mjs';
const f=[{id:'lemon',layer:'top',ul:5000},{id:'lavender',layer:'heart',ul:5000},{id:'cedarwood_accord',layer:'base',ul:10000}];
const opts={name:'Test',quantity:30,price:25,components:{bottles:'basic50',caps:'plastic',labels:'none',sprayers:'basic',boxes:'none'}};
test('20ml total and invalid inputs',()=>{assert.equal(validateFormula(f).base,10000);assert.throws(()=>validateFormula(f.slice(0,2)));assert.throws(()=>validateFormula([{id:'missing',layer:'top',ul:20000}]));assert.throws(()=>validateFormula([{id:'lemon',layer:'top',ul:20000.1}]));});
test('sample and retail scale exactly',()=>{assert.equal(materialRequirements(f,5).lemon,250);assert.equal(materialRequirements(f,50,10).lemon,25000);});
test('quality and consumer preference separate',()=>{const p=evaluate(f);assert.ok(p.quality>=0&&p.quality<=100);assert.notEqual(p.mass,p.niche);});
test('one trial at beginner charges credits without consuming material access',()=>{const s=createGame();const owned=[...s.materialCollection],cash=s.cash,t=runTrial(s,f);assert.equal(s.cash,Math.round((cash-t.cost)*100)/100);assert.deepEqual(s.materialCollection,owned);assert.throws(()=>runTrial(s,f));});
test('insufficient funds atomic',()=>{const s=createGame();s.cash=0;const copy=structuredClone(s);assert.throws(()=>runTrial(s,f));assert.deepEqual(s,copy);});
test('launch quote, material stock and release limit',()=>{const s=createGame();const t=runTrial(s,f);const quote=quoteProduction(f,opts,s);const cash=s.cash;const p=launch(s,t.id,opts);assert.equal(p.stock,30);assert.equal(s.cash,Math.round((cash-quote.cashCost)*100)/100);assert.throws(()=>launch(s,t.id,opts));});
test('calendar progresses; archived drafts retained',()=>{const s=createGame();runTrial(s,f);for(let i=0;i<13;i++)advanceWeek(s);assert.equal(calendar(s).season,'Summer');assert.equal(s.trials[0].status,'archived');assert.doesNotThrow(()=>runTrial(s,f));});
test('seed reproducibility and stock bounds over 10 years',()=>{function play(){const s=createGame(8888);const t=runTrial(s,f);const p=launch(s,t.id,opts);for(let i=0;i<520;i++){advanceWeek(s);assert.ok(p.stock>=0&&p.sold<=30&&p.awareness>=0&&p.awareness<=100);}return s;}const a=play();assert.deepEqual(a,play());assert.equal(calendar(a).year,11);assert.ok(a.events.length>0);});
test('advanced trial budgets are per product, not pooled',()=>{const s=createGame();setupCareerFixture(s,3);const t=runTrial(s,f);runTrial(s,f);runTrial(s,f);assert.throws(()=>runTrial(s,f));launch(s,t.id,{...opts,quantity:30});assert.equal(s.trials[1].status,'archived');assert.doesNotThrow(()=>runTrial(s,f));});
test('packaging unlocks protect new launches and retain old products',()=>{
 const s=createGame(),t=runTrial(s,f);
 assert.equal(packagingAccess(s,'bottles','basic50'),true);
 assert.equal(packagingAccess(s,'bottles','premium50'),false);
 assert.equal(packagingAccess(s,'caps','metal'),false);
 const premium={...opts,components:{...opts.components,bottles:'premium50',caps:'metal'}};
 const before=structuredClone(s);assert.throws(()=>launch(s,t.id,premium),/Packaging locked/);assert.deepEqual(s,before);
 setupCareerFixture(s,2);assert.equal(packagingAccess(s,'caps','metal'),true);assert.equal(packagingAccess(s,'bottles','premium50'),true);assert.equal(packagingAccess(s,'bottles','basic100'),false);
 const product=launch(s,t.id,premium);assert.equal(product.components.caps,'metal');assert.equal(product.components.bottles,'premium50');
 setupCareerFixture(s,3);assert.equal(packagingAccess(s,'bottles','basic100'),true);
});

test('new releases require 30 whole bottles at every facility, across both sprite sheets',()=>{
 for(let level=1;level<=5;level++){
  for(const bottles of level>=3?['basic50','basic100']:['basic50']){
   const s=createGame();setupCareerFixture(s,level);
   const trial=runTrial(s,f),before=structuredClone(s);
   const batch={...opts,components:{...opts.components,bottles}};
   for(const quantity of [0,1,10,29,29.5,30.1]){
    const invalid={...batch,quantity};
    if(Number.isInteger(quantity)&&quantity>0)assert.equal(quoteProduction(f,invalid,s).canProduceNow,false);
    assert.throws(()=>launch(s,trial.id,invalid),/Minimum launch/);
    assert.deepEqual(s,before);
   }
   const q=quoteProduction(f,batch,s);
   assert.equal(q.minimumLaunchBottles,30);assert.equal(q.canProduceNow,true);
   const p=launch(s,trial.id,batch);
   assert.equal(p.stock,30);assert.equal(s.cash,before.cash-q.cost);
   assert.ok(!('capacityUsed' in s.economy));
  }
 }
});

test('all 30 reusable designs support both fills at any lab tier',async()=>{
 const {PACKAGING}=await import('../src/config.mjs');
 const s=createGame();s.level=5;
 const common=quoteProduction(f,opts,s);
 assert.equal(s.progression.labTier,1);
 assert.equal(common.packaging,Math.round((.6+.8)*30*(1-common.discount.total)*100)/100);
 for(const [id,item] of Object.entries(PACKAGING.bottles)){
  assert.ok(!('volume' in item)&&!('cost' in item));
  assert.equal(packagingAccess(s,'bottles',id),true);
  const o={...opts,components:{...opts.components,bottles:id}};
  for(const volume of [50,100]){
   const q=quoteProduction(f,{...o,volume},s);
   assert.equal(q.volume,volume);
   assert.equal(q.canProduceNow,true);
   assert.equal(q.packaging,common.packaging);
   assert.equal(q.cashCost,quoteProduction(f,{...opts,volume},s).cashCost);
   assert.equal(q.solvent,common.solvent*volume/50);
   assert.equal(q.rawCost,common.rawCost*volume/50);
   for(const id in q.used)assert.equal(q.used[id],common.used[id]*volume/50);
  }
 }
});
test('an unlocked design remains reusable across releases without any bottle purchase',()=>{
 const s=createGame();setupCareerFixture(s,3);s.progression.labTier=1;s.cash=1e6;
 const batch={...opts,components:{...opts.components,bottles:'basic100'}};
 for(const quantity of [30,750,2000]){
  if(s.releases===2)for(let i=0;i<4;i++)advanceWeek(s);
  const t=runTrial(s,f),cash=s.cash,q=quoteProduction(f,{...batch,quantity},s);
  const p=launch(s,t.id,{...batch,quantity});
  assert.equal(p.components.bottles,'basic100');
  assert.equal(p.stock,quantity);assert.equal(s.cash,cash-q.cashCost);
  assert.equal(p.volume,50);
 }
 assert.equal(s.products.length,3);
 assert.ok(s.economy.ledger.every(x=>['trial','production','sale'].includes(x.type)));
});

test('level one can launch two different fills with the same design and no extra design fee',()=>{
 const s=createGame();
 const one=launch(s,runTrial(s,f).id,{...opts,volume:50});
 for(let w=0;w<4;w++)advanceWeek(s);
 const two=launch(s,runTrial(s,f).id,{...opts,volume:100,price:45});
 assert.equal(one.volume,50);assert.equal(two.volume,100);
 assert.equal(one.components.bottles,two.components.bottles);
 assert.ok(two.unitCost>one.unitCost);assert.equal(two.stock,30);
 assert.equal(s.progression.labTier,1);
});
test('unsupported or unaffordable fills cannot consume the trial or debit cash',()=>{
 const s=createGame(),t=runTrial(s,f);
 s.cash=quoteProduction(f,opts,s).cost;
 const before=structuredClone(s);
 for(const volume of [0,-1,25,75,101,'100',null,NaN]){
  assert.throws(()=>quoteProduction(f,{...opts,volume},s),/50 ml/);
  assert.throws(()=>launch(s,t.id,{...opts,volume}),/50 ml/);
 }
 assert.throws(()=>launch(s,t.id,{...opts,volume:100}),/cash/);
 assert.deepEqual(s,before);
 assert.equal(launch(s,t.id,{...opts,volume:50}).volume,50);
});

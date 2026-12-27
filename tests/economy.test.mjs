import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,buyMaterial,runTrial,launch,restock,advanceWeek,quoteProduction,financeView,facilityView,liquidateMaterial,startResearch,promote,upgradeLab,downgradeLab,reprice} from '../src/engine.mjs';
import {setupCareerFixture} from '../src/dev-scenarios.mjs';
import {sellFinished} from '../src/economy.mjs';
const f=[{id:'lemon',layer:'top',ul:5000},{id:'lavender',layer:'heart',ul:5000},{id:'cedarwood_accord',layer:'base',ul:10000}];
const opts={name:'Economy',volume:50,quantity:10,price:25,components:{bottles:'basic50',caps:'plastic',labels:'none',sprayers:'basic',boxes:'none'}};
const round=n=>Math.round(n*100)/100;
const game=()=>{const s=createGame(),t=runTrial(s,f);return {s,t};};
test('purchase is inventory not expense; trial consumes stock without paying for it twice',()=>{
 const s=createGame(),before=financeView(s);
 const payment=buyMaterial(s,'lemon',10000);
 let v=financeView(s);assert.equal(v.cash,round(before.cash-payment));assert.equal(v.netProfit,0);assert.equal(v.rawInventory,round(before.rawInventory+payment));
 const t=runTrial(s,f);v=financeView(s);
 assert.equal(v.cash,round(before.cash-payment-t.cashCost));assert.equal(v.netProfit,-t.cost);
 assert.equal(round(before.rawInventory+payment-v.rawInventory),round(t.cost-t.cashCost));
});
test('production converts assets; no immediate COGS and no double cash cost',()=>{
 const {s,t}=game(),before=financeView(s),q=quoteProduction(f,opts,s);
 const p=launch(s,t.id,opts),v=financeView(s);
 assert.equal(v.cash,round(before.cash-q.cashCost));assert.equal(v.rawInventory,round(before.rawInventory-q.rawCost));
 assert.equal(v.finishedInventory,q.cost);assert.equal(v.netProfit,before.netProfit);assert.equal(p.unitCost,q.unitCost);
});
test('weighted average uses only unsold inventory; final sale fully clears stock value',()=>{
 const {s,t}=game(),p=launch(s,t.id,opts);
 const initial=p.inventoryValue;
 const first=sellFinished(s,p,7);
 assert.equal(first.cogs,round(initial/100*7/10));const remaining=p.inventoryValue;
 const q=quoteProduction(f,{...opts,quantity:25},s);
 // replenish raw ingredients for bulk if necessary
 for(const [id,ul] of Object.entries(q.shortages))buyMaterial(s,id,ul);
 const q2=quoteProduction(f,{...opts,quantity:25},s);
 restock(s,p.id,25);
 assert.equal(p.stock,28);assert.equal(p.inventoryValue,remaining+Math.round(q2.cost*100));
 assert.equal(p.unitCost,p.inventoryValue/100/28);
 const last=sellFinished(s,p,28);assert.equal(p.inventoryValue,0);assert.equal(p.stock,0);
 assert.equal(round(first.cogs+last.cogs),round(initial/100+q2.cost));
 assert.equal(financeView(s).products[0].grossProfit,round(35*25-initial/100-q2.cost));
});
test('capacity shared across launch and restocks; failed restock atomic; next week resets',()=>{
 const {s,t}=game(),p=launch(s,t.id,opts);
 for(const [id,ul] of Object.entries(quoteProduction(f,{...opts,quantity:30},s).shortages))buyMaterial(s,id,ul);
 restock(s,p.id,30);assert.equal(facilityView(s).remaining,0);
 const state=structuredClone(s);assert.throws(()=>restock(s,p.id,1),/capacity/);assert.deepEqual(s,state);
 advanceWeek(s);assert.equal(facilityView(s).remaining,40);
});
test('100ml takes double production capacity; upgrades change capacity and upkeep',()=>{
 const s=createGame();setupCareerFixture(s,3);const t=runTrial(s,f),o={...opts,volume:100,quantity:20,components:{...opts.components,bottles:'basic100'}};
 for(const [id,ul] of Object.entries(quoteProduction(f,o,s).shortages))buyMaterial(s,id,ul);
 launch(s,t.id,o);assert.equal(facilityView(s).used,40);assert.equal(facilityView(s).remaining,120);
 const r=advanceWeek(s);assert.equal(r.upkeep.expense,9);
});
test('overhead in arrears never causes negative cash; downgrade and liquidation recovery',()=>{
 const s=createGame();setupCareerFixture(s,3);s.cash=2;
 const a=advanceWeek(s);assert.equal(s.cash,0);assert.equal(a.upkeep.arrears,7);
 downgradeLab(s);downgradeLab(s);assert.equal(facilityView(s).weeklyUpkeep,0);
 const v=financeView(s),raised=liquidateMaterial(s,'lemon',50000);assert.ok(raised>7);
 assert.equal(financeView(s).netProfit,round(v.netProfit+raised-(v.rawInventory-financeView(s).rawInventory)));
 const b=advanceWeek(s);assert.equal(b.upkeep.cashPaid,7);assert.equal(b.upkeep.expense,0);assert.equal(b.upkeep.arrears,0);
});
test('bulk and business discounts bounded; no change to scent quality',()=>{
 const {s,t}=game(),small=quoteProduction(f,opts,s),big=quoteProduction(f,{...opts,quantity:40},s);
 assert.ok(big.packaging/40<small.packaging/10);s.progression.skills.business=100;
 const huge=quoteProduction(f,{...opts,quantity:500},s);assert.ok(huge.discount.total<.16);assert.equal(huge.discount.skill,.06);
 const p=launch(s,t.id,opts);assert.deepEqual(p.profile,t.profile);
});
test('ledger tracks sales, R&D, marketing and capital separately; price can create loss',()=>{
 const {s,t}=game(),p=launch(s,t.id,opts);startResearch(s,'olfactory_basics');promote(s,p.id,'community');
 reprice(s,p.id,1);sellFinished(s,p,1);
 let v=financeView(s);assert.ok(v.grossProfit<0);assert.equal(v.categories.marketing.expense,8);assert.equal(v.categories.research.expense,18);
 s.level=2;s.progression.xp=100;upgradeLab(s);v=financeView(s);
 assert.equal(v.categories.lab_upgrade.expense,0);assert.equal(v.categories.lab_upgrade.cash,-250);
 assert.equal(round(v.openingCash+v.cashFlow),v.cash);
});
test('legacy opening balance and remaining stock valuation; JSON deterministic',()=>{
 const {s,t}=game(),p=launch(s,t.id,opts);delete s.economy;delete p.inventoryValue;delete p.accountedRevenue;delete p.costOfSales;
 const v=financeView(s);assert.equal(v.cashFlow,0);assert.equal(v.finishedInventory,round(p.stock*p.unitCost));
 const clone=JSON.parse(JSON.stringify(s));assert.deepEqual(advanceWeek(s),advanceWeek(clone));assert.deepEqual(financeView(s),financeView(clone));
});
test('conservation over 104 weeks of sales, production and purchasing',()=>{
 const {s,t}=game(),p=launch(s,t.id,opts),opening=financeView(s);
 for(let w=0;w<104;w++){
  if(p.stock<5&&s.cash>200){
   const q=quoteProduction(f,{...opts,quantity:10},s);for(const [id,ul] of Object.entries(q.shortages))buyMaterial(s,id,ul);
   restock(s,p.id,10);
  }
  advanceWeek(s);
  const v=financeView(s);assert.equal(round(v.openingCash+v.cashFlow),v.cash);
  assert.ok(v.rawInventory>=0&&v.finishedInventory>=0&&s.cash>=0);
  assert.equal(p.unitsProduced,p.stock+p.sold);
  assert.equal(round(v.revenue-v.cogs),v.grossProfit);
  // No facility capex or debt in this home-industry scenario.
  assert.equal(round(v.cash+v.rawInventory+v.finishedInventory),round(opening.cash+opening.rawInventory+opening.finishedInventory+v.netProfit-opening.netProfit));
 }
});
test('quote reports required cash, shortages, capacity and potential margin before committing',()=>{
 const {s,t}=game(),o={...opts,quantity:40},state=structuredClone(s),q=quoteProduction(f,o,s);
 assert.ok(Object.keys(q.shortages).length);assert.equal(q.canProduceNow,false);assert.equal(q.fundingNeeded,round(q.cashCost+q.missingMaterialCost));
 assert.equal(q.grossProfitIfSoldOut,round(40*25-q.cost));assert.deepEqual(s,state);
 for(const [id,ul] of Object.entries(q.shortages))buyMaterial(s,id,ul);
 assert.equal(quoteProduction(f,o,s).canProduceNow,true);launch(s,t.id,o);
});
test('overpricing depresses demand and does not change technical quality',()=>{
 const {s,t}=game(),p=launch(s,t.id,opts),other=structuredClone(s);
 reprice(other,p.id,85);const a=advanceWeek(s),b=advanceWeek(other);
 assert.ok(a.results[0].demand>b.results[0].demand);
 assert.deepEqual(s.products[0].profile,other.products[0].profile);
});

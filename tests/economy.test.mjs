import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,buyMaterial,materialAccessPrice,quoteTrial,runTrial,launch,restock,advanceWeek,quoteProduction,financeView,facilityView,startResearch,promote,upgradeLab,downgradeLab,reprice} from '../src/engine.mjs';
import {setupCareerFixture} from '../src/dev-scenarios.mjs';
import {sellFinished} from '../src/economy.mjs';
const f=[{id:'lemon',layer:'top',ul:5000},{id:'lavender',layer:'heart',ul:5000},{id:'cedarwood_accord',layer:'base',ul:10000}];
const opts={name:'Economy',quantity:30,price:25,components:{bottles:'basic50',caps:'plastic',labels:'none',sprayers:'basic',boxes:'none'}};
const round=n=>Math.round(n*100)/100;
const game=()=>{const s=createGame(),t=runTrial(s,f);return {s,t};};
test('material access is permanent and trial charges only actual formula and fees',()=>{
 const s=createGame(),before=financeView(s);setupCareerFixture(s,3);
 const price=materialAccessPrice('oud_accord'),payment=buyMaterial(s,'oud_accord');
 assert.equal(payment,price);assert.ok(s.materialCollection.includes('oud_accord'));
 let v=financeView(s);assert.equal(v.cash,round(before.cash-payment));assert.equal(v.netProfit,-payment);
 const copy=structuredClone(s);assert.throws(()=>buyMaterial(s,'oud_accord'),/already owned/);assert.deepEqual(s,copy);
 const q=quoteTrial(f),t=runTrial(s,f);v=financeView(s);
 assert.equal(t.cost,q.cashCost);assert.equal(v.cash,round(before.cash-payment-t.cost));assert.equal(v.netProfit,round(-payment-t.cost));assert.deepEqual(s.materialCollection,copy.materialCollection);assert.equal(s.inventory,undefined);
});
test('production converts assets; no immediate COGS and no double cash cost',()=>{
 const {s,t}=game(),before=financeView(s),q=quoteProduction(f,opts,s);
 const p=launch(s,t.id,opts),v=financeView(s);
 assert.equal(v.cash,round(before.cash-q.cashCost));assert.deepEqual(s.materialCollection,game().s.materialCollection);
 assert.equal(v.finishedInventory,q.cost);assert.equal(v.netProfit,before.netProfit);assert.equal(p.unitCost,q.unitCost);
});
test('weighted average uses only unsold inventory; final sale fully clears stock value',()=>{
 const {s,t}=game(),p=launch(s,t.id,opts);
 const initial=p.inventoryValue;
 const first=sellFinished(s,p,7);
 assert.equal(first.cogs,round(initial/100*7/30));const remaining=p.inventoryValue;
 const q2=quoteProduction(f,{...opts,quantity:10},s);
 restock(s,p.id,10);
 assert.equal(p.stock,33);assert.equal(p.inventoryValue,remaining+Math.round(q2.cost*100));
 assert.equal(p.unitCost,p.inventoryValue/100/33);
 const last=sellFinished(s,p,33);assert.equal(p.inventoryValue,0);assert.equal(p.stock,0);
 assert.equal(round(first.cogs+last.cogs),round(initial/100+q2.cost));
 assert.equal(financeView(s).products[0].grossProfit,round(40*25-initial/100-q2.cost));
});
test('large batches and additional production depend on funds, not a weekly allowance',()=>{
 const {s,t}=game(),o={...opts,quantity:100};
 const before=s.cash,q=quoteProduction(f,o,s);
 assert.equal(q.canProduceNow,true);assert.ok(!('capacity' in q));
 const p=launch(s,t.id,o);assert.equal(p.stock,100);assert.equal(s.cash,before-q.cost);
 restock(s,p.id,50);assert.equal(p.stock,150);assert.equal(s.week,0);
 const state=structuredClone(s);assert.throws(()=>restock(s,p.id,900),/cash/);assert.deepEqual(s,state);
});
test('old fully used counters do not prevent same-week releases or change the ledger',()=>{
 const {s,t}=game();s.economy.capacityUsed=40;s.economy.capacityWeek=s.week;
 const money=s.cash,ledger=structuredClone(s.economy.ledger);
 const restored=JSON.parse(JSON.stringify(s));
 assert.deepEqual(facilityView(restored),{tier:1,weeklyUpkeep:0});
 assert.equal(restored.cash,money);assert.deepEqual(restored.economy.ledger,ledger);
 assert.ok(!('capacityUsed' in restored.economy)&&!('capacityWeek' in restored.economy));
 assert.equal(launch(restored,t.id,{...opts,quantity:80}).stock,80);
});
test('a funded launch with design 21 can exceed 640 bottles and still pays upkeep',()=>{
 const s=createGame();setupCareerFixture(s,3);s.cash=100000;
 const t=runTrial(s,f),o={...opts,quantity:750,components:{...opts.components,bottles:'basic100'}};
 const q=quoteProduction(f,o,s),cash=s.cash;
 assert.equal(q.canProduceNow,true);
 assert.equal(launch(s,t.id,o).stock,750);assert.equal(s.cash,cash-q.cost);
 const r=advanceWeek(s);assert.equal(r.upkeep.expense,9);
});
test('overhead in arrears never causes negative cash; downgrade and arrears recovery',()=>{
 const s=createGame();setupCareerFixture(s,3);s.cash=2;
 const a=advanceWeek(s);assert.equal(s.cash,0);assert.equal(a.upkeep.arrears,7);
 downgradeLab(s);downgradeLab(s);assert.equal(facilityView(s).weeklyUpkeep,0);
 s.cash=10; // fixture: revenue arrives while arrears remain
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
   restock(s,p.id,10);
  }
  advanceWeek(s);
  const v=financeView(s);assert.equal(round(v.openingCash+v.cashFlow),v.cash);
  assert.ok(v.finishedInventory>=0&&s.cash>=0);
  assert.equal(p.unitsProduced,p.stock+p.sold);
  assert.equal(round(v.revenue-v.cogs),v.grossProfit);
  // No facility capex or debt in this home-industry scenario.
  assert.equal(round(v.cash+v.finishedInventory),round(opening.cash+opening.finishedInventory+v.netProfit-opening.netProfit));
 }
});
test('quote reports total cash and margin without raw stock',()=>{
 const {s,t}=game(),o={...opts,quantity:40},state=structuredClone(s),q=quoteProduction(f,o,s);
 assert.equal(q.missingMaterials.length,0);assert.equal(q.canProduceNow,true);assert.equal(q.fundingNeeded,q.cost);assert.equal(q.cashCost,q.cost);
 assert.equal(q.grossProfitIfSoldOut,round(40*25-q.cost));assert.deepEqual(s,state);
 assert.equal(quoteProduction(f,o,s).canProduceNow,true);launch(s,t.id,o);
});
test('legacy raw balance converts exactly once and restores previously purchased materials',()=>{
 const s=createGame();delete s.materialCollection;s.inventory={lemon:1000,oud_accord:0};s.economy.version=1;s.economy.rawValue={lemon:123};s.economy.ledger.push({week:0,type:'material_purchase',cash:0,income:0,expense:0,materialId:'oud_accord'});
 const before=s.cash;financeView(s);assert.equal(s.cash,round(before+1.23));assert.ok(s.materialCollection.includes('oud_accord'));assert.equal(s.inventory,undefined);
 const copy=JSON.parse(JSON.stringify(s));financeView(copy);assert.deepEqual(copy,s);
});
test('overpricing depresses demand and does not change technical quality',()=>{
 const {s,t}=game(),p=launch(s,t.id,opts),other=structuredClone(s);
 reprice(other,p.id,85);const a=advanceWeek(s),b=advanceWeek(other);
 assert.ok(a.results[0].demand>b.results[0].demand);
 assert.deepEqual(s.products[0].profile,other.products[0].profile);
});
test('integer charges match preview, cash ledger and profit across starter batch sizes',()=>{
 for(let quantity=30;quantity<=100;quantity++){
  const s=createGame(456),before=s.cash,quote=quoteTrial(f),t=runTrial(s,f);
  assert.ok(Number.isInteger(quote.cashCost));assert.equal(before-s.cash,quote.cashCost);
  const options={...opts,quantity},q=quoteProduction(f,options,s),cash=s.cash;
  assert.ok(Number.isInteger(q.cost));const p=launch(s,t.id,options);
  assert.equal(cash-s.cash,q.cost);assert.equal(p.inventoryValue,q.cost*100);
  assert.equal(sellFinished(s,p,quantity).grossProfit,q.grossProfitIfSoldOut);
 }
});
test('underfunded production and fractional prices cannot debit or consume a trial',()=>{
 const {s,t}=game(),q=quoteProduction(f,opts,s);
 s.cash=q.cost-1;const before=structuredClone(s);
 assert.throws(()=>launch(s,t.id,opts),/cash/);assert.deepEqual(s,before);
 s.cash=q.cost;assert.throws(()=>launch(s,t.id,{...opts,price:12.2}),/price/);
 assert.equal(launch(s,t.id,opts).stock,opts.quantity);assert.equal(s.cash,0);
});

test('100 ml costs carry through restock and the market values the larger fill at a higher price',()=>{
 const {s,t}=game(),other=structuredClone(s);
 const high={...opts,price:45};
 const large=launch(s,t.id,{...high,volume:100});
 const small=launch(other,t.id,{...high,volume:50});
 assert.equal(large.packagingPrestige,small.packagingPrestige);
 const cash=s.cash;
 restock(s,large.id,10);
 assert.equal(cash-s.cash,quoteProduction(f,{...high,volume:100,quantity:10},s).cashCost);
 restock(other,small.id,10);
 assert.ok(advanceWeek(s).results[0].demand>advanceWeek(other).results[0].demand);
});

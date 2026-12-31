import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/engine.mjs';
const weeks=(s,n)=>Array.from({length:n},()=>E.advanceWeek(s));
const recipe=b=>{
 const [lead,base]=b.targets.map(([min,max])=>(min+max)*500);
 return [{id:b.lead,layer:'heart',ul:lead},{id:b.base,layer:'base',ul:base},{id:'lemon',layer:'top',ul:20000-lead-base}];
};
const pick=(s,kind='local')=>E.jobBoard(s).find(b=>b.kind===kind);
const accept=(s,kind)=>E.takeJob(s,pick(s,kind).id);
const finish=s=>E.submitJob(s,recipe(s.jobs.active));
const restore=s=>JSON.parse(JSON.stringify(s));

test('old profile migrates without deleting work or consuming market randomness',()=>{
 const s=E.createGame(),rng=s.rng;
 const t=E.runTrial(s,recipe(pick(s)));
 delete s.jobs;
 const board=E.jobBoard(s);
 assert.equal(s.rng,rng);assert.deepEqual(E.jobBoard(restore(s)),board);
 assert.equal(s.trials[0],t);
 assert.equal(E.perfumerProfile(s).completed,0);
});
test('brief validation, no invoice for revisions, no duplicate payouts or slot consumption',()=>{
 const s=E.createGame();s.releases=1;
 const a=accept(s);const f=recipe(a);
 const before=restore(s);
 assert.throws(()=>accept(s,'contest'));
 assert.throws(()=>E.submitJob(s,f.slice(1)));
 assert.throws(()=>E.submitJob(s,[{id:'lemon',layer:'top',ul:20000}]));
 assert.throws(()=>E.submitJob(s,[...f.slice(0,2),{...f[2],id:'orris_butter'}]));
 assert.ok(E.previewJob(s,f).ready);assert.deepEqual(s,before);
 const r=finish(s);assert.equal(r.result,'paid');assert.equal(s.cash,3500+a.fee);
 assert.equal(s.progression.xp,0);assert.equal(r.learning.rp,0);assert.ok(E.perfumerProfile(s).reputation>=8);assert.equal(s.releases,1);
 assert.equal(s.trials.length+s.products.length,0);assert.equal(s.progression.rp,before.progression.rp);
 assert.throws(()=>E.submitJob(s,f));assert.throws(()=>accept(s));
 const v=E.financeView(s);assert.equal(v.revenue,0);assert.equal(v.netProfit,a.fee);
});
test('cross-month deadline and declined offers survive reloads',()=>{
 const s=E.createGame();accept(s);finish(s);weeks(s,3);
 const job=accept(s,'contest');s.jobs.active.draft=recipe(job);
 const x=restore(s);weeks(x,1);assert.equal(x.jobs.active.id,job.id);assert.deepEqual(x.jobs.active.draft,recipe(job));
 const offer=pick(x,'offer');E.takeJob(x,offer.id,true);assert.throws(()=>E.takeJob(x,offer.id));
 const reports=weeks(x,3);assert.equal(reports.at(-1).jobs.expired,job.house);assert.equal(x.jobs.active,null);
 assert.throws(()=>E.submitJob(x,recipe(job)));
 assert.equal(x.jobs.history.at(-1).result,'expired');
 assert.throws(()=>E.takeJob(x,job.id));
});
test('both hiring results and contest outcomes are stable across save/reload',()=>{
 const decisions=new Set(),results=new Set();
 for(let i=0;i<30;i++){
  const s=E.createGame(i),c=restore(s);
  const result=accept(s,'select').status;
  decisions.add(result);assert.equal(accept(c,'select').status,result);
  if(result==='taken')E.cancelJob(s);
  assert.throws(()=>accept(s,'select'));
  accept(s,'contest');const twin=restore(s),r=finish(s);
  results.add(r.result);assert.deepEqual(finish(twin),r);
  assert.equal(s.cash,3500+(r.result==='paid'?r.fee:0));
 }
 assert.equal(results.size,2);assert.equal(decisions.size,2);
});
test('earned international offers borrow rare materials and pay eight weekly royalties',()=>{
 const houses=new Set();
 for(let i=0;i<16;i++){
  const s=E.createGame(i);
  for(let m=0;m<3;m++){accept(s);finish(s);weeks(s,E.calendar(s).weeksUntilReset);}
  const offer=accept(s,'offer');houses.add(offer.house);
  const before=s.materialCollection.slice();
  assert.ok(E.jobMaterials(s).some(m=>m.id===offer.lead));
  const entry=finish(s);assert.equal(entry.royalty,3);assert.deepEqual(s.materialCollection,before);
  assert.equal(entry.lead,offer.lead);
  if(offer.house!=='Doir')assert.throws(()=>E.runTrial(s,entry.formula),/not owned/);
  const cash=s.cash,reports=weeks(s,9);
  assert.ok(reports[7].jobs.royalties>0);assert.equal(reports[8].jobs.royalties,0);
  assert.equal(s.cash-cash,entry.earned);
  assert.equal(E.financeView(s).categories.royalty.income,entry.earned);
  assert.equal(E.financeView(s).netProfit,s.cash-3500);
 }
 assert.equal(houses.size,3);
});
test('four consecutive shortfalls, paused upkeep, debt settled once and brand reopened',()=>{
 const s=E.createGame();s.cash=0;s.economy.openingCash=0;s.progression.labTier=5;
 weeks(s,3);assert.equal(s.jobs.bankrupt,false);
 assert.equal(E.advanceWeek(s).jobs.change,'bankrupt');
 assert.equal(E.advanceWeek(s).upkeep.expense,0);assert.equal(s.economy.arrears,14000);
 assert.throws(()=>E.runTrial(s,recipe(pick(s))),/bangkrut/);
 accept(s);const r=finish(s);assert.equal(r.settled,140);assert.equal(s.jobs.bankrupt,true);
 weeks(s,4);assert.equal(s.economy.arrears,0);accept(s);assert.equal(finish(s).change,'reopened');
 assert.equal(s.jobs.bankrupt,false);assert.equal(E.advanceWeek(s).upkeep.expense,35);
 assert.equal(E.financeView(s).netProfit,s.cash);assert.equal(E.financeView(s).cashFlow,s.cash);
 assert.ok(E.runTrial(s,recipe(pick(s))));
});
test('remaining stock or a funded candidate protects a cash-poor business',()=>{
 const s=E.createGame(),f=[{id:'lemon',ul:20000,layer:'top'}];
 const target=E.businessView(s).minimum;s.cash=target;
 const t=E.runTrial(s,f);assert.equal(E.businessView(s).deficit,0);
 E.launch(s,t.id,{name:'Lemon',price:10000,quantity:30,components:{bottles:'basic50',caps:'plastic',labels:'none',sprayers:'basic',boxes:'none'}});
 assert.equal(s.cash,0);assert.equal(E.businessView(s).atRisk,false);
 weeks(s,4);assert.equal(s.jobs.badWeeks,0);
});
test('one year of monthly releases alongside commissions stays balanced after reloads',()=>{
 let s=E.createGame(87);
 const opts={name:'Rona',quantity:30,price:32,components:{bottles:'basic50',caps:'plastic',labels:'paper',sprayers:'basic',boxes:'none'}};
 const personal=recipe(pick(s));
 for(let w=0;w<52;w++){
  if(E.calendar(s).weekOfMonth===1){
   const t=E.runTrial(s,personal);
   accept(s);finish(s);
   if(pick(s,'offer')){accept(s,'offer');finish(s);}
   E.launch(s,t.id,opts);assert.equal(s.releases,1);
  }
  E.advanceWeek(s);
  if(w%4===0)s=restore(s);
 }
 const v=E.financeView(s),p=E.perfumerProfile(s);
 assert.equal(s.products.length,12);assert.equal(p.completed,23);
 assert.equal(v.cash,v.openingCash+v.cashFlow);
 assert.equal(v.categories.contract_fee.income,p.fees);
 assert.equal(v.categories.royalty.income,p.royalties);
 assert.equal(v.revenue,s.products.reduce((n,x)=>n+x.revenue,0));
 assert.ok(p.signature);assert.ok(!s.jobs.bankrupt);
});
test('a legacy bankrupt brand can immediately afford the cheaper batch without losing cash',()=>{
 const s=E.createGame();s.jobs.bankrupt=true;s.jobs.badWeeks=4;s.cash=380;
 const before=structuredClone(s.economy.ledger);
 E.syncBusiness(s);
 assert.equal(s.jobs.bankrupt,false);assert.equal(s.jobs.badWeeks,0);
 assert.equal(s.cash,380);assert.deepEqual(s.economy.ledger,before);
 assert.equal(E.businessView(s).deficit,0);
});

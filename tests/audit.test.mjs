import assert from 'node:assert/strict';
import test from 'node:test';
import * as E from '../src/engine.mjs';
import * as Private from '../src/private.mjs';
import * as Live from '../src/bespoke.mjs';
import {encodeSave,decodeSave} from '../web/save.mjs';
const f=[{layer:'top',id:'lemon',ul:5000},{layer:'heart',id:'green_tea_accord',ul:10000},{layer:'base',id:'patchouli',ul:5000}];
const opts={name:'Senja & ☂',quantity:30,price:28,components:{bottles:'basic50',caps:'plastic',sprayers:'basic',labels:'paper',boxes:'none'}};
const release=s=>E.launch(s,E.runTrial(s,f).id,opts);
const advance=(s,n)=>{for(let i=0;i<n;i++)E.advanceWeek(s);};

test('a quote cannot promise a release after the last slot or with an invalid price',()=>{
 const s=E.createGame();
 for(const price of [0,10.01,10001])assert.equal(E.quoteProduction(f,{...opts,price},s).canProduceNow,false);
 release(s);
 assert.equal(E.quoteProduction(f,opts,s).canProduceNow,false);
 E.startResearch(s,'production_management');advance(s,2);
 assert.equal(E.quoteProduction(f,opts,s).canProduceNow,true);
 release(s);assert.equal(E.quoteProduction(f,opts,s).canProduceNow,false);
 advance(s,2);assert.equal(E.quoteProduction(f,opts,s).canProduceNow,true);
});
test('arrears are paid from live and private fees, without duplicate expense or payment',()=>{
 const s=E.createGame();s.cash=0;s.economy.openingCash=0;s.progression.labTier=5;
 advance(s,4);assert.equal(s.jobs.bankrupt,true);assert.equal(s.economy.arrears,14000);
 const l=Live.start(s);
 l.draft=[{id:l.lead,layer:'heart',ul:10000},{id:l.base,layer:'base',ul:5000},{id:l.vote,layer:'top',ul:5000}];
 const first=Live.deliver(s);
 assert.equal(first.settled,first.fee);assert.equal(s.cash,0);assert.equal(s.economy.arrears,(140-first.fee)*100);
 assert.throws(()=>Live.deliver(s));
 const type=Private.begin(s,Private.letters(s).find(o=>o.kind==='notes').id),letter=Private.current(s,type);
 letter.draft=letter.targets.map((t,i)=>({id:t.ids[0],layer:t.layer,ul:[6000,8000,6000][i]}));
 const second=Private.deliver(s,type);assert.throws(()=>Private.deliver(s,type));
 assert.equal(second.settled,140-first.fee);assert.equal(s.economy.arrears,0);
 assert.equal(s.cash,first.fee+second.amount-140);
 const v=E.financeView(s);assert.equal(v.cashFlow,s.cash);assert.equal(v.netProfit,s.cash);
 advance(s,1);assert.equal(s.cash,v.cash);
});
test('sufficient private income reopens a brand exactly once with no extra time step',()=>{
 const s=E.createGame();s.cash=0;s.economy.openingCash=0;advance(s,4);
 const kind=Private.begin(s,'memory-1');
 Private.current(s,kind).draft=f.map((x,i)=>({...x,id:['lavender','jasmine_accord','cedarwood_accord'][i],ul:[6000,8000,6000][i]}));
 s.cash=E.businessView(s).minimum-1;
 Private.deliver(s,kind);
 assert.equal(s.jobs.bankrupt,false);assert.equal(s.events.filter(e=>e.type==='reopened').length,1);
});
test('old plain saves and compact saves retain drafts, reviews, histories, RNG and transaction details',()=>{
 const s=E.createGame(77);
 for(let i=0;i<25;i++){release(s);advance(s,E.calendar(s).weeksUntilReset);}
 const o=Private.letters(s)[0];Private.current(s,Private.begin(s,o.id)).draft=f.slice(0,1);
 Live.start(s).draft=f.slice(1);E.takeJob(s,s.jobs.board.find(b=>b.kind==='local').id);
 const data={game:s,draft:f,report:E.advanceWeek(s),brand:'Été 🌺',tab:'letters'};
 const old=JSON.stringify(data),packed=encodeSave(data);
 assert.equal(JSON.stringify(decodeSave(old)),old);assert.ok(packed.length<old.length*.8);
 const restored=decodeSave(packed);assert.equal(JSON.stringify(restored),old);
 assert.notStrictEqual(restored.game.trials[0].profile,restored.game.products[0].profile);
 advance(s,10);advance(restored.game,10);assert.equal(JSON.stringify(restored.game),JSON.stringify(s));
 const damaged=JSON.parse(packed);damaged.layouts=[];
 assert.throws(()=>decodeSave(JSON.stringify(damaged)));
});
test('all 44 materials become eligible through the full research tree',()=>{
 const s=E.createGame();s.level=5;s.progression.labTier=5;s.progression.xp=1800;s.progression.rp=500;s.cash=50000;
 release(s);
 const count=E.researchCatalog(s).length;assert.equal(count,14);
 for(let i=0;i<count;i++){
  const item=E.researchCatalog(s).find(x=>x.status==='available');assert.ok(item);
  E.startResearch(s,item.id);advance(s,item.weeks);
 }
 assert.equal(E.materialCatalog(s).length,44);
 for(const m of E.materialCatalog(s)){
  assert.ok(m.eligible,m.id);if(!m.owned)E.buyMaterial(s,m.id);
  assert.throws(()=>E.buyMaterial(s,m.id));
 }
 assert.equal(E.availableMaterials(s).length,44);
});

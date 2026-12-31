import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,advanceWeek,financeView,takeJob} from '../src/engine.mjs';
import {start,request,progress,deliver,estimate} from '../src/bespoke.mjs';
const formula=o=>[{id:o.lead,ul:10000,layer:'heart'},{id:o.base,ul:5000,layer:'base'},{id:o.vote,ul:5000,layer:'top'}];

test('each personal order can use starter materials, pays once, never consumes a release',()=>{
 const s=createGame(),clients=new Set();
 for(let month=0;month<12;month++){
  const o=start(s),before=structuredClone(s);clients.add(o.house);
  o.draft=formula(o);
  assert.equal(estimate(s).bonus,true);
  const entry=deliver(s);
  assert.equal(entry.fee,entry.tip+80);
  assert.equal(s.cash,before.cash+entry.fee);
  assert.equal(s.rng,before.rng);
  for(const k of ['trials','products','jobs','materialCollection','releases'])assert.deepEqual(s[k],before[k]);
  assert.equal(request(s),null);
  assert.throws(()=>deliver(s));assert.throws(()=>start(s));
  assert.equal(financeView(s).categories.bespoke_fee.income,s.cash-3500);
  for(let i=0;i<6&&!request(s);i++)advanceWeek(s);
 }
 assert.equal(clients.size,6);
});
test('no payment for incomplete, wrong-layer, prohibited, locked or overfilled recipes',()=>{
 const s=createGame(),o=start(s);
 const bad=[[],[{...formula(o)[0],ul:20000}],...['vanillin','oud_accord'].map(id=>[...formula(o).slice(0,2),{id,layer:'top',ul:5000}])];
 const layer=formula(o);layer[0].layer='top';bad.push(layer);
 const over=formula(o);over[1].ul=6000;bad.push(over);
 for(const draft of bad){
  o.draft=draft;const before=structuredClone(s);assert.throws(()=>deliver(s));assert.deepEqual(s,before);
 }
});
test('sessions persist across monthly rollover, preserve an active house project and allow ignoring the audience',()=>{
 const s=createGame();s.week=3;takeJob(s,s.jobs.board.find(j=>j.kind==='local').id);
 const project=structuredClone(s.jobs.active),o=start(s);o.draft=formula(o).slice(0,1);
 assert.equal(progress(o).poll,true);
 const loaded=JSON.parse(JSON.stringify(s));loaded.week=4;
 const a=start(loaded);assert.deepEqual(a,o);
 a.draft=formula(a);a.draft[2].id='orange';
 const r=deliver(loaded);assert.equal(r.bonus,false);assert.equal(request(loaded),null);
 assert.deepEqual(loaded.jobs.active,project);
});

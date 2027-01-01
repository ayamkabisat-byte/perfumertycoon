import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../src/engine.mjs';
import * as P from '../src/private.mjs';
import * as L from '../src/bespoke.mjs';
import {encodeSave,decodeSave} from '../web/save.mjs';
const weeks=(s,n)=>Array.from({length:n},()=>E.advanceWeek(s));
const restore=s=>decodeSave(encodeSave({game:s},true)).game;
const row=(id,layer,ul)=>({id,layer,ul});
const rep=s=>E.perfumerProfile(s).reputation;
function contract(s,kind){
 const job=E.jobBoard(s).find(x=>x.kind===kind);
 E.takeJob(s,job.id);
 const [a,b]=job.targets.map(([lo,hi])=>500*(lo+hi));
 return E.submitJob(s,[row(job.lead,'heart',a),row(job.base,'base',b),row('lemon','top',20000-a-b)]);
}
function live(s){
 const o=L.start(s);
 o.draft=[row(o.lead,'heart',10000),row(o.base,'base',5000),row(o.vote,'top',5000)];
 const preview=E.previewLearning(s,{kind:'live',score:L.estimate(s).score});
 const r=L.deliver(s);assert.deepEqual(r.learning,preview);return r.learning;
}
function notes(s){
 const letter=P.letters(s).find(o=>o.kind==='notes');
 const o=P.current(s,P.begin(s,letter.id));
 o.draft=o.targets.map((t,i)=>row(t.ids[0],t.layer,[6000,8000,6000][i]));
 return P.deliver(s,'notes').learning;
}
test('monthly boards and unanswered requests rotate, old IDs cannot be applied twice',()=>{
 const s=E.createGame();contract(s,'local');
 const r=rep(s);
 for(let i=0;i<13;i++){
  const j=E.jobBoard(s)[0],letter=P.letters(s)[0],l=L.request(s);
  weeks(s,E.calendar(s).weeksUntilReset);
  assert.throws(()=>E.takeJob(s,j.id));assert.throws(()=>P.begin(s,letter.id));
  assert.notEqual(P.letters(s)[0].house,letter.house);assert.notEqual(l.house,L.request(s).house);
  assert.equal(rep(s),r);assert.equal(s.progression.xp,0);
 }
});
test('four full weeks after accepting, one penalty per overdue client, no extra payment',()=>{
 const s=E.createGame();contract(s,'local');weeks(s,3);
 const r=rep(s),cash=s.cash,old=P.begin(s,'memory-0');
 P.current(s,old).draft=[row('lemon','top',5000)];L.start(s);
 weeks(s,2);const t=restore(s);
 assert.equal(P.current(t,P.begin(t,'memory-0')).due,7);assert.equal(L.start(t).due,7);
 weeks(t,1);assert.deepEqual(E.deadlines(t).map(d=>d.left),[1,1]);
 const report=E.advanceWeek(t);assert.equal(report.expiredClients.length,2);
 assert.equal(rep(t),r-4);assert.equal(t.cash,cash);assert.equal(t.progression.xp,0);
 assert.throws(()=>P.deliver(t,old));assert.throws(()=>L.deliver(t));
 assert.equal(P.current(t,old),null);assert.equal(P.letters(t)[0].id,'memory-1');
 assert.equal(L.request(t).id,'live-1');assert.equal(E.deadlines(t).length,0);
 weeks(t,2);assert.equal(rep(t),r-4);assert.equal(t.clientHistory.length,2);
});
test('an expired slot cannot reappear during week five or grant negative reputation',()=>{
 const s=E.createGame();weeks(s,8);P.begin(s,'notes-2');L.start(s);
 weeks(s,4);
 assert.equal(rep(s),0);assert.deepEqual(s.clientHistory.map(x=>x.change),[0,0]);assert.equal(L.request(s),null);assert.throws(()=>L.start(s));
 assert.equal(P.letters(s).length,3);assert.throws(()=>P.begin(s,'notes-2'));
 weeks(s,1);assert.equal(P.letters(s).length,4);assert.equal(L.request(s).id,'live-3');
 notes(s);assert.equal(rep(s),1);
});
test('legacy active orders receive one grace window and no XP reset after reload',()=>{
 const s=E.createGame();s.level=4;s.progression.xp=888;
 s.privateOrders={duo:{month:0,draft:[row('orange','top',1000)]},notes:{month:0,draft:[]}};
 const l=L.start(s);delete l.due;delete l.month;s.week=24;
 E.migrateClients(s);assert.equal(E.deadlines(s).length,2);
 const t=restore(s);weeks(t,2);E.migrateClients(t);
 assert.deepEqual(E.deadlines(t).map(d=>d.due),[28,28]);assert.equal(t.progression.xp,888);
 assert.equal(t.level,4);assert.equal(P.current(t,'duo').draft.length,1);
});
test('bonus shared by invitation, Private and LIVE, then reset after 4/4/5 weeks',()=>{
 const s=E.createGame();contract(s,'local');weeks(s,4);
 const r=contract(s,'offer');assert.equal(r.learning.bonus,true);
 assert.equal(r.learning.raw,24);assert.equal(r.learning.rp,4);
 assert.equal(notes(s).bonus,false);assert.equal(live(s).bonus,false);
 const discoveries=s.progression.experienceLog.filter(e=>e.source==='accord_discovery');
 assert.equal(discoveries.reduce((sum,d)=>sum+d.rp,0),1);
 assert.equal(s.progression.rp,14+1);const t=restore(s);
 weeks(t,4);assert.equal(live(t).bonus,true);weeks(t,4);
 assert.equal(notes(t).bonus,false);weeks(t,1);assert.equal(notes(t).bonus,true);
 const before=structuredClone(t);assert.throws(()=>P.deliver(t,'notes'));assert.deepEqual(t,before);
});
test('XP bands, score threshold, RP and unseen contract bonus are quoted without side effects',()=>{
 const s=E.createGame();
 for(const [raw,expected] of [[0,25],[29,3.4],[30,2.5],[129,.58],[130,.5],[900,.5]]){
  s.progression.learning={month:0,raw,carry:49,bonusUsed:false};
  const before=structuredClone(s);
  const q=E.previewLearning(s,{kind:'contest'});
  assert.equal(q.effective,expected);assert.equal(q.rp,2);assert.equal(q.bonus,false);
  assert.equal(E.previewLearning(s,{kind:'duo',score:89}).raw,18);
  assert.equal(E.previewLearning(s,{kind:'duo',score:90}).raw,20);
  assert.equal(E.previewLearning(s,{kind:'select'}).raw,0);
  assert.deepEqual(s,before);
 }
});
test('fractional experience survives reload and level changes exactly once',()=>{
 const s=E.createGame();s.progression.xp=99;
 s.progression.learning={month:0,raw:131,carry:45,bonusUsed:true};
 const t=restore(s),p=live(t);assert.ok(p.effective<1);
 assert.equal(t.progression.xp,100);assert.equal(t.level,2);
 weeks(t,4);assert.equal(E.learningMonth(t).carry,45+Math.round(p.effective*50)-50);
 assert.equal(E.learningMonth(t).raw,0);
 assert.equal(t.events.filter(e=>e.type==='career_level_up').length,1);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {createGame,advanceWeek,financeView,takeJob} from '../src/engine.mjs';
import {start} from '../src/bespoke.mjs';
import {letters,current,begin,review,deliver} from '../src/private.mjs';

const layers=['top','heart','base'];
const row=(id,layer,ml)=>({id,layer,ul:ml*1000});
function solution(o){
 if(!o.refs.length)return o.targets.map((t,i)=>row(t.ids[0],t.layer,[6,8,6][i]));
 if(o.refs.length===1)return [...o.refs[0].ids.map((id,i)=>row(id,layers[i],5)),row(o.targets[0].ids[0],o.targets[0].layer,5)];
 const draft=[];
 for(const r of o.refs)r.ids.forEach((id,i)=>{
  const same=draft.find(x=>x.id===id);
  if(same)same.ul+=[3000,4000,3000][i];else draft.push(row(id,layers[i],[3,4,3][i]));
 });
 return draft;
}
test('12 private letters can be fulfilled at level one, each paid once without a public release',()=>{
 const s=createGame(),titles=new Set();let total=0;
 for(let m=0;m<3;m++){
  for(const brief of letters(s)){
   titles.add(brief.title);
   const kind=begin(s,brief.id),o=current(s,kind);
   o.draft=solution(o);
   const result=review(s,o),before=structuredClone(s);
   assert.ok(result.ready,brief.title);
   const r=deliver(s,kind);total+=r.amount;
   assert.equal(r.amount,result.amount);assert.equal(s.cash,before.cash+r.amount);
   assert.equal(financeView(s).categories.bespoke_fee.income,total);
   for(const key of ['rng','products','materialCollection','trials','releases','jobs'])assert.deepEqual(s[key],before[key]);
   const awards=s.progression.experienceLog.slice(before.progression.experienceLog.length+1);
   assert.ok(awards.every(e=>e.source==='accord_discovery'));
   assert.equal(s.progression.rp,before.progression.rp+r.learning.rp+awards.reduce((n,e)=>n+e.rp,0));
   assert.ok(r.learning.effective>0);assert.equal(s.progression.xp,before.progression.xp+r.learning.xp+awards.reduce((n,e)=>n+e.xp,0));
   assert.throws(()=>deliver(s,kind));assert.throws(()=>begin(s,brief.id));
   assert.equal(current(s,kind),null);
  }
  for(let i=0;i<4;i++)advanceWeek(s);
 }
 assert.equal(titles.size,12);
});
test('one reference alone fails both the duo and the twist, even at maximum similarity',()=>{
 for(const week of [0,4,8]){
  const s=createGame();s.week=week;
  for(const a of letters(s).filter(a=>a.refs.length)){
   const o=current(s,begin(s,a.id));
   for(const ref of o.refs){
    o.draft=ref.ids.map((id,i)=>row(id,layers[i],[6,8,6][i]));
    const r=review(s,o);assert.ok(r.refs.some(x=>x.match===100));assert.equal(r.ready,false);
    const before=structuredClone(s);assert.throws(()=>deliver(s,o.kind));assert.deepEqual(s,before);
   }
  }
 }
});
test('memory accepts alternate readings and split doses, rejects locked notes and wrong placement',()=>{
 const s=createGame(),o=current(s,begin(s,'memory-0'));
 o.draft=[row('orange','top',3),row('lemon','top',3),row('geranium','heart',8),row('patchouli','base',6)];
 assert.ok(review(s,o).ready);
 o.draft[2].layer='top';assert.throws(()=>deliver(s,o.kind));o.draft[2].layer='heart';
 o.draft[3].id='petrichor_accord';assert.throws(()=>deliver(s,o.kind));s.materialCollection.push('petrichor_accord');
 o.draft[3].ul=5500;assert.throws(()=>deliver(s,o.kind));o.draft[3].ul=6000;
 assert.ok(deliver(s,o.kind).amount>0);
});
test('multiple notes survive a new month and reload independently of live or house work',()=>{
 const s=createGame();s.week=3;takeJob(s,s.jobs.board.find(j=>j.kind==='local').id);
 start(s).draft=[row('lemon','top',1)];
 const a=current(s,begin(s,'memory-0')),b=current(s,begin(s,'duo-0'));
 a.draft=solution(a);b.draft=solution(b);
 advanceWeek(s);const saved=JSON.parse(JSON.stringify(s));
 assert.deepEqual(letters(saved).map(o=>o.id),['memory-0','twist-1','duo-0','notes-1']);
 deliver(saved,'memory');
 assert.deepEqual(saved.bespoke,s.bespoke);assert.deepEqual(saved.jobs,s.jobs);
 assert.deepEqual(current(saved,'duo').draft,b.draft);
 assert.throws(()=>begin(saved,'memory-1'));
 for(let i=0;i<4;i++)advanceWeek(saved);
 assert.equal(letters(saved)[0].id,'memory-2');
});

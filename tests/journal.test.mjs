import {mkdtemp,cp,symlink,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
import {resolve,join} from 'node:path';
import assert from 'node:assert/strict';
import test from 'node:test';
import * as E from '../src/engine.mjs';
import * as P from '../src/private.mjs';
import * as Live from '../src/bespoke.mjs';
import {journalList,journalEntries,journalEntry,detect,initJournal,previewDiscoveries,recall} from '../src/journal.mjs';
import {encodeSave,decodeSave} from '../web/save.mjs';
const row=(id,ml,i)=>({id,ul:ml*1000,layer:['top','heart','base','base'][i]});
const formula=(ids,ml=[5,10,5])=>ids.split(' ').map((id,i)=>row(id,ml[i],i));
const recipes={
 barbershop:formula('lemon lavender cedarwood_accord'),
 tea_wood:formula('lemon green_tea_accord cedarwood_accord'),
 floral_musk:formula('lemon rose_accord clean_musk_accord'),
 gourmand:formula('orange vanillin',[10,10]),
 fougere:formula('lavender coumarin cedarwood_accord'),
 chypre:formula('bergamot_accord oakmoss_accord labdanum_resinoid'),
 amber:formula('woody_amber_molecule labdanum_resinoid vanillin'),
 animalic_leather:formula('animalic_accord leather_accord',[10,10]),
 aquatic_fresh:formula('lemon aquatic_accord mint_accord'),
 dawn:formula('orange jasmine_accord green_tea_accord',[5,7,8]),
 hinoki:formula('mint_accord black_tea_accord hinoki_accord',[3,7,10]),
 apricot:formula('orange osmanthus_accord leather_accord',[6,10,4]),
 cola:formula('bergamot_accord lavender spicy_wood_molecule coumarin',[6,6,3,5]),
 island:formula('aquatic_accord petrichor_accord vetiver_accord',[8,5,7]),
 java:formula('coffee_extract jasmine_absolute beeswax_absolute sandalwood_accord',[5,4,3,8]),
 silk:formula('orris_butter osmanthus_absolute natural_oud ambergris_accord_rare',[6,6,2,6])
};
const weeks=(s,n)=>{for(let i=0;i<n;i++)E.advanceWeek(s);};
const reload=s=>decodeSave(encodeSave({game:s},true)).game;
const bonuses=s=>s.progression.experienceLog.filter(x=>x.source==='accord_discovery');
test('all 16 entries are attainable through legal 20 ml trials, without affecting the market RNG',()=>{
 assert.equal(new Set(journalList.map(a=>a.id)).size,16);
 for(const a of journalList){
  const s=E.createGame(7);s.materialCollection=E.materialCatalog(s).map(m=>m.id);
  const f=recipes[a.id],before=s.rng,profile=E.evaluate(f,E.career(s).blending);
  assert.ok(detect(f).some(x=>x.id===a.id),a.id);
  const t=E.runTrial(s,f);assert.deepEqual(t.profile,profile);assert.equal(s.rng,before);
  const entry=journalEntry(s,a.id);assert.ok(entry,a.id);assert.equal(entry.learning.raw,a.xp);assert.equal(entry.learning.rp,a.rp);
  assert.equal(entry.source,'trial');assert.deepEqual(entry.formula,f);assert.notEqual(f,entry.formula);
  assert.equal(s.progression.learning.bonusUsed,false);
 }
});
test('practice is free, single materials do not count, and invalid trials give no reward',()=>{
 const s=E.createGame(),before=structuredClone(s);
 for(let i=0;i<3;i++)assert.equal(previewDiscoveries(s,recipes.barbershop)[0].id,'barbershop');
 assert.deepEqual(detect([row('vanillin',20,1)]),[]);
 assert.deepEqual(detect([row('vanillin',10,0),row('vanillin',10,2)]),[]);
 assert.deepEqual(detect([row('orange',1,0),row('vanillin',19,2)]),[]);
 assert.throws(()=>E.runTrial(s,recipes.cola));
 assert.throws(()=>E.runTrial(s,recipes.barbershop.slice(1)));
 assert.deepEqual(s,before);
});
test('rearrangement, duplicate tap, month rollover and reload do not repeat rewards',()=>{
 const s=E.createGame();E.runTrial(s,recipes.barbershop);
 assert.equal(journalEntry(s,'barbershop').learning.effective,2.1);
 assert.throws(()=>E.runTrial(s,recipes.barbershop));weeks(s,13);
 const t=reload(s),copy=recall(t,'barbershop');
 copy[1].ul=7000;copy.push(row('lavender',3,0));E.runTrial(t,copy.reverse());
 assert.equal(bonuses(t).length,1);assert.deepEqual(recall(t,'barbershop'),recipes.barbershop);
 assert.equal(journalEntries(t).length,1);
});
test('archive migration preserves past XP and the original recipe, awards once upon rediscovery',()=>{
 const s=E.createGame();delete s.journal;
 s.trials.push({id:'T1',formula:recipes.barbershop,profile:E.evaluate(recipes.barbershop),status:'archived',season:0});
 const old=structuredClone(s);initJournal(s);initJournal(s);
 assert.deepEqual(s.progression,old.progression);assert.equal(journalEntries(s).length,1);
 assert.equal(journalEntry(s,'barbershop').source,'archive');
 const t=reload(s);E.runTrial(t,recipes.barbershop);
 assert.equal(bonuses(t).length,1);assert.equal(journalEntries(t).length,1);
 assert.equal(journalEntry(t,'barbershop').ref,'T1');
});
test('Private and LIVE rewards require successful delivery and are shared with brand trials',()=>{
 const s=E.createGame(),o=P.current(s,P.begin(s,'notes-0'));
 o.draft=formula('lemon rose_accord clean_musk_accord',[6,8,6]);P.review(s,o);assert.equal(journalEntries(s).length,0);
 P.deliver(s,'notes');assert.equal(journalEntry(s,'floral_musk').source,'private');
 assert.equal(s.events.length,0);E.runTrial(s,o.draft);assert.equal(bonuses(s).length,1);
 const t=E.createGame();weeks(t,4);const l=Live.start(t);l.draft=recipes.barbershop;
 Live.estimate(t);assert.equal(journalEntries(t).length,0);Live.deliver(t);
 assert.equal(journalEntry(t,'barbershop').source,'live');
 assert.throws(()=>Live.deliver(t));assert.equal(bonuses(t).length,1);
});
test('paid applications keep their zero XP rule and invitations never unlock borrowed materials',()=>{
 const s=E.createGame(),j=E.jobBoard(s).find(x=>x.kind==='local');E.takeJob(s,j.id);
 E.submitJob(s,formula('lemon green_tea_accord patchouli',[7,8,5]));
 assert.equal(s.progression.xp,0);assert.equal(journalEntries(s).length,0);
 weeks(s,4);
 const offer=E.jobBoard(s).find(x=>x.kind==='offer');
 Object.assign(offer,{lead:'green_tea_accord',base:'hinoki_accord',targets:[[6,9],[7,10]]});
 E.takeJob(s,offer.id);
 E.submitJob(s,formula('lemon green_tea_accord hinoki_accord',[5,7,8]));
 assert.equal(journalEntry(s,'tea_wood').source,'offer');assert.throws(()=>recall(s,'tea_wood'),/pinjaman/);
 assert.ok(!s.materialCollection.includes('hinoki_accord'));
});

test('free hints stay anonymous and trial notes name special accords even after olfactory research',async tcase=>{
 const dir=await mkdtemp(join(tmpdir(),'perfume-notes-'));
 tcase.after(()=>rm(dir,{recursive:true,force:true}));
 for(const file of ['journal.mjs','illustrations.mjs'])await cp(resolve('web',file),join(dir,file));
 await symlink(resolve('src'),join(dir,'src'),'dir');
 const {trialAccords,forecast}=await import(pathToFileURL(join(dir,'journal.mjs')));
 const s=E.createGame(),f=recipes.barbershop;
 assert.match(forecast(s,f),/jejak/);assert.doesNotMatch(forecast(s,f),/Barbershop/);
 const t=E.runTrial(s,f);
 assert.equal(forecast(s,f),'');
 const early=trialAccords(t,E.trialFeedback(s,t));
 assert.match(early,/Citrus Barbershop/);assert.doesNotMatch(early,/Harmony/);
 s.progression.completed.push('olfactory_basics');
 const full=trialAccords(t,E.trialFeedback(s,t));
 assert.match(full,/Citrus Barbershop/);assert.match(full,/Harmony/);assert.doesNotMatch(full,/—/);
});

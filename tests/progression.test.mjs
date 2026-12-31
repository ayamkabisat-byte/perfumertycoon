import test from "node:test";
import assert from "node:assert/strict";
import {createGame,runTrial,launch,advanceWeek,career,availableMaterials,materialCatalog,buyMaterial,upgradeLab,startResearch,researchCatalog,progressionView,materialInsight,trialFeedback,marketResearchReport,promote} from "../src/engine.mjs";
import {CAREER_TIERS,LABS,RESEARCH,LEARNING} from "../src/progression-config.mjs";
import {INGREDIENTS} from "../src/materials.mjs";
import {setupCareerFixture} from "../src/dev-scenarios.mjs";
const base=[{id:"lemon",layer:"top",ul:5000},{id:"lavender",layer:"heart",ul:5000},{id:"cedarwood_accord",layer:"base",ul:10000}];
const second=[{id:"orange",layer:"top",ul:5000},{id:"jasmine_accord",layer:"heart",ul:5000},{id:"vanillin",layer:"base",ul:10000}];
const opts={name:"Studio",quantity:30,price:25,components:{bottles:"basic50",caps:"plastic",labels:"none",sprayers:"basic",boxes:"none"}};
const advance=(s,n)=>{for(let i=0;i<n;i++)advanceWeek(s);};
test("every non-starter has one matching research node, tree prerequisites valid and acyclic",()=>{
 const claimed=new Set(),ids=new Set(RESEARCH.map(x=>x.id));
 for(const n of RESEARCH){
  assert.ok(Number.isInteger(n.weeks)&&n.weeks>=1);assert.ok(n.rp>0&&n.cost>0);
  for(const id of n.requires){assert.ok(ids.has(id));assert.ok(RESEARCH.find(v=>v.id===id).level<=n.level);}
  for(const m of n.materials){assert.ok(!claimed.has(m));claimed.add(m);assert.equal(INGREDIENTS[m].unlockLevel,n.level);}
 }
 assert.equal(claimed.size,Object.values(INGREDIENTS).filter(x=>x.unlockLevel>1).length);
 const visited=new Set(),visiting=new Set();function dfs(id){if(visited.has(id))return;assert.ok(!visiting.has(id));visiting.add(id);for(const p of RESEARCH.find(n=>n.id===id).requires)dfs(p);visiting.delete(id);visited.add(id);}
 for(const id of ids)dfs(id);
});
test("beginner trial gives XP/RP even without launch, duplicate formula earns less",()=>{
 const s=createGame();const t=runTrial(s,base);
 assert.equal(s.progression.xp,LEARNING.trialNovel.xp);assert.equal(s.progression.rp,LEARNING.initialRP+LEARNING.trialNovel.rp);
 advance(s,13);assert.equal(t.status,"archived");runTrial(s,base);
 assert.equal(s.progression.experienceLog.at(-1).source,"trial_repeat");
 assert.equal(s.progression.experienceLog.at(-1).xp,LEARNING.trialRepeat.xp);
});
test("layer rearrangement cannot farm novelty XP and mastery counts once per material",()=>{
 const s=createGame();runTrial(s,base);advance(s,13);
 runTrial(s,[{id:"lemon",layer:"top",ul:2500},{id:"lemon",layer:"heart",ul:2500},...base.slice(1)]);
 assert.equal(s.progression.experienceLog.at(-1).source,"trial_repeat");assert.equal(s.progression.mastery.lemon,2);
});
test("natural progression: successful trial, launch, sales, monthly learning unlocks Apprentice",()=>{
 const s=createGame(9);
 startResearch(s,"olfactory_basics");advance(s,1);runTrial(s,base);launch(s,s.trials.at(-1).id,opts);
 advance(s,12);runTrial(s,second);launch(s,s.trials.at(-1).id,{...opts,name:"Second"});
 assert.equal(s.level,1);
 for(let i=0;i<2;i++){
  advance(s,4);const t=runTrial(s,base);launch(s,t.id,{...opts,name:'Suite '+i});
 }
 assert.equal(s.level,2);assert.equal(career(s).trials,1);assert.equal(progressionView(s).lab.tier,1);
 upgradeLab(s);assert.equal(career(s).trials,2);assert.equal(progressionView(s).lab.tier,2);
 assert.equal(availableMaterials(s).length,16);assert.throws(()=>buyMaterial(s,"hinoki_accord"));
 startResearch(s,"tea_woods");advance(s,1);assert.throws(()=>buyMaterial(s,"hinoki_accord"));
 advance(s,1);assert.ok(materialCatalog(s).some(i=>i.id==="hinoki_accord"&&i.eligible&&!i.owned));buyMaterial(s,"hinoki_accord");
 assert.ok(availableMaterials(s).some(i=>i.id==="hinoki_accord"));
});
test("research requires level, prerequisites, slot, points, money and lab; failed action atomic",()=>{
 const s=createGame();const copy=structuredClone(s);
 assert.throws(()=>startResearch(s,"rare_materials"));assert.throws(()=>upgradeLab(s));assert.deepEqual(s,copy);
 startResearch(s,"olfactory_basics");const active=structuredClone(s);
 assert.throws(()=>startResearch(s,"olfactory_basics"));assert.deepEqual(s,active);
 advance(s,1);assert.ok(s.progression.completed.includes("olfactory_basics"));assert.throws(()=>startResearch(s,"olfactory_basics"));
 s.level=2;s.progression.xp=100;s.progression.rp=0;assert.throws(()=>startResearch(s,"market_observation"));
 s.progression.rp=100;s.cash=0;assert.throws(()=>startResearch(s,"market_observation"));
});
test("known materials and feedback unlock information without changing prior trial",()=>{
 const s=createGame();const t=runTrial(s,base);
 assert.equal(materialInsight(s,"lemon").facets,undefined);assert.equal(trialFeedback(s,t).accords,undefined);
 const original=structuredClone(t.profile);
 startResearch(s,"olfactory_basics");advance(s,1);
 assert.ok(materialInsight(s,"lemon").facets.length>0);assert.ok(Array.isArray(trialFeedback(s,t).accords));assert.deepEqual(t.profile,original);
 assert.equal(trialFeedback(s,t).technicalQuality,undefined);
});
test("sales milestone XP cannot be awarded twice, PR repeats don't farm first-time XP",()=>{
 const s=createGame(50);const t=runTrial(s,base);const p=launch(s,t.id,opts);
 promote(s,p.id,"social");const before=s.progression.marketLearning.length;advance(s,1);promote(s,p.id,"social");
 assert.equal(s.progression.marketLearning.length,before);
 advance(s,40);
 const ids=s.progression.experienceLog.filter(e=>e.source==="sales_milestone"&&e.productId===p.id).map(e=>e.units);
 assert.equal(ids.length,new Set(ids).size);
});
test("research duration survives JSON roundtrip and completes only once",()=>{
 const a=createGame();startResearch(a,"olfactory_basics");const b=JSON.parse(JSON.stringify(a));
 assert.deepEqual(advanceWeek(a),advanceWeek(b));assert.deepEqual(a,b);advance(a,4);
 assert.equal(a.progression.completed.filter(x=>x==="olfactory_basics").length,1);
});
test("market intelligence requires completed research and exposes summarized trends",()=>{
 const s=createGame();assert.throws(()=>marketResearchReport(s));
 setupCareerFixture(s,2);const report=marketResearchReport(s);
 assert.equal(report.topNotes.length,5);assert.ok(report.topNotes.every(x=>["Low","Medium","High"].includes(x.popularity)));
});
test("level alone is not research access; master rare materials still need project",()=>{
 const s=createGame();setupCareerFixture(s,5);s.progression.completed=s.progression.completed.filter(x=>x!=="rare_materials");s.progression.rp=100;
 assert.throws(()=>buyMaterial(s,"orris_butter"));startResearch(s,"rare_materials");advance(s,4);assert.throws(()=>buyMaterial(s,"orris_butter"));advance(s,1);assert.ok(materialCatalog(s).some(x=>x.id==="orris_butter"&&x.eligible&&!x.owned));buyMaterial(s,"orris_butter");assert.ok(availableMaterials(s).some(x=>x.id==="orris_butter"));
});
test("upgrade does not recalculate historic trial quality",()=>{
 const s=createGame();const t=runTrial(s,base),q=t.profile.quality;setupCareerFixture(s,2);assert.ok(career(s).blending>=58);assert.equal(t.profile.quality,q);
});
test("former v0.3 saves migrate access without losing product and known level",()=>{
 const s=createGame();s.version=2;s.level=3;delete s.progression;
 const view=progressionView(s);assert.equal(view.level,3);assert.equal(view.lab.tier,3);assert.ok(materialCatalog(s).some(x=>x.id==="oud_accord"&&x.eligible));assert.equal(s.version,3);
});
test('migrated ownership retains access to insight even if research history is incomplete',()=>{
 const s=createGame();delete s.materialCollection;s.inventory={oud_accord:10};
 assert.ok(availableMaterials(s).some(i=>i.id==='oud_accord'));
 assert.equal(materialInsight(s,'oud_accord').id,'oud_accord');
 assert.throws(()=>materialInsight(s,'orris_butter'),/locked/);
});

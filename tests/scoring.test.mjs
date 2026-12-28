import {setupCareerFixture} from "../src/dev-scenarios.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import {INGREDIENTS,MATERIAL_SOURCES} from "../src/materials.mjs";
import {createGame,evaluate,runTrial,availableMaterials,materialAccessPrice,buyMaterial,segmentFit} from "../src/engine.mjs";
import {SEGMENTS} from "../src/config.mjs";
const fresh=[{id:"lemon",layer:"top",ul:10000},{id:"clean_musk_accord",layer:"base",ul:10000}];
const odd=[{id:"oud_accord",layer:"base",ul:10000},{id:"animalic_accord",layer:"heart",ul:5000},{id:"petrichor_accord",layer:"top",ul:5000}];
test("catalog schema: unique IDs, valid ranges, provenance keys",()=>{
 for(const [id,i] of Object.entries(INGREDIENTS)){
  assert.equal(i.id,id);assert.ok(i.unlockLevel>=1&&i.unlockLevel<=5);assert.ok(i.cost>0);
  for(const key of ["volatility","intensity","diffusion","persistence","mass","niche","rarity"])assert.ok(Number.isFinite(i[key])&&i[key]>=0&&i[key]<=100,id+" "+key);
  if(i.source)assert.ok(MATERIAL_SOURCES[i.source]);
 }
});
test("rare materials locked at start, buy after unlock",()=>{
 const s=createGame();assert.ok(availableMaterials(s).every(i=>i.unlockLevel===1));assert.ok(!s.materialCollection.includes("oud_accord"));
 const before=structuredClone(s);assert.throws(()=>buyMaterial(s,"oud_accord"));assert.throws(()=>runTrial(s,odd));assert.deepEqual(s,before);
 setupCareerFixture(s,3);const cost=buyMaterial(s,"oud_accord");assert.equal(cost,materialAccessPrice("oud_accord"));assert.ok(s.materialCollection.includes("oud_accord"));
});
test("perceived phases shift and normalized weights sum to one",()=>{
 const p=evaluate(fresh);assert.ok(p.phases.opening.facets.citrus>p.phases.drydown.facets.citrus);
 assert.ok(p.phases.drydown.facets.musk>p.phases.opening.facets.musk);
 for(const phase of Object.values(p.phases))assert.ok(Math.abs(Object.values(phase.facets).reduce((a,b)=>a+b,0)-1)<1e-9);
});
test("placement/splitting cannot alter physical DNA",()=>{
 const a=evaluate(fresh), b=evaluate([{id:"lemon",layer:"top",ul:5000},{id:"lemon",layer:"heart",ul:5000},fresh[1]]);
 assert.deepEqual(a.facets,b.facets);assert.deepEqual(a.phases,b.phases);assert.equal(a.projection,b.projection);
});
test("diffusion distinct from intensity; linear minimalist formula allowed",()=>{
 const p=evaluate([{id:"methyl_dihydrojasmonate",layer:"heart",ul:20000}]);assert.ok(p.diffusion>p.intensity);assert.ok(p.quality>50);assert.ok(p.linearity>99);
});
test("experimental profile splits audiences without auto-failing",()=>{
 const p=evaluate(odd,82), q=evaluate(fresh,82);
 assert.ok(p.niche>p.mass);assert.ok(p.polarization>q.polarization);assert.ok(p.quality>55);
 const s=createGame();const product={profile:p,price:25,sentiment:0,packagingPrestige:20};
 assert.ok(segmentFit(s,product,SEGMENTS[2])>segmentFit(s,product,SEGMENTS[0]));
});
test("family labels require signature facets",()=>{
 const p=evaluate([{id:"lemon",layer:"top",ul:20000}]);assert.ok(!p.accords.some(a=>a.id==="chypre"));
 const q=evaluate([{id:"green_tea_accord",layer:"heart",ul:10000},{id:"cedarwood_accord",layer:"base",ul:10000}]);assert.ok(q.accords.some(a=>a.id==="tea_wood"));
});
test("1000 varied formulas produce finite bounded scores",()=>{
 const list=Object.keys(INGREDIENTS);let r=17;const rand=()=>((r=(Math.imul(1664525,r)+1013904223)>>>0)/4294967296);
 for(let i=0;i<1000;i++){
  const pick=()=>list[Math.floor(rand()*list.length)],n=1+Math.floor(rand()*39);
  const p=evaluate([{id:pick(),layer:"top",ul:n*500},{id:pick(),layer:"base",ul:(40-n)*500}],65);
  for(const k of ["quality","originality","projection","longevity","harmony","harshness","development","linearity","mass","niche","polarization"])assert.ok(Number.isFinite(p[k])&&p[k]>=-1e-8&&p[k]<=100+1e-8,k);
 }
});

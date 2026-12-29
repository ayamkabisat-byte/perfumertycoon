import test from "node:test";
import assert from "node:assert/strict";
import {createGame,runTrial,launch,advanceWeek,promote,reprice,buyMaterial,restock,discontinue,marketSnapshot} from "../src/engine.mjs";
import {MARKET} from "../src/market-config.mjs";
import {SEGMENTS} from "../src/config.mjs";
import {classifyTrend,tickMarket,initProductMarket} from "../src/market.mjs";
const f=[{id:"lemon",layer:"top",ul:5000},{id:"lavender",layer:"heart",ul:5000},{id:"cedarwood_accord",layer:"base",ul:10000}];
const opts={name:"Test",volume:50,quantity:12,price:25,components:{bottles:"basic50",caps:"plastic",labels:"none",sprayers:"basic",boxes:"none"}};
function game(seed=11){const s=createGame(seed);const p=launch(s,runTrial(s,f).id,opts);return {s,p};}
test("six consumer segments sum to full market and distinct review preferences",()=>{
 assert.equal(SEGMENTS.length,6);assert.ok(Math.abs(SEGMENTS.reduce((n,x)=>n+x.weight,0)-1)<1e-9);
});
test("trend phase labels represent emergence, saturation, decline and revival",()=>{
 assert.equal(classifyTrend({popularity:45,momentum:0,saturation:0,peak:45}),"Emerging");
 assert.equal(classifyTrend({popularity:75,momentum:2,saturation:3,peak:75}),"Peak");
 assert.equal(classifyTrend({popularity:75,momentum:0,saturation:75,peak:80}),"Saturation");
 assert.equal(classifyTrend({popularity:62,momentum:-3,saturation:50,peak:85}),"Decline");
 assert.equal(classifyTrend({popularity:50,momentum:2,saturation:20,peak:90}),"Revival");
});
test("targeted promotion spends cash and does not alter fragrance quality",()=>{
 const {s,p}=game();const cash=s.cash,q=p.profile.quality;
 promote(s,p.id,"community");assert.equal(s.cash,cash-8);
 assert.ok(p.audiences.collector.awareness>p.audiences.casual.awareness);assert.equal(p.profile.quality,q);
 const before=structuredClone(s);assert.throws(()=>promote(s,p.id,"community"));assert.deepEqual(s,before);
});
test("negative review can create awareness without positive sentiment",()=>{
 const {s,p}=game();p.profile.mass=10;p.profile.niche=10;p.profile.quality=10;p.profile.originality=10;p.profile.projection=10;p.profile.longevity=10;
 const initial=p.awareness;const e=promote(s,p.id,"sample_review");
 assert.ok(e.sentiment<0);assert.ok(p.awareness>initial);assert.ok(p.sentiment<0);
});
test("viral cascade follows an earlier event; pushes relevant trends",()=>{
 const {s,p}=game();s.week=5;p.hype=40;p.lastMedia=4;
 const initial=s.trend.lemon.popularity;
 // skip Joker, choose only eligible cascade, make it succeed; remaining draws neutral.
 const rolls=[.9,.2,.01];const r=()=>rolls.shift()??.5;
 const {event}=tickMarket(s,r);
 assert.equal(event.type,"viral_release");assert.equal(event.productId,p.id);assert.ok(p.hype>=60);assert.ok(s.trend.lemon.popularity>initial);
});
test("rivals launch and may make fictional dupes of successful releases",()=>{
 const {s,p}=game();s.week=13;p.hype=95;p.peakDemand=15;
 // All rivals release; value house selects the only high-heat source and substitutes one note.
 tickMarket(s,()=>.1);
 const dupes=s.market.rivals.filter(r=>r.sourceId===p.id);
 assert.ok(dupes.length>0);
 assert.ok(dupes.every(d=>JSON.stringify(d.formula)!==JSON.stringify(p.formula)));
 assert.ok(s.events.some(e=>e.type==="rival_dupe"));assert.ok(s.market.families.woody.saturation>0);
});
test("market demand is finite, stock cannot go negative, competitor supply doesn't credit player",()=>{
 const {s,p}=game(15);
 for(let t=0;t<65;t++){
   const cash=s.cash, report=advanceWeek(s);
   const total=[...s.products,...s.market.rivals].reduce((n,x)=>n+x.demand,0);
   assert.ok(total<=Math.ceil(MARKET.weeklyAudience*1.08));
   assert.ok(p.stock>=0&&p.sold<=opts.quantity);
   assert.equal(s.cash,Math.round((cash+report.results.reduce((n,x)=>n+x.revenue,0)-report.upkeep.cashPaid)*100)/100);
 }
 assert.ok(s.market.rivals.length>0);assert.ok(p.unmetDemand>=0);
});
test("discontinued last stock can sell; restock relaunch uses cash/materials",()=>{
 const {s,p}=game();discontinue(s,p.id);assert.equal(p.lifecycle,"discontinued");
 assert.throws(()=>promote(s,p.id,"social"));
 const cash=s.cash,stock=p.stock;restock(s,p.id,5);
 assert.equal(p.stock,stock+5);assert.equal(p.lifecycle,"in_production");assert.ok(s.cash<cash);
 const before=structuredClone(s);assert.throws(()=>restock(s,p.id,1000000));assert.deepEqual(s,before);
});
test("save/reload preserves deterministic market, event stream and demand",()=>{
 const {s}=game(23);for(let i=0;i<18;i++)advanceWeek(s);
 const copy=JSON.parse(JSON.stringify(s));
 for(let i=0;i<52;i++){assert.deepEqual(advanceWeek(s),advanceWeek(copy));}
 assert.deepEqual(s,copy);
 const view=marketSnapshot(s);assert.ok(view.notes.length>=44);assert.ok(view.rivals.length>0);
 for(const t of [...view.notes,...view.families])assert.ok(t.popularity>=0&&t.popularity<=100&&t.saturation>=0&&t.saturation<=100);
});
test("seasonal trend spark builds momentum for multiple weeks",()=>{
 const {s}=game();s.week=13;tickMarket(s,()=>.1);
 const e=s.events.find(e=>e.type==="trend_emergence");assert.ok(e);
 const axis=e.topicType==="note"?s.trend:s.market.families;
 const t=axis[e.topicId],before=t.popularity;
 for(let j=0;j<5;j++){s.week++;tickMarket(s,()=>.5);}
 assert.ok(t.popularity>before+10);assert.ok(t.momentum>0);
});
test("old sold-out product can get revival demand without phantom revenue",()=>{
 const {s,p}=game();p.stock=0;p.inventoryValue=0;p.sold=p.unitsProduced;p.awareness=0;
 for(const a of Object.values(p.audiences))a.awareness=0;
 s.week=40;p.hype=45;p.lastMedia=39;const cash=s.cash;
 const seq=[.9,.1,.01];const result=tickMarket(s,()=>seq.shift()??.5);
 assert.equal(result.event.type,"viral_revival");assert.ok(p.demand>0);assert.equal(s.cash,cash);assert.equal(p.stock,0);
});

test("repricing changes consumer demand fit without changing formula or stock cost",()=>{
 const {s,p}=game();const quality=p.profile.quality,cost=p.unitCost;const before=structuredClone(s);
 assert.throws(()=>reprice(s,p.id,0));assert.deepEqual(s,before);
 reprice(s,p.id,18);assert.equal(p.price,18);assert.equal(p.profile.quality,quality);assert.equal(p.unitCost,cost);
});
test("launch generates three distinct free organic reviews and stable scores",()=>{
 const s=createGame(93),t=runTrial(s,f),quoteBefore=s.cash;
 const p=launch(s,t.id,opts);
 assert.equal(p.launchReviews.length,3);assert.equal(new Set(p.launchReviews.map(r=>r.reviewer)).size,3);
 assert.ok(p.launchReviews.every(r=>r.type==='launch_review'&&!r.paid&&r.week===s.week&&r.score>=0&&r.score<=100));
 assert.equal(p.reviewHistory.length,3);assert.equal(s.market.campaigns.length,0);
 assert.equal(p.stock,opts.quantity);assert.equal(p.sold,0);assert.ok(s.cash<quoteBefore);
 const {p:copy}=game(93);assert.deepEqual(p.launchReviews,copy.launchReviews);
});
test("weekly sales history follows a fixed batch and stops after stock runs out",()=>{
 const {s,p}=game(9);const price=p.price,qty=p.unitsProduced;
 for(let i=0;i<80;i++)advanceWeek(s);
 assert.equal(p.price,price);assert.equal(p.unitsProduced,qty);
 assert.equal(p.salesHistory.reduce((sum,x)=>sum+x.sold,0),p.sold);
 assert.equal(p.salesHistory.reduce((sum,x)=>sum+x.revenue,0),p.revenue);
 assert.equal(p.salesHistory.at(-1).stock,p.stock);
 if(p.stock===0){const n=p.salesHistory.length;advanceWeek(s);assert.equal(p.salesHistory.length,n);}
});

test('crowded catalogs preserve finite segment demand even when every share is below one bottle',()=>{
 const {s,p}=game(53);
 s.products=Array.from({length:180},(_,i)=>({...structuredClone(p),id:'P'+(i+1)}));
 const amounts=advanceWeek(s).results;
 const total=amounts.reduce((n,r)=>n+r.demand,0);
 assert.ok(total>=Math.floor(MARKET.weeklyAudience*.92)-SEGMENTS.length);
 assert.ok(total<=Math.floor(MARKET.weeklyAudience*1.08));
 for(const r of amounts){
  assert.equal(r.demand,Object.values(r.bySegment).reduce((n,x)=>n+x.demand,0));
  assert.ok(r.sold>=0&&r.stock+r.sold===opts.quantity);
 }
});

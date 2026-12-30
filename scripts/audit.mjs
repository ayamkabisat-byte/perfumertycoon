// Reproducible 520-week game runs. No network or player storage.
import {encodeSave,decodeSave} from '../web/save.mjs';
import assert from 'node:assert/strict';
import * as E from '../src/engine.mjs';
import * as Live from '../src/bespoke.mjs';
import * as Private from '../src/private.mjs';
import {LABS} from '../src/progression-config.mjs';
const row=(id,layer,ul)=>({id,layer,ul});
const layers=['top','heart','base'];
const pack={bottles:'basic50',caps:'plastic',sprayers:'basic',labels:'paper',boxes:'none'};
const recipes=[['lemon','lavender','cedarwood_accord'],['bergamot_accord','green_tea_accord','clean_musk_accord'],['orange','rose_accord','vanillin'],['lemon','geranium','patchouli'],['orange','jasmine_accord','clean_musk_accord']];
function services(s,mode){
 if(mode!=='bespoke')for(const job of E.jobBoard(s)){
  if(mode==='house'&&job.kind!=='local')continue;
  if(E.takeJob(s,job.id).status==='rejected')continue;
  const [a,b]=job.targets.map(([min,max])=>(min+max)*500);
  E.submitJob(s,[row(job.lead,'heart',a),row(job.base,'base',b),row('lemon','top',20000-a-b)]);
 }
 if(mode==='house')return;
 const live=Live.start(s);
 live.draft=[row(live.lead,'heart',10000),row(live.base,'base',5000),row(live.vote,'top',5000)];
 Live.deliver(s);
 for(const letter of Private.letters(s)){
  const o=Private.current(s,Private.begin(s,letter.id));
  if(!o.refs.length)o.draft=o.targets.map((t,i)=>row(t.ids[0],t.layer,[6000,8000,6000][i]));
  else if(o.refs.length===1)o.draft=[...o.refs[0].ids.map((id,i)=>row(id,layers[i],5000)),row(o.targets[0].ids[0],o.targets[0].layer,5000)];
  else for(const ref of o.refs)ref.ids.forEach((id,i)=>{
   const old=o.draft.find(x=>x.id===id),ul=[3000,4000,3000][i];
   if(old)old.ul+=ul;else o.draft.push(row(id,layers[i],ul));
  });
  Private.deliver(s,o.kind);
 }
}
function retail(s,mode){
 const max=mode==='stress',advanced=max||mode==='mixed';
 const options={volume:advanced&&s.releases===1?100:50,components:pack,quantity:max?100:30,name:'Batch '+(s.products.length+1)};
 options.price=mode==='pricey'?10000:options.volume===100?48:28;
 if(s.jobs.bankrupt)return;
 const trials=E.career(s).trials;
 let t;
 for(let i=0;i<(max?trials:1);i++){
  const recipe=recipes[advanced?(i+s.products.length)%recipes.length:0].map((id,j)=>row(id,layers[j],[5000,5000,10000][j]));
  if(s.cash<E.quoteTrial(recipe).cashCost+E.quoteProduction(recipe,options,s).cost)return;
  t=E.runTrial(s,recipe);
 }
 const cost=E.quoteProduction(t.formula,options,s).cost,before=s.cash;
 E.launch(s,t.id,options);assert.equal(before-s.cash,cost);
}
function play(mode,seed){
 let s=E.createGame(seed),report,master=null,peak=0,packedPeak=0;
 for(let week=0;week<520;week++){
  const first=E.calendar(s).weekOfMonth===1,advanced=['mixed','stress'].includes(mode);
  if(first&&['house','bespoke','mixed','stress'].includes(mode))services(s,mode);
  if(advanced){
   const next=LABS[s.progression.labTier];
   if(next&&next.level<=s.level&&s.cash>next.cost+1500&&!s.economy.arrears)E.upgradeLab(s);
   const r=E.researchCatalog(s).find(r=>r.status==='available');
   if(r)E.startResearch(s,r.id);
  }
  if(first&&!['house','bespoke'].includes(mode)){
   retail(s,mode);if(advanced&&E.career(s).releases===2)retail(s,mode);
  }
  assert.ok(s.releases<=E.career(s).releases);
  if(s.level===5)master??=week;
  report=E.advanceWeek(s);
  assert.equal(s.week,week+1);
  assert.ok(Number.isSafeInteger(s.cash)&&s.cash>=0);
  for(const p of s.products){
   assert.equal(p.stock+p.sold,p.unitsProduced);
   assert.equal(p.revenue,p.sold*p.price);
   assert.ok(p.stock>=0&&p.inventoryValue>=0);
   if(!p.stock)assert.equal(p.inventoryValue,0);
  }
  if(s.week%52===0){
   const v=E.financeView(s);assert.equal(v.cash,v.openingCash+v.cashFlow);
   const data={game:s,report,tab:'office',draft:[],brand:'Studio'};
   const snap=JSON.stringify(data),packed=encodeSave(data),restored=decodeSave(packed);
   assert.ok(JSON.stringify(restored)===snap,'Save changed data in '+mode+' at week '+s.week);
   peak=Math.max(peak,snap.length);
   packedPeak=Math.max(packedPeak,packed.length);
   s=restored.game;
  }
 }
 const v=E.financeView(s);
 return {mode,seed,cash:s.cash,master,level:s.level,lab:s.progression.labTier,products:s.products.length,sold:s.products.reduce((a,p)=>a+p.sold,0),stock:s.products.reduce((a,p)=>a+p.stock,0),jobs:s.jobs.history.length,bankrupt:s.jobs.bankrupt,arrears:v.arrears,peak,packedPeak};
}
for(const seed of [7,53,2026])for(const mode of ['brand','house','bespoke','pricey','mixed','stress'])console.log(JSON.stringify(play(mode,seed)));

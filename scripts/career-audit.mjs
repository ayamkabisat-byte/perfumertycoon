// Offline scenarios only. Uses the same recipes as the 10-year audit.
import {CAREER_TIERS} from '../src/progression-config.mjs';
import {CHANNELS} from '../src/market-config.mjs';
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
 const all=mode==='mixed'||mode==='stress'||['max','novel'].includes(mode);
 if(all||['apply','invited','contest'].includes(mode)){
 for(const job of E.jobBoard(s)){
  if(mode==='apply'&&job.kind!=='local')continue;
  if(mode==='invited'&&job.kind!==(s.releaseMonth===0?'local':'offer'))continue;
  if(mode==='contest'&&job.kind!=='contest')continue;
  if(E.takeJob(s,job.id).status==='rejected')continue;
  const [a,b]=job.targets.map(([min,max])=>(min+max)*500);
  E.submitJob(s,[row(job.lead,'heart',a),row(job.base,'base',b),row('lemon','top',20000-a-b)]);
 }
 }
 if(!all&&!['bespoke','private','live','casual'].includes(mode))return;
 if(mode!=='private'&&mode!=='casual'){
 const live=Live.start(s);
 live.draft=[row(live.lead,'heart',10000),row(live.base,'base',5000),row(live.vote,'top',5000)];
 Live.deliver(s);
 }
 if(mode==='live')return;
 for(const letter of Private.letters(s)){
  if(mode==='casual'&&!['notes','memory'].includes(letter.kind))continue;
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
 const max=mode==='stress'||['max','novel'].includes(mode),advanced=max||mode==='mixed'||mode==='brand2';
 const options={volume:advanced&&s.releases===1?100:50,components:pack,quantity:max?100:30,name:'Batch '+(s.products.length+1)};
 options.price=options.volume===100?48:28;
 if(s.jobs.bankrupt)return;
 const trials=E.career(s).trials;
 let t;
 for(let i=0;i<(max?trials:1);i++){
  const recipe=recipes[advanced?(i+s.products.length)%recipes.length:0].map((id,j)=>row(id,layers[j],[5000,5000,10000][j]));
  if(mode==='novel'){
   const ids=s.materialCollection.slice(0,16);
   const n=s.trials.length;
   for(let j=0;j<3;j++){
    const k=Math.floor(n/Math.pow(16-j,j))%ids.length;
    recipe[j].id=ids.splice(k,1)[0];
   }
  }
  if(s.cash<E.quoteTrial(recipe).cashCost+E.quoteProduction(recipe,options,s).cost)return;
  t=E.runTrial(s,recipe);
 }
 const cost=E.quoteProduction(t.formula,options,s).cost,before=s.cash;
 const p=E.launch(s,t.id,options);assert.equal(before-s.cash,cost);
 if(['max','novel'].includes(mode))for(const id of Object.keys(CHANNELS))E.promote(s,p.id,id);
}
const routes=['novel','brand','brand2','apply','invited','contest','casual','live','private','bespoke','mixed','stress','max'];
export function play(mode,seed,months=60){
 let s=E.createGame(seed),prev=1;
 const hit=[0,null,null,null,null];
 const grow=!['brand','apply','contest'].includes(mode);
 const retailMode=['brand','brand2','mixed','stress','max','novel'].includes(mode);
 const check=()=>{
  const p=s.progression;
  assert.ok(s.level>=prev&&s.level===CAREER_TIERS.filter(n=>p.xp>=n.xp).length);
  assert.ok(p.rp>=0&&s.cash>=0&&p.labTier<=s.level&&s.releases<=E.career(s).releases);
  for(let i=prev;i<s.level;i++)hit[i]=E.calendar(s).monthKey+1;
  prev=s.level;
 };
 while(E.calendar(s).monthKey<months){
  if(E.calendar(s).weekOfMonth===1)services(s,mode);
  if(grow){
   const next=LABS[s.progression.labTier];
   if(next&&next.level<=s.level&&s.cash>next.cost+1500&&!s.economy.arrears)E.upgradeLab(s);
   const r=E.researchCatalog(s).find(r=>r.status==='available');
   if(r)E.startResearch(s,r.id);
  }
  if(retailMode&&E.calendar(s).weekOfMonth===1){
   retail(s,mode);if(mode!=='brand'&&E.career(s).releases===2)retail(s,mode);
  }
  check();
  E.advanceWeek(s);
  check();
  if(s.week%52===0){
   const data={game:s,draft:[],tab:'office'};
   const loaded=decodeSave(encodeSave(data));
   assert.ok(JSON.stringify(loaded)===JSON.stringify(data));
   s=loaded.game;
  }
 }
 const p=s.progression;
 assert.equal(p.xp,p.experienceLog.reduce((v,e)=>v+e.xp,0));
 assert.equal(s.events.filter(e=>e.type==='career_level_up').length,s.level-1);
 assert.equal(new Set(p.completed).size,p.completed.length);
 if(mode==='apply')assert.equal(p.xp,0);
 return {mode,seed,bankrupt:s.jobs.bankrupt,debt:s.economy.arrears,hit:hit.slice(1),xp:p.xp,level:s.level,lab:p.labTier,rp:p.rp,research:p.completed.length,offers:s.jobs.history.filter(x=>x.kind==='offer'&&x.result==='paid').length,products:s.products.length,cash:s.cash};
}
const [seed=7,months=60,...chosen]=process.argv.slice(2);
assert.ok(Number.isInteger(+seed)&&+months>0&&Number.isSafeInteger(+months));
for(const mode of chosen.length?chosen:routes){
 assert.ok(routes.includes(mode));console.log(JSON.stringify(play(mode,+seed,+months)));
}

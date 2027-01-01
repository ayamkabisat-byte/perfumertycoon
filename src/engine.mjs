import {initJournal,discover} from './journal.mjs';
import {migrateClients,expireClients} from './clients.mjs';
export {deadlines,migrateClients,clientWeeks} from './clients.mjs';
import {calendar} from './calendar.mjs';
export {calendar};
export {previewLearning,learningMonth} from './progression.mjs';
import {initJobs,jobBoard,assessJob,deliverJob,tickJobs} from './commissions.mjs';
export {jobBoard,jobMaterials,perfumerProfile,takeJob,cancelJob} from './commissions.mjs';
import {RULES,INGREDIENTS,PACKAGING} from './config.mjs';
import {scoreFormula} from './scoring.mjs';
import {initMarket,initProductMarket,audienceFit,campaign,launchReviews,tickMarket,marketSnapshot} from './market.mjs';
export {marketSnapshot};
import {initEconomy,transact,rawCost,packagingDiscount,addFinished,sellFinished,settleUpkeep} from './economy.mjs';
export {financeView,facilityView} from './economy.mjs';
import {initProgression,capability,materialAccess,learnTrial,learnRelease,learnSales,learnMarketing,finishResearchWeek} from './progression.mjs';
export {startResearch,researchCatalog,upgradeLab,downgradeLab,progressionView,materialInsight,trialFeedback,marketResearchReport} from './progression.mjs';
const money=x=>Math.round(x*100)/100;
const assert=(ok,msg)=>{if(!ok) throw new Error(msg)};
export function createGame(seed=12345){
  assert(Number.isInteger(seed),'Seed must be integer');
  const game={version:3,releaseMonth:0,rng:seed>>>0,week:0,level:1,cash:RULES.initialCash,materialCollection:Object.values(INGREDIENTS).filter(i=>i.unlockLevel===1).map(i=>i.id),trials:[],products:[],events:[],releases:0,trend:Object.fromEntries(Object.keys(INGREDIENTS).map(i=>[i,{popularity:50,momentum:0}]))};
  initMarket(game);initProgression(game);initEconomy(game);jobBoard(game);initJournal(game);return game;
}
function random(s){s.rng=(Math.imul(1664525,s.rng)+1013904223)>>>0;return s.rng/4294967296;}
export function syncReleaseMonth(s){
 initProgression(s);
 const cal=calendar(s);
 if(s.releaseMonth===cal.monthKey)return;
 const legacy=s.releaseMonth==null;
 if(legacy&&s.level>=3&&s.progression.labTier>=3&&!s.progression.completed.includes('production_management')){
  s.progression.completed.push('production_management');
 }
 s.releaseMonth=cal.monthKey;
 s.releases=legacy?s.products.filter(p=>calendar({week:p.launchWeek}).monthKey===cal.monthKey).length:0;
 // Unreleased trials stay available through this season. Do not mix them with previous launches.
 for(const t of s.trials)if(t.status==='candidate'){
  if(t.season!==Math.floor(s.week/RULES.weeksPerSeason))t.status='archived';
  else t.project=s.releases;
 }
}
export function career(s){syncReleaseMonth(s);return capability(s);}
export function validateFormula(formula){
  assert(Array.isArray(formula)&&formula.length>0,'Formula required');
  const seen=new Set(), totals={top:0,heart:0,base:0};
  for(const x of formula){
    assert(Object.hasOwn(INGREDIENTS,x.id),'Unknown ingredient');
    assert(Object.hasOwn(totals,x.layer),'Invalid note layer');
    assert(Number.isSafeInteger(x.ul)&&x.ul>0&&x.ul%RULES.stepUl===0,'Use positive 0.5 ml increments in microliters');
    const k=x.layer+':'+x.id;assert(!seen.has(k),'Duplicate note in layer');seen.add(k);
    totals[x.layer]+=x.ul;
  }
  assert(Object.values(totals).reduce((a,b)=>a+b,0)===RULES.referenceMl*RULES.concentration*1000,'Formula must equal 20 ml');
  return totals;
}
export function evaluate(formula,blending=45){
  validateFormula(formula);
  return scoreFormula(formula,blending);
}
export function materialCatalog(s){
 initProgression(s);initEconomy(s);
 return Object.values(INGREDIENTS).map(i=>({...i,owned:s.materialCollection.includes(i.id),eligible:materialAccess(s,i.id),accessPrice:materialAccessPrice(i.id)}));
}
export function materialAccessPrice(id){
 const i=Object.hasOwn(INGREDIENTS,id)?INGREDIENTS[id]:null;assert(i,'Unknown material');
 return i.unlockLevel===1?0:Math.max(15,Math.round(i.cost*20+(i.unlockLevel-1)*15));
}
export function availableMaterials(s){return materialCatalog(s).filter(i=>i.owned);}
export function buyMaterial(s,id){
 initProgression(s);initEconomy(s);
 assert(materialAccess(s,id),'Ingredient locked');
 assert(!s.materialCollection.includes(id),'Ingredient already owned');
 const cost=materialAccessPrice(id);assert(s.cash>=cost,'Insufficient cash');
 transact(s,'material_access',{cash:-cost*100,expense:cost*100,details:{materialId:id}});
 s.materialCollection.push(id);return cost;
}
export function materialRequirements(formula,volume,quantity=1){
  validateFormula(formula);
  assert(Number.isInteger(volume)&&volume>0&&Number.isSafeInteger(quantity)&&quantity>0,'Invalid volume or quantity');
  const used={};
  for(const x of formula){
    const ul=x.ul*volume*quantity/RULES.referenceMl;
    assert(Number.isSafeInteger(ul),'Unsupported quantity precision');
    used[x.id]=(used[x.id]??0)+ul;
  }
  return used;
}
// Round the entire in-game charge once. Quotes and debits share the same amount.
const charge=(used,fees)=>Math.round((rawCost(used)+Math.round(fees*100))/100);
function consume(s,used,fees,type,productId=null){
 initEconomy(s);
 for(const id of Object.keys(used))assert(s.materialCollection.includes(id),'Ingredient not owned: '+id);
 const raw=rawCost(used),cash=charge(used,fees)*100;
 assert(Math.round(s.cash*100)>=cash,'Insufficient cash');
 transact(s,type,{cash:-cash,expense:type==='trial'?cash:0,productId,details:{rawCost:raw}});
 return cash;
}
export function quoteTrial(formula){
 const used=materialRequirements(formula,RULES.trialMl);
 const fees=money(RULES.trialFee+RULES.trialMl*(1-RULES.concentration)*RULES.solventCostPerMl);
 return {used,fees,cashCost:charge(used,fees)};
}
const seasonKey=s=>Math.floor(s.week/RULES.weeksPerSeason);
export function runTrial(s,formula){
  assert(!s.jobs?.bankrupt,'Brand bangkrut. Ambil kontrak di menu Karier.');
  const limits=career(s);assert(s.releases<limits.releases,'Release limit reached');
  const current=s.trials.filter(t=>t.status==='candidate'&&t.season===seasonKey(s)&&t.project===s.releases);
  assert(current.length<career(s).trials,'Trial budget exhausted for this project');
  validateFormula(formula);
  initEconomy(s);
  for(const x of formula)assert(s.materialCollection.includes(x.id),'Ingredient not owned: '+x.id);
  const {used,fees,cashCost}=quoteTrial(formula);
  const profile=evaluate(formula,career(s).blending);
  const cost=consume(s,used,fees,"trial")/100;
  const t={id:'T'+(s.trials.length+1),season:seasonKey(s),month:s.releaseMonth,project:s.releases,formula:structuredClone(formula),profile,cost,cashCost,status:'candidate'};
  initJournal(s);s.trials.push(t);learnTrial(s,t);
  discover(s,t.formula,'trial',t.id,profile);return t;
}
export function quoteProduction(formula,opts,s=null){
  // Retail fill is selected per launch, independently of the reusable bottle art.
  const {quantity,components,volume=RULES.releaseSizes[0]}=opts;
  assert(RULES.releaseSizes.includes(volume),'Pilih isi 50 ml atau 100 ml.');
  const used=materialRequirements(formula,volume,quantity);
  let componentCost=0,prestige=0;
  for(const kind of Object.keys(PACKAGING)){
    const key=components?.[kind];
    const item=Object.hasOwn(PACKAGING[kind],key)?PACKAGING[kind][key]:null;
    assert(item,'Invalid '+kind);
    if(kind!=='bottles')componentCost+=item.cost;
    prestige+=item.prestige;
  }
  const discount=packagingDiscount(s,quantity);
  const solvent=money(volume*quantity*(1-RULES.concentration)*RULES.solventCostPerMl);
  const packaging=money(quantity*componentCost*(1-discount.total));
  const raw=rawCost(used)/100,fees=money(solvent+packaging),cost=charge(used,fees);
  if(s)initEconomy(s);
  const missingMaterials=s?Object.keys(used).filter(id=>!s.materialCollection.includes(id)):[];
  const expectedRevenue=Number.isSafeInteger(opts.price)&&opts.price>0&&opts.price<=10000?money(quantity*money(opts.price)):null;
  return {volume,cost,cashCost:cost,rawCost:raw,fees,solvent,packaging,discount,unitCost:cost/quantity,used,packagingPrestige:prestige/5,
    missingMaterials,
    fundingNeeded:s?cost:null,
    minimumLaunchBottles:RULES.minimumLaunchBottles,
    canProduceNow:s?!s.jobs?.bankrupt&&s.releases<capability(s).releases&&
      (opts.price===undefined||expectedRevenue!==null)&&quantity>=RULES.minimumLaunchBottles&&
      Object.keys(PACKAGING).every(kind=>packagingAccess(s,kind,components[kind]))&&
      missingMaterials.length===0&&s.cash>=cost:null,
    expectedRevenue,grossProfitIfSoldOut:expectedRevenue===null?null:money(expectedRevenue-cost),
    breakEvenUnits:expectedRevenue===null?null:Math.ceil(cost/opts.price)};
}
// Packaging unlocks govern new releases only; existing catalog items keep their original design.
export function packagingAccess(s,kind,id){
  const items=PACKAGING[kind],item=items&&Object.hasOwn(items,id)?items[id]:null;
  return Boolean(item&&s.level>=(item.unlockLevel??1));
}
export function launch(s,trialId,opts){
  assert(!s.jobs?.bankrupt,'Brand bangkrut. Ambil kontrak di menu Karier.');
  const limits=career(s);assert(s.releases<limits.releases,'Release limit reached');
  const t=s.trials.find(t=>t.id===trialId);
  assert(t&&t.status==='candidate'&&t.season===seasonKey(s)&&t.project===s.releases,'Select an available trial this season');
  for(const kind of Object.keys(PACKAGING))assert(packagingAccess(s,kind,opts.components?.[kind]),'Packaging locked: '+kind);
  assert(typeof opts.name==='string'&&opts.name.trim().length>0&&opts.name.length<=80,'Name required');
  assert(Number.isSafeInteger(opts.price)&&opts.price>0&&opts.price<=10000,'Invalid price');
  assert(Number.isSafeInteger(opts.quantity)&&opts.quantity>=RULES.minimumLaunchBottles,'Minimum launch quantity: '+RULES.minimumLaunchBottles);
  const q=quoteProduction(t.formula,opts,s);
  const id='P'+(s.products.length+1);
  const value=consume(s,q.used,q.fees,'production',id);
  for(const candidate of s.trials)if(candidate.season===seasonKey(s)&&candidate.project===s.releases&&candidate.status==='candidate')candidate.status='archived';
  s.releases++;t.status='released';
  const p={id,name:opts.name.trim(),trialId,formula:structuredClone(t.formula),profile:structuredClone(t.profile),volume:q.volume,price:money(opts.price),components:structuredClone(opts.components),unitCost:value/100/opts.quantity,inventoryValue:value,accountedRevenue:0,costOfSales:0,packagingPrestige:q.packagingPrestige,launchWeek:s.week,stock:opts.quantity,awareness:18,sentiment:0,sold:0,revenue:0,demand:0,lastJoker:-999,status:'New Release'};
  initProductMarket(p);s.products.push(p);launchReviews(s,p,()=>random(s));learnRelease(s,p.id);return p;
}
export function segmentFit(s,p,segment){return audienceFit(s,p,segment);}
function productById(s,id){const p=s.products.find(x=>x.id===id);assert(p,'Unknown player product');return p;}
export function promote(s,id,channel){const e=campaign(s,productById(s,id),channel,()=>random(s));learnMarketing(s,id,channel);return e;}
export function reprice(s,id,price){const p=productById(s,id);assert(Number.isFinite(price)&&money(price)>0&&price<=10000,'Invalid price');p.price=money(price);return p;}
export function discontinue(s,id){const p=productById(s,id);p.lifecycle='discontinued';return p;}
export function restock(s,id,quantity){
  assert(!s.jobs?.bankrupt,'Brand bangkrut. Ambil kontrak di menu Karier.');
  const p=productById(s,id);initProductMarket(p);
  const q=quoteProduction(p.formula,{volume:p.volume,quantity,components:p.components},s);
  const value=consume(s,q.used,q.fees,'production',p.id);
  addFinished(s,p,quantity,value);p.unitsProduced+=quantity;p.lifecycle='in_production';return p;
}
export function advanceWeek(s){
  initEconomy(s);syncReleaseMonth(s);migrateClients(s);s.week++;
  const research=finishResearchWeek(s);
  syncReleaseMonth(s);
  const {event,results:allocated}=tickMarket(s,()=>random(s)),results=[];
  for(const p of s.products){
    const {fit,demand,bySegment}=allocated.get(p.id);
    const sold=Math.min(p.stock,demand);
    p.unmetDemand+=Math.max(0,demand-sold);
    const {revenue,cogs,grossProfit}=sellFinished(s,p,sold);
    if(sold)learnSales(s,p);
    if(p.stock>0||sold>0){p.salesHistory??=[];p.salesHistory.push({week:s.week,sold,revenue,stock:p.stock});if(p.salesHistory.length>200)p.salesHistory.shift();}
    p.availability=p.stock===0?'Sold Out':p.lifecycle==='discontinued'?'Last Stock':'In Stock';
    results.push({productId:p.id,fit,demand,sold,revenue,cogs,grossProfit,stock:p.stock,bySegment});
  }
  const expiredClients=expireClients(s);
  const jobs=tickJobs(s);
  const upkeep=settleUpkeep(s);
  jobs.change=checkBusiness(s,true);
  return {calendar:calendar(s),event,research,results,upkeep,jobs,expiredClients};
}

// A cheap still-valid paid trial can lower the minimum required to recover.
const grace=4;
export function businessView(s){
 const j=initJobs(s),e=initEconomy(s);
 const opts={quantity:RULES.minimumLaunchBottles,components:{bottles:'basic50',caps:'plastic',labels:'none',sprayers:'basic',boxes:'none'}};
 const cheapest=s.materialCollection.reduce((a,b)=>INGREDIENTS[a].cost<=INGREDIENTS[b].cost?a:b);
 const base=[{id:cheapest,layer:'top',ul:20000}];
 let minimum=quoteTrial(base).cashCost+quoteProduction(base,opts,s).cost;
 for(const t of s.trials)if(t.status==='candidate'&&t.season===seasonKey(s)&&t.project===s.releases)
  minimum=Math.min(minimum,quoteProduction(t.formula,opts,s).cost);
 const deficit=Math.max(0,Math.ceil(minimum+e.arrears/100-s.cash));
 const atRisk=deficit>0&&!s.products.some(p=>p.stock>0);
 return {minimum,deficit,atRisk,bankrupt:j.bankrupt,grace,badWeeks:j.badWeeks,arrears:e.arrears/100};
}
// An older save may already be solvent under the lower production cost.
export function syncBusiness(s){
 initJobs(s);
 if(s.jobs.badWeeks)checkBusiness(s,false);
}
function checkBusiness(s,countWeek){
 const j=initJobs(s),v=businessView(s);
 if(!v.atRisk)j.badWeeks=0;
 else if(countWeek)j.badWeeks=Math.min(grace,j.badWeeks+1);
 const bankrupt=j.badWeeks>=grace;
 if(j.bankrupt===bankrupt)return null;
 j.bankrupt=bankrupt;
 const type=bankrupt?'bankrupt':'reopened';
 s.events.push({week:s.week,type});
 return type;
}
export function previewJob(s,formula){
 const profile=evaluate(formula,career(s).blending);
 return assessJob(s,formula,profile);
}
export function submitJob(s,formula){
 const entry=deliverJob(s,formula,previewJob(s,formula));
 if(entry.result==='paid'){
  Object.assign(entry,settleFee(s,entry.fee,{jobId:entry.id}));
  if(entry.kind==='offer'||entry.kind==='contest')discover(s,entry.formula,entry.kind,entry.house);
 }
 return entry;
}
// A client fee is income in full. Paying previously booked upkeep reduces
// cash and arrears together, without charging a second expense.
export function settleFee(s,fee,details){
 const e=initEconomy(s),pay=Math.min(e.arrears,Math.round(fee*100),Math.round(s.cash*100));
 if(pay){
  transact(s,'arrears_payment',{cash:-pay,details});
  e.arrears-=pay;
 }
 return {settled:pay/100,change:checkBusiness(s,false)};
}

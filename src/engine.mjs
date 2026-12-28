import {RULES,INGREDIENTS,PACKAGING} from './config.mjs';
import {scoreFormula} from './scoring.mjs';
import {initMarket,initProductMarket,audienceFit,campaign,launchReviews,tickMarket,marketSnapshot} from './market.mjs';
export {marketSnapshot};
import {initEconomy,transact,purchaseRaw,rawCost,consumeRaw,packagingDiscount,checkCapacity,useCapacity,addFinished,sellFinished,settleUpkeep,facilityView} from './economy.mjs';
export {financeView,facilityView,liquidateMaterial} from './economy.mjs';
import {initProgression,capability,materialAccess,learnTrial,learnRelease,learnSales,learnMarketing,finishResearchWeek} from './progression.mjs';
export {startResearch,researchCatalog,upgradeLab,downgradeLab,progressionView,materialInsight,trialFeedback,marketResearchReport} from './progression.mjs';
const money=x=>Math.round(x*100)/100;
const assert=(ok,msg)=>{if(!ok) throw new Error(msg)};
export function createGame(seed=12345){
  assert(Number.isInteger(seed),'Seed must be integer');
  const game={version:3,rng:seed>>>0,week:0,level:1,cash:RULES.initialCash,inventory:Object.fromEntries(Object.keys(INGREDIENTS).map(i=>[i,INGREDIENTS[i].unlockLevel===1?RULES.initialStockUl:0])),trials:[],products:[],events:[],releases:0,trend:Object.fromEntries(Object.keys(INGREDIENTS).map(i=>[i,{popularity:50,momentum:0}]))};
  initMarket(game);initProgression(game);initEconomy(game);return game;
}
function random(s){s.rng=(Math.imul(1664525,s.rng)+1013904223)>>>0;return s.rng/4294967296;}
export function calendar(s){return {year:Math.floor(s.week/52)+1,season:RULES.seasons[Math.floor(s.week/13)%4],weekOfSeason:s.week%13+1};}
export function career(s){initProgression(s);return capability(s);}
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
export function availableMaterials(s){
  initProgression(s);return Object.values(INGREDIENTS).filter(i=>materialAccess(s,i.id));
}
export function buyMaterial(s,id,ul){
  initProgression(s);const i=Object.hasOwn(INGREDIENTS,id)?INGREDIENTS[id]:null;
  assert(i&&materialAccess(s,id),'Ingredient locked');
  assert(Number.isSafeInteger(ul)&&ul>0,'Invalid purchase quantity');
  const cost=money(ul/1000*i.cost);
  assert(cost>0&&s.cash>=cost,'Insufficient cash or invalid purchase');
  assert(Number.isSafeInteger((s.inventory[id]??0)+ul),"Inventory limit exceeded");purchaseRaw(s,id,ul,cost);return cost;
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
function ingredientCost(used){return Object.entries(used).reduce((a,[id,ul])=>a+ul/1000*INGREDIENTS[id].cost,0);}
function afford(s,used,cost){
  assert(s.cash>=cost,'Insufficient cash');
  for(const [id,ul] of Object.entries(used))assert((s.inventory[id]??0)>=ul,'Insufficient stock: '+id);
}
function consume(s,used,cashCost,type,productId=null){
  afford(s,used,cashCost);
  const raw=consumeRaw(s,used),cash=Math.round(cashCost*100);
  transact(s,type,{cash:-cash,expense:type==='trial'?raw+cash:0,productId,details:{rawCost:raw}});
  return raw+cash;
}
const seasonKey=s=>Math.floor(s.week/RULES.weeksPerSeason);
export function runTrial(s,formula){
  assert(s.releases<career(s).releases,'Release limit reached');
  const current=s.trials.filter(t=>t.season===seasonKey(s)&&t.project===s.releases);
  assert(current.length<career(s).trials,'Trial budget exhausted for this project');
  validateFormula(formula);
  for(const x of formula)assert(materialAccess(s,x.id),'Ingredient locked: '+x.id);
  const used=materialRequirements(formula,RULES.trialMl);
  const cashCost=money(RULES.trialFee+RULES.trialMl*(1-RULES.concentration)*RULES.solventCostPerMl);
  const profile=evaluate(formula,career(s).blending);
  const cost=consume(s,used,cashCost,"trial")/100;
  const t={id:'T'+(s.trials.length+1),season:seasonKey(s),project:s.releases,formula:structuredClone(formula),profile,cost,cashCost,status:'candidate'};
  s.trials.push(t);learnTrial(s,t);return t;
}
export function quoteProduction(formula,opts,s=null){
  const {volume,quantity,components}=opts;
  const used=materialRequirements(formula,volume,quantity);
  let componentCost=0,prestige=0;
  for(const kind of Object.keys(PACKAGING)){
    const key=components?.[kind];
    const item=Object.hasOwn(PACKAGING[kind],key)?PACKAGING[kind][key]:null;
    assert(item,'Invalid '+kind);
    if(kind==='bottles')assert(item.volume===volume,'Bottle/volume mismatch');
    componentCost+=item.cost;prestige+=item.prestige;
  }
  const discount=packagingDiscount(s,quantity);
  const solvent=money(volume*quantity*(1-RULES.concentration)*RULES.solventCostPerMl);
  const packaging=money(quantity*componentCost*(1-discount.total));
  const cashCost=money(solvent+packaging);
  const available=s&&Object.entries(used).every(([id,ul])=>(s.inventory[id]??0)>=ul);
  const raw=available?rawCost(s,used)/100:money(ingredientCost(used));
  const cost=money(raw+cashCost);
  const shortages=s?Object.fromEntries(Object.entries(used).filter(([id,ul])=>(s.inventory[id]??0)<ul).map(([id,ul])=>[id,ul-(s.inventory[id]??0)])):null;
  const missingMaterialCost=s?money(Object.entries(shortages).reduce((n,[id,ul])=>n+money(ul/1000*INGREDIENTS[id].cost),0)):null;
  const capacity=s?facilityView(s):null;
  const expectedRevenue=Number.isFinite(opts.price)&&money(opts.price)>0&&opts.price<=10000?money(quantity*money(opts.price)):null;
  return {cost,cashCost,rawCost:raw,solvent,packaging,discount,unitCost:cost/quantity,used,packagingPrestige:prestige/5,estimatedRaw:!available,
    capacity,capacityRequired:volume/50*quantity,shortages,missingMaterialCost,
    fundingNeeded:s?money(cashCost+missingMaterialCost):null,
    canProduceNow:s?available&&capacity.remaining>=volume/50*quantity&&s.cash>=cashCost&&career(s).volumes.includes(volume):null,
    expectedRevenue,grossProfitIfSoldOut:expectedRevenue===null?null:money(expectedRevenue-cost),
    breakEvenUnits:expectedRevenue===null||money(opts.price)<=0?null:Math.ceil(cost/money(opts.price))};
}
// Packaging unlocks govern new releases only; existing catalog items keep their original design.
export function packagingAccess(s,kind,id){
  const items=PACKAGING[kind],item=items&&Object.hasOwn(items,id)?items[id]:null;
  return Boolean(item&&s.level>=(item.unlockLevel??1)&&(kind!=='bottles'||career(s).volumes.includes(item.volume)));
}
export function launch(s,trialId,opts){
  assert(s.releases<career(s).releases,'Release limit reached');
  const t=s.trials.find(t=>t.id===trialId);
  assert(t&&t.status==='candidate'&&t.season===seasonKey(s)&&t.project===s.releases,'Select an available trial this season');
  assert(career(s).volumes.includes(opts.volume),'Volume locked');
  for(const kind of Object.keys(PACKAGING))assert(packagingAccess(s,kind,opts.components?.[kind]),'Packaging locked: '+kind);
  assert(typeof opts.name==='string'&&opts.name.trim().length>0&&opts.name.length<=80,'Name required');
  assert(Number.isFinite(opts.price)&&money(opts.price)>0&&opts.price<=10000,'Invalid price');
  const capacity=checkCapacity(s,opts.volume,opts.quantity);
  const q=quoteProduction(t.formula,opts,s);
  const id='P'+(s.products.length+1);
  const value=consume(s,q.used,q.cashCost,'production',id);
  useCapacity(s,capacity);
  for(const candidate of s.trials)if(candidate.season===seasonKey(s)&&candidate.project===s.releases&&candidate.status==='candidate')candidate.status='archived';
  s.releases++;t.status='released';
  const p={id,name:opts.name.trim(),trialId,formula:structuredClone(t.formula),profile:structuredClone(t.profile),volume:opts.volume,price:money(opts.price),components:structuredClone(opts.components),unitCost:value/100/opts.quantity,inventoryValue:value,accountedRevenue:0,costOfSales:0,packagingPrestige:q.packagingPrestige,launchWeek:s.week,stock:opts.quantity,awareness:18,sentiment:0,sold:0,revenue:0,demand:0,lastJoker:-999,status:'New Release'};
  initProductMarket(p);s.products.push(p);launchReviews(s,p,()=>random(s));learnRelease(s,p.id);return p;
}
export function segmentFit(s,p,segment){return audienceFit(s,p,segment);}
function productById(s,id){const p=s.products.find(x=>x.id===id);assert(p,'Unknown player product');return p;}
export function promote(s,id,channel){const e=campaign(s,productById(s,id),channel,()=>random(s));learnMarketing(s,id,channel);return e;}
export function reprice(s,id,price){const p=productById(s,id);assert(Number.isFinite(price)&&money(price)>0&&price<=10000,'Invalid price');p.price=money(price);return p;}
export function discontinue(s,id){const p=productById(s,id);p.lifecycle='discontinued';return p;}
export function restock(s,id,quantity){
  const p=productById(s,id);initProductMarket(p);
  assert(career(s).volumes.includes(p.volume),'Volume locked');
  const capacity=checkCapacity(s,p.volume,quantity);
  const q=quoteProduction(p.formula,{volume:p.volume,quantity,components:p.components},s);
  const value=consume(s,q.used,q.cashCost,'production',p.id);useCapacity(s,capacity);
  addFinished(s,p,quantity,value);p.unitsProduced+=quantity;p.lifecycle='in_production';return p;
}
export function advanceWeek(s){
  initEconomy(s);s.week++;
  const research=finishResearchWeek(s);
  if(s.week%RULES.weeksPerSeason===0){
    s.releases=0;
    for(const t of s.trials)if(t.status==='candidate')t.status='archived';
  }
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
  const upkeep=settleUpkeep(s);return {calendar:calendar(s),event,research,results,upkeep};
}

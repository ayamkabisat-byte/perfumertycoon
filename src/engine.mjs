import {RULES,INGREDIENTS,PACKAGING} from './config.mjs';
import {scoreFormula} from './scoring.mjs';
import {initMarket,initProductMarket,audienceFit,campaign,tickMarket,marketSnapshot} from './market.mjs';
export {marketSnapshot};
import {initProgression,capability,materialAccess,learnTrial,learnRelease,learnSales,learnMarketing,finishResearchWeek} from './progression.mjs';
export {startResearch,researchCatalog,upgradeLab,progressionView,materialInsight,trialFeedback,marketResearchReport} from './progression.mjs';
const clamp=(x,a=0,b=100)=>Math.min(b,Math.max(a,x));
const money=x=>Math.round(x*100)/100;
const assert=(ok,msg)=>{if(!ok) throw new Error(msg)};
export function createGame(seed=12345){
  assert(Number.isInteger(seed),'Seed must be integer');
  const game={version:3,rng:seed>>>0,week:0,level:1,cash:RULES.initialCash,inventory:Object.fromEntries(Object.keys(INGREDIENTS).map(i=>[i,INGREDIENTS[i].unlockLevel===1?RULES.initialStockUl:0])),trials:[],products:[],events:[],releases:0,trend:Object.fromEntries(Object.keys(INGREDIENTS).map(i=>[i,{popularity:50,momentum:0}]))};
  initMarket(game);initProgression(game);return game;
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
  s.inventory[id]=(s.inventory[id]??0)+ul;s.cash=money(s.cash-cost);return cost;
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
function consume(s,used,cost){afford(s,used,cost);for(const [id,ul] of Object.entries(used))s.inventory[id]-=ul;s.cash=money(s.cash-cost);}
const seasonKey=s=>Math.floor(s.week/RULES.weeksPerSeason);
export function runTrial(s,formula){
  assert(s.releases<career(s).releases,'Release limit reached');
  const current=s.trials.filter(t=>t.season===seasonKey(s)&&t.project===s.releases);
  assert(current.length<career(s).trials,'Trial budget exhausted for this project');
  validateFormula(formula);
  for(const x of formula)assert(materialAccess(s,x.id),'Ingredient locked: '+x.id);
  const used=materialRequirements(formula,RULES.trialMl);
  const cost=money(ingredientCost(used)+RULES.trialFee+RULES.trialMl*(1-RULES.concentration)*RULES.solventCostPerMl);
  const profile=evaluate(formula,career(s).blending);
  consume(s,used,cost);
  const t={id:'T'+(s.trials.length+1),season:seasonKey(s),project:s.releases,formula:structuredClone(formula),profile,cost,status:'candidate'};
  s.trials.push(t);learnTrial(s,t);return t;
}
export function quoteProduction(formula,opts){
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
  const cost=money(ingredientCost(used)+volume*quantity*(1-RULES.concentration)*RULES.solventCostPerMl+quantity*componentCost);
  return {cost,unitCost:cost/quantity,used,packagingPrestige:prestige/5};
}
export function launch(s,trialId,opts){
  assert(s.releases<career(s).releases,'Release limit reached');
  const t=s.trials.find(t=>t.id===trialId);
  assert(t&&t.status==='candidate'&&t.season===seasonKey(s)&&t.project===s.releases,'Select an available trial this season');
  assert(career(s).volumes.includes(opts.volume),'Volume locked');
  assert(typeof opts.name==='string'&&opts.name.trim().length>0&&opts.name.length<=80,'Name required');
  assert(Number.isFinite(opts.price)&&money(opts.price)>0,'Invalid price');
  const q=quoteProduction(t.formula,opts);
  consume(s,q.used,q.cost);
  for(const candidate of s.trials)if(candidate.season===seasonKey(s)&&candidate.project===s.releases&&candidate.status==='candidate')candidate.status='archived';
  s.releases++;t.status='released';
  const p={id:'P'+(s.products.length+1),name:opts.name.trim(),trialId,formula:structuredClone(t.formula),profile:structuredClone(t.profile),volume:opts.volume,price:money(opts.price),components:structuredClone(opts.components),unitCost:q.unitCost,packagingPrestige:q.packagingPrestige,launchWeek:s.week,stock:opts.quantity,awareness:18,sentiment:0,sold:0,revenue:0,demand:0,lastJoker:-999,status:'New Release'};
  initProductMarket(p);s.products.push(p);learnRelease(s,p.id);return p;
}
export function segmentFit(s,p,segment){return audienceFit(s,p,segment);}
function productById(s,id){const p=s.products.find(x=>x.id===id);assert(p,'Unknown player product');return p;}
export function promote(s,id,channel){const e=campaign(s,productById(s,id),channel,()=>random(s));learnMarketing(s,id,channel);return e;}
export function reprice(s,id,price){const p=productById(s,id);assert(Number.isFinite(price)&&money(price)>0,'Invalid price');p.price=money(price);return p;}
export function discontinue(s,id){const p=productById(s,id);p.lifecycle='discontinued';return p;}
export function restock(s,id,quantity){
  const p=productById(s,id);initProductMarket(p);
  const q=quoteProduction(p.formula,{volume:p.volume,quantity,components:p.components});
  consume(s,q.used,q.cost);
  p.unitCost=(p.unitCost*p.unitsProduced+q.cost)/(p.unitsProduced+quantity);
  p.stock+=quantity;p.unitsProduced+=quantity;p.lifecycle='in_production';return p;
}
export function advanceWeek(s){
  s.week++;
  const research=finishResearchWeek(s);
  if(s.week%RULES.weeksPerSeason===0){
    s.releases=0;
    for(const t of s.trials)if(t.status==='candidate')t.status='archived';
  }
  const {event,results:allocated}=tickMarket(s,()=>random(s)),results=[];
  for(const p of s.products){
    const {fit,demand,bySegment}=allocated.get(p.id);
    const sold=Math.min(p.stock,demand);p.stock-=sold;p.sold+=sold;
    p.unmetDemand+=Math.max(0,demand-sold);
    const revenue=money(sold*p.price);p.revenue=money(p.revenue+revenue);s.cash=money(s.cash+revenue);
    if(sold)learnSales(s,p);
    p.availability=p.stock===0?'Sold Out':p.lifecycle==='discontinued'?'Last Stock':'In Stock';
    results.push({productId:p.id,fit,demand,sold,revenue,stock:p.stock,bySegment});
  }
  return {calendar:calendar(s),event,research,results};
}

import {RULES,INGREDIENTS,AFFINITY,SEGMENTS,PACKAGING,SEASON_FIT,JOKERS} from './config.mjs';
const clamp=(x,a=0,b=100)=>Math.min(b,Math.max(a,x));
const money=x=>Math.round(x*100)/100;
const assert=(ok,msg)=>{if(!ok) throw new Error(msg)};
const ratio=(n,d)=>d?n/d:0;
const levels=()=>RULES.progression;
export function createGame(seed=12345){
  assert(Number.isInteger(seed),'Seed must be integer');
  return {version:1,rng:seed>>>0,week:0,level:1,cash:RULES.initialCash,inventory:Object.fromEntries(Object.keys(INGREDIENTS).map(i=>[i,RULES.initialStockUl])),trials:[],products:[],events:[],releases:0,trend:Object.fromEntries(Object.keys(INGREDIENTS).map(i=>[i,{popularity:50,momentum:0}]))};
}
function random(s){s.rng=(Math.imul(1664525,s.rng)+1013904223)>>>0;return s.rng/4294967296;}
export function calendar(s){return {year:Math.floor(s.week/52)+1,season:RULES.seasons[Math.floor(s.week/13)%4],weekOfSeason:s.week%13+1};}
export function career(s){return levels().find(x=>x.level===s.level)??levels()[0];}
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
  const amounts=validateFormula(formula), total=20000;
  const material={},families={};let mass=0,niche=0,projection=0,longevity=0,placement=0;
  for(const x of formula){
    const i=INGREDIENTS[x.id], p=x.ul/total;
    material[x.id]=(material[x.id]??0)+p;
    families[i.family]=(families[i.family]??0)+p;
    mass+=p*i.mass;niche+=p*i.niche;projection+=p*i.intensity;longevity+=p*i.persistence;
    const center={top:82,heart:50,base:20}[x.layer];
    placement+=p*(100-Math.abs(i.volatility-center));
  }
  const weights=Object.entries(families);let affinity=0;
  for(let a=0;a<weights.length;a++)for(let b=a+1;b<weights.length;b++){
    const [f,p]=weights[a],[g,q]=weights[b]; affinity+=(AFFINITY[[f,g].sort().join('|')]??0)*p*q*4;
  }
  const dominance=Math.max(...Object.values(material));
  const originality=clamp(30+Object.keys(families).length*5+(niche-mass)*0.55+Math.max(0,dominance-0.5)*20);
  const quality=clamp(0.48*placement+0.42*blending+10+affinity- Math.max(0,dominance-.8)*20);
  return {quality,originality,projection,longevity,mass,niche,polarization:clamp(18+Math.abs(niche-mass)*1.15+Math.max(0,dominance-.45)*25),families,material,layerRatios:Object.fromEntries(Object.entries(amounts).map(([k,v])=>[k,v/total]))};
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
  for(const [id,ul] of Object.entries(used))assert(s.inventory[id]>=ul,'Insufficient stock: '+id);
}
function consume(s,used,cost){afford(s,used,cost);for(const [id,ul] of Object.entries(used))s.inventory[id]-=ul;s.cash=money(s.cash-cost);}
const seasonKey=s=>Math.floor(s.week/RULES.weeksPerSeason);
export function runTrial(s,formula){
  assert(s.releases<career(s).releases,'Release limit reached');
  const current=s.trials.filter(t=>t.season===seasonKey(s)&&t.project===s.releases);
  assert(current.length<career(s).trials,'Trial budget exhausted for this project');
  const used=materialRequirements(formula,RULES.trialMl);
  const cost=money(ingredientCost(used)+RULES.trialFee+RULES.trialMl*(1-RULES.concentration)*RULES.solventCostPerMl);
  const profile=evaluate(formula,career(s).blending);
  consume(s,used,cost);
  const t={id:'T'+(s.trials.length+1),season:seasonKey(s),project:s.releases,formula:structuredClone(formula),profile,cost,status:'candidate'};
  s.trials.push(t);return t;
}
export function quoteProduction(formula,opts){
  const {volume,quantity,components}=opts;
  const used=materialRequirements(formula,volume,quantity);
  let componentCost=0,prestige=0;
  for(const kind of Object.keys(PACKAGING)){
    const item=PACKAGING[kind][components?.[kind]];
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
  s.products.push(p);return p;
}
export function segmentFit(s,p,segment){
  const f=p.profile, pref=f.mass*(1-segment.nicheWeight)+f.niche*segment.nicheWeight;
  const season=SEASON_FIT[calendar(s).season];
  const match=Object.entries(f.families).reduce((n,[k,v])=>n+(season.includes(k)?v:0),0);
  const trend=Object.entries(f.material).reduce((n,[k,v])=>n+v*s.trend[k].popularity,0);
  const base=segment.quality*f.quality+segment.novelty*f.originality+(1-segment.quality-segment.novelty)*pref;
  const pricePenalty=Math.max(0,p.price/segment.priceTarget-1)*20;
  return clamp(base+match*8+(trend-50)*.18+p.sentiment*.15+p.packagingPrestige*.035-pricePenalty);
}
function updateTrends(s){
  for(const t of Object.values(s.trend)){
    t.momentum=clamp(t.momentum*.6+(random(s)-.5)*13,-15,15);
    t.popularity=clamp(t.popularity+t.momentum+(50-t.popularity)*.05,5,95);
  }
}
function joker(s){
  if(random(s)>=RULES.jokerBaseChance)return null;
  const options=[];
  for(const p of s.products){
    if(s.week-p.lastJoker<RULES.jokerCooldown)continue;
    for(const j of JOKERS)if(s.week-p.launchWeek>=j.minAge&&p.profile.originality>=j.minOriginality&&p.profile.polarization>=j.minPolarization)options.push([p,j]);
  }
  const total=options.reduce((n,[,j])=>n+j.weight,0);if(!total)return null;
  let draw=random(s)*total;
  for(const [p,j] of options){
    draw-=j.weight;if(draw>=0)continue;
    p.awareness=clamp(p.awareness+j.awareness);p.sentiment=clamp(p.sentiment+j.sentiment,-100,100);p.lastJoker=s.week;
    const event={week:s.week,productId:p.id,type:j.id};s.events.push(event);return event;
  }return null;
}
export function advanceWeek(s){
  s.week++;
  if(s.week%RULES.weeksPerSeason===0){
    s.releases=0;updateTrends(s);
    for(const t of s.trials)if(t.status==='candidate')t.status='archived';
  }
  for(const p of s.products){p.awareness*=RULES.awarenessDecay;p.sentiment*=.96;}
  const event=joker(s), results=[];
  for(const p of s.products){
    let demand=0,fit=0;
    for(const seg of SEGMENTS){
      const rating=segmentFit(s,p,seg);fit+=rating*seg.weight;
      const awareness=(0.10+p.awareness/100)*(1+seg.hype*p.awareness/100);
      demand+=seg.weight*18*awareness*Math.pow(rating/100,1.5);
    }
    p.demand=Math.max(0,Math.round(demand*(.8+.4*random(s))));
    const sold=Math.min(p.stock,p.demand);p.stock-=sold;p.sold+=sold;
    const revenue=money(sold*p.price);p.revenue=money(p.revenue+revenue);s.cash=money(s.cash+revenue);
    const age=s.week-p.launchWeek;
    p.status=p.awareness>=65?'Viral Sensation':p.stock===0?'Sold Out':age>=13&&p.sold<=3?'Commercial Flop':age>=13&&fit>=65&&p.demand>=3?'Sleeper Hit':'Active';
    results.push({productId:p.id,fit,demand:p.demand,sold,revenue,stock:p.stock});
  }
  return {calendar:calendar(s),event,results};
}

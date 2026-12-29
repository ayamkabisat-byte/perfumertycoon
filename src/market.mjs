import {ECONOMY} from './economy-config.mjs';
import {spend} from './economy.mjs';
import {INGREDIENTS,SEGMENTS,SEASON_FIT,RULES,JOKERS} from "./config.mjs";
import {MARKET,INFLUENCERS,RIVALS,CHANNELS,TREND_FAMILIES} from "./market-config.mjs";
import {scoreFormula} from "./scoring.mjs";
const clamp=(x,a=0,b=100)=>Math.min(b,Math.max(a,x));
const avg=(o,fn)=>Object.entries(o??{}).reduce((n,[k,v])=>n+v*fn(k),0);
const overlap=(a,b)=>Object.keys(a??{}).reduce((n,k)=>n+Math.min(a[k],b?.[k]??0),0);
function weighted(items,weight,r){
 const weights=items.map(x=>Math.max(0,weight(x))), total=weights.reduce((a,b)=>a+b,0);
 if(!total)return null;let d=r()*total;
 for(let i=0;i<items.length;i++){d-=weights[i];if(d<0)return items[i];}return items.at(-1);
}
const topic=()=>({popularity:MARKET.trendBaseline,momentum:0,saturation:0,peak:MARKET.trendBaseline,phase:"Emerging",impulse:0,shockWeeks:0,shockStrength:0});
function log(s,type,details={}){const e={week:s.week,type,...details};s.events.push(e);return e;}
export function initMarket(s){
 s.trend??={};
 for(const id of Object.keys(INGREDIENTS)){s.trend[id]??=topic();for(const [k,v] of Object.entries(topic()))s.trend[id][k]??=v;}
 s.market??={families:Object.fromEntries(TREND_FAMILIES.map(id=>[id,topic()])),segments:Object.fromEntries(SEGMENTS.map(seg=>[seg.id,{taste:Object.fromEntries(TREND_FAMILIES.map(id=>[id,50])),fatigue:0}])),rivals:[],nextRivalId:1,news:[],campaigns:[]};
 for(const family of TREND_FAMILIES)s.market.families[family]??=topic();
 for(const seg of SEGMENTS)s.market.segments[seg.id]??={taste:Object.fromEntries(TREND_FAMILIES.map(id=>[id,50])),fatigue:0};
 return s.market;
}
export function initProductMarket(p){
 p.audiences??={};
 for(const seg of SEGMENTS)p.audiences[seg.id]??={awareness:p.awareness??18,sentiment:p.sentiment??0,fit:0,lastDemand:0};
 p.hype??=0;p.lastMedia??=-999;p.lastViral??=-999;p.peakDemand??=0;p.demandHistory??=[];p.reviewHistory??=[];
 p.salesHistory??=[];p.unmetDemand??=0;p.lastJoker??=-999;p.unitsProduced??=(p.stock??0)+(p.sold??0);p.lifecycle??="in_production";
 return p;
}
export function classifyTrend(t){
 if(t.saturation>=65&&t.popularity>=55)return "Saturation";
 if(t.momentum<-1.4&&t.peak>=58)return "Decline";
 if(t.popularity>=70)return "Peak";
 if(t.momentum>=1.2&&t.peak>=65&&t.popularity<60)return "Revival";
 if(t.momentum>=.7||t.popularity>=58)return "Rising";
 return "Emerging";
}
function signal(s,p,strength,saturation=0){
 for(const [id,share] of Object.entries(p.profile.perceivedMaterials??p.profile.material??{})){
  const t=s.trend[id];if(!t)continue;t.impulse=clamp(t.impulse+strength*share,-MARKET.maxTrendImpulse,MARKET.maxTrendImpulse);t.saturation=clamp(t.saturation+saturation*share);
 }
 for(const [id,share] of Object.entries(p.profile.families??{})){
  const t=s.market.families[id];if(!t)continue;t.impulse=clamp(t.impulse+strength*share,-MARKET.maxTrendImpulse,MARKET.maxTrendImpulse);t.saturation=clamp(t.saturation+saturation*share);
 }
}
function sparkTrend(s,random){
 if(random()>=MARKET.trendSparkChance)return;
 const useNote=random()<.55, entries=Object.entries(useNote?s.trend:s.market.families).filter(([,t])=>!t.shockWeeks);
 if(!entries.length)return;
 const [id,t]=weighted(entries,([,t])=>1+(100-t.popularity)*.02,random);
 const duration=MARKET.trendSparkMinWeeks+Math.floor(random()*(MARKET.trendSparkMaxWeeks-MARKET.trendSparkMinWeeks+1));
 t.shockWeeks=duration;t.shockStrength=2.6+random()*2;
 if(useNote){
  const family=s.market.families[INGREDIENTS[id]?.family];
  if(family){family.shockWeeks=Math.max(family.shockWeeks,duration-1);family.shockStrength=Math.max(family.shockStrength,t.shockStrength*.48);}
 }
 log(s,"trend_emergence",{topicType:useNote?"note":"family",topicId:id,duration});
}
function tickTopics(s,random){
 for(const t of [...Object.values(s.trend),...Object.values(s.market.families)]){
   const drift=(random()-.5)*1.8+(MARKET.trendBaseline-t.popularity)*MARKET.trendDecay;
   const fatigue=Math.max(0,t.saturation-48)*.055;
   const shock=t.shockWeeks>0?t.shockStrength:0;
   if(t.shockWeeks>0)t.shockWeeks--;
   t.momentum=clamp(t.momentum*.69+drift+t.impulse*.48+shock-fatigue,-8,8);
   t.popularity=clamp(t.popularity+t.momentum,5,98);t.peak=Math.max(t.peak,t.popularity);
   t.saturation=clamp(t.saturation*(1-MARKET.saturationDecay)+Math.max(0,t.popularity-65)*.055);
   t.impulse=0;t.phase=classifyTrend(t);
 }
 if(s.week%RULES.weeksPerSeason===0){
   for(const seg of SEGMENTS){const state=s.market.segments[seg.id];
     for(const family of TREND_FAMILIES){
       const t=s.market.families[family];
       const desired=50+(t.popularity-50)*seg.hype*1.6-t.saturation*.12;
       state.taste[family]=clamp(state.taste[family]*.72+desired*.28+(random()-.5)*5,15,90);
     }
   }
 }
}
function trendFit(s,p){
 const f=p.profile;
 const note=avg(f.perceivedMaterials??f.material,k=>s.trend[k]?.popularity??50);
 const family=avg(f.families,k=>s.market.families[k]?.popularity??50);
 const saturation=avg(f.families,k=>s.market.families[k]?.saturation??0);
 return {trend:(note+family)/2,saturation};
}
export function audienceFit(s,p,seg){initMarket(s);initProductMarket(p);return fitInternal(s,p,seg);}
function relativePrice(p,seg){
 // Preserve pricing of already released large products in pre-0.15.1 saves.
 const legacyFactor=p.volume===100?2**.75:1;
 return p.price/(seg.priceTarget*legacyFactor);
}
function fitInternal(s,p,seg){
 const f=p.profile,a=p.audiences[seg.id], market=trendFit(s,p);
 const season=SEASON_FIT[RULES.seasons[Math.floor(s.week/RULES.weeksPerSeason)%4]];
 const match=avg(f.families,k=>season.includes(k)?1:0);
 const taste=avg(f.families,k=>s.market.segments[seg.id].taste[k]??50);
 const pref=f.mass*(1-seg.nicheWeight)+f.niche*seg.nicheWeight;
 const score=seg.quality*f.quality+seg.novelty*f.originality+(1-seg.quality-seg.novelty)*pref;
 const price=Math.max(0,relativePrice(p,seg)-1)*20;
 return clamp(score+match*7+(market.trend-45)*(.12+seg.hype*.15)+(taste-50)*.18-market.saturation*.09+a.sentiment*.18+p.packagingPrestige*.035-price);
}
function aggregate(p){
 p.awareness=SEGMENTS.reduce((n,seg)=>n+p.audiences[seg.id].awareness*seg.weight,0);
 p.sentiment=SEGMENTS.reduce((n,seg)=>n+p.audiences[seg.id].sentiment*seg.weight,0);
}
function expose(p,targets,reach,sentiment){
 for(const seg of SEGMENTS){
  const a=p.audiences[seg.id], scale=targets.includes(seg.id)?1:.20;
  a.awareness=clamp(a.awareness+reach*scale*(1-a.awareness/150));
  a.sentiment=clamp(a.sentiment+sentiment*scale,-100,100);
 }
 p.hype=clamp(p.hype+reach*.65);aggregate(p);
}
function decay(p){
 initProductMarket(p);
 for(const a of Object.values(p.audiences)){a.awareness*=MARKET.awarenessDecay;a.sentiment*=MARKET.sentimentDecay;}
 p.hype*=.88;aggregate(p);
}
function review(s,p,reviewer,random,type="influencer_review",paid=false,impact=1){
 const f=p.profile;
 const audience=SEGMENTS.filter(x=>reviewer.segments.includes(x.id));
 const fit=audience.reduce((n,x)=>n+fitInternal(s,p,x),0)/audience.length;
 let score=fit*.52+f.quality*reviewer.quality*.48+f.originality*reviewer.novelty*.48+((f.projection+f.longevity)/2)*reviewer.performance*.48;
 if(reviewer.id==="budget_nose")score-=Math.max(0,p.price-24)*.45;
 if(reviewer.id==="bottle_diary")score+=(p.packagingPrestige-35)*.24;
 if(reviewer.id==="counter_note")score+=(f.originality-50)*.18-p.hype*.12;
 score=clamp(score+(random()-.5)*14);
 const sentiment=clamp((score-58)*reviewer.credibility/100,-35,35);
 const reach=reviewer.reach*(.18+random()*.20)*(paid?1.25:1)*impact;
 expose(p,reviewer.segments,reach,sentiment*impact);
 p.lastMedia=s.week;
 const e=log(s,type,{productId:p.id,reviewer:reviewer.id,score:Math.round(score),sentiment:Math.round(sentiment),paid,reach:Math.round(reach)});
 p.reviewHistory.push(e);if(p.reviewHistory.length>MARKET.historyLimit)p.reviewHistory.shift();
 // Negative buzz increases awareness but does not inherently boost trend appeal.
 signal(s,p,Math.max(0,sentiment)*.15*impact+reach*.04,reach*.035);
 return e;
}
// Three independent fictional reviewer perspectives at launch, with limited organic reach.
export function launchReviews(s,p,random){
 initMarket(s);initProductMarket(p);
 if(p.launchReviews)return p.launchReviews;
 p.launchReviews=MARKET.launchReviewers.map(id=>INFLUENCERS.find(r=>r.id===id)).filter(Boolean).map(r=>review(s,p,r,random,"launch_review",false,MARKET.launchReviewImpact));
 return p.launchReviews;
}
export function campaign(s,p,channelId,random){
 initMarket(s);initProductMarket(p);
 const c=Object.hasOwn(CHANNELS,channelId)?CHANNELS[channelId]:null;
 if(!c)throw Error("Unknown marketing channel");
 if(p.lifecycle==="discontinued")throw Error("Product discontinued");
 if(s.cash<c.cost)throw Error("Insufficient cash");
 if(s.market.campaigns.some(x=>x.week===s.week&&x.productId===p.id&&x.channelId===channelId))throw Error("Campaign already used this week");
 spend(s,"marketing",c.cost,{channelId,productId:p.id});
 const e={week:s.week,productId:p.id,channelId,cost:c.cost};s.market.campaigns.push(e);
 if(channelId==="sample_review"){
   const reviewer=weighted(INFLUENCERS,i=>i.reach*(.5+p.profile.originality/100),random);
   return review(s,p,reviewer,random,"pr_review",true);
 }
 expose(p,c.segments,c.reach,0);signal(s,p,c.reach*.04);
 return log(s,"campaign",{...e,reach:c.reach});
}
function organic(s,products,random){
 if(random()>=MARKET.mediaChance)return null;
 const p=weighted(products.filter(p=>s.week-p.lastMedia>=MARKET.mediaCooldown),p=>2+p.hype*.35+p.profile.originality*.04+p.profile.polarization*.04+Math.min(12,s.week-p.launchWeek)*.15+(p.profile.polarization>=60&&p.awareness<25?4:0),random);
 if(!p)return null;
 const reviewer=weighted(INFLUENCERS,i=>1+ i.segments.reduce((n,id)=>n+(p.audiences[id]?.awareness??0),0)*.02+((i.id==="odd_bloom"||i.id==="counter_note")?p.profile.originality*.035:0),random);
 return review(s,p,reviewer,random);
}
function amplify(s,products,random){
 // Attention, audience engagement and an earlier event can turn a mention into a second wave.
 const eligible=products.filter(p=>s.week-p.lastMedia>=1&&s.week-p.lastMedia<=6&&s.week-p.lastViral>=16&&p.hype>=19);
 if(!eligible.length)return null;
 const p=weighted(eligible,p=>p.hype*(1+p.profile.polarization/100),random);
 const chance=Math.min(.23,.025+p.hype*.0016+p.profile.polarization*.0006+trendFit(s,p).trend*.0004);
 if(random()>=chance)return null;
 const polar=p.profile.polarization>=55, negative=p.sentiment<0;
 // Viral awareness is not blanket positive sentiment.
 expose(p,polar?["hype","artistic","collector","enthusiast"]:SEGMENTS.map(x=>x.id),36,negative?-3:5);
 p.hype=clamp(p.hype+22);p.lastViral=s.week;p.lastMedia=s.week;
 signal(s,p,12,7);
 return log(s,s.week-p.launchWeek<=13?"viral_release":"viral_revival",{productId:p.id,origin:"cascade",negative,reach:36});
}
function joker(s,products,random){
 if(random()>=RULES.jokerBaseChance)return null;
 const options=[];
 for(const p of products){
   const age=s.week-p.launchWeek;
   if(s.week-p.lastJoker<MARKET.jokerCooldown)continue;
   for(const j of JOKERS)if(age>=j.minAge&&p.profile.originality>=j.minOriginality&&p.profile.polarization>=j.minPolarization)options.push({p,j});
 }
 const choice=weighted(options,({p,j})=>j.weight*(1+p.profile.polarization/200+trendFit(s,p).trend/100)*(j.id==="nostalgia_revival"&&p.stock===0?1.8:1),random);
 if(!choice)return null;
 const {p,j}=choice, targets=j.id==="hidden_gem"?["collector","artistic","enthusiast"]:j.id==="controversial_review"?["hype","casual","budget"]:SEGMENTS.map(x=>x.id);
 expose(p,targets,j.awareness,j.sentiment);p.lastJoker=s.week;p.lastMedia=s.week;
 signal(s,p,j.awareness*.22,3);
 return log(s,j.id,{productId:p.id,reach:j.awareness,sentiment:j.sentiment,origin:"joker"});
}
function rivalFormula(house,s,random,source){
 if(source?.formula){
  const f=structuredClone(source.formula),i=Math.floor(random()*f.length),old=INGREDIENTS[f[i].id];
  const pool=Object.values(INGREDIENTS).filter(x=>x.id!==old.id&&x.family===old.family&&!f.some(v=>v.id===x.id&&v.layer===f[i].layer));
  if(pool.length){const item=weighted(pool,x=>1+Math.max(0,old.cost-x.cost)*house.dupeBias,random);f[i].id=item.id;return f;}
  // No matching alternate material: use an original rival formula instead of claiming a duplicate.
  return null;
 }
 const selected=[];
 for(const [layer,ul,center] of [["top",5000,78],["heart",7000,50],["base",8000,24]]){
   const pool=Object.values(INGREDIENTS).filter(i=>!selected.some(x=>x.id===i.id)&&(house.style!=="value"||i.unlockLevel<=2));
   const item=weighted(pool,i=>Math.max(5,100-Math.abs(i.volatility-center))*((1-house.trendFollow)*(.65+(house.style==="niche"?i.niche:i.mass)/100)+house.trendFollow*(.5+s.trend[i.id].popularity/50)),random);
   selected.push({id:item.id,layer,ul});
 }
 return selected;
}
function launchRivals(s,players,random){
 const m=s.market;
 for(const house of RIVALS){
   if(random()>MARKET.rivalReleaseChance)continue;
   const candidates=[...players,...m.rivals].filter(p=>p.hype>=MARKET.dupeThreshold||p.awareness>=MARKET.viralThreshold||p.peakDemand>=9);
   const source=house.dupeBias>.5&&random()<MARKET.rivalDupeChance?weighted(candidates,p=>1+p.hype+p.peakDemand*2,random):null;
   let formula=rivalFormula(house,s,random,source), dupe=Boolean(source&&formula);
   if(!formula)formula=rivalFormula(house,s,random,null);
   let profile=scoreFormula(formula,house.quality);
   if(dupe&&overlap(profile.facets,source.profile.facets)<.55){dupe=false;formula=rivalFormula(house,s,random,null);profile=scoreFormula(formula,house.quality);}
   const serial=m.nextRivalId++;
   const p={id:"R"+serial,houseId:house.id,name:house.name+" / Collection "+serial,formula,profile,price:house.price,packagingPrestige:house.reputation,awareness:house.reputation*.5,sentiment:0,launchWeek:s.week,stock:null,sold:0,demand:0,sourceId:dupe?source.id:null};
   initProductMarket(p);m.rivals.push(p);
   signal(s,p,dupe?5:3,dupe?12:4);
   log(s,dupe?"rival_dupe":"rival_launch",{productId:p.id,houseId:house.id,sourceId:p.sourceId});
 }
}
function demandWeight(s,p,seg){
 const fit=fitInternal(s,p,seg), a=p.audiences[seg.id];
 const attention=.07+a.awareness/100+seg.hype*p.hype/100;
 const premium=Math.max(0,relativePrice(p,seg)-1);
 const affordability=1/(1+(ECONOMY.priceSensitivity[seg.id]??1)*premium*premium);
 const score=Math.pow(fit/100,2)*attention*affordability;
 return {fit,score};
}
function allocate(s,products,random){
 const results=new Map(products.map(p=>[p.id,{fit:0,demand:0,bySegment:{}}]));
 const byId=new Map(products.map(p=>[p.id,p])), dupePressure=new Map();
 for(const p of products){
  const source=byId.get(p.sourceId);
  if(source&&p.price<source.price)dupePressure.set(source.id,Math.min(.25,(dupePressure.get(source.id)??0)+p.awareness/400));
 }
 for(const seg of SEGMENTS){
  const pool=products.map(p=>{const x=demandWeight(s,p,seg);x.score*=1-(dupePressure.get(p.id)??0)*(seg.id==="budget"?1:.4);return {p,...x};});
  // Demand intent includes discontinued / sold-out releases, but weight is reduced by access friction.
  const access=p=>p.lifecycle==="discontinued"?.35:p.stock===0?.48:1;
  const total=pool.reduce((n,x)=>n+x.score*access(x.p),0);
  // Split one existing draw into traffic and a sampling offset. Rounding
  // each SKU down separately erased the entire segment in large catalogs.
  const draw=random()*65536;
  const capacity=MARKET.weeklyAudience*seg.weight*(.92+Math.floor(draw)/65536*.16);
  const orders=Math.floor(capacity*Math.min(1,total));
  let cursor=draw%1,assigned=0;
  for(const {p,fit,score} of pool){
   const entry=results.get(p.id), share=total>0?score*access(p)/total:0;
   cursor+=orders*share;
   const demand=Math.min(orders,Math.floor(cursor))-assigned;
   assigned+=demand;
   entry.fit+=fit*seg.weight;entry.demand+=demand;entry.bySegment[seg.id]={fit:Math.round(fit),demand};
   p.audiences[seg.id].fit=fit;p.audiences[seg.id].lastDemand=demand;
  }
 }
 return results;
}
function lifecycle(p,entry,s){
 const age=s.week-p.launchWeek, last=p.demandHistory.slice(-4);
 const recent=last.reduce((a,b)=>a+b,0)/Math.max(1,last.length);
 const collector=entry.bySegment.collector?.fit??0, artistic=entry.bySegment.artistic?.fit??0;
 if(p.hype>=MARKET.viralThreshold||p.awareness>=MARKET.viralThreshold)return "Viral Sensation";
 if(age>=26&&p.peakDemand>=MARKET.cultDemandThreshold&&(collector+artistic)/2>=MARKET.nicheCultThreshold&&recent>=2)return "Cult Classic";
 if(age>=13&&recent>=3&&p.firstSeasonDemand!==undefined&&p.firstSeasonDemand<=2)return "Sleeper Hit";
 if(age>=13&&recent<1&&p.sold<=3)return "Commercial Flop";
 if(age>=26&&recent<1)return "Forgotten Release";
 if(age<4)return "New Release";
 return "Active";
}
export function tickMarket(s,random){
 initMarket(s);
 const m=s.market;
 for(const p of [...s.products,...m.rivals])decay(p);
 if(s.week%RULES.weeksPerSeason===0){launchRivals(s,s.products,random);sparkTrend(s,random);}
 const all=[...s.products,...m.rivals];
 const event=joker(s,all,random)??amplify(s,all,random)??organic(s,all,random);
 tickTopics(s,random);
 const results=allocate(s,all,random);
 for(const p of all){
  const rec=results.get(p.id);
  p.demand=rec.demand;p.peakDemand=Math.max(p.peakDemand,rec.demand);p.demandHistory.push(rec.demand);
  if(p.demandHistory.length>MARKET.historyLimit)p.demandHistory.shift();
  if(s.week-p.launchWeek===13)p.firstSeasonDemand=p.demandHistory.reduce((a,b)=>a+b,0)/p.demandHistory.length;
  if(p.houseId)p.sold+=rec.demand;
  // A successful release creates limited additional buzz and topic pressure.
  if(rec.demand>=7&&p.hype>=25){signal(s,p,Math.min(3,rec.demand*.15),.8);p.hype=clamp(p.hype+.5);}
  p.status=lifecycle(p,rec,s);
 }
 return {event,results};
}
export function marketSnapshot(s){
 initMarket(s);
 return {notes:Object.entries(s.trend).map(([id,t])=>({id,...t})).sort((a,b)=>b.popularity-a.popularity),
  families:Object.entries(s.market.families).map(([id,t])=>({id,...t})).sort((a,b)=>b.popularity-a.popularity),
  rivals:s.market.rivals.map(p=>({id:p.id,houseId:p.houseId,name:p.name,status:p.status,sourceId:p.sourceId,price:p.price,demand:p.demand})),recentNews:s.events.slice(-12)};
}

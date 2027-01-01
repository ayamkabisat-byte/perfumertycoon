import {calendar} from './calendar.mjs';
import {spend,initEconomy} from './economy.mjs';
import {CAREER_TIERS,LABS,LEARNING,RESEARCH} from './progression-config.mjs';
import {INGREDIENTS,RULES} from './config.mjs';
const assert=(condition,message)=>{if(!condition)throw Error(message);};
const bounded=n=>Math.max(0,Math.min(LEARNING.maxSkill,n));
const byId=new Map(RESEARCH.map(r=>[r.id,r]));
const requiredNode=Object.fromEntries(RESEARCH.flatMap(r=>r.materials.map(m=>[m,r.id])));
const baseSkills={blending:0,olfactory:0,materialKnowledge:0,business:0};
const record=(s,type,data)=>s.events.push({week:s.week,type,...data});
export function initProgression(s){
 if(s.progression)return s.progression;
 // Old saves had developer-set level but no XP; retain legacy level/access only on migration.
 const legacy=CAREER_TIERS.find(t=>t.level===s.level)??CAREER_TIERS[0];
 const completed=s.version<3?RESEARCH.filter(n=>n.level<=legacy.level&&n.lab<=legacy.level).map(n=>n.id):[];
 s.progression={xp:legacy.xp,rp:LEARNING.initialRP,labTier:s.version<3?legacy.level:1,skills:{...baseSkills},mastery:{},completed,active:null,experienceLog:[],salesMilestones:{},marketLearning:[]};
 s.version=3;return s.progression;
}
export function playerLab(s){return LABS[(s.progression?.labTier??1)-1]??LABS[0];}
export function capability(s){
 const tier=RULES.progression.find(v=>v.level===s.level)??RULES.progression[0],lab=playerLab(s);
 return {...tier,trials:Math.min(tier.trials,lab.trials),releases:s.progression.completed.includes('production_management')?2:1,
  blending:bounded(tier.blending+lab.blending+Math.min(12,s.progression?.skills.blending??0))};
}
export function materialAccess(s,id){
 const i=Object.hasOwn(INGREDIENTS,id)?INGREDIENTS[id]:null;if(!i)return false;
 if(i.unlockLevel>s.level)return false;
 return i.unlockLevel===1||Boolean(s.progression?.completed.includes(requiredNode[id]));
}
export function materialMastery(s,id){return s.progression?.mastery[id]??0;}
function addSkill(p,key,n){p.skills[key]=bounded(p.skills[key]+n);}
// Count 1/50 XP units. Only the marginal reward is discounted and fractions
// survive a change of month. The game calendar is 4/4/5, not 4 weeks per month.
const units=x=>50*Math.min(30,x)+5*Math.min(100,Math.max(0,x-30))+Math.max(0,x-130);
export function learningMonth(s){
 const month=calendar(s).monthKey,old=s.progression?.learning;
 return old?.month===month?{...old}:{month,raw:0,carry:old?.carry??0,bonusUsed:false};
}
function quote(s,base,rp,client){
 const m=learningMonth(s),bonus=client&&!m.bonusUsed;
 const raw=base+(bonus?12:0),delta=units(m.raw+raw)-units(m.raw);
 const xp=Math.floor((m.carry+delta)/50);
 m.carry=(m.carry+delta)%50;m.raw+=raw;m.bonusUsed||=bonus;
 return {points:{xp,rp:rp+(bonus?1:0),effective:delta/50,raw,bonus},next:m};
}
function reward(s,source,base,rp,details={},client=false){
 const p=initProgression(s),{points,next}=quote(s,base,rp,client);
 p.learning=next;
 p.xp+=points.xp;p.rp+=points.rp;p.experienceLog.push({week:s.week,source,...points,...details});
 const current=s.level;const level=CAREER_TIERS.filter(t=>p.xp>=t.xp).at(-1)?.level??1;
 if(level>current){s.level=level;record(s,"career_level_up",{from:current,to:level});}
 return points;
}
const bespokeXP={notes:4,memory:6,twist:5,duo:6,live:5};
function terms({kind,score,royalty}){
 if(kind==='offer')return [royalty?20:12,3,true];
 if(kind==='contest')return [25,2,false];
 if(Object.hasOwn(bespokeXP,kind))return [bespokeXP[kind]+(score>=90?2:0),1,true];
 return [0,0,false];
}
export function previewLearning(s,order){
 const [xp,rp,client]=terms(order);
 return quote(s,xp,rp,client).points;
}
export function learnClient(s,order){
 const [xp,rp,client]=terms(order);
 if(!xp)return previewLearning(s,order);
 const bespoke=Object.hasOwn(bespokeXP,order.kind);
 if(!bespoke)addSkill(initProgression(s),'blending',.3);
 const info=bespoke?{orderId:order.id}:{jobId:order.id};
 return reward(s,bespoke?'bespoke_delivery':'client_delivery',xp,rp,info,client);
}
function composition(f){const out={};for(const x of f)out[x.id]=(out[x.id]??0)+x.ul;return out;}
function formulaDistance(a,b){
 const x=composition(a),y=composition(b),ids=new Set([...Object.keys(x),...Object.keys(y)]);
 return [...ids].reduce((n,id)=>n+Math.abs((x[id]??0)-(y[id]??0)),0)/(2*RULES.referenceMl*RULES.concentration*1000);
}
export function learnTrial(s,t){
 const p=initProgression(s),before=s.trials.filter(x=>x.id!==t.id);
 const closest=before.reduce((min,x)=>Math.min(min,formulaDistance(x.formula,t.formula)),1);
 const kind=closest<=.025?"repeat":closest<.16?"similar":"novel";
 const r={repeat:LEARNING.trialRepeat,similar:LEARNING.trialSimilar,novel:LEARNING.trialNovel}[kind];
 const ids=Object.keys(composition(t.formula));
 for(const id of ids)p.mastery[id]=Math.min(20,(p.mastery[id]??0)+1);
 addSkill(p,"blending",kind==="novel"?.7:kind==="similar"?.3:.1);
 addSkill(p,"olfactory",kind==="novel"?.6:.2);
 addSkill(p,"materialKnowledge",Math.min(1,ids.length*.15));
 return reward(s,"trial_"+kind,r.xp,r.rp,{trialId:t.id});
}
export function learnRelease(s,id){
 const p=initProgression(s);addSkill(p,"business",1);
 reward(s,"product_launch",LEARNING.release.xp,LEARNING.release.rp,{productId:id});
}
export function learnSales(s,product){
 const p=initProgression(s);
 const already=p.salesMilestones[product.id]??[];
 for(const m of LEARNING.salesMilestones){
  if(product.sold<m.units||already.includes(m.units))continue;
  already.push(m.units);addSkill(p,"business",.3);reward(s,"sales_milestone",m.xp,m.rp,{productId:product.id,units:m.units});
 }
 if(already.length)p.salesMilestones[product.id]=already;
}
export function learnMarketing(s,id,channel){
 const p=initProgression(s),key=id+":"+channel;if(p.marketLearning.includes(key))return;
 p.marketLearning.push(key);addSkill(p,"business",.4);reward(s,"marketing",4,1,{productId:id,channel});
}
function researchBlockers(s,n){
 const p=s.progression;
 const blockers=[];
 if(n.id==="production_management"&&!s.products.length)blockers.push("first_release");
 if(s.level<n.level)blockers.push("career_level");
 if(playerLab(s).tier<n.lab)blockers.push("lab_tier");
 if(n.requires.some(id=>!p.completed.includes(id)))blockers.push("prerequisite");
 if(p.rp<n.rp)blockers.push("research_points");
 if(s.cash<n.cost)blockers.push("cash");
 if(p.active)blockers.push("research_slot");
 return blockers;
}
export function researchCatalog(s){
 initProgression(s);
 return RESEARCH.map(n=>{
  const blockers=researchBlockers(s,n),complete=s.progression.completed.includes(n.id),active=s.progression.active?.id===n.id;
  return {...n,blockers:complete||active?[]:blockers,status:complete?"completed":active?"in_progress":blockers.length?"locked":"available"};
 });
}
export function startResearch(s,id){
 const n=byId.get(id);assert(n,"Unknown research");
 const p=initProgression(s);
 assert(!p.completed.includes(id),"Research already completed");
 const blockers=researchBlockers(s,n);assert(blockers.length===0,"Research blocked: "+blockers.join(", "));
 spend(s,"research",n.cost,{researchId:id});p.rp-=n.rp;p.active={id,startedWeek:s.week,finishWeek:s.week+n.weeks};
 record(s,"research_started",{researchId:id,finishWeek:p.active.finishWeek});
 return {...p.active};
}
export function finishResearchWeek(s){
 const p=initProgression(s),job=p.active;
 if(!job||s.week<job.finishWeek)return null;
 const n=byId.get(job.id);assert(n,"Invalid active research");
 p.completed.push(n.id);p.active=null;
 if(n.effect==="blending")addSkill(p,"blending",4);
 if(n.effect==="basic_facets")addSkill(p,"olfactory",4);
 if(n.effect==="advanced_evaluation")addSkill(p,"olfactory",8);
 if(n.effect==="market_report")addSkill(p,"business",4);
 if(n.materials.length)addSkill(p,"materialKnowledge",2+n.materials.length*.2);
 reward(s,"research_completed",LEARNING.researchXP,0,{researchId:n.id});
 record(s,"research_completed",{researchId:n.id,unlocked:n.materials});
 return {id:n.id,unlocked:[...n.materials]};
}
export function upgradeLab(s){
 const p=initProgression(s),current=playerLab(s),next=LABS[current.tier];
 assert(next,"Maximum lab tier reached");
 assert(s.level>=next.level,"Career level too low");
 assert(s.cash>=next.cost,"Insufficient cash");
 assert(!initEconomy(s).arrears,"Settle overdue upkeep first");
 spend(s,"lab_upgrade",next.cost,{labTier:next.tier},true);p.labTier=next.tier;
 record(s,"lab_upgraded",{labTier:next.tier,cost:next.cost});return {...next};
}
export function downgradeLab(s){
 const p=initProgression(s),current=playerLab(s);
 assert(current.tier>1,"Already at minimum lab");
 assert(!p.active,"Wait for active research to complete");
 p.labTier--;record(s,"lab_downgraded",{labTier:p.labTier});return {...playerLab(s)};
}
export function progressionView(s){
 const p=initProgression(s),tier=CAREER_TIERS.find(t=>t.level===s.level)??CAREER_TIERS[0],next=CAREER_TIERS.find(t=>t.level===s.level+1);
 return {level:s.level,title:tier.name,xp:p.xp,nextXP:next?.xp??null,rp:p.rp,skills:{...p.skills},lab:{...playerLab(s)},capabilities:capability(s),research:{completed:[...p.completed],active:p.active?{...p.active}:null},materialCount:(initEconomy(s),s.materialCollection.length)};
}
const band=n=>n>=75?"High":n>=45?"Medium":"Low";
export function materialInsight(s,id){
 initProgression(s);const i=Object.hasOwn(INGREDIENTS,id)?INGREDIENTS[id]:null;assert(i&&(s.materialCollection?.includes(id)||materialAccess(s,id)),"Material locked");
 const p=s.progression,mastery=materialMastery(s,id);
 const result={id,name:i.name,type:i.type,family:i.family,cost:i.cost,mastery};
 if(p.completed.includes("olfactory_basics")||mastery>=LEARNING.masteryInsight||p.skills.materialKnowledge>=10)Object.assign(result,{facets:Object.keys(i.facets).sort((a,b)=>i.facets[b]-i.facets[a]),volatility:band(i.volatility),persistence:band(i.persistence),intensity:band(i.intensity)});
 if(p.completed.includes("olfactory_analysis")||mastery>=8||p.skills.olfactory>=18)Object.assign(result,{diffusion:band(i.diffusion),rarity:band(i.rarity),projectionHint:band((i.diffusion+i.intensity)/2)});
 return result;
}
export function trialFeedback(s,trial){
 initProgression(s);const p=s.progression, f=trial.profile;
 const result={trialId:trial.id,reaction:f.quality>=80?"Heavenly":f.quality>=65?"Satisfied":f.quality>=50?"Meh":"Unpleasant",quality:band(f.quality),projection:band(f.projection),longevity:band(f.longevity)};
 if(p?.completed.includes("olfactory_basics"))Object.assign(result,{accords:f.accords.map(a=>a.name),harmony:band(f.harmony),development:band(f.development)});
 if(p?.completed.includes("olfactory_analysis"))Object.assign(result,{technicalQuality:Math.round(f.quality),originality:Math.round(f.originality),harshness:Math.round(f.harshness),phases:structuredClone(f.phases)});
 return result;
}
export function marketResearchReport(s){
 initProgression(s);const available=s.progression?.completed.includes("market_observation");
 assert(available,"Market Observation research required");
 const rank=xs=>Object.entries(xs).sort((a,b)=>b[1].popularity-a[1].popularity).slice(0,5).map(([id,t])=>({id,phase:t.phase,popularity:band(t.popularity),direction:t.momentum>.5?"Rising":t.momentum<-.5?"Falling":"Stable"}));
 return {week:s.week,topNotes:rank(s.trend),topFamilies:rank(s.market.families)};
}


// Discoveries use the same monthly XP curve as all other learning actions.
export function learnDiscovery(s,accord){
 return reward(s,'accord_discovery',accord.xp,accord.rp,{accordId:accord.id});
}

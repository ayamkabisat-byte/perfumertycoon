// Ordinary gameplay from a new game; no fixture, no manual XP or free money.
import {createGame,runTrial,launch,advanceWeek,calendar,career,availableMaterials,materialCatalog,buyMaterial,quoteTrial,upgradeLab,startResearch,researchCatalog,progressionView,quoteProduction,materialRequirements} from "./engine.mjs";
import {ECONOMY} from "./economy-config.mjs";
import {LABS} from "./progression-config.mjs";
import {RULES} from "./config.mjs";
const s=createGame(2027),history=[],skipped=[];
// This simulated player reserves room for a larger batch before buying upgrades.
const reserve=900;
const components={bottles:"basic50",caps:"plastic",labels:"paper",sprayers:"basic",boxes:"none"};
const priorities=["olfactory_basics","production_management","blending_methods","tea_woods","market_observation","fresh_palette","floral_palette","modern_molecules","dark_accords","avant_garde","gourmand_extracts","olfactory_analysis","natural_absolutes","rare_materials"];
function manage(){
 const v=progressionView(s);
 for(const m of materialCatalog(s).filter(x=>x.eligible&&!x.owned))if(s.cash>=m.accessPrice+reserve)buyMaterial(s,m.id);
 const next=LABS[v.lab.tier];
 if(next&&v.level>v.lab.tier&&s.cash>=next.cost+reserve+26*ECONOMY.facilities[next.tier-1].weeklyUpkeep)upgradeLab(s);
 if(!s.progression.active){
  const possible=researchCatalog(s).filter(n=>n.status==="available"&&s.cash>=n.cost+reserve);
  const target=priorities.map(id=>possible.find(n=>n.id===id)).find(Boolean);
  if(target)startResearch(s,target.id);
 }
}
let formulaCounter=0;
function makeFormula(){
 const i=formulaCounter++,all=availableMaterials(s);
 const groups=[all.filter(m=>m.volatility>=55),all.filter(m=>m.volatility>=30&&m.volatility<=75),all.filter(m=>m.volatility<=35)];
 const selected=[];
 for(let n=0;n<3;n++){
  const group=groups[n].filter(m=>!selected.some(x=>x.id===m.id)),m=group[(i*(n+1)+n)%group.length];
  selected.push({id:m.id,layer:["top","heart","base"][n],ul:[5000,7000,8000][n]});
 }
 return selected;
}
for(let w=0;w<104;w++){
 manage();
 if(calendar(s).weekOfMonth===1){
  // One release each month for this illustrative conservative player; may use all trial slots.
  let candidates=s.trials.filter(t=>t.status==='candidate');
  for(let j=candidates.length;j<career(s).trials;j++){
   const f=makeFormula();
   const minimum=quoteProduction(f,{quantity:RULES.minimumLaunchBottles,volume:50,components},s);
   if(s.cash<quoteTrial(f).cashCost+minimum.cost)continue;
   candidates.push(runTrial(s,f));
  }
  const t=candidates.filter(t=>quoteProduction(t.formula,{volume:50,components,quantity:RULES.minimumLaunchBottles},s).canProduceNow).sort((a,b)=>b.profile.quality-a.profile.quality)[0];
  let launched=false;
  if(t)for(let quantity=35;quantity>=RULES.minimumLaunchBottles;quantity--){
   const opts={name:"Release "+(s.products.length+1),volume:50,quantity,price:32,components};
   const q=quoteProduction(t.formula,opts,s);
   if(s.cash+1e-7<q.cashCost)continue;
   launch(s,t.id,opts);launched=true;break;
  }
  if(!launched)skipped.push(s.week);
 }
 advanceWeek(s);
 if(s.week%13===0){
  const v=progressionView(s);
  history.push({week:s.week,level:v.level,lab:v.lab.tier,xp:v.xp,rp:v.rp,materials:v.materialCount,research:v.research.completed.length,cash:s.cash});
 }
}
console.log(JSON.stringify({history,conclusion:progressionView(s),products:s.products.length,skippedLaunchWeeks:skipped,events:s.events.filter(e=>["career_level_up","lab_upgraded","research_completed"].includes(e.type))},null,2));

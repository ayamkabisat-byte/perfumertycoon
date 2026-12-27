// Ordinary gameplay from a new game; no fixture, no manual XP or free money.
import {createGame,runTrial,launch,advanceWeek,career,availableMaterials,buyMaterial,upgradeLab,startResearch,researchCatalog,progressionView,quoteProduction,materialRequirements} from "./engine.mjs";
import {ECONOMY} from "./economy-config.mjs";
import {LABS} from "./progression-config.mjs";
import {INGREDIENTS} from "./materials.mjs";
const s=createGame(2027),history=[],skipped=[];
const reserve=550;
const components={bottles:"basic50",caps:"plastic",labels:"paper",sprayers:"basic",boxes:"none"};
const priorities=["olfactory_basics","blending_methods","tea_woods","market_observation","fresh_palette","floral_palette","modern_molecules","dark_accords","avant_garde","gourmand_extracts","olfactory_analysis","natural_absolutes","rare_materials"];
const materialPurchaseCost=used=>Object.entries(used).reduce((n,[id,ul])=>n+Math.round(Math.max(0,ul-(s.inventory[id]??0))/1000*INGREDIENTS[id].cost*100)/100,0);
const ensureMaterials=used=>{
 for(const [id,ul] of Object.entries(used)){
  const missing=ul-(s.inventory[id]??0);if(missing>0)buyMaterial(s,id,missing);
 }
};
function manage(){
 const v=progressionView(s);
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
 if(s.week%13===0){
  // One release each season for this illustrative conservative player; may use all trial slots.
  let candidates=[];
  for(let j=0;j<career(s).trials;j++){
   const f=makeFormula(),used=materialRequirements(f,5);
   if(s.cash<materialPurchaseCost(used)+40)break;
   ensureMaterials(used);
   candidates.push(runTrial(s,f));
  }
  const t=candidates.sort((a,b)=>b.profile.quality-a.profile.quality)[0];
  let launched=false;
  if(t)for(let quantity=15;quantity>=3;quantity--){
   const opts={name:"Release "+(s.products.length+1),volume:50,quantity,price:32,components};
   const q=quoteProduction(t.formula,opts,s);
   if(s.cash+1e-7<q.cashCost+materialPurchaseCost(q.used))continue;
   ensureMaterials(q.used);launch(s,t.id,opts);launched=true;break;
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

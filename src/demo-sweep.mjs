import {setupCareerFixture} from "./dev-scenarios.mjs";
// Reproducible 20-seed scenario sweep. Numbers are balance diagnostics, not probability estimates.
import {createGame,runTrial,launch,advanceWeek,buyMaterial,promote} from "./engine.mjs";
let viral=0,dupes=0,revivals=0,allEvents=0,example=null;
const components={bottles:"basic50",caps:"plastic",labels:"none",sprayers:"basic",boxes:"none"};
for(let seed=1;seed<=20;seed++){
 const s=createGame(seed);setupCareerFixture(s,3);
 for(const id of ["oud_accord","animalic_accord","petrichor_accord"])buyMaterial(s,id,80000);
 const p=launch(s,runTrial(s,[{id:"oud_accord",layer:"base",ul:10000},{id:"animalic_accord",layer:"heart",ul:5000},{id:"petrichor_accord",layer:"top",ul:5000}]).id,{name:"Rain",volume:50,quantity:12,price:65,components});
 promote(s,p.id,"community");
 for(let i=0;i<260;i++)advanceWeek(s);
 const e=s.events.filter(x=>x.productId===p.id&&["viral_release","viral_revival"].includes(x.type));
 if(e.length)viral++;
 if(e.some(x=>x.type==="viral_revival")){revivals++;if(!example)example={seed,events:e,firstSeasonDemand:p.firstSeasonDemand};}
 if(s.events.some(x=>x.type==="rival_dupe"&&x.sourceId===p.id))dupes++;
 allEvents+=s.events.filter(x=>x.type.startsWith("viral_")).length;
}
console.log(JSON.stringify({runs:20,weeksPerRun:260,playerViralRuns:viral,playerRevivalRuns:revivals,playerDupeRuns:dupes,allViralEvents:allEvents,example},null,2));

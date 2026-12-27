import {setupCareerFixture} from "./dev-scenarios.mjs";
// Illustrative deterministic scenario, not a prediction of real fragrance demand.
import {createGame,runTrial,launch,advanceWeek,buyMaterial,promote,marketSnapshot} from "./engine.mjs";
const seed=Number(process.argv[2]??42),s=createGame(seed);
setupCareerFixture(s,3); // developer-only test scenario; experience progression not yet implemented.
const components={bottles:"basic50",caps:"plastic",labels:"paper",sprayers:"basic",boxes:"none"};
const fresh=launch(s,runTrial(s,[{id:"lemon",layer:"top",ul:10000},{id:"clean_musk_accord",layer:"base",ul:10000}]).id,{name:"Daybreak",volume:50,quantity:24,price:23,components});
for(const id of ["oud_accord","animalic_accord","petrichor_accord"])buyMaterial(s,id,65000);
const odd=launch(s,runTrial(s,[{id:"oud_accord",layer:"base",ul:10000},{id:"animalic_accord",layer:"heart",ul:5000},{id:"petrichor_accord",layer:"top",ul:5000}]).id,{name:"After the Rain",volume:50,quantity:12,price:39,components});
promote(s,fresh.id,"social");
promote(s,odd.id,"community");
const seasons=[];
for(let i=0;i<260;i++){
 advanceWeek(s);
 if(s.week%13===0)seasons.push({week:s.week,products:s.products.map(p=>({id:p.id,demand:p.demand,sold:p.sold,awareness:Math.round(p.awareness),hype:Math.round(p.hype),status:p.status,availability:p.availability}))});
}
const view=marketSnapshot(s);
console.log(JSON.stringify({seed,weeks:s.week,rivalReleases:view.rivals.length,rivalDupes:view.rivals.filter(p=>p.sourceId).length,
 playerEvents:s.events.filter(e=>s.products.some(p=>p.id===e.productId)),
 products:s.products.map(p=>({name:p.name,sold:p.sold,stock:p.stock,unmetDemand:p.unmetDemand,peakDemand:p.peakDemand,status:p.status,firstSeasonDemand:p.firstSeasonDemand})),
 topTrends:view.families.slice(0,5).map(t=>({id:t.id,popularity:Math.round(t.popularity),phase:t.phase})),seasons},null,2));

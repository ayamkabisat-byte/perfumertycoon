// Ordinary gameplay, identical seed and formula: cautious vs large inventory bet.
import {createGame,runTrial,launch,advanceWeek,quoteProduction,buyMaterial,financeView,restock,promote} from './engine.mjs';
const formula=[{id:'lemon',layer:'top',ul:5000},{id:'lavender',layer:'heart',ul:5000},{id:'cedarwood_accord',layer:'base',ul:10000}];
const components={bottles:'basic50',caps:'plastic',labels:'paper',sprayers:'basic',boxes:'none'};
function play(quantity,price){
 const s=createGame(42),t=runTrial(s,formula),opts={name:'First Light',volume:50,quantity,price,components};
 function stock(q){for(const [id,ul] of Object.entries(q.shortages))buyMaterial(s,id,ul);}
 stock(quoteProduction(formula,opts,s));const launchQuote=quoteProduction(formula,opts,s),p=launch(s,t.id,opts);
 promote(s,p.id,'community');
 const weeks=[];
 for(let i=0;i<26;i++){
  if(p.stock<5&&p.demand>=3){
   const batch=quantity,q=quoteProduction(formula,{...opts,quantity:batch},s);
   if(s.cash>=q.fundingNeeded+150&&q.capacity.remaining>=batch){stock(q);restock(s,p.id,batch);}
  }
  const r=advanceWeek(s);if(s.week%13===0)weeks.push({week:s.week,cash:s.cash,sold:p.sold,stock:p.stock,missed:p.unmetDemand,netProfit:financeView(s).netProfit});
 }
 const v=financeView(s);
 return {strategy:quantity===10?'Small batch':'Large batch',price,launch:{quantity,unitCost:launchQuote.unitCost,cashCost:launchQuote.cashCost,totalCost:launchQuote.cost},weeks,conclusion:{cash:v.cash,revenue:v.revenue,cogs:v.cogs,grossProfit:v.grossProfit,netProfit:v.netProfit,inventory:v.finishedInventory,sold:p.sold,missedDemand:p.unmetDemand,remaining:p.stock}};
}
console.log(JSON.stringify([play(10,28),play(40,28),play(10,85),play(40,85)],null,2));

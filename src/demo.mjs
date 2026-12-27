import {createGame,runTrial,launch,advanceWeek,calendar} from './engine.mjs';
const s=createGame(231);
const trial=runTrial(s,[{id:'bergamot_accord',layer:'top',ul:4000},{id:'lavender',layer:'heart',ul:5000},{id:'cedarwood_accord',layer:'base',ul:6000},{id:'clean_musk_accord',layer:'base',ul:5000}]);
const product=launch(s,trial.id,{name:'First Light',volume:50,quantity:30,price:22,components:{bottles:'basic50',caps:'plastic',labels:'paper',sprayers:'basic',boxes:'none'}});
for(let i=0;i<52;i++)advanceWeek(s);
console.log(JSON.stringify({calendar:calendar(s),trialCost:trial.cost,profile:trial.profile,product:{name:product.name,sold:product.sold,stock:product.stock,revenue:product.revenue,status:product.status},cash:s.cash,events:s.events},null,2));

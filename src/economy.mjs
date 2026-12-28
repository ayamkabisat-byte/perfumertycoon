import {INGREDIENTS} from './config.mjs';
import {ECONOMY} from './economy-config.mjs';
const cents=n=>Math.round(n*100);
const credits=n=>n/100;
const assert=(ok,m)=>{if(!ok)throw Error(m);};
const nominal=(id,ul)=>cents(ul/1000*INGREDIENTS[id].cost);
export function initEconomy(s){
 if(!s.economy){
  s.economy={version:1,openingWeek:s.week,openingCash:cents(s.cash),
   rawValue:Object.fromEntries(Object.entries(s.inventory??{}).filter(([id])=>Object.hasOwn(INGREDIENTS,id)).map(([id,ul])=>[id,nominal(id,ul)])),
   ledger:[],arrears:0,capacityWeek:s.week,capacityUsed:0};
  for(const p of s.products){p.inventoryValue=cents(p.stock*p.unitCost);p.accountedRevenue=0;p.costOfSales=0;}
 }
 const e=s.economy;
 if(!Array.isArray(s.materialCollection)){
  const owned=new Set(Object.values(INGREDIENTS).filter(i=>i.unlockLevel===1).map(i=>i.id));
  for(const [id,ul] of Object.entries(s.inventory??{}))if(Object.hasOwn(INGREDIENTS,id)&&ul>0)owned.add(id);
  for(const x of e.ledger)if(x.type==='material_purchase'&&Object.hasOwn(INGREDIENTS,x.materialId))owned.add(x.materialId);
  for(const t of [...(s.trials??[]),...s.products])for(const x of t.formula??[])if(Object.hasOwn(INGREDIENTS,x.id))owned.add(x.id);
  s.materialCollection=[...owned];
 }
 // Old raw inventory is converted once at book value; finished product stock is untouched.
 if(e.version<2){
  const value=Object.values(e.rawValue??{}).reduce((a,b)=>a+b,0);
  if(value>0){s.cash=credits(cents(s.cash)+value);e.ledger.push({week:s.week,type:'material_migration',cash:value,income:0,expense:0,productId:null});}
  e.version=2;
 }
 delete s.inventory;delete e.rawValue;
 return e;
}
export function transact(s,type,{cash=0,income=0,expense=0,productId=null,details={}}={}){
 const e=initEconomy(s);
 assert([cash,income,expense].every(Number.isSafeInteger),'Invalid ledger amount');
 assert(income>=0&&expense>=0&&cents(s.cash)+cash>=0,'Insufficient cash');
 s.cash=credits(cents(s.cash)+cash);
 const entry={week:s.week,type,cash,income,expense,productId,...details};e.ledger.push(entry);return entry;
}
export function spend(s,type,amount,details={},capital=false){
 const n=cents(amount);return transact(s,type,{cash:-n,expense:capital?0:n,details});
}
export function rawCost(used){return Object.entries(used).reduce((n,[id,ul])=>n+nominal(id,ul),0);}
export function facilityView(s){
 const e=initEconomy(s),tier=s.progression?.labTier??1,f=ECONOMY.facilities[tier-1];
 const used=e.capacityWeek===s.week?e.capacityUsed:0;
 return {...f,used,remaining:Math.max(0,f.capacity-used)};
}
export function packagingDiscount(s,quantity){
 const bulk=Math.min(ECONOMY.maxBulkDiscount,Math.max(0,quantity-ECONOMY.bulkThreshold)*ECONOMY.bulkDiscountPerUnit);
 const skill=Math.min(ECONOMY.maxSkillDiscount,(s?.progression?.skills.business??0)*ECONOMY.skillDiscountPerPoint);
 return {bulk,skill,total:1-(1-bulk)*(1-skill)};
}
export function checkCapacity(s,volume,quantity){
 const n=volume/50*quantity;
 assert(Number.isSafeInteger(n)&&n>0&&n<=facilityView(s).remaining,'Weekly production capacity exceeded');
 return n;
}
export function useCapacity(s,n){
 const e=initEconomy(s);
 if(e.capacityWeek!==s.week){e.capacityWeek=s.week;e.capacityUsed=0;}
 e.capacityUsed+=n;
}
export function addFinished(s,p,quantity,value){
 p.inventoryValue=(p.inventoryValue??0)+value;p.stock+=quantity;
 p.unitCost=credits(p.inventoryValue)/p.stock;
}
export function sellFinished(s,p,sold){
 if(!sold)return {revenue:0,cogs:0,grossProfit:0};
 const n=sold===p.stock?p.inventoryValue:Math.round(p.inventoryValue*sold/p.stock);
 const revenue=cents(sold*p.price);
 p.stock-=sold;p.inventoryValue-=n;p.sold+=sold;p.costOfSales+=n;p.accountedRevenue+=revenue;
 p.revenue=credits(cents(p.revenue)+revenue);
 if(p.stock)p.unitCost=credits(p.inventoryValue)/p.stock;
 transact(s,'sale',{cash:revenue,income:revenue,expense:n,productId:p.id,details:{units:sold,cogs:n}});
 return {revenue:credits(revenue),cogs:credits(n),grossProfit:credits(revenue-n)};
}
export function settleUpkeep(s){
 const e=initEconomy(s),due=cents(facilityView(s).weeklyUpkeep);
 const pay=Math.min(cents(s.cash),e.arrears+due);
 e.arrears+=due-pay;
 if(due||pay)transact(s,'facility_upkeep',{cash:-pay,expense:due,details:{arrears:e.arrears}});
 return {cashPaid:credits(pay),expense:credits(due),arrears:credits(e.arrears)};
}
export function financeView(s,{fromWeek}={}){
 const e=initEconomy(s),entries=e.ledger.filter(x=>fromWeek===undefined||x.week>=fromWeek);
 const sum=(xs,key)=>xs.reduce((n,x)=>n+x[key],0);
 const sales=entries.filter(x=>x.type==='sale'),revenue=sum(sales,'income'),cogs=sum(sales,'expense');
 const categories={};
 for(const x of entries){const y=categories[x.type]??={cash:0,income:0,expense:0};y.cash+=x.cash;y.income+=x.income;y.expense+=x.expense;}
 return {cash:s.cash,openingWeek:e.openingWeek,openingCash:credits(e.openingCash),cashFlow:credits(sum(entries,'cash')),
  revenue:credits(revenue),cogs:credits(cogs),grossProfit:credits(revenue-cogs),
  netProfit:credits(sum(entries,'income')-sum(entries,'expense')),
  
  finishedInventory:credits(s.products.reduce((n,p)=>n+p.inventoryValue,0)),
  arrears:credits(e.arrears),lowCash:s.cash<ECONOMY.lowCashWarning,facility:facilityView(s),
  categories:Object.fromEntries(Object.entries(categories).map(([k,v])=>[k,Object.fromEntries(Object.entries(v).map(([a,b])=>[a,credits(b)]))])),
  products:s.products.map(p=>({id:p.id,name:p.name,stock:p.stock,unitCost:p.unitCost,stockValue:credits(p.inventoryValue),revenue:credits(p.accountedRevenue),cogs:credits(p.costOfSales),grossProfit:credits(p.accountedRevenue-p.costOfSales),margin:p.accountedRevenue?(p.accountedRevenue-p.costOfSales)/p.accountedRevenue:null}))};
}

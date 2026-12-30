// Small saves keep the original JSON. Large careers store repeated records as
// rows with shared column names, and keep each distinct aroma profile once.
// Full precision and all transactions survive. No data is regenerated on load.
export function encodeSave(data,compact=false){
 const g=data.game;
 if(!compact&&g.trials.length<80&&g.economy.ledger.length<600&&g.week<104)return JSON.stringify(data);
 const layouts=[],ids=new Map(),profiles=[],aromas=new Map();
 const record=obj=>{
  const keys=Object.keys(obj).filter(k=>obj[k]!==undefined),signature=JSON.stringify(keys);
  if(!ids.has(signature))ids.set(signature,layouts.push(keys)-1);
  return [ids.get(signature),...keys.map(k=>obj[k])];
 };
 const rows=list=>list?.map(record);
 const perfume=p=>{
  const value={...p};
  if(p.profile){
   const key=JSON.stringify(p.profile);
   if(!aromas.has(key))aromas.set(key,profiles.push(p.profile)-1);
   value.profile=aromas.get(key);
  }
  for(const key of ['formula','salesHistory','reviewHistory','launchReviews'])if(p[key])value[key]=rows(p[key]);
  if(p.audiences)value.audiences=Object.fromEntries(Object.entries(p.audiences).map(([id,x])=>[id,record(x)]));
  return record(value);
 };
 const game={...g,trials:g.trials.map(perfume),products:g.products.map(perfume),events:rows(g.events),
  economy:{...g.economy,ledger:rows(g.economy.ledger)},
  progression:{...g.progression,experienceLog:rows(g.progression.experienceLog)}};
 if(g.market)game.market={...g.market,rivals:g.market.rivals.map(perfume)};
 if(g.jobs)game.jobs={...g.jobs,history:rows(g.jobs.history)};
 return JSON.stringify({format:'pt-rows-1',layouts,profiles,data:{...data,game}});
}

export function decodeSave(raw){
 const parsed=JSON.parse(raw);
 if(parsed?.format!=='pt-rows-1')return parsed;
 const {layouts,profiles,data}=parsed,g=data.game;
 function restore(row){
  const keys=layouts[row[0]];
  if(!Array.isArray(row)||!Array.isArray(keys)||keys.length!==row.length-1)throw Error('Baris save rusak');
  return Object.fromEntries(keys.map((k,i)=>[k,row[i+1]]));
 }
 function perfume(row){
  const p=restore(row);
  if(p.profile!=null){
   if(!Number.isInteger(p.profile)||!profiles[p.profile])throw Error('Profil aroma rusak');
   p.profile=structuredClone(profiles[p.profile]);
  }
  for(const key of ['formula','salesHistory','reviewHistory','launchReviews'])if(p[key])p[key]=p[key].map(restore);
  for(const [id,x] of Object.entries(p.audiences??{}))p.audiences[id]=restore(x);
  return p;
 }
 g.trials=g.trials.map(perfume);
 g.products=g.products.map(perfume);
 if(g.market)g.market.rivals=g.market.rivals.map(perfume);
 if(g.events)g.events=g.events.map(restore);
 if(g.jobs?.history)g.jobs.history=g.jobs.history.map(restore);
 if(g.progression.experienceLog)g.progression.experienceLog=g.progression.experienceLog.map(restore);
 g.economy.ledger=g.economy.ledger.map(restore);
 return data;
}

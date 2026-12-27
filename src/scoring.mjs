// Perceived odor is a simplified game model. Time phases are labels, not measured hours.
// Layer designation is presentation/skill intent; the liquid is one mixture, not stacks.
import {INGREDIENTS,AFFINITY,ACCORDS} from './materials.mjs';
const clamp=(v,a=0,b=100)=>Math.min(b,Math.max(a,v));
const sum=xs=>xs.reduce((a,b)=>a+b,0);
const weighted=(rows,key)=>sum(rows.map(r=>r.weight*r.data[key]));
function normalise(obj){const total=sum(Object.values(obj));return Object.fromEntries(Object.entries(obj).map(([k,v])=>[k,total?v/total:0]));}
function facetMix(rows){const mix={};for(const r of rows)for(const [facet,v] of Object.entries(normalise(r.data.facets)))mix[facet]=(mix[facet]??0)+r.weight*v;return mix;}
function curve(data,phase){
 // Opening includes persistent notes; heart overlap and drydown decay are gradual.
 const v=data.volatility/100,p=data.persistence/100;
 return {opening:.55+.45*v,heart:.22+.6*(1-Math.abs(v-.48))+.15*p,drydown:.03+.82*p*(1-.6*v)}[phase];
}
function normalRows(rows,phase){
 const raw=rows.map(r=>({...r,weight:r.weight*curve(r.data,phase)}));
 const t=sum(raw.map(r=>r.weight));return raw.map(r=>({...r,weight:r.weight/t}));
}
function similarity(a,b){
 const keys=new Set([...Object.keys(a),...Object.keys(b)]);
 return sum([...keys].map(k=>Math.min(a[k]??0,b[k]??0)));
}
export function scoreFormula(formula,blending=45){
 const total=sum(formula.map(x=>x.ul));
 const material={},layers={top:0,heart:0,base:0};let placement=0;
 for(const x of formula){
  const p=x.ul/total, i=INGREDIENTS[x.id];
  material[x.id]=(material[x.id]??0)+p;layers[x.layer]+=p;
  // Multiple positions valid; penalty modest and never changes physical aroma.
  const center={top:78,heart:50,base:24}[x.layer];
  placement+=p*(100-Math.abs(i.volatility-center)*.6);
 }
 const rows=Object.entries(material).map(([id,share])=>({id,share,data:INGREDIENTS[id],weight:Math.pow(share,.72)*Math.pow(INGREDIENTS[id].intensity/60,.9)}));
 const totalWeight=sum(rows.map(r=>r.weight));for(const r of rows)r.weight/=totalWeight;
 const families={};for(const r of rows)families[r.data.family]=(families[r.data.family]??0)+r.weight;
 const facets=facetMix(rows);
 const phases=Object.fromEntries(["opening","heart","drydown"].map(phase=>{
  const phaseRows=normalRows(rows,phase);
  return [phase,{facets:facetMix(phaseRows),dominant:phaseRows.sort((a,b)=>b.weight-a.weight).slice(0,3).map(r=>({id:r.id,share:r.weight}))}];
 }));
 let harmony=0,contrast=0;
 for(let a=0;a<rows.length;a++)for(let b=a+1;b<rows.length;b++){
   const x=rows[a],y=rows[b],pair=x.weight*y.weight*4;
   const overlap=similarity(normalise(x.data.facets),normalise(y.data.facets));
   const affinity=AFFINITY[[x.data.family,y.data.family].sort().join("|")]??0;
   harmony+=pair*(affinity+5*overlap);contrast+=pair*(1-overlap);
 }
 const dominance=Math.max(...rows.map(r=>r.weight));
 // Dominance from higher-impact notes becomes more noticeable; single-note perfumes remain valid.
 const harshness=clamp(sum(rows.map(r=>r.weight*Math.max(0,r.data.intensity-75)*Math.max(0,r.weight-.2)*2)));
 const quality=clamp(36+.42*clamp(blending)+.12*placement+Math.min(14,harmony)-.24*harshness);
 const originality=clamp(22+.28*weighted(rows,"rarity")+20*Math.min(1,contrast)+Math.min(15,Object.keys(families).length*2));
 const mass=weighted(rows,"mass"),niche=weighted(rows,"niche");
 const projection=clamp(.65*weighted(rows,"diffusion")+.35*weighted(rows,"intensity"));
 const longevity=weighted(rows,"persistence");
 const development=clamp((1-similarity(phases.opening.facets,phases.drydown.facets))*100);
 const accords=ACCORDS.map(a=>{
  const min=Math.min(...a.key.map(k=>facets[k]??0));const strength=sum(Object.entries(a.facets).map(([k,v])=>(facets[k]??0)*v));
  return {id:a.id,name:a.name,score:min>=.028?clamp(100*strength*.65+min*150):0};
 }).filter(a=>a.score>=20).sort((a,b)=>b.score-a.score);
 return {quality,originality,mass,niche,projection,longevity,polarization:clamp(14+Math.max(0,niche-mass)*1.25+Math.max(0,mass-niche)*.25+harshness*.4+Math.max(0,dominance-.6)*12),
  harmony:clamp(50+harmony*2-harshness*.3),harshness,development,linearity:100-development,dominance:dominance*100,
  diffusion:weighted(rows,"diffusion"),intensity:weighted(rows,"intensity"),
  perceivedMaterials:Object.fromEntries(rows.map(r=>[r.id,r.weight])),families,facets,phases,accords,material,layerRatios:layers};
}

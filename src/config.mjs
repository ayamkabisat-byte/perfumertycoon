// Game tuning only, not real-world formulation guidance.
export const RULES = Object.freeze({
  initialCash: 3500, referenceMl: 100, trialMl: 5, concentration: 0.20,
  weeksPerSeason: 13, seasons: ["Spring","Summer","Fall","Winter"],
  stepUl: 500, initialStockUl: 150000, solventCostPerMl: 0.08,
  trialFee: 8, awarenessDecay: 0.94, jokerBaseChance: 0.055, jokerCooldown: 4,
  progression: [
    {level:1, trials:1, releases:1, blending:45, volumes:[50]},
    {level:2, trials:2, releases:1, blending:58, volumes:[50]},
    {level:3, trials:3, releases:2, blending:70, volumes:[50,100]},
    {level:4, trials:4, releases:2, blending:82, volumes:[50,100]},
    {level:5, trials:5, releases:2, blending:92, volumes:[50,100]}
  ]
});
export {INGREDIENTS,AFFINITY,ACCORDS,MATERIAL_SOURCES} from "./materials.mjs";
export const SEGMENTS = [
  {id:"casual",weight:0.30,nicheWeight:0.1,quality:0.28,priceTarget:24,hype:0.10,novelty:0.08},
  {id:"enthusiast",weight:0.21,nicheWeight:0.5,quality:0.35,priceTarget:34,hype:0.15,novelty:0.12},
  {id:"collector",weight:0.13,nicheWeight:0.9,quality:0.35,priceTarget:48,hype:0.05,novelty:0.25},
  {id:"hype",weight:.15,nicheWeight:.2,quality:.20,priceTarget:30,hype:.65,novelty:.12},
  {id:"budget",weight:.13,nicheWeight:.12,quality:.25,priceTarget:17,hype:.22,novelty:.06},
  {id:"artistic",weight:.08,nicheWeight:.95,quality:.30,priceTarget:45,hype:.10,novelty:.30}
];
// Existing IDs remain stable for old saves. Asset IDs identify the original artwork.
const pad=n=>String(n).padStart(2,'0');
const bottle50=Object.fromEntries(Array.from({length:20},(_,i)=>{
 const n=i+1,level=n===2?2:Math.min(5,Math.ceil(n/4));
 const id=n===1?'basic50':n===2?'premium50':'bot50_'+pad(n);
 return [id,{name:'Bottle 50 · '+pad(n),asset:'Bot50_'+pad(n),volume:50,unlockLevel:level,cost:n===2?5:2.5+(level-1)*1.1,prestige:n===2?60:20+(level-1)*15}];
}));
const bottle100=Object.fromEntries(Array.from({length:10},(_,i)=>{
 const n=i+1,level=Math.min(5,3+Math.floor(i/4)),id=n===1?'basic100':'bot100_'+pad(n);
 return [id,{name:'Bottle 100 · '+pad(n),asset:'Bot100_'+pad(n),volume:100,unlockLevel:level,cost:4+(level-3)*1.5,prestige:30+(level-3)*20}];
}));
const caps=Object.fromEntries(Array.from({length:15},(_,i)=>{
 const n=i+1,level=n===2?2:Math.min(5,Math.ceil(n/3)),id=n===1?'plastic':n===2?'metal':'cap_'+pad(n);
 return [id,{name:'Cap '+pad(n),asset:'Cap_'+pad(n),unlockLevel:level,cost:n===2?2.5:.6+(level-1)*.5,prestige:n===2?65:15+(level-1)*18}];
}));
export const PACKAGING = {
  bottles:{...bottle50,...bottle100},
  caps,
  labels:{none:{name:'Tanpa label',cost:0,prestige:0},paper:{name:'Silver',asset:'Label_001',cost:.4,prestige:20},metal:{name:'Gold',asset:'Label_002',cost:1.5,prestige:60},label_003:{name:'Black',asset:'Label_003',cost:1.5,prestige:60,unlockLevel:2},label_004:{name:'Teal',asset:'Label_004',cost:1.8,prestige:65,unlockLevel:3},label_005:{name:'Leather',asset:'Label_005',cost:2,prestige:70,unlockLevel:3}},
  sprayers:{basic:{name:'Basic sprayer',cost:0.8,prestige:20},fine:{name:'Fine sprayer',cost:1.6,prestige:55}},
  boxes:{none:{cost:0,prestige:0},paper:{cost:1.2,prestige:25}}
};
export const SEASON_FIT = {Spring:["floral","tea"],Summer:["citrus","tea","musk"],Fall:["woody","aromatic"],Winter:["gourmand","woody"]};
export const JOKERS = [
  {id:"hidden_gem",minAge:4,minOriginality:45,minPolarization:0,weight:3,awareness:28,sentiment:12},
  {id:"controversial_review",minAge:0,minOriginality:0,minPolarization:36,weight:2,awareness:35,sentiment:-15},
  {id:"nostalgia_revival",minAge:26,minOriginality:0,minPolarization:0,weight:1,awareness:40,sentiment:8}
];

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
export const PACKAGING = {
  bottles:{basic50:{volume:50,cost:2.5,prestige:20,unlockLevel:1},premium50:{volume:50,cost:5,prestige:60,unlockLevel:2},basic100:{volume:100,cost:4,prestige:30,unlockLevel:3}},
  caps:{plastic:{cost:0.6,prestige:15,unlockLevel:1},metal:{cost:2.5,prestige:65,unlockLevel:2}},
  labels:{none:{cost:0,prestige:0},paper:{cost:0.4,prestige:20},metal:{cost:1.5,prestige:60}},
  sprayers:{basic:{cost:0.8,prestige:20},fine:{cost:1.6,prestige:55}},
  boxes:{none:{cost:0,prestige:0},paper:{cost:1.2,prestige:25}}
};
export const SEASON_FIT = {Spring:["floral","tea"],Summer:["citrus","tea","musk"],Fall:["woody","aromatic"],Winter:["gourmand","woody"]};
export const JOKERS = [
  {id:"hidden_gem",minAge:4,minOriginality:45,minPolarization:0,weight:3,awareness:28,sentiment:12},
  {id:"controversial_review",minAge:0,minOriginality:0,minPolarization:36,weight:2,awareness:35,sentiment:-15},
  {id:"nostalgia_revival",minAge:26,minOriginality:0,minPolarization:0,weight:1,awareness:40,sentiment:8}
];

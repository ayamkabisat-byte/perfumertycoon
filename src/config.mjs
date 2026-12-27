// Game tuning only, not real-world formulation guidance.
export const RULES = Object.freeze({
  initialCash: 3500, referenceMl: 100, trialMl: 5, concentration: 0.20,
  weeksPerSeason: 13, seasons: ["Spring","Summer","Fall","Winter"],
  stepUl: 500, initialStockUl: 150000, solventCostPerMl: 0.08,
  trialFee: 8, awarenessDecay: 0.94, jokerBaseChance: 0.055, jokerCooldown: 4,
  progression: [
    {level:1, trials:1, releases:1, blending:45, volumes:[50]},
    {level:2, trials:2, releases:1, blending:58, volumes:[50]},
    {level:3, trials:3, releases:2, blending:70, volumes:[50,100]}
  ]
});
// [id, family, volatility, intensity, persistence, mass, niche, cost/ ml]
export const INGREDIENTS = Object.fromEntries([
  ["lemon","citrus",90,55,18,78,45,0.7],
  ["orange","citrus",85,52,20,82,43,0.8],
  ["bergamot_accord","citrus",78,54,25,84,63,1.1],
  ["lavender","aromatic",65,58,48,72,65,1.2],
  ["geranium","floral",52,66,53,57,67,1.1],
  ["jasmine_accord","floral",43,76,57,70,68,1.5],
  ["rose_accord","floral",48,65,55,72,65,1.3],
  ["green_tea_accord","tea",63,40,32,69,79,1.4],
  ["cedarwood_accord","woody",24,57,78,66,72,1.2],
  ["patchouli","woody",20,79,86,44,80,1.6],
  ["vanillin","gourmand",17,72,85,87,59,1.0],
  ["clean_musk_accord","musk",15,45,92,85,60,1.1]
].map(([id,family,volatility,intensity,persistence,mass,niche,cost])=>[id,{id,family,volatility,intensity,persistence,mass,niche,cost}]));
export const AFFINITY = {"aromatic|citrus":12,"citrus|tea":9,"floral|musk":10,"gourmand|woody":8,"aromatic|gourmand":-5,"citrus|gourmand":-3};
export const SEGMENTS = [
  {id:"casual",weight:0.50,nicheWeight:0.1,quality:0.28,priceTarget:24,hype:0.10,novelty:0.08},
  {id:"enthusiast",weight:0.30,nicheWeight:0.5,quality:0.35,priceTarget:34,hype:0.15,novelty:0.12},
  {id:"collector",weight:0.20,nicheWeight:0.9,quality:0.35,priceTarget:48,hype:0.05,novelty:0.25}
];
export const PACKAGING = {
  bottles:{basic50:{volume:50,cost:2.5,prestige:20},premium50:{volume:50,cost:5,prestige:60},basic100:{volume:100,cost:4,prestige:30}},
  caps:{plastic:{cost:0.6,prestige:15},metal:{cost:2.5,prestige:65}},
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

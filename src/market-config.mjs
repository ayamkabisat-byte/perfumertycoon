// All values are fictional game balance settings, not real market statistics.
export const MARKET = {
  weeklyAudience: 180, trendBaseline: 45, maxTrendImpulse: 11, maxWeeklyMediaEvents: 1,
  mediaChance: .13, viralThreshold: 68, dupeThreshold: 66, rivalReleaseChance: .85,
  rivalDupeChance: .55, trendDecay: .025, saturationDecay: .035,
  awarenessDecay: .96, sentimentDecay: .975, mediaCooldown: 6, jokerCooldown: 8,
  nicheCultThreshold: 78, cultDemandThreshold: 4, mediaMomentumDecay: .75,
  releaseAttention: 19, launchReviewers:["nose_notes","odd_bloom","budget_nose"], launchReviewImpact:.35, historyLimit: 200, trendSparkChance:.68, trendSparkMinWeeks:5, trendSparkMaxWeeks:10
};
export const INFLUENCERS = [
  {id:"nose_notes",name:"Nose Notes",persona:"Technical Reviewer",reach:40,credibility:85,segments:["enthusiast","collector"],quality:.6,novelty:.15,performance:.25},
  {id:"scent_signal",name:"Scent Signal",persona:"Hype Reviewer",reach:85,credibility:65,segments:["hype","casual"],quality:.2,novelty:.1,performance:.7},
  {id:"odd_bloom",name:"Odd Bloom",persona:"Niche Enthusiast",reach:42,credibility:88,segments:["collector","artistic"],quality:.25,novelty:.6,performance:.15},
  {id:"budget_nose",name:"Budget Nose",persona:"Value Hunter",reach:64,credibility:80,segments:["budget","casual"],quality:.45,novelty:.1,performance:.45},
  {id:"bottle_diary",name:"Bottle Diary",persona:"Lifestyle Creator",reach:72,credibility:70,segments:["casual","hype"],quality:.3,novelty:.2,performance:.5},
  {id:"counter_note",name:"Counter Note",persona:"Contrarian",reach:46,credibility:72,segments:["collector","artistic","enthusiast"],quality:.4,novelty:.45,performance:.15}
];
export const RIVALS = [
  {id:"r1",name:"Studio Meridian",style:"designer",reputation:72,price:31,quality:70,trendFollow:.7,dupeBias:.12},
  {id:"r2",name:"Atelier Noctilune",style:"niche",reputation:66,price:47,quality:84,trendFollow:.25,dupeBias:.04},
  {id:"r3",name:"Common Air",style:"value",reputation:58,price:18,quality:60,trendFollow:.85,dupeBias:.95}
];
export const CHANNELS = {
  community:{name:"Fragrance Forum",cost:8,reach:9,segments:["enthusiast","collector","artistic"],credibility:80},
  social:{name:"Social Campaign",cost:24,reach:20,segments:["casual","hype","budget"],credibility:55},
  sample_review:{name:"Reviewer PR Sample",cost:35,reach:28,segments:[],credibility:75},
  bazaar:{name:"Local Bazaar",cost:70,reach:34,segments:["casual","budget","enthusiast"],credibility:75}
};
export const TREND_FAMILIES=["citrus","aromatic","floral","tea","woody","gourmand","musk","amber","aquatic","leather","animalic","earthy"];

// Fictional effort, prices, points and durations; balancing defaults, not industry credentials.
export const CAREER_TIERS=[
 {level:1,name:"Beginner",xp:0},
 {level:2,name:"Apprentice",xp:100},
 {level:3,name:"Independent Perfumer",xp:300},
 {level:4,name:"Professional Perfumer",xp:820},
 {level:5,name:"Master Perfumer",xp:1750}
];
export const LABS=[
 {tier:1,id:"home",name:"Home Industry",level:1,cost:0,trials:1,volumes:[50],blending:0},
 {tier:2,id:"studio",name:"Artisan Studio",level:2,cost:250,trials:2,volumes:[50],blending:3},
 {tier:3,id:"workshop",name:"Commercial Workshop",level:3,cost:650,trials:3,volumes:[50,100],blending:5},
 {tier:4,id:"modern",name:"Modern Laboratory",level:4,cost:1400,trials:4,volumes:[50,100],blending:7},
 {tier:5,id:"advanced",name:"Advanced Atelier",level:5,cost:2600,trials:5,volumes:[50,100],blending:9}
];
export const LEARNING={
 initialRP:8, maxSkill:100, trialNovel:{xp:28,rp:10},trialSimilar:{xp:14,rp:5},trialRepeat:{xp:8,rp:2},
 release:{xp:24,rp:6},salesMilestones:[{units:1,xp:6,rp:1},{units:10,xp:10,rp:2},{units:50,xp:14,rp:3},{units:100,xp:18,rp:4}],
 researchXP:12, masteryInsight:3
};
// id, name, level + lab, effort (RP), cost credits, duration weeks, prerequisites, unlocked material IDs, effect
export const RESEARCH=[
 {id:"production_management",name:"Manajemen Produksi",level:1,lab:1,rp:12,cost:65,weeks:2,requires:[],materials:[],effect:"double_release"},
 {id:"olfactory_basics",name:"Olfactory Foundations",level:1,lab:1,rp:6,cost:18,weeks:1,requires:[],materials:[],effect:"basic_facets"},
 {id:"blending_methods",name:"Blending Methods",level:2,lab:1,rp:9,cost:45,weeks:2,requires:["olfactory_basics"],materials:[],effect:"blending"},
 {id:"market_observation",name:"Market Observation",level:2,lab:1,rp:8,cost:40,weeks:2,requires:["olfactory_basics"],materials:[],effect:"market_report"},
 {id:"fresh_palette",name:"Fresh & Aquatic Palette",level:2,lab:2,rp:10,cost:55,weeks:2,requires:["olfactory_basics"],materials:["grapefruit_accord","mint_accord","aquatic_accord"]},
 {id:"tea_woods",name:"Tea & Woods",level:2,lab:2,rp:10,cost:65,weeks:2,requires:["olfactory_basics"],materials:["black_tea_accord","hinoki_accord","sandalwood_accord","vetiver_accord"]},
 {id:"floral_palette",name:"Floral and Mossy Facets",level:2,lab:2,rp:10,cost:65,weeks:2,requires:["olfactory_basics"],materials:["clary_sage","osmanthus_accord","oakmoss_accord"]},
 {id:"modern_molecules",name:"Modern Aroma Molecules",level:2,lab:2,rp:12,cost:80,weeks:3,requires:["olfactory_basics"],materials:["ambergris_molecule","spicy_wood_molecule"]},
 {id:"dark_accords",name:"Dark Woods & Leather",level:3,lab:3,rp:16,cost:120,weeks:3,requires:["blending_methods","tea_woods"],materials:["oud_accord","leather_accord","incense_accord"]},
 {id:"avant_garde",name:"Avant-Garde Accords",level:3,lab:3,rp:16,cost:120,weeks:3,requires:["blending_methods"],materials:["petrichor_accord","animalic_accord","orris_accord"]},
 {id:"gourmand_extracts",name:"Natural Resins & Gourmands",level:3,lab:3,rp:15,cost:110,weeks:3,requires:["blending_methods"],materials:["tonka_absolute","beeswax_absolute","labdanum_resinoid","coffee_extract"]},
 {id:"olfactory_analysis",name:"Advanced Olfactory Analysis",level:3,lab:3,rp:14,cost:120,weeks:3,requires:["blending_methods"],materials:[],effect:"advanced_evaluation"},
 {id:"natural_absolutes",name:"Premium Floral Absolutes",level:4,lab:4,rp:22,cost:200,weeks:4,requires:["floral_palette","olfactory_analysis"],materials:["osmanthus_absolute","jasmine_absolute","ambrette_absolute"]},
 {id:"rare_materials",name:"Rare Materials & Specialties",level:5,lab:5,rp:30,cost:350,weeks:5,requires:["dark_accords","natural_absolutes","modern_molecules"],materials:["orris_butter","natural_oud","ambergris_accord_rare"]}
];

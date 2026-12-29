// Fictional game balance. Facilities charge weekly upkeep independently of batch size.
export const ECONOMY=Object.freeze({
 facilities:[
  {tier:1,weeklyUpkeep:0},
  {tier:2,weeklyUpkeep:4},
  {tier:3,weeklyUpkeep:9},
  {tier:4,weeklyUpkeep:18},
  {tier:5,weeklyUpkeep:35}
 ],
 priceVolumeExponent:.75, priceSensitivity:{casual:1.7,enthusiast:1.1,collector:.65,hype:1.25,budget:2.4,artistic:.75},
 maxBulkDiscount:.10, bulkThreshold:20, bulkDiscountPerUnit:.001,
 maxSkillDiscount:.06, skillDiscountPerPoint:.002,
 liquidationRate:.50, lowCashWarning:100
});

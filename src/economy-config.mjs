// Fictional game balance. Capacity is expressed in 50 ml equivalents per week.
export const ECONOMY=Object.freeze({
 facilities:[
  {tier:1,capacity:40,weeklyUpkeep:0},
  {tier:2,capacity:80,weeklyUpkeep:4},
  {tier:3,capacity:160,weeklyUpkeep:9},
  {tier:4,capacity:320,weeklyUpkeep:18},
  {tier:5,capacity:640,weeklyUpkeep:35}
 ],
 priceVolumeExponent:.75, priceSensitivity:{casual:1.7,enthusiast:1.1,collector:.65,hype:1.25,budget:2.4,artistic:.75},
 maxBulkDiscount:.10, bulkThreshold:20, bulkDiscountPerUnit:.001,
 maxSkillDiscount:.06, skillDiscountPerPoint:.002,
 liquidationRate:.50, lowCashWarning:100
});
